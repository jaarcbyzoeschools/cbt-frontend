// ================================================================
//  File : src/hooks/mock/useMockAutosave.ts
//  Saves changed subjects to the server 2.5 s after a change, and
//  retries every 20 s if a save failed. Failures are silent: the
//  answers are still in localStorage.
// ================================================================

import { useCallback, useEffect, useRef } from 'react';
import type { MutableRefObject } from 'react';
import axiosInstance from '../../api/axiosInstance';
import type { MockAnswerStore } from './useMockAnswers';
import { statusOf, secondsOf, dataOf } from '../../utils/mockHttp';
import { toSubjectsPayload } from '../../utils/mockPayload';
import { AUTOSAVE_DEBOUNCE_MS, AUTOSAVE_RETRY_MS } from './mockConstants';

interface Options {
  readonly enabled     : boolean;                       // exam loaded and not submitted
  readonly store       : MockAnswerStore;
  readonly onSeconds   : (seconds: number | null) => void;
  readonly busyRef     : MutableRefObject<boolean>;   // true while submitting
}

export function useMockAutosave({ enabled, store, onSeconds, busyRef }: Options): void {
  const savingRef  = useRef<boolean>(false);
  const stoppedRef = useRef<boolean>(false);
  const { answers, answersRef, dirtyExamIds, snapshotOf, markSaved } = store;

  const save = useCallback(async (): Promise<void> => {
    if (!enabled || savingRef.current || busyRef.current || stoppedRef.current) return;
    const dirty = dirtyExamIds();
    if (dirty.length === 0) return;

    savingRef.current = true;
    const snapshot = snapshotOf(dirty);
    try {
      const res = await axiosInstance.patch<unknown>('/api/mock/session/answers', {
        subjects: toSubjectsPayload(answersRef.current, dirty),
      });
      markSaved(snapshot);
      onSeconds(secondsOf(res.data));
    } catch (thrown: unknown) {
      const status = statusOf(thrown);
      // 409 = time is up / session closed, 404 = old backend: stop trying.
      if (status === 409 || status === 404) stoppedRef.current = true;
      if (status === 409) onSeconds(secondsOf(dataOf(thrown)));
    } finally {
      savingRef.current = false;
    }
  }, [enabled, busyRef, dirtyExamIds, snapshotOf, answersRef, markSaved, onSeconds]);

  // Soon after each change
  useEffect((): (() => void) => {
    const id = window.setTimeout((): void => { void save(); }, AUTOSAVE_DEBOUNCE_MS);
    return (): void => { window.clearTimeout(id); };
  }, [save, answers]);

  // Safety net
  useEffect((): (() => void) => {
    const id = window.setInterval((): void => { void save(); }, AUTOSAVE_RETRY_MS);
    return (): void => { window.clearInterval(id); };
  }, [save]);
}
