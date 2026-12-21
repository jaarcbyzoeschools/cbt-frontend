// ================================================================
//  File : src/hooks/mock/useMockSubmit.ts
//  Final submit of all four subjects in one request. Always sends
//  the LATEST answers, retries network / server errors, and reports
//  what kind of failure it was so the page can show the right text.
// ================================================================

import { useCallback, useRef, useState } from 'react';
import type { MutableRefObject } from 'react';
import axiosInstance from '../../api/axiosInstance';
import type { MockAnswerStore } from './useMockAnswers';
import type { MockResultSummary, MockSubmitErrorKind, MockSubmitResponse } from '../../types/mock';
import { codeOf, dataOf, messageOf, sleep, statusOf } from '../../utils/mockHttp';
import { toSubjectsPayload } from '../../utils/mockPayload';
import { SUBMIT_ATTEMPTS, SUBMIT_TIMEOUT_MS } from './mockConstants';

export interface SubmitFailure { readonly message: string; readonly kind: MockSubmitErrorKind }

export interface MockSubmit {
  readonly isSubmitting: boolean;
  readonly isSubmitted : boolean;
  readonly failure     : SubmitFailure | null;
  readonly result      : MockResultSummary | null;
  readonly busyRef     : MutableRefObject<boolean>;
  readonly submit      : () => Promise<void>;
}

interface Options {
  readonly store       : MockAnswerStore;
  readonly examIds     : readonly string[];
}

export function useMockSubmit({ store, examIds }: Options): MockSubmit {
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isSubmitted,  setIsSubmitted]  = useState<boolean>(false);
  const [failure, setFailure] = useState<SubmitFailure | null>(null);
  const [result,  setResult]  = useState<MockResultSummary | null>(null);
  const busyRef = useRef<boolean>(false);
  const { answersRef, clear } = store;

  const finish = useCallback((r: MockResultSummary): void => {
    setResult(r);
    setIsSubmitted(true);
    clear();
  }, [clear]);

  const submit = useCallback(async (): Promise<void> => {
    if (busyRef.current || isSubmitted) return;
    busyRef.current = true;
    setIsSubmitting(true);
    setFailure(null);

    const fail = (message: string, kind: MockSubmitErrorKind): void => setFailure({ message, kind });

    try {
      for (let attempt = 1; attempt <= SUBMIT_ATTEMPTS; attempt++) {
        try {
          const res = await axiosInstance.post<MockSubmitResponse>(
            '/api/mock/session/submit',
            { subjects: toSubjectsPayload(answersRef.current, examIds) },
            { timeout: SUBMIT_TIMEOUT_MS }
          );
          if (res.data.success) finish(res.data.result);
          else fail(res.data.message || 'The server did not accept the submission. Please try again.', 'retryable');
          return;
        } catch (thrown: unknown) {
          const status = statusOf(thrown);
          const transient = status === null || status >= 500 || status === 408 || status === 429;
          if (transient && attempt < SUBMIT_ATTEMPTS) { await sleep(1500 * attempt); continue; }

          if (status === 409) {
            const data = dataOf<{ result?: MockResultSummary }>(thrown);
            if (data?.result !== undefined) { finish(data.result); return; }
          }
          if (status === 404) {
            fail('The mock exam has been closed by the exam officer, so it can\'t be submitted right now. '
               + 'Your answers are saved. Please call the invigilator.', 'closed');
            return;
          }
          if (status === 403 || status === 400) {
            const kind: MockSubmitErrorKind = codeOf(thrown) === 'SESSION_EXPIRED' ? 'expired' : 'blocked';
            fail(messageOf(thrown), kind);
            return;
          }
          fail(messageOf(thrown), 'retryable');
          return;
        }
      }
    } finally {
      setIsSubmitting(false);
      busyRef.current = false;
    }
  }, [isSubmitted, answersRef, examIds, finish]);

  return { isSubmitting, isSubmitted, failure, result, busyRef, submit };
}
