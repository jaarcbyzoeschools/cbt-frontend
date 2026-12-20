// "Normal course batch" or "JAMB mock" choice (and the mock's duration) for the New Batch form.
import React from 'react';
import { Field, inputCls } from '../trainingUi';

export type BatchKind = 'courses' | 'jamb_mock';

interface Props {
  readonly kind       : BatchKind;
  readonly minutes    : string;
  readonly onKind     : (k: BatchKind) => void;
  readonly onMinutes  : (v: string) => void;
}

const OPTIONS: { value: BatchKind; label: string; hint: string }[] = [
  { value: 'courses',   label: 'Course papers',  hint: 'Separate papers, each with its own timer.' },
  { value: 'jamb_mock', label: 'JAMB mock',      hint: '4 subjects per candidate, one shared timer, total out of 400.' },
];

export function BatchTypeFields({ kind, minutes, onKind, onMinutes }: Props): React.JSX.Element {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        {OPTIONS.map((o) => (
          <button key={o.value} type="button" onClick={() => onKind(o.value)}
            className={`text-left px-3 py-2.5 rounded-xl border-2 transition-colors
              ${kind === o.value ? 'border-[#4AE17A] bg-[#E7FBEE]' : 'border-[#D7F2E0] bg-white hover:bg-[#F4FBF6]'}`}>
            <span className="block text-[#0B1F14] text-base font-bold">{o.label}</span>
            <span className="block text-[#6B8479] text-sm">{o.hint}</span>
          </button>
        ))}
      </div>
      {kind === 'jamb_mock' && (
        <Field label="Time for the whole mock (minutes)" hint="JAMB is 120 minutes (2 hours).">
          <input type="number" min={1} max={600} className={inputCls} value={minutes} onChange={(e) => onMinutes(e.target.value)} />
        </Field>
      )}
    </div>
  );
}
