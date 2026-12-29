// Loads readiness, subject pool and candidates of one mock batch.
import { useCallback, useEffect, useState } from 'react';
import axiosInstance from '../../../../api/axiosInstance';
import type { MockAdminCandidate, MockPoolSubject, MockReadiness } from '../../../../types/mock';
import { type Toast } from '../trainingUi';
import { apiError } from '../trainingHelpers';

export interface MockAdminData {
  readonly readiness : MockReadiness | null;
  readonly pool      : MockPoolSubject[] | null;
  readonly candidates: MockAdminCandidate[] | null;
  readonly reloadReadiness : () => Promise<void>;
  readonly reloadPool      : () => Promise<void>;
  readonly reloadCandidates: () => Promise<void>;
  readonly reloadAll       : () => Promise<void>;
}

export function useMockAdminData(batchId: number, notify: (t: Toast) => void): MockAdminData {
  const [readiness,  setReadiness]  = useState<MockReadiness | null>(null);
  const [pool,       setPool]       = useState<MockPoolSubject[] | null>(null);
  const [candidates, setCandidates] = useState<MockAdminCandidate[] | null>(null);

  const reloadReadiness = useCallback(async (): Promise<void> => {
    try {
      const res = await axiosInstance.get<MockReadiness>(`/api/mock/batches/${batchId}/readiness`);
      setReadiness(res.data);
    } catch (e: unknown) { notify({ type: 'error', message: apiError(e, 'Failed to check readiness.') }); }
  }, [batchId, notify]);

  const reloadPool = useCallback(async (): Promise<void> => {
    try {
      const res = await axiosInstance.get<{ subjects: MockPoolSubject[] }>(`/api/mock/batches/${batchId}/subjects`);
      setPool(res.data.subjects);
    } catch (e: unknown) { notify({ type: 'error', message: apiError(e, 'Failed to load subjects.') }); }
  }, [batchId, notify]);

  const reloadCandidates = useCallback(async (): Promise<void> => {
    try {
      const res = await axiosInstance.get<{ candidates: MockAdminCandidate[] }>(`/api/mock/batches/${batchId}/candidates`);
      setCandidates(res.data.candidates);
    } catch (e: unknown) { notify({ type: 'error', message: apiError(e, 'Failed to load candidates.') }); }
  }, [batchId, notify]);

  const reloadAll = useCallback(async (): Promise<void> => {
    await Promise.all([reloadReadiness(), reloadPool(), reloadCandidates()]);
  }, [reloadReadiness, reloadPool, reloadCandidates]);

  useEffect((): void => { void reloadAll(); }, [reloadAll]);

  return { readiness, pool, candidates, reloadReadiness, reloadPool, reloadCandidates, reloadAll };
}
