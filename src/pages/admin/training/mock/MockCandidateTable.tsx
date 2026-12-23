// The candidate list: PIN, subjects, status, and per-candidate actions.
import React from 'react';
import { BookOpen, Pencil, RotateCcw } from 'lucide-react';
import type { MockAdminCandidate, MockSittingStatus } from '../../../../types/mock';
import { iconBtn } from '../trainingUi';
import { resetBlockedBecause } from '../../../../components/resets/resetRules';

const STATUS: Record<MockSittingStatus, { label: string; cls: string }> = {
  not_started: { label: 'Not started', cls: 'bg-[#F4FBF6] border-[#D7F2E0] text-[#6B8479]' },
  in_progress: { label: 'Writing',     cls: 'bg-[#EFF6FF] border-[#BAE6FD] text-[#0369A1]' },
  locked     : { label: 'Locked',      cls: 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]' },
  submitted  : { label: 'Submitted',   cls: 'bg-[#E7FBEE] border-[#86EFAC] text-[#15803D]' },
};

interface Props {
  readonly rows     : readonly MockAdminCandidate[];
  readonly onEdit    : (c: MockAdminCandidate) => void;
  readonly onSubjects: (c: MockAdminCandidate) => void;
  readonly onReset   : (c: MockAdminCandidate) => void;
}

export function MockCandidateTable({ rows, onEdit, onSubjects, onReset }: Props): React.JSX.Element {
  return (
    <div className="bg-white border border-[#D7F2E0] rounded-2xl overflow-x-auto">
      <table className="w-full text-left text-base">
        <thead>
          <tr className="text-[#6B8479] text-sm border-b border-[#D7F2E0]">
            <th className="px-4 py-3 font-semibold">Name</th>
            <th className="px-4 py-3 font-semibold">PIN</th>
            <th className="px-4 py-3 font-semibold">Subjects</th>
            <th className="px-4 py-3 font-semibold">Status</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-[#D7F2E0]">
          {rows.map((c) => {
            const st = STATUS[c.sitting_status];
            const blocked = resetBlockedBecause(c.sitting_status);
            return (
              <tr key={c.id}>
                <td className="px-4 py-3 text-[#0B1F14] font-semibold">
                  {c.full_name}
                  {!c.is_active && <span className="ml-2 px-2 py-0.5 rounded-full bg-[#F1F5F9] text-[#64748B] text-xs font-semibold">Inactive</span>}
                  {c.email && <span className="block text-xs font-normal text-[#6B8479]">{c.email}</span>}
                </td>
                <td className="px-4 py-3 font-mono text-[#3D5347]">{c.login_pin}</td>
                <td className="px-4 py-3 text-[#3D5347] text-sm">
                  {c.subjects.length === 0
                    ? <span className="text-[#92400E] font-semibold">Not set</span>
                    : c.subjects.map((s) => s.title).join(', ')}
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2.5 py-1 rounded-full border text-sm font-semibold ${st.cls}`}>{st.label}</span>
                  {(c.reset_count ?? 0) > 0 && (
                    <span className="ml-2 text-xs font-semibold text-[#92400E]">Retake{(c.reset_count ?? 0) > 1 ? ` ×${c.reset_count}` : ''}</span>
                  )}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-right">
                  <button type="button" className={iconBtn} title="Edit details" aria-label="Edit details" onClick={() => onEdit(c)}><Pencil size={16} /></button>
                  <button type="button" className={iconBtn} title="Subjects" onClick={() => onSubjects(c)}><BookOpen size={16} /></button>
                  <button type="button" className={iconBtn} title={blocked ?? 'Reset sitting (retake)'} aria-label="Reset sitting" disabled={blocked !== null} onClick={() => onReset(c)}><RotateCcw size={16} /></button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
