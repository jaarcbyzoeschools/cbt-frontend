// Loads a monitor endpoint now and every 5 seconds while mounted.
import { useCallback, useEffect, useState } from 'react';
import axiosInstance from '../../api/axiosInstance';
import type { MonitorRow } from '../../types/integrity';

export interface MonitorData {
  readonly title       : string;
  readonly switchLimit : number;
  readonly awayLimit   : number;
  readonly rows        : MonitorRow[];
}

interface Raw {
  exam?  : { title: string; switch_limit: number; away_limit?: number };
  batch? : { name: string; switch_limit: number; away_limit?: number };
  rows   : MonitorRow[];
}

const REFRESH_MS = 5000;

export function useLiveMonitor(url: string): { data: MonitorData | null; error: string | null; reload: () => Promise<void> } {
  const [data, setData]   = useState<MonitorData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async (): Promise<void> => {
    try {
      const r = (await axiosInstance.get<Raw>(url)).data;
      setData({
        title      : r.exam?.title ?? r.batch?.name ?? '',
        switchLimit: r.exam?.switch_limit ?? r.batch?.switch_limit ?? 0,
        awayLimit  : r.exam?.away_limit ?? r.batch?.away_limit ?? 0,
        rows       : r.rows,
      });
      setError(null);
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { message?: string } } }).response?.data?.message;
      setError(msg ?? 'Could not reach the server. Retrying…');
    }
  }, [url]);

  useEffect((): (() => void) => {
    void reload();
    const id = window.setInterval((): void => { void reload(); }, REFRESH_MS);
    return (): void => { window.clearInterval(id); };
  }, [reload]);

  return { data, error, reload };
}
