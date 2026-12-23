// A large window for looking through a question bank.
import React from 'react';
import { X } from 'lucide-react';

interface Props {
  readonly title   : string;
  readonly onClose : () => void;
  readonly footer? : React.ReactNode;
  readonly children: React.ReactNode;
}

export function BankShell({ title, onClose, footer, children }: Props): React.JSX.Element {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-3 sm:p-6" role="dialog" aria-modal="true" aria-label={title}>
      <div className="flex max-h-full w-full max-w-5xl flex-col rounded-2xl bg-[#F8FAFC] shadow-2xl">
        <header className="flex items-center gap-3 border-b border-[#E2E8F0] bg-white px-5 py-4 rounded-t-2xl">
          <h2 className="text-lg font-bold text-[#0F172A]">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="ml-auto rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9]"><X size={20} /></button>
        </header>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && <footer className="flex flex-wrap items-center justify-end gap-3 border-t border-[#E2E8F0] bg-white px-5 py-3 rounded-b-2xl">{footer}</footer>}
      </div>
    </div>
  );
}
