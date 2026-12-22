// ================================================================
//  Live monitor for the invigilator: who is writing, who left the
//  exam and for how long, who is locked. Refreshes every 5 s.
//  Unlock lets a locked candidate continue; Submit marks the answers
//  saved so far and ends their exam.
// ================================================================

import React, { useState } from 'react';
import { AlertCircle, Lock, Radio } from 'lucide-react';
import axiosInstance from '../../api/axiosInstance';
import type { MonitorRow } from '../../types/integrity';
import { ConfirmBox } from './ConfirmBox';
import { MonitorRowView } from './MonitorRowView';
import { useLiveMonitor } from './useLiveMonitor';
import { lockAfterText } from './lockRules';

interface Props {
  readonly url      : string;                          // GET rows
  readonly unlockUrl: (ref: number) => string;          // POST
  readonly submitUrl: (ref: number) => string;          // POST
  readonly note?    : string;
}

type Pending = { kind: 'unlock' | 'submit'; row: MonitorRow };

export function LiveMonitor({ url, unlockUrl, submitUrl, note }: Props): React.JSX.Element {
  const { data, error, reload } = useLiveMonitor(url);
  const [pending, setPending] = useState<Pending | null>(null);
  const [busy, setBusy] = useState<boolean>(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const act = async (): Promise<void> => {
    if (pending === null) return;
    setBusy(true); setActionError(null);
    try {
      await axiosInstance.post(pending.kind === 'unlock' ? unlockUrl(pending.row.ref) : submitUrl(pending.row.ref));
      await reload();
    } catch (e: unknown) {
      setActionError((e as { response?: { data?: { message?: string } } }).response?.data?.message ?? 'That did not work. Try again.');
    } finally { setBusy(false); setPending(null); }
  };

  const rows = data?.rows ?? [];
  const locked = rows.filter((r) => r.locked).length;
  const writing = rows.filter((r) => r.status === 'in_progress').length;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#15803D]"><Radio size={14} className="animate-pulse" /> Live · updates every 5 s</span>
        <span className="text-[#475569]">{writing} writing</span>
        {locked > 0 && <span className="inline-flex items-center gap-1 font-bold text-[#B91C1C]"><Lock size={13} /> {locked} locked</span>}
        <span className="text-[#475569]">Lock after: {data ? lockAfterText(data.switchLimit, data.awayLimit) : '…'}</span>
      </div>
      {note && <p className="text-sm text-[#64748B]">{note}</p>}
      {(error ?? actionError) && <p className="flex items-center gap-2 text-sm text-[#B91C1C]"><AlertCircle size={15} />{actionError ?? error}</p>}

      <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-white">
        <table className="w-full text-left text-base">
          <thead>
            <tr className="border-b border-[#E2E8F0] text-sm text-[#64748B]">
              <th className="px-4 py-3 font-semibold">Candidate</th><th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Answered</th><th className="px-4 py-3 font-semibold">Left exam</th>
              <th className="px-4 py-3 font-semibold">Time away</th><th className="px-4 py-3 font-semibold">Left full screen</th>
              <th className="px-4 py-3 font-semibold">Time left</th><th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1F5F9]">
            {rows.map((r) => (
              <MonitorRowView key={r.ref} row={r} limit={data?.switchLimit ?? 0}
                onUnlock={(row) => setPending({ kind: 'unlock', row })}
                onSubmit={(row) => setPending({ kind: 'submit', row })} />
            ))}
            {data !== null && rows.length === 0 && (
              <tr><td colSpan={8} className="px-4 py-10 text-center text-[#64748B]">Nobody has started yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {pending !== null && (
        <ConfirmBox busy={busy} onNo={() => setPending(null)} onYes={() => void act()}
          {...(pending.kind === 'unlock'
            ? { title: `Unlock ${pending.row.name}?`, yes: 'Unlock',
                message: 'They can continue where they stopped. The clock has kept running. If they leave the exam again, it locks again straight away.' }
            : { title: `Submit ${pending.row.name}'s exam?`, yes: 'Submit now', danger: true,
                message: `Their exam ends now and the ${pending.row.answered} answer(s) saved so far are marked. This can't be undone.` })} />
      )}
    </div>
  );
}
