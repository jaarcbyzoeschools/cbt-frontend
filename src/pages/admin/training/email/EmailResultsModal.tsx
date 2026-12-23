// Email every candidate their Statement of Result, and see who has it.
import React, { useMemo, useState } from 'react';
import { AlertCircle, Loader2, Mail, RefreshCw, Send } from 'lucide-react';
import { useAuth } from '../../../../context/AuthContext';
import { Modal, primaryBtn, secondaryBtn, type Toast } from '../trainingUi';
import type { EmailRow, EmailState } from '../../../../types/resultEmail';
import { useBatchEmails } from './useBatchEmails';
import { EmailStateChip } from './EmailStateChip';

interface Props {
  readonly batchId: number;
  readonly onClose: () => void;
  readonly notify : (t: Toast) => void;
}

const FILTERS: { key: 'all' | EmailState; label: string }[] = [
  { key: 'all', label: 'Everyone' }, { key: 'ready', label: 'Not sent yet' }, { key: 'waiting', label: 'Waiting' },
  { key: 'sent', label: 'Sent' }, { key: 'failed', label: 'Failed' }, { key: 'no_email', label: 'No email' },
];

const when = (d: string | null): string => (d ? new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');

function Row({ r, busy, onSend }: { readonly r: EmailRow; readonly busy: boolean; readonly onSend: () => void }): React.JSX.Element {
  const note = r.state === 'sent' ? `Sent ${when(r.sent_at)}${r.sent_to && r.sent_to !== r.email ? ` to ${r.sent_to}` : ''}`
    : (r.state === 'waiting' || r.state === 'failed') ? r.last_error ?? (r.state === 'waiting' ? 'In the outbox.' : '')
    : r.state === 'no_email' ? 'Add an email address to this candidate to send it.'
    : '';
  return (
    <li className="flex flex-wrap items-center gap-3 px-4 py-2.5">
      <div className="min-w-[12rem] flex-1">
        <p className="text-base font-semibold text-[#0B1F14]">{r.full_name} <span className="font-mono text-xs font-normal text-[#6B8479]">{r.login_pin}</span></p>
        <p className="text-sm text-[#6B8479]">{r.email ?? 'No email'}{r.score ? ` · ${r.score}` : ''}</p>
        {note && <p className={`text-sm ${r.state === 'failed' ? 'text-[#991B1B]' : r.state === 'waiting' && r.last_error ? 'text-[#92400E]' : 'text-[#6B8479]'}`}>{note}</p>}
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

export function EmailResultsModal({ batchId, onClose, notify }: Props): React.JSX.Element {
  const { role } = useAuth();
  const { data, error, reload, send } = useBatchEmails(batchId);
  const [filter, setFilter] = useState<'all' | EmailState>('all');
  const [busy, setBusy] = useState<boolean>(false);

  const rows = useMemo(() => (data?.rows ?? []).filter((r) => filter === 'all'
    || r.state === filter || (filter === 'waiting' && r.state === 'sending')), [data, filter]);
  const s = data?.summary;
  const toSend = (s?.ready ?? 0) + (s?.failed ?? 0);

  const go = async (ids?: number[]): Promise<void> => {
    setBusy(true);
    const r = await send(ids);
    setBusy(false);
    notify({ type: r.ok ? 'success' : 'error', message: r.message });
  };

  return (
    <Modal title="Email results to candidates" onClose={onClose} wide>
      <div className="space-y-4">
        {error && <p className="flex items-center gap-2 text-[#991B1B]"><AlertCircle size={16} />{error}</p>}
        {data === null && !error && <div className="h-40 animate-pulse rounded-xl bg-[#F4FBF6]" />}
        {data !== null && (
          <>
            <p className="text-base text-[#3D5347]">
              Each candidate gets their Statement of Result as a PDF. Emails go out in the background, so you can close this window.
              If the internet is down, they wait and go out when it is back.
            </p>

            {!data.released && (
              <p className="rounded-xl border border-[#FCD34D] bg-[#FFFBEB] px-4 py-3 text-[#92400E]">Release the results first. Until then statements are marked PROVISIONAL.</p>
            )}
            {data.released && !data.email_ready && (
              <p className="rounded-xl border border-[#FCD34D] bg-[#FFFBEB] px-4 py-3 text-[#92400E]">
                Email is not set up yet. {role === 'super_admin' ? 'Set it up in Email Settings (School Setup in the menu).' : 'Ask a Super Admin to set it up in Email Settings.'}
              </p>
            )}

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {[['Sent', s!.sent, 'text-[#15803D]'], ['Waiting', s!.waiting, 'text-[#0369A1]'], ['Failed', s!.failed, 'text-[#991B1B]'],
                ['Not sent yet', s!.ready, 'text-[#0B1F14]'], ['No email', s!.no_email, 'text-[#92400E]']].map(([label, n, cls]) => (
                <div key={label as string} className="rounded-xl border border-[#D7F2E0] bg-[#F8FCF9] px-3 py-2">
                  <p className="text-xs text-[#6B8479]">{label}</p>
                  <p className={`text-xl font-bold ${cls as string}`}>{n as number}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button type="button" className={primaryBtn} disabled={busy || !data.released || !data.email_ready || toSend === 0}
                onClick={() => void go()}>
                {busy ? <Loader2 size={16} className="animate-spin" /> : <Mail size={16} />}
                {toSend === 0 ? 'Everyone with an email has been sent' : `Email ${toSend} candidate${toSend > 1 ? 's' : ''} not sent yet`}
              </button>
              <button type="button" className={secondaryBtn} onClick={() => void reload()}><RefreshCw size={16} /> Refresh</button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {FILTERS.map((f) => (
                <button key={f.key} type="button" onClick={() => setFilter(f.key)}
                  className={`rounded-full border px-3 py-1 text-sm font-semibold ${filter === f.key ? 'border-[#4AE17A] bg-[#E7FBEE] text-[#15803D]' : 'border-[#D7F2E0] bg-white text-[#3D5347]'}`}>
                  {f.label}
                </button>
              ))}
            </div>

            <ul className="max-h-[45vh] divide-y divide-[#EEF7F1] overflow-y-auto rounded-xl border border-[#D7F2E0]">
              {rows.length === 0 && <li className="px-4 py-6 text-center text-[#6B8479]">Nobody here.</li>}
              {rows.map((r) => (
                <Row key={r.candidate_id} r={r} busy={busy || !data.released || !data.email_ready} onSend={() => void go([r.candidate_id])} />
              ))}
            </ul>
          </>
        )}
      </div>
    </Modal>
  );
}
