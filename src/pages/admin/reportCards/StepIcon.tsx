import React from 'react';
import { AlertCircle, CheckCircle2, Circle } from 'lucide-react';
import type { StepState } from '../../../types/reportCards';

export function StepIcon({ state, size = 18 }: { readonly state: StepState; readonly size?: number }): React.JSX.Element {
  if (state === 'done') return <CheckCircle2 size={size} className="text-[#16A34A]" aria-label="Done" />;
  if (state === 'warn') return <AlertCircle size={size} className="text-[#B45309]" aria-label="Needs attention" />;
  return <Circle size={size} className="text-[#CBD5E1]" aria-label="Not done" />;
}
