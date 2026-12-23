// Load, save and preview Report Settings.
import { useCallback, useEffect, useState } from 'react';
import axiosInstance from '../../../api/axiosInstance';
import type { AllReportSettings, ReportKind, SchoolDetails } from '../../../types/reportSettings';

const msg = (e: unknown, fallback: string): string =>
  (e as { response?: { data?: { message?: string } } }).response?.data?.message ?? fallback;

export function useReportSettings() {
  const [saved, setSaved]       = useState<AllReportSettings | null>(null);
  const [defaults, setDefaults] = useState<AllReportSettings | null>(null);
  const [error, setError]       = useState<string | null>(null);

  const load = useCallback(async (): Promise<void> => {
    try {
      const r = await axiosInstance.get<{ settings: AllReportSettings; defaults: AllReportSettings }>('/api/superadmin/report-settings');
      setSaved(r.data.settings); setDefaults(r.data.defaults); setError(null);
    } catch (e: unknown) { setError(msg(e, 'Could not load report settings.')); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  /** Returns an error message, or null when saved. */
  const save = async <K extends ReportKind>(kind: K, value: AllReportSettings[K]): Promise<string | null> => {
    try {
      const r = await axiosInstance.put<{ settings: AllReportSettings[K] }>(`/api/superadmin/report-settings/${kind}`, { settings: value });
      setSaved((s) => (s ? { ...s, [kind]: r.data.settings } : s));
      return null;
    } catch (e: unknown) { return msg(e, 'Could not save.'); }
  };

  /** Opens a sample PDF drawn with the settings on screen. */
  const preview = async <K extends ReportKind>(kind: K, value: AllReportSettings[K], school?: SchoolDetails): Promise<string | null> => {
    const tab = window.open('', '_blank');
    try {
      const r = await axiosInstance.post(`/api/superadmin/report-settings/${kind}/preview`, { settings: value, school }, { responseType: 'blob' });
      const url = URL.createObjectURL(r.data as Blob);
      if (tab) tab.location.href = url; else window.location.href = url;
      return null;
    } catch (e: unknown) {
      tab?.close();
      const data = (e as { response?: { data?: Blob } }).response?.data;
      if (data instanceof Blob) {
        try { return (JSON.parse(await data.text()) as { message?: string }).message ?? 'Could not draw the sample.'; } catch { /* not JSON */ }
      }
      return 'Could not draw the sample.';
    }
  };

  return { saved, defaults, error, save, preview };
}
