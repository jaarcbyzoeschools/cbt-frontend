// "Why are you resetting?" — required, kept in the reset history.
import React from 'react';

const QUICK = ['Power failure', 'Computer broke down', 'Wrong candidate used the PIN', 'Test sitting'] as const;

interface Props {
  readonly value   : string;
  readonly onChange: (v: string) => void;
  readonly disabled?: boolean;
}

export const reasonOk = (v: string): boolean => v.trim().length >= 3;

export function ReasonField({ value, onChange, disabled = false }: Props): React.JSX.Element {
  return (
    <div className="space-y-2">
      <label htmlFor="reset-reason" className="block text-[#3D5347] text-base font-semibold">Reason (required)</label>
      <div className="flex flex-wrap gap-2">
        {QUICK.map((q) => (
          <button key={q} type="button" disabled={disabled} onClick={() => onChange(q)}
            className={`px-3 py-1.5 rounded-full border text-sm font-semibold transition-colors ${
              value === q ? 'bg-[#0B1F14] text-white border-[#0B1F14]' : 'bg-[#F4FBF6] text-[#3D5347] border-[#D7F2E0] hover:bg-[#E7FBEE]'}`}>
            {q}
          </button>
        ))}
      </div>
      <textarea id="reset-reason" rows={2} maxLength={200} value={value} disabled={disabled}
        onChange={(e) => onChange(e.target.value)} placeholder="Or type the reason"
        className="w-full px-4 py-3 rounded-xl border border-[#D7F2E0] bg-white text-base text-[#0B1F14] focus:outline-none focus:border-[#4AE17A]" />
      <p className="text-[#6B8479] text-sm">The old attempt (score, times they left, whether they were locked) is kept and shown in the results.</p>
    </div>
  );
}
