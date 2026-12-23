// ================================================================
//  EMAIL SETTINGS (Super Admin): the account training and JAMB mock
//  results are emailed from, a test email, and the message wording.
// ================================================================

import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle, Loader2, Mail, Save } from 'lucide-react';
import type { EmailAccount, EmailTemplates } from '../../types/resultEmail';
import { useEmailSettings } from './emailSettings/useEmailSettings';
import { AccountCard } from './emailSettings/AccountCard';
import { TestCard } from './emailSettings/TestCard';
import { MessageCard } from './emailSettings/MessageCard';

export default function EmailSettingsPage(): React.JSX.Element {
  const { saved, error, save, test } = useEmailSettings();
  const [account, setAccount] = useState<EmailAccount | null>(null);
  const [templates, setTemplates] = useState<EmailTemplates | null>(null);
  const [busy, setBusy] = useState<boolean>(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (saved && account === null) { setAccount({ ...saved.account, password: '' }); setTemplates(structuredClone(saved.templates)); }
  }, [saved, account]);

  if (error && account === null) return <p className="flex items-center gap-2 text-[#991B1B]"><AlertCircle size={17} />{error}</p>;
  if (!saved || account === null || templates === null) return <div className="h-64 animate-pulse rounded-2xl border border-[#D7F2E0] bg-white" />;

  const changed = JSON.stringify({ ...account, password: '' }) !== JSON.stringify({ ...saved.account, password: '' }) || !!account.password
    || JSON.stringify(templates) !== JSON.stringify(saved.templates);

  const doSave = async (): Promise<void> => {
    setBusy(true);
    const e = await save(account, templates);
    setBusy(false);
    if (e === null) { setAccount((a) => (a ? { ...a, password: '', has_password: a.has_password || !!a.password } : a)); }
    setNote(e === null ? { ok: true, text: 'Saved. Results can now be emailed from the Results tab of each batch.' } : { ok: false, text: e });
  };

  return (
    <div className="max-w-4xl space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-[#0B1F14]"><Mail size={22} /> Email Settings</h1>
        <p className="mt-1 text-base text-[#6B8479]">How training and JAMB mock results are emailed to candidates. Sending is started from the Results tab of each batch.</p>
      </div>
      <AccountCard value={account} onChange={(v) => { setAccount(v); setNote(null); }} />
      <TestCard onTest={(to) => test(to, account)} />
      <MessageCard value={templates} defaults={saved.template_defaults} placeholders={saved.placeholders} onChange={(v) => { setTemplates(v); setNote(null); }} />
      {note && (
        <p className={`flex items-center gap-2 rounded-xl px-4 py-3 text-base ${note.ok ? 'bg-[#E7FBEE] text-[#15803D]' : 'bg-[#FEF2F2] text-[#991B1B]'}`}>
          {note.ok ? <CheckCircle size={17} /> : <AlertCircle size={17} />}{note.text}
        </p>
      )}
      <div className="sticky bottom-0 flex items-center gap-3 rounded-2xl border border-[#D7F2E0] bg-white/95 px-5 py-3 backdrop-blur">
        {changed && <span className="text-sm text-[#92400E]">Unsaved changes</span>}
        <span className="ml-auto" />
        <button type="button" disabled={busy || !changed} onClick={() => void doSave()}
          className="inline-flex items-center gap-2 rounded-xl bg-[#4AE17A] px-6 py-2.5 text-base font-bold text-[#0B1F14] hover:bg-[#22B85C] disabled:opacity-50">
          {busy ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Save
        </button>
      </div>
    </div>
  );
}
