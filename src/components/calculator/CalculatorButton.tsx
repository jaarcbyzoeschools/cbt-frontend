// "Calculator" button for the exam header (only where the paper allows it).
import React from 'react';
import { Calculator as CalcIcon } from 'lucide-react';

export function CalculatorButton({ open, onToggle }: { readonly open: boolean; readonly onToggle: () => void }): React.JSX.Element {
  return (
    <button type="button" onClick={onToggle} aria-pressed={open}
      className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-sm font-semibold transition-colors
        ${open ? 'bg-[#0F172A] text-white border-[#0F172A]' : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F1F5F9]'}`}>
      <CalcIcon size={16} /> Calculator
    </button>
  );
}
