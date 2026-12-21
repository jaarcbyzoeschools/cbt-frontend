// ================================================================
//  File : src/hooks/mock/useMockLoader.ts
//  Opens the mock once: starts (or resumes) the shared clock, gets
//  all four subjects' questions, and confirms they reached the screen.
// ================================================================

import { useEffect, useState } from 'react';
import axiosInstance from '../../api/axiosInstance';
import type { AnswerMap } from '../../types/exam';
import type { MockOpenResponse, MockResultSummary, MockRoomSubject } from '../../types/mock';
import { dataOf, messageOf, statusOf } from '../../utils/mockHttp';

export interface MockLoaded {
  readonly isLoading   : boolean;
  readonly loadError   : string | null;
  readonly subjects    : MockRoomSubject[];
  readonly candidateName: string;
  readonly durationMinutes: number;
  readonly tabSwitches : number;
  /** Set when the server says the mock was already submitted. */
  readonly alreadyDone : MockResultSummary | null;
}

interface Callbacks {
  readonly onSeconds: (seconds: number | null) => void;
  readonly onServerAnswers: (saved: Record<string, AnswerMap>) => void;
}

const EMPTY: MockLoaded = {
  isLoading: true, loadError: null, subjects: [], candidateName: '',
  durationMinutes: 0, tabSwitches: 0, alreadyDone: null,
};

export function useMockLoader({ onSeconds, onServerAnswers }: Callbacks): MockLoaded {
  const [state, setState] = useState<MockLoaded>(EMPTY);

  useEffect((): (() => void) => {
    let cancelled = false;

    const run = async (): Promise<void> => {
      try {
        const res = await axiosInstance.post<MockOpenResponse>('/api/mock/session/open');
        if (cancelled) return;
        const d = res.data;
        const saved: Record<string, AnswerMap> = {};
        for (const s of d.subjects) saved[String(s.exam_id)] = s.saved_answers ?? {};
        onServerAnswers(saved);
        onSeconds(d.sitting.seconds_remaining);
        setState({
          isLoading: false, loadError: null, subjects: d.subjects,
          candidateName: d.candidate.full_name,
          durationMinutes: d.sitting.duration_minutes,
          tabSwitches: d.sitting.tab_switches, alreadyDone: null,
        });
        // The questions are now in state and about to render: tell the
        // server so a genuine crash-recovery can be told from a lost response.
        void axiosInstance.patch('/api/mock/session/confirm-loaded').catch((): void => { /* non-critical */ });
      } catch (thrown: unknown) {
        if (cancelled) return;
        if (statusOf(thrown) === 409) {
          const data = dataOf<{ already_submitted?: boolean; result?: MockResultSummary }>(thrown);
          if (data?.already_submitted === true && data.result !== undefined) {
            setState({ ...EMPTY, isLoading: false, alreadyDone: data.result });
            return;
          }
        }
        setState({ ...EMPTY, isLoading: false, loadError: messageOf(thrown) });
      }
    };

    void run();
    return (): void => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return state;
}
