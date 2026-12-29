// ================================================================
//  File : src/hooks/mock/useMockAnswers.ts
//  The candidate's answers for all four subjects.
//
//  - kept in localStorage (per candidate) so a refresh loses nothing
//  - `mergeServer` brings back what the server already has
//  - `dirtyExamIds` lists the subjects changed since the last save
// ================================================================

import { useCallback, useMemo, useRef } from 'react';
import { useLatest } from '../useLatest';
import type { MutableRefObject } from 'react';
import { useLocalStorage } from '../useLocalStorage';
import type { AnswerMap, AnswerOption } from '../../types/exam';
import type { MockAnswers } from '../../types/mock';
import { participantStorageTag } from '../../utils/participant';
import { mockStorageKeys } from './mockConstants';

export interface MockAnswerStore {
  readonly answers      : MockAnswers;
  readonly answersRef   : MutableRefObject<MockAnswers>;
  readonly select       : (examId: number, questionId: number, option: AnswerOption) => void;
  readonly mergeServer  : (saved: Record<string, AnswerMap>) => boolean;
  readonly clear        : () => void;
  readonly dirtyExamIds : () => string[];
  readonly markSaved    : (snapshot: Record<string, string>) => void;
  readonly snapshotOf   : (examIds: string[]) => Record<string, string>;
  readonly countFor     : (examId: number) => number;
}

export function useMockAnswers(): MockAnswerStore {
  const owner = useMemo((): string => participantStorageTag(), []);
  const [answers, setAnswers, removeAnswers] =
    useLocalStorage<MockAnswers>(mockStorageKeys.answers(owner), {});

  const answersRef = useLatest<MockAnswers>(answers);

  // What the server last confirmed, per subject (JSON text).
  const savedRef = useRef<Record<string, string>>({});

  const select = useCallback((examId: number, questionId: number, option: AnswerOption): void => {
    setAnswers((prev: MockAnswers): MockAnswers => ({
      ...prev,
      [String(examId)]: { ...(prev[String(examId)] ?? {}), [String(questionId)]: option },
    }));
  }, [setAnswers]);

  // Local answers win where both exist (they may be newer).
  const mergeServer = useCallback((saved: Record<string, AnswerMap>): boolean => {
    let any = false;
    for (const [examId, map] of Object.entries(saved)) {
      savedRef.current[examId] = JSON.stringify(map);
      if (Object.keys(map).length > 0) any = true;
    }
    setAnswers((local: MockAnswers): MockAnswers => {
      const next: MockAnswers = { ...local };
      for (const [examId, map] of Object.entries(saved)) next[examId] = { ...map, ...(local[examId] ?? {}) };
      return next;
    });
    return any;
  }, [setAnswers]);

  const dirtyExamIds = useCallback((): string[] =>
    Object.keys(answersRef.current).filter(
      (id: string): boolean => JSON.stringify(answersRef.current[id]) !== (savedRef.current[id] ?? '{}')
    ), [answersRef]);

  const snapshotOf = useCallback((examIds: string[]): Record<string, string> => {
    const out: Record<string, string> = {};
    for (const id of examIds) out[id] = JSON.stringify(answersRef.current[id] ?? {});
    return out;
  }, [answersRef]);

  const markSaved = useCallback((snapshot: Record<string, string>): void => {
    Object.assign(savedRef.current, snapshot);
  }, []);

  const countFor = useCallback(
    (examId: number): number => Object.keys(answers[String(examId)] ?? {}).length,
    [answers]
  );

  return {
    answers, answersRef, select, mergeServer, clear: removeAnswers,
    dirtyExamIds, markSaved, snapshotOf, countFor,
  };
}
