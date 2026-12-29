// Loads and changes a mock's practice round (staff).
import { useCallback, useEffect, useState } from 'react';
import axiosInstance from '../../../../../api/axiosInstance';
import type { PracticeOverview } from '../../../../../types/practice';
import { type Toast } from '../../trainingUi';
import { apiError } from '../../trainingHelpers';

export function usePracticeAdmin(batchId: number, notify: (t: Toast) => void) {
  const url = `/api/mock/batches/${batchId}/practice`;
  const [data, setData] = useState<PracticeOverview | null>(null);
  const [busy, setBusy] = useState<boolean>(false);

  const reload = useCallback(async (): Promise<void> => {
    try {
      const res = await axiosInstance.get<PracticeOverview>(url);
      setData(res.data);
    } catch (e: unknown) { notify({ type: 'error', message: apiError(e, 'Could not load the practice round.') }); }
  }, [url, notify]);

  useEffect((): void => { void reload(); }, [reload]);

  /** Sends a change; returns true when it worked. */
  const send = useCallback(async (method: 'post' | 'patch' | 'delete', body: object | undefined, done: string, path = ''): Promise<boolean> => {
    setBusy(true);
    try {
      const res = method === 'delete'
        ? await axiosInstance.delete<PracticeOverview>(url + path)
        : await axiosInstance[method]<PracticeOverview>(url + path, body);
      setData(res.data);
      notify({ type: 'success', message: done });
      return true;
    } catch (e: unknown) {
      notify({ type: 'error', message: apiError(e, 'Could not save the practice round.') });
      return false;
    } finally { setBusy(false); }
  }, [url, notify]);

  return { data, busy, reload, send };
}

export type PracticeAdmin = ReturnType<typeof usePracticeAdmin>;
