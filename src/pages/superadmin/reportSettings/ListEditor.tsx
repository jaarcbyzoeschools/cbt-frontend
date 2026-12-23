// Edit a short list of text lines (traits or ready comments).
import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { inputCls } from './ui';

interface Props {
  readonly label      : string;
  readonly items      : readonly string[];
  readonly max        : number;
  readonly maxLength  : number;
  readonly placeholder: string;
  readonly multiline? : boolean;
  readonly onChange   : (items: string[]) => void;
}

export function ListEditor({ label, items, max, maxLength, placeholder, multiline, onChange }: Props): React.JSX.Element {
  const [adding, setAdding] = useState<string>('');
  const add = (): void => { const t = adding.trim(); if (t && items.length < max) { onChange([...items, t]); setAdding(''); } };
  const change = (i: number, t: string): void => onChange(items.map((x, j) => (j === i ? t : x)));
  return (
    <div className="space-y-2">
      <p className="text-base font-semibold text-[#3D5347]">{label} <span className="text-sm font-normal text-[#6B8479]">({items.length}/{max})</span></p>
      <ul className="space-y-1.5">
        {items.map((t, i) => (
          <li key={i} className="flex items-start gap-2">
            {multiline
              ? <textarea className={`${inputCls} resize-y`} rows={2} value={t} maxLength={maxLength} onChange={(e) => change(i, e.target.value)} />
              : <input className={inputCls} value={t} maxLength={maxLength} onChange={(e) => change(i, e.target.value)} />}
            <button type="button" aria-label="Remove" onClick={() => onChange(items.filter((_, j) => j !== i))}
              className="mt-2 rounded-lg p-1.5 text-[#991B1B] hover:bg-[#FEF2F2]"><X size={16} /></button>
          </li>
        ))}
      </ul>
      {items.length < max && (
        <div className="flex gap-2">
          <input className={inputCls} value={adding} maxLength={maxLength} placeholder={placeholder}
            onChange={(e) => setAdding(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} />
          <button type="button" onClick={add} disabled={!adding.trim()}
            className="inline-flex items-center gap-1 rounded-xl border border-[#D7F2E0] px-3 text-sm font-semibold text-[#15803D] hover:border-[#4AE17A] disabled:opacity-50">
            <Plus size={15} /> Add
          </button>
        </div>
      )}
    </div>
  );
}
