// ================================================================
//  File : src/hooks/mock/useMockNav.ts
//  Which subject and question the candidate is looking at, plus
//  flagged questions. The place is remembered across a refresh.
// ================================================================

import { useCallback, useMemo, useState } from 'react';
import type { MockRoomSubject } from '../../types/mock';
import { participantStorageTag } from '../../utils/participant';
import { mockStorageKeys } from './mockConstants';

interface Place { subject: number; index: Record<string, number> }

function readPlace(key: string): Place {
  try {
    const raw = localStorage.getItem(key);
    if (raw !== null) {
      const p = JSON.parse(raw) as Partial<Place>;
      if (typeof p.subject === 'number' && p.index !== undefined && typeof p.index === 'object') {
        return { subject: p.subject, index: p.index };
      }
    }
  } catch { /* ignore */ }
  return { subject: 0, index: {} };
}

export interface MockNav {
  readonly subjectIdx   : number;
  readonly subject      : MockRoomSubject | null;
  readonly questionIdx  : number;
  readonly flagged      : ReadonlySet<number>;
  readonly goSubject    : (i: number) => void;
  readonly goQuestion   : (i: number) => void;
  readonly next         : () => void;
  readonly prev         : () => void;
  readonly toggleFlag   : (questionId: number) => void;
}

/** storageKey: where the place is remembered (default: the real mock's). */
export function useMockNav(subjects: readonly MockRoomSubject[], storageKey?: string): MockNav {
  const key = useMemo((): string => storageKey ?? mockStorageKeys.place(participantStorageTag()), [storageKey]);
  const [place, setPlace] = useState<Place>((): Place => readPlace(key));
  const [flagged, setFlagged] = useState<Set<number>>(new Set<number>());

  const subjectIdx = subjects.length === 0 ? 0 : Math.min(Math.max(place.subject, 0), subjects.length - 1);
  const subject    = subjects[subjectIdx] ?? null;
  const total      = subject?.questions.length ?? 0;
  const rawIdx     = subject === null ? 0 : (place.index[String(subject.exam_id)] ?? 0);
  const questionIdx = total === 0 ? 0 : Math.min(Math.max(rawIdx, 0), total - 1);

  const update = useCallback((fn: (p: Place) => Place): void => {
    setPlace((p: Place): Place => {
      const n = fn(p);
      try { localStorage.setItem(key, JSON.stringify(n)); } catch { /* ignore */ }
      return n;
    });
  }, [key]);

  const goSubject = useCallback((i: number): void => {
    if (i >= 0 && i < subjects.length) update((p) => ({ ...p, subject: i }));
  }, [subjects.length, update]);

  const goQuestion = useCallback((i: number): void => {
    if (subject === null || i < 0 || i >= total) return;
    update((p) => ({ ...p, index: { ...p.index, [String(subject.exam_id)]: i } }));
  }, [subject, total, update]);

  const next = useCallback((): void => goQuestion(questionIdx + 1), [goQuestion, questionIdx]);
  const prev = useCallback((): void => goQuestion(questionIdx - 1), [goQuestion, questionIdx]);

  const toggleFlag = useCallback((questionId: number): void => {
    setFlagged((prevSet: Set<number>): Set<number> => {
      const n = new Set<number>(prevSet);
      if (n.has(questionId)) n.delete(questionId); else n.add(questionId);
      return n;
    });
  }, []);

  return { subjectIdx, subject, questionIdx, flagged, goSubject, goQuestion, next, prev, toggleFlag };
}
