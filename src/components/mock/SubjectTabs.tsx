// The four subject tabs, each with "answered / total".
import React from 'react';
import type { MockRoomSubject } from '../../types/mock';

interface Props {
  readonly subjects : readonly MockRoomSubject[];
  readonly current  : number;
  readonly answered : (examId: number) => number;
  readonly onSelect : (index: number) => void;
}

export function SubjectTabs({ subjects, current, answered, onSelect }: Props): React.JSX.Element {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1" role="tablist">
      {subjects.map((s, i) => {
        const on = i === current;
        const done = answered(s.exam_id);
        return (
          <button key={s.exam_id} type="button" role="tab" aria-selected={on} onClick={() => onSelect(i)}
            className={`flex-shrink-0 px-4 py-2 rounded-xl border text-left transition-colors
              ${on ? 'bg-[#4AE17A] border-[#22B85C] text-[#0B1F14]' : 'bg-white border-[#D7F2E0] text-[#3D5347] hover:bg-[#E7FBEE]'}`}>
            <span className="block text-base font-bold leading-tight">{s.title}</span>
            <span className="block text-sm tabular-nums">{done} / {s.questions.length} answered</span>
          </button>
        );
      })}
    </div>
  );
}
