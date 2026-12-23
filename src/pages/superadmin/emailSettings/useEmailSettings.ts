// Load, save and test the email account and message wording.
import { useCallback, useEffect, useState } from 'react';
import axiosInstance from '../../../api/axiosInstance';
import type { EmailAccount, EmailTemplates } from '../../../types/resultEmail';

const msg = (e: unknown, f: string): string => (e as { response?: { data?: { message?: string } } }).response?.data?.message ?? f;

interface Loaded { account: EmailAccount; templates: EmailTemplates; template_defaults: EmailTemplates; placeholders: string[] }

export function useEmailSettings() {
  const [saved, setSaved] = useState<Loaded | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (): Promise<void> => {
    try { setSaved((await axiosInstance.get<Loaded>('/api/superadmin/email-settings')).data); }
    catch (e: unknown) { setError(msg(e, 'Could not load the email settings.')); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const save = async (account: EmailAccount, templates: EmailTemplates): Promise<string | null> => {
    try {
      const r = await axiosInstance.put<{ account: EmailAccount; templates: EmailTemplates }>('/api/superadmin/email-settings', { account, templates });
      setSaved((s) => (s ? { ...s, account: r.data.account, templates: r.data.templates } : s));
      return null;
    } catch (e: unknown) { return msg(e, 'Could not save.'); }
  };

  const test = async (to: string, account: EmailAccount): Promise<{ ok: boolean; text: string }> => {
    try {
      const r = await axiosInstance.post<{ message: string }>('/api/superadmin/email-settings/test', { to, account });
      return { ok: true, text: r.data.message };
    } catch (e: unknown) { return { ok: false, text: msg(e, 'The test email could not be sent.') }; }
  };

  return { saved, error, save, test };
}
