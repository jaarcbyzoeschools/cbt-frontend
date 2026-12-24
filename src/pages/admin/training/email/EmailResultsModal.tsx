// Email every candidate their Statement of Result, and see who has it.
import React, { useMemo, useState } from 'react';
import { AlertCircle, Loader2, Mail, RefreshCw, Send } from 'lucide-react';
import { useAuth } from '../../../../context/AuthContext';
import { Modal, primaryBtn, secondaryBtn, type Toast } from '../trainingUi';
import type { EmailKind, EmailRow, EmailState } from '../../../../types/resultEmail';
import { useBatchEmails } from './useBatchEmails';
import { EmailStateChip } from './EmailStateChip';
import { SendFromPicker } from './SendFromPicker';

interface Props {
  readonly batchId: number;
  readonly kind?  : EmailKind;     // 'result' (default) or 'schedule' (exam date)
  readonly onClose: () => void;
  readonly notify : (t: Toast) => void;
}

const FILTERS: { key: 'all' | EmailState; label: string }[] = [
  { key: 'all', label: 'Everyone' }, { key: 'ready', label: 'Not sent yet' }, { key: 'waiting', label: 'Waiting' },
  { key: 'sent', label: 'Sent' }, { key: 'outdated', label: 'Old date sent' }, { key: 'failed', label: 'Failed' }, { key: 'no_email', label: 'No email' },
];

const when = (d: string | null): string => (d ? new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');

const tickable = (r: EmailRow): boolean => r.can_send && r.state !== 'waiting' && r.state !== 'sending';
const REMINDER: Record<string, string> = { sent: 'Reminder sent', waiting: 'Reminder waiting', sending: 'Reminder waiting', failed: 'Reminder failed' };

function Row({ r, busy, onSend, ticked, onTick }: {
  readonly r: EmailRow; readonly busy: boolean; readonly onSend: () => void; readonly ticked: boolean; readonly onTick: () => void;
}): React.JSX.Element {
  const note = r.state === 'sent' ? `Sent ${when(r.sent_at)}${r.sent_to && r.sent_to !== r.email ? ` to ${r.sent_to}` : ''}`
    : (r.state === 'waiting' || r.state === 'failed') ? r.last_error ?? (r.state === 'waiting' ? 'In the outbox.' : '')
    : r.state === 'outdated' ? `Told an earlier date or venue (${when(r.sent_at)}). Send again with the new one.`
    : r.state === 'no_email' ? 'Add an email address to this candidate to send it.'
    : '';
  return (
    <li className="flex flex-wrap items-center gap-3 px-4 py-2.5">
      <input type="checkbox" aria-label={`Tick ${r.full_name}`} className="h-5 w-5 accent-[#16A34A]"
        disabled={!tickable(r)} checked={ticked} onChange={onTick} />
      <div className="min-w-[12rem] flex-1">
        <p className="text-base font-semibold text-[#0B1F14]">{r.full_name} <span className="font-mono text-xs font-normal text-[#6B8479]">{r.login_pin}</span></p>
        <p className="text-sm text-[#6B8479]">{r.email ?? 'No email'}{r.score ? ` · ${r.score}` : ''}</p>
        {note && <p className={`text-sm ${r.state === 'failed' ? 'text-[#991B1B]' : (r.state === 'waiting' && r.last_error) || r.state === 'outdated' ? 'text-[#92400E]' : 'text-[#6B8479]'}`}>{note}</p>}
        {r.reminder && <p className={`text-xs ${r.reminder === 'failed' ? 'text-[#991B1B]' : 'text-[#0369A1]'}`}>{REMINDER[r.reminder]}{r.reminder_at ? ` ${when(r.reminder_at)}` : ''}</p>}
      </div>
      <EmailStateChip state={r.state} />
      {r.can_send && !['waiting', 'sending'].includes(r.state) && (
        <button type="button" disabled={busy} onClick={onSend}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D7F2E0] bg-white px-3 py-1.5 text-sm font-semibold text-[#15803D] hover:border-[#4AE17A] disabled:opacity-50">
          <Send size={13} /> {r.state === 'ready' ? 'Send' : 'Send again'}
        </button>
      )}
    </li>
  );
}

export function EmailResultsModal({ batchId, kind = 'result', onClose, notify }: Props): React.JSX.Element {
  const isDate = kind === 'schedule';
  const { role } = useAuth();
  const { data, error, reload, send } = useBatchEmails(batchId, kind);
  const [filter, setFilter] = useState<'all' | EmailState>('all');
  const [busy, setBusy] = useState<boolean>(false);
  const [ticked, setTicked] = useState<Set<number>>(new Set());

  const rows = useMemo(() => (data?.rows ?? []).filter((r) => filter === 'all'
    || r.state === filter || (filter === 'waiting' && r.state === 'sending')), [data, filter]);
  const s = data?.summary;
  const toSend = (s?.ready ?? 0) + (s?.failed ?? 0) + (isDate ? (s?.outdated ?? 0) : 0);
  const blocked = !data || (isDate ? !data.exam.date : !data.released) || !data.email_ready;

  const shownTickable = rows.filter(tickable);
  const allTicked = shownTickable.length > 0 && shownTickable.every((r) => ticked.has(r.candidate_id));
  const tick = (id: number): void => setTicked((t) => { const n = new Set(t); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const tickAll = (): void => setTicked((t) => { const n = new Set(t); for (const r of shownTickable) { if (allTicked) n.delete(r.candidate_id); else n.add(r.candidate_id); } return n; });

  const go = async (ids?: number[]): Promise<void> => {
    setBusy(true);
    const r = await send(ids);
    setBusy(false);
    if (r.ok && ids) setTicked((t) => { const n = new Set(t); for (const id of ids) n.delete(id); return n; });
    notify({ type: r.ok ? 'success' : 'error', message: r.message });
  };

  return (
    <Modal title={isDate ? 'Email exam date to candidates' : 'Email results to candidates'} onClose={onClose} wide>
      <div className="space-y-4">
        {error && <p className="flex items-center gap-2 text-[#991B1B]"><AlertCircle size={16} />{error}</p>}
        {data === null && !error && <div className="h-40 animate-pulse rounded-xl bg-[#F4FBF6]" />}
        {data !== null && (
          <>
            {isDate ? (
              <p className="text-base text-[#3D5347]">
                Each candidate gets the exam date{data.exam.date ? ` (${data.exam.date_text}${data.exam.time_text ? `, ${data.exam.time_text}` : ''}${data.exam.venue ? `, ${data.exam.venue}` : ''})` : ''} and their login PIN.
                {data.exam.reminders_on ? ' A reminder also goes out automatically the day before.' : ' Day-before reminders are off for this batch.'} You can close this window while emails go out.
              </p>
            ) : (
              <p className="text-base text-[#3D5347]">
                Each candidate gets their Statement of Result as a PDF. Emails go out in the background, so you can close this window.
                If the internet is down, they wait and go out when it is back.
              </p>
            )}

            <SendFromPicker batchId={batchId} data={data} onSaved={reload} notify={notify} />

            {isDate && !data.exam.date && (
              <p className="rounded-xl border border-[#FCD34D] bg-[#FFFBEB] px-4 py-3 text-[#92400E]">Set the exam date first (Set exam date on the batch page).</p>
            )}
            {!isDate && !data.released && (
              <p className="rounded-xl border border-[#FCD34D] bg-[#FFFBEB] px-4 py-3 text-[#92400E]">Release the results first. Until then statements are marked PROVISIONAL.</p>
            )}
            {data.released && data.password_unreadable && (
              <p className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-[#991B1B]">
                The saved password of {data.account_label || 'this account'} can't be read on this computer. {role === 'super_admin' ? 'Enter it again in Email Settings.' : 'Ask a Super Admin to enter it again in Email Settings.'}
              </p>
            )}
            {data.released && !data.email_ready && !data.password_unreadable && (
              <p className="rounded-xl border border-[#FCD34D] bg-[#FFFBEB] px-4 py-3 text-[#92400E]">
                {data.accounts.length === 0 ? 'Email is not set up yet.' : `${data.account_label} is not fully set up.`} {role === 'super_admin' ? 'Set it up in Email Settings (School Setup in the menu).' : 'Ask a Super Admin to set it up in Email Settings.'}
              </p>
            )}

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {[['Sent', s!.sent, 'text-[#15803D]'], ['Waiting', s!.waiting, 'text-[#0369A1]'], ['Failed', s!.failed, 'text-[#991B1B]'],
                ['Not sent yet', s!.ready, 'text-[#0B1F14]'], isDate ? ['Old date sent', s!.outdated, 'text-[#92400E]'] : ['No email', s!.no_email, 'text-[#92400E]']].map(([label, n, cls]) => (
                <div key={label as string} className="rounded-xl border border-[#D7F2E0] bg-[#F8FCF9] px-3 py-2">
                  <p className="text-xs text-[#6B8479]">{label}</p>
                  <p className={`text-xl font-bold ${cls as string}`}>{n as number}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button type="button" className={primaryBtn} disabled={busy || blocked || toSend === 0}
                onClick={() => void go()}>
                {busy ? <Loader2 size={16} className="animate-spin" /> : <Mail size={16} />}
                {toSend === 0 ? 'Everyone with an email has been sent' : `Email ${toSend} candidate${toSend > 1 ? 's' : ''} not sent yet${isDate && (s?.outdated ?? 0) > 0 ? ' or told an old date' : ''}`}
              </button>
              <button type="button" className={secondaryBtn} disabled={busy || blocked || ticked.size === 0}
                onClick={() => void go([...ticked])}>
                <Send size={16} /> Email {ticked.size} ticked
              </button>
              <button type="button" className={secondaryBtn} onClick={() => void reload()}><RefreshCw size={16} /> Refresh</button>
            </div>
            {(data.daily_limit ?? 0) > 0 && (
              <p className="text-sm text-[#6B8479]">{data.account_label} sends at most {data.daily_limit} emails in any 24 hours. Any more wait and go out by themselves the next day.</p>
            )}

            <div className="flex flex-wrap items-center gap-1.5">
              <button type="button" onClick={tickAll} disabled={shownTickable.length === 0}
                className="mr-2 rounded-lg border border-[#D7F2E0] bg-white px-3 py-1 text-sm font-semibold text-[#3D5347] hover:border-[#4AE17A] disabled:opacity-50">
                {allTicked ? 'Untick all shown' : 'Tick all shown'}
              </button>
              {FILTERS.filter((f) => isDate || f.key !== 'outdated').map((f) => (
                <button key={f.key} type="button" onClick={() => setFilter(f.key)}
                  className={`rounded-full border px-3 py-1 text-sm font-semibold ${filter === f.key ? 'border-[#4AE17A] bg-[#E7FBEE] text-[#15803D]' : 'border-[#D7F2E0] bg-white text-[#3D5347]'}`}>
                  {f.label}
                </button>
              ))}
            </div>

            <ul className="max-h-[45vh] divide-y divide-[#EEF7F1] overflow-y-auto rounded-xl border border-[#D7F2E0]">
              {rows.length === 0 && <li className="px-4 py-6 text-center text-[#6B8479]">Nobody here.</li>}
              {rows.map((r) => (
                <Row key={r.candidate_id} r={r} busy={busy || blocked} onSend={() => void go([r.candidate_id])}
                  ticked={ticked.has(r.candidate_id)} onTick={() => tick(r.candidate_id)} />
              ))}
            </ul>
          </>
        )}
      </div>
    </Modal>
  );
}
