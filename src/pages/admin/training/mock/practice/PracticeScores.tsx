// Who practised and how they did, best first.
import React from 'react';
import { RefreshCw } from 'lucide-react';
import type { PracticeOverview } from '../../../../../types/practice';
import { iconBtn } from '../../trainingUi';
import { formatDate } from '../../trainingHelpers';

/** 'YYYY-MM-DD HH:MI' -> "29 Dec 2026, 11:40 am" */
function when(at: string): string {
  const [h, m] = at.slice(11, 16).split(':').map(Number);
  return `${formatDate(at)}, ${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
}

const tone = (p: number | null): string =>
  p === null ? 'text-[#6B8479]' : p >= 70 ? 'text-[#15803D]' : p >= 50 ? 'text-[#92400E]' : 'text-[#B91C1C]';

export function PracticeScores({ d, onRefresh }: { readonly d: PracticeOverview; readonly onRefresh: () => void }): React.JSX.Element {
  const { summary } = d;
  return (
    <div className="bg-white border border-[#D7F2E0] rounded-2xl overflow-hidden">
      <div className="px-5 py-3 border-b border-[#D7F2E0] flex flex-wrap items-center gap-3">
        <p className="text-[#0B1F14] text-base font-bold flex-1">Who did well</p>
        <p className="text-[#3D5347] text-sm">
          {summary.practised} of {summary.candidates} practised
          {summary.average_best !== null && <> · average best <b>{summary.average_best}%</b></>}
        </p>
        <button type="button" className={iconBtn} title="Refresh" aria-label="Refresh" onClick={onRefresh}><RefreshCw size={16} /></button>
      </div>
      {d.candidates.length === 0 ? (
        <p className="px-5 py-8 text-center text-[#6B8479]">No candidates in this batch yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-base">
            <thead>
              <tr className="text-left text-sm text-[#6B8479] bg-[#F4FBF6]">
                <th className="px-5 py-2.5 font-semibold">Name</th><th className="px-3 py-2.5 font-semibold">PIN</th>
                <th className="px-3 py-2.5 font-semibold text-right">Tries</th><th className="px-3 py-2.5 font-semibold text-right">Best</th>
                <th className="px-3 py-2.5 font-semibold text-right">Last</th><th className="px-5 py-2.5 font-semibold">Last tried</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF5F0]">
              {d.candidates.map((c) => (
                <tr key={c.id}>
                  <td className="px-5 py-2.5 font-semibold text-[#0B1F14]">
                    {c.full_name}
                    {c.practising && <span className="ml-2 text-xs font-semibold text-[#1D4ED8] bg-[#EFF6FF] border border-[#BFDBFE] rounded-full px-2 py-0.5">Practising now</span>}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-sm text-[#3D5347]">{c.login_pin}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{c.attempts}</td>
                  <td className={`px-3 py-2.5 text-right tabular-nums font-bold ${tone(c.best_percent)}`}>{c.best_percent === null ? '—' : `${c.best_percent}%`}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-[#3D5347]">{c.last_correct === null ? '—' : `${c.last_correct}/${c.last_total}`}</td>
                  <td className="px-5 py-2.5 text-sm text-[#6B8479]">{c.last_at === null ? 'Not yet' : when(c.last_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
