// The school's details shared by every report: name, motto, the line
// and address at the bottom of the page, and the logo.
import { useCallback, useEffect, useState } from 'react';
import axiosInstance from '../../../api/axiosInstance';
import type { SchoolDetails } from '../../../types/reportSettings';

const msg = (e: unknown, f: string): string => (e as { response?: { data?: { message?: string } } }).response?.data?.message ?? f;
const EMPTY: SchoolDetails = { school_name: '', school_motto: '', board_affiliation: '', school_address: '' };

export function useSchoolDetails() {
  const [saved, setSaved]     = useState<SchoolDetails | null>(null);
  const [logoPath, setLogo]   = useState<string | null>(null);
  const [error, setError]     = useState<string | null>(null);

  const load = useCallback(async (): Promise<void> => {
    try {
      const r = await axiosInstance.get<{ settings: Record<string, string | null> }>('/api/superadmin/school-settings');
      const s = r.data.settings;
      setSaved({ ...EMPTY, ...Object.fromEntries(Object.keys(EMPTY).map((k) => [k, s[k] ?? ''])) } as SchoolDetails);
      setLogo(s.school_logo_path ?? null);
    } catch (e: unknown) { setError(msg(e, 'Could not load the school details.')); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  /** Returns an error message, or null when saved. */
  const save = async (v: SchoolDetails): Promise<string | null> => {
    try {
      await axiosInstance.put('/api/superadmin/school-settings', v);
      setSaved(v);
      return null;
    } catch (e: unknown) { return msg(e, 'Could not save the school details.'); }
  };

  /** The logo is replaced straight away (it is a file). */
  const uploadLogo = async (f: File): Promise<string | null> => {
    try {
      const fd = new FormData();
      fd.append('logo', f);
      const r = await axiosInstance.post<{ logo_path: string }>('/api/media/school-logo', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setLogo(r.data.logo_path);
      return null;
    } catch (e: unknown) { return msg(e, 'Could not upload the logo.'); }
  };

  return { saved, logoPath, error, save, uploadLogo };
}
