// Load a batch's email list; refresh every few seconds while emails are going out.
import { useCallback, useEffect, useState } from 'react';
import axiosInstance from '../../../../api/axiosInstance';
import type { BatchEmails, EmailKind } from '../../../../types/resultEmail';
import { apiError } from '../trainingHelpers';

export function useBatchEmails(batchId: number, kind: EmailKind = 'result') {
  const [data, setData] = useState<BatchEmails | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (): Promise<void> => {
    try {
      const r = await axiosInstance.get<BatchEmails>(`/api/result-emails/batches/${batchId}`, { params: { kind } });
      setData(r.data); setError(null);
    } catch (e: unknown) { setError(apiError(e, 'Could not load the email list.')); }
  }, [batchId, kind]);
  useEffect(() => { void load(); }, [load]);

  const busy = (data?.summary.waiting ?? 0) > 0;
  useEffect(() => {
    if (!busy) return undefined;
    const t = setInterval(() => { void load(); }, 5000);
    return () => clearInterval(t);
  }, [busy, load]);

  /** ids: these candidates; none: everyone not yet sent. Returns the message. */
  const send = async (ids?: number[]): Promise<{ ok: boolean; message: string }> => {
    try {
      const r = await axiosInstance.post<{ message: string }>(`/api/result-emails/batches/${batchId}/send`, ids ? { candidate_ids: ids, kind } : { kind });
      await load();
      return { ok: true, message: r.data.message };
    } catch (e: unknown) { return { ok: false, message: apiError(e, 'Could not start sending.') }; }
  };

  return { data, error, reload: load, send };
}
