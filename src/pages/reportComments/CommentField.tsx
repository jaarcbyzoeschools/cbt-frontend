// A comment box with ready-made comments to pick from (then edit).
import React, { useState } from 'react';
import { ChevronDown, MessageSquareText } from 'lucide-react';

interface Props {
  readonly label   : string;
  readonly value   : string;
  readonly bank    : readonly string[];
  readonly disabled: boolean;
  readonly onChange: (v: string) => void;
}

export function CommentField({ label, value, bank, disabled, onChange }: Props): React.JSX.Element {
  const [open, setOpen] = useState<boolean>(false);
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-base font-semibold text-[#3D5347]">{label}</span>
        {bank.length > 0 && (
          <button type="button" disabled={disabled} onClick={() => setOpen(!open)}
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#15803D] hover:underline disabled:opacity-50">
            <MessageSquareText size={14} /> Pick a ready comment <ChevronDown size={14} />
          </button>
        )}
      </div>
      {open && (
        <ul className="max-h-48 overflow-y-auto rounded-xl border border-[#D7F2E0] bg-white">
          {bank.map((c) => (
            <li key={c}>
              <button type="button" onClick={() => { onChange(c); setOpen(false); }}
                className="block w-full px-4 py-2 text-left text-sm text-[#0B1F14] hover:bg-[#F4FBF6]">{c}</button>
            </li>
          ))}
        </ul>
      )}
      <textarea value={value} disabled={disabled} maxLength={600} rows={3} onChange={(e) => onChange(e.target.value)}
        className="w-full resize-y rounded-xl border-2 border-[#D7F2E0] bg-white px-4 py-2.5 text-base text-[#0B1F14] focus:border-[#4AE17A] focus:outline-none disabled:bg-[#F8FAFC]" />
    </div>
  );
}
