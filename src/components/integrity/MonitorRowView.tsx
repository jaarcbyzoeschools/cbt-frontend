// One candidate on the live monitor.
import React from 'react';
import { EyeOff, Lock, Send, Unlock } from 'lucide-react';
import type { MonitorRow } from '../../types/integrity';
import { formatAway } from './formatAway';

const STATUS: Record<MonitorRow['status'], { label: string; cls: string }> = {
  not_started: { label: 'Not started', cls: 'bg-[#F1F5F9] text-[#64748B] border-[#E2E8F0]' },
  in_progress: { label: 'Writing',     cls: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]' },
  submitted  : { label: 'Submitted',   cls: 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]' },
};

const clock = (s: number | null): string => s === null ? '—' : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

interface Props {
  readonly row     : MonitorRow;
  readonly limit   : number;
  readonly onUnlock: (r: MonitorRow) => void;
  readonly onSubmit: (r: MonitorRow) => void;
}

export function MonitorRowView({ row, limit, onUnlock, onSubmit }: Props): React.JSX.Element {
  const lockLabel = row.lock_reason === 'away' ? `Locked · away ${formatAway(row.longest_away_seconds)}` : 'Locked · switches';
  const st = row.locked ? { label: lockLabel, cls: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FCA5A5]' } : STATUS[row.status];
  const warn = limit > 0 && row.tab_switches > 0;
  return (
    <tr className={row.locked ? 'bg-[#FEF2F2]' : ''}>
      <td className="px-4 py-3">
        <p className="font-semibold text-[#0F172A]">{row.name}</p>
        {row.code && <p className="font-mono text-xs text-[#64748B]">{row.code}</p>}
      </td>
      <td className="px-4 py-3">
        <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-sm font-semibold ${st.cls}`}>
          {row.locked && <Lock size={13} />}{st.label}
        </span>
        {row.away_now && row.status === 'in_progress' && (
          <span className="ml-2 inline-flex items-center gap-1 text-xs font-bold text-[#B45309]"><EyeOff size={12} /> away now {clock(row.trip_seconds)}</span>
        )}
      </td>
      <td className="px-4 py-3 tabular-nums text-[#334155]">{row.status === 'not_started' ? '—' : `${row.answered} / ${row.total}`}</td>
      <td className={`px-4 py-3 tabular-nums font-semibold ${warn ? 'text-[#B91C1C]' : 'text-[#334155]'}`}>
        {row.tab_switches}{limit > 0 && <span className="font-normal text-[#94A3B8]"> / {limit}</span>}
      </td>
      <td className="px-4 py-3 tabular-nums text-[#334155]">
        {row.away_seconds > 0 ? formatAway(row.away_seconds) : '—'}
        {row.longest_away_seconds > 0 && <span className="block text-xs text-[#94A3B8]">longest {formatAway(row.longest_away_seconds)}</span>}
      </td>
      <td className="px-4 py-3 tabular-nums text-[#334155]">{row.fullscreen_exits || '—'}</td>
      <td className="px-4 py-3 tabular-nums text-[#334155]">{row.status === 'in_progress' ? clock(row.seconds_left) : '—'}</td>
      <td className="px-4 py-3 whitespace-nowrap text-right">
        {row.locked && (
          <button type="button" onClick={() => onUnlock(row)}
            className="mr-2 inline-flex items-center gap-1 rounded-lg bg-[#15803D] px-3 py-1.5 text-sm font-bold text-white hover:bg-[#166534]">
            <Unlock size={14} /> Unlock
          </button>
        )}
        {row.status === 'in_progress' && (
          <button type="button" onClick={() => onSubmit(row)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#FCA5A5] px-3 py-1.5 text-sm font-bold text-[#B91C1C] hover:bg-[#FEF2F2]">
            <Send size={14} /> Submit
          </button>
        )}
      </td>
    </tr>
  );
}
