// One numbered step with its state, a line of text and its actions.
import React from 'react';
import type { StepState } from '../../../types/reportCards';
import { StepIcon } from './StepIcon';

export function Step({ n, title, state, text, children }: {
  readonly n: number; readonly title: string; readonly state: StepState; readonly text: string; readonly children?: React.ReactNode;
}): React.JSX.Element {
  return (
    <li className="flex gap-4 rounded-2xl border border-[#D7F2E0] bg-white px-5 py-4">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E7FBEE] text-sm font-bold text-[#15803D]">{n}</span>
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-bold text-[#0B1F14]">{title}</h3>
          <StepIcon state={state} />
        </div>
        <p className="text-base text-[#3D5347]">{text}</p>
        {children}
      </div>
    </li>
  );
}

export const btnPrimary = 'inline-flex items-center gap-2 rounded-xl bg-[#4AE17A] px-4 py-2.5 text-base font-bold text-[#0B1F14] hover:bg-[#22B85C] disabled:opacity-50';
export const btnSecondary = 'inline-flex items-center gap-2 rounded-xl border border-[#D7F2E0] bg-white px-4 py-2.5 text-base font-semibold text-[#15803D] hover:border-[#4AE17A] disabled:opacity-50';
export const btnWarn = 'inline-flex items-center gap-2 rounded-xl border border-[#FCD34D] bg-white px-4 py-2.5 text-base font-semibold text-[#92400E] hover:bg-[#FFFBEB] disabled:opacity-50';
