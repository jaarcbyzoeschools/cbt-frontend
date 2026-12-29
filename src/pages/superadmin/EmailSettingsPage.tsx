// ================================================================
//  EMAIL SETTINGS (Super Admin): the accounts training and JAMB mock
//  results are emailed from (one main), a test email, and the wording.
// ================================================================

import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle, Loader2, Mail, Save } from 'lucide-react';
import type { EmailAccount, EmailTemplates } from '../../types/resultEmail';
import { useEmailSettings } from './emailSettings/useEmailSettings';
import { AccountCard } from './emailSettings/AccountCard';
import { AccountTabs } from './emailSettings/AccountTabs';
import { TestCard } from './emailSettings/TestCard';
import { MessageCard } from './emailSettings/MessageCard';

const BLANK: EmailAccount = {
  label: '', is_default: false, host: '', port: 465, secure: true, user: '', password: '', from_name: '', from_email: '', daily_limit: 450,
};
// What can be compared to spot unsaved changes (no passwords or status flags).
const strip = (list: EmailAccount[]): string => JSON.stringify(list.map((a) => {
  const rest: Partial<EmailAccount> = { ...a };
  delete rest.password; delete rest.has_password; delete rest.password_unreadable; delete rest.ready;
  return rest;
}));

export default function EmailSettingsPage(): React.JSX.Element {
  const { saved, error, save, test } = useEmailSettings();
  const [accounts, setAccounts] = useState<EmailAccount[] | null>(null);
  const [current, setCurrent] = useState<number>(0);
  const [templates, setTemplates] = useState<EmailTemplates | null>(null);
  const [busy, setBusy] = useState<boolean>(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (saved && accounts === null) {
      setAccounts(saved.accounts.length > 0 ? saved.accounts.map((a) => ({ ...a, password: '' })) : [{ ...BLANK, label: 'Main account', is_default: true }]);
      setTemplates(structuredClone(saved.templates));
    }
  }, [saved, accounts]);

  if (error && accounts === null) return <p className="flex items-center gap-2 text-[#991B1B]"><AlertCircle size={17} />{error}</p>;
  if (!saved || accounts === null || templates === null) return <div className="h-64 animate-pulse rounded-2xl border border-[#D7F2E0] bg-white" />;

  const account = accounts[Math.min(current, accounts.length - 1)];
  const changed = strip(accounts) !== strip(saved.accounts) || accounts.some((a) => !!a.password)
    || JSON.stringify(templates) !== JSON.stringify(saved.templates);

  // One main account: ticking one unticks the others; the only main can't be unticked.
  const update = (v: EmailAccount): void => {
    setNote(null);
    setAccounts(accounts.map((a, i) => {
      if (i === current) return v.is_default || accounts.some((x, j) => j !== i && x.is_default) ? v : { ...v, is_default: true };
      return v.is_default ? { ...a, is_default: false } : a;
    }));
  };
  const add = (): void => { setAccounts([...accounts, { ...BLANK }]); setCurrent(accounts.length); setNote(null); };
  const remove = (): void => {
    const gone = account;
    if (!window.confirm(`Remove "${gone.label || 'this account'}"? Batches that send from it will send from the main account instead.`)) return;
    const rest = accounts.filter((_, i) => i !== current);
    if (gone.is_default && rest.length > 0) rest[0] = { ...rest[0], is_default: true };
    setAccounts(rest); setCurrent(0); setNote(null);
  };

  const doSave = async (): Promise<void> => {
    setBusy(true);
    const e = await save(accounts, templates);
    setBusy(false);
    if (e === null) setAccounts(null);   // reload what the server saved (new ids, "Saved" passwords)
    setNote(e === null ? { ok: true, text: 'Saved. Choose which account each batch sends from on its Results tab (the main account if you don\'t).' } : { ok: false, text: e });
  };

  return (
    <div className="max-w-4xl space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-[#0B1F14]"><Mail size={22} /> Email Settings</h1>
        <p className="mt-1 text-base text-[#6B8479]">How training and JAMB mock results are emailed to candidates. Sending is started from the Results tab of each batch.</p>
      </div>
      <AccountCard value={account} onChange={update}
        header={<AccountTabs accounts={accounts} current={current} onPick={(i) => setCurrent(i)} onAdd={add} onRemove={remove} />} />
      <TestCard key={current} label={account.label} onTest={(to) => test(to, account)} />
      <MessageCard value={templates} defaults={saved.template_defaults} placeholders={saved.placeholders} schedulePlaceholders={saved.schedule_placeholders} onChange={(v) => { setTemplates(v); setNote(null); }} />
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
