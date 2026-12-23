// Students down the side, with how much has been filled in.
import React from 'react';
import { CheckCircle2, Circle, CircleDot } from 'lucide-react';
import type { ClassSummaries } from '../../types/reportComments';
import { progressOf } from './draft';

interface Props {
  readonly data     : ClassSummaries;
  readonly selected : number | null;
  readonly onSelect : (id: number) => void;
}

export function StudentList({ data, selected, onSelect }: Props): React.JSX.Element {
  const done = data.students.filter((s) => { const p = progressOf(s, data); return p.total > 0 && p.done === p.total; }).length;
  return (
    <div className="rounded-2xl border border-[#D7F2E0] bg-white">
      <p className="border-b border-[#D7F2E0] px-4 py-3 text-sm font-semibold text-[#3D5347]">{done} of {data.students.length} complete</p>
      <ul className="max-h-[70vh] overflow-y-auto">
        {data.students.map((s) => {
          const p = progressOf(s, data);
          const full = p.total > 0 && p.done === p.total;
          const Icon = full ? CheckCircle2 : p.done > 0 ? CircleDot : Circle;
          return (
            <li key={s.student_id}>
              <button type="button" onClick={() => onSelect(s.student_id)}
                className={`flex w-full items-center gap-2 px-4 py-2.5 text-left ${selected === s.student_id ? 'bg-[#E7FBEE]' : 'hover:bg-[#F4FBF6]'}`}>
                <Icon size={16} className={full ? 'text-[#16A34A]' : p.done > 0 ? 'text-[#B45309]' : 'text-[#CBD5E1]'} aria-hidden />
                <span className="flex-1 truncate text-base text-[#0B1F14]">{s.full_name}</span>
                <span className="text-xs text-[#6B8479]">{p.done}/{p.total}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
