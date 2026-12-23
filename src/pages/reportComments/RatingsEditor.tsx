// Rate each trait 1–5 (tap again to clear).
import React from 'react';
import type { Ratings } from '../../types/reportComments';

interface Props {
  readonly title   : string;
  readonly traits  : readonly string[];
  readonly labels  : Record<string, string>;
  readonly value   : Ratings;
  readonly disabled: boolean;
  readonly onChange: (r: Ratings) => void;
}

const find = (r: Ratings, t: string): number | null => {
  const k = Object.keys(r).find((x) => x.toLowerCase() === t.toLowerCase());
  return k ? r[k] : null;
};

export function RatingsEditor({ title, traits, labels, value, disabled, onChange }: Props): React.JSX.Element {
  const set = (t: string, n: number): void => {
    const next: Ratings = {};
    for (const [k, v] of Object.entries(value)) if (k.toLowerCase() !== t.toLowerCase()) next[k] = v;
    if (find(value, t) !== n) next[t] = n;
    onChange(next);
  };
  return (
    <div className="rounded-xl border border-[#D7F2E0] bg-white">
      <p className="border-b border-[#D7F2E0] px-4 py-2.5 text-base font-bold text-[#0B1F14]">{title}</p>
      <ul className="divide-y divide-[#EEF7F1]">
        {traits.map((t) => {
          const cur = find(value, t);
          return (
            <li key={t} className="flex flex-wrap items-center gap-2 px-4 py-2">
              <span className="min-w-[10rem] flex-1 text-base text-[#3D5347]">{t}</span>
              <span className="flex gap-1" role="radiogroup" aria-label={t}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" disabled={disabled} role="radio" aria-checked={cur === n}
                    title={labels[String(n)]} onClick={() => set(t, n)}
                    className={`h-9 w-9 rounded-lg border text-sm font-bold transition-colors disabled:opacity-50 ${
                      cur === n ? 'border-[#16A34A] bg-[#16A34A] text-white' : 'border-[#D7F2E0] bg-white text-[#3D5347] hover:border-[#4AE17A]'}`}>
                    {n}
                  </button>
                ))}
              </span>
              <span className="w-20 text-right text-xs text-[#6B8479]">{cur ? labels[String(cur)] : 'not rated'}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
