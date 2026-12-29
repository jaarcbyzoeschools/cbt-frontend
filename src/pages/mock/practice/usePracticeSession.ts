// ================================================================
//  File : src/pages/mock/practice/usePracticeSession.ts
//  One practice try: load it, keep the answers, save them now and
//  then (a reload doesn't lose them), the clock, and submitting.
//  Lighter than the real mock: no integrity rules, no retries
//  queue — it never counts.
// ================================================================

import { useCallback, useEffect, useRef, useState } from 'react';
import axiosInstance from '../../../api/axiosInstance';
import type { AnswerMap, AnswerOption } from '../../../types/exam';
import type { MockTimeSync } from '../../../types/mock';
import type { PracticeResult, PracticeStartResponse } from '../../../types/practice';
import { messageOf } from '../../../utils/mockHttp';

const SAVE_AFTER_MS = 2500;

const toList = (a: AnswerMap): { question_id: number; chosen_option: AnswerOption }[] =>
  Object.entries(a).map(([id, o]) => ({ question_id: Number(id), chosen_option: o }));

export function usePracticeSession() {
  const [data, setData]         = useState<PracticeStartResponse | null>(null);
  const [error, setError]       = useState<string | null>(null);
  const [answers, setAnswers]   = useState<AnswerMap>({});
  const [timeSync, setTimeSync] = useState<MockTimeSync | null>(null);
  const [result, setResult]     = useState<PracticeResult | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const answersRef = useRef<AnswerMap>({});
  const doneRef = useRef<boolean>(false);
  useEffect((): void => { answersRef.current = answers; }, [answers]);

  // Start a new try, or carry on with the unfinished one.
  const fetchTry = useCallback(async (): Promise<void> => {
    try {
      const res = await axiosInstance.post<PracticeStartResponse>('/api/mock/practice/start');
      const saved = res.data.subject.saved_answers ?? {};
      answersRef.current = saved;
      setAnswers(saved);
      setTimeSync({ seconds: res.data.attempt.seconds_remaining, at: performance.now() });
      setData(res.data);
    } catch (e: unknown) {
      const message = messageOf(e) || 'Could not start the practice. Check that the CBT server is on.';
      setError(message);
    }
  }, []);

  useEffect((): void => { void fetchTry(); }, [fetchTry]);

  const again = useCallback((): void => {
    setError(null); setResult(null); setData(null); doneRef.current = false;
    void fetchTry();
  }, [fetchTry]);

  // Save a little after each change.
  useEffect((): (() => void) => {
    if (data === null || doneRef.current) return (): void => { /* nothing */ };
    const id = window.setTimeout((): void => {
      void axiosInstance.patch<{ seconds_remaining?: number }>('/api/mock/practice/answers', { answers: toList(answersRef.current) })
        .then((r) => { if (typeof r.data.seconds_remaining === 'number') setTimeSync({ seconds: r.data.seconds_remaining, at: performance.now() }); })
        .catch(() => { /* kept on screen; sent again with the next change or at submit */ });
    }, SAVE_AFTER_MS);
    return (): void => { window.clearTimeout(id); };
  }, [answers, data]);

  const select = useCallback((questionId: number, option: AnswerOption): void => {
    setAnswers((a) => { const n = { ...a, [String(questionId)]: option }; answersRef.current = n; return n; });
  }, []);

  const submit = useCallback(async (): Promise<void> => {
    if (doneRef.current) return;
    setSubmitting(true); setSubmitError(null);
    try {
      const res = await axiosInstance.post<PracticeResult & { success: boolean }>('/api/mock/practice/submit', { answers: toList(answersRef.current) });
      doneRef.current = true;
      setResult(res.data);
    } catch (e: unknown) {
      setSubmitError(messageOf(e) || 'Could not submit. Check the network and try again.');
    } finally { setSubmitting(false); }
  }, []);

  return { data, error, answers, select, timeSync, submit, submitting, submitError, result, again };
}

export type PracticeSession = ReturnType<typeof usePracticeSession>;
