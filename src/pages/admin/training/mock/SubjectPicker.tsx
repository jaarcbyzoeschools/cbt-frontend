// English is fixed; the registrar ticks exactly 3 other subjects.
import React from 'react';
import { Lock } from 'lucide-react';
import type { MockPoolSubject } from '../../../../types/mock';

export const CHOSEN_COUNT = 3;

interface Props {
  readonly pool    : readonly MockPoolSubject[];
  readonly chosen  : readonly number[];
  readonly onChange: (ids: number[]) => void;
  readonly disabled?: boolean;
}

export function SubjectPicker({ pool, chosen, onChange, disabled = false }: Props): React.JSX.Element {
  const fixed = pool.filter((s) => s.is_compulsory);
  const optional = pool.filter((s) => !s.is_compulsory);

  const toggle = (id: number): void => {
    if (chosen.includes(id)) onChange(chosen.filter((x) => x !== id));
    else if (chosen.length < CHOSEN_COUNT) onChange([...chosen, id]);
  };

  return (
    <div className="space-y-2">
      {fixed.map((s) => (
        <div key={s.id} className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#F4FBF6] border border-[#D7F2E0]">
          <Lock size={14} className="text-[#6B8479]" />
          <span className="flex-1 text-[#0B1F14] text-base font-semibold">{s.title}</span>
          <span className="text-[#6B8479] text-sm">compulsory</span>
        </div>
      ))}
      {optional.map((s) => {
        const on = chosen.includes(s.id);
        const blocked = disabled || (!on && chosen.length >= CHOSEN_COUNT);
        return (
          <label key={s.id}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border cursor-pointer
              ${on ? 'bg-[#E7FBEE] border-[#4AE17A]' : 'bg-white border-[#D7F2E0]'} ${blocked && !on ? 'opacity-50 cursor-not-allowed' : ''}`}>
            <input type="checkbox" checked={on} disabled={blocked && !on} onChange={() => toggle(s.id)} className="w-4 h-4 accent-[#22B85C]" />
            <span className="flex-1 text-[#0B1F14] text-base font-semibold">{s.title}</span>
          </label>
        );
      })}
      <p className={`text-sm ${chosen.length === CHOSEN_COUNT ? 'text-[#15803D]' : 'text-[#92400E]'}`}>
        {chosen.length} of {CHOSEN_COUNT} chosen
      </p>
    </div>
  );
}
