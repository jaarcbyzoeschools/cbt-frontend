// Every class this term, one row each.
import React from 'react';
import type { ClassOverview } from '../../../types/reportCards';
import { commentsStep, gradesStep, overallOf } from './steps';
import { StepIcon } from './StepIcon';

const pct = (n: number, of: number): string => (of === 0 ? '—' : `${Math.round((n / of) * 100)}%`);

export function ClassTable({ classes, selected, onSelect }: {
  readonly classes: ClassOverview[]; readonly selected: number | null; readonly onSelect: (id: number) => void;
}): React.JSX.Element {
  return (
    <div className="overflow-x-auto rounded-2xl border border-[#D7F2E0] bg-white">
      <table className="w-full text-left text-base">
        <thead className="bg-[#F4FBF6] text-sm text-[#3D5347]">
          <tr>
            <th className="px-4 py-3 font-semibold">Class</th>
            <th className="px-4 py-3 font-semibold">Students</th>
            <th className="px-4 py-3 font-semibold">Grades in</th>
            <th className="px-4 py-3 font-semibold">Comments</th>
            <th className="px-4 py-3 font-semibold">Stage</th>
          </tr>
        </thead>
        <tbody>
          {classes.map((c) => {
            const g = gradesStep(c), cm = commentsStep(c), o = overallOf(c);
            const graded = Math.min(c.grades.test, c.grades.exam, c.grades.other);
            return (
              <tr key={c.class_id} onClick={() => onSelect(c.class_id)} aria-selected={selected === c.class_id}
                className={`cursor-pointer border-t border-[#EEF7F1] ${selected === c.class_id ? 'bg-[#E7FBEE]' : 'hover:bg-[#F8FCF9]'}`}>
                <td className="px-4 py-3 font-semibold text-[#0B1F14]">{c.class_name}</td>
                <td className="px-4 py-3 text-[#3D5347]">{c.students}</td>
                <td className="px-4 py-3"><span className="inline-flex items-center gap-2"><StepIcon state={g.state} size={16} />{pct(graded, c.grades.expected)}</span></td>
                <td className="px-4 py-3"><span className="inline-flex items-center gap-2"><StepIcon state={cm.state} size={16} />{c.comments.done}/{c.comments.students}</span></td>
                <td className="px-4 py-3"><span className="inline-flex items-center gap-2"><StepIcon state={o.state} size={16} />{o.label}</span></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
