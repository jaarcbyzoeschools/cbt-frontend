// A small yes / no box for the monitor's Unlock and Submit buttons.
import React from 'react';
import { Loader2 } from 'lucide-react';

interface Props {
  readonly title    : string;
  readonly message  : string;
  readonly yes      : string;
  readonly danger?  : boolean;
  readonly busy     : boolean;
  readonly onYes    : () => void;
  readonly onNo     : () => void;
}

export function ConfirmBox({ title, message, yes, danger = false, busy, onYes, onNo }: Props): React.JSX.Element {
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4">
        <h3 className="text-lg font-bold text-[#0F172A]">{title}</h3>
        <p className="text-base text-[#475569]">{message}</p>
        <div className="flex justify-end gap-3">
          <button type="button" onClick={onNo} disabled={busy}
            className="rounded-xl border border-[#CBD5E1] px-4 py-2 font-semibold text-[#334155] hover:bg-[#F1F5F9]">Cancel</button>
          <button type="button" onClick={onYes} disabled={busy}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 font-bold text-white ${danger ? 'bg-[#B91C1C] hover:bg-[#991B1B]' : 'bg-[#15803D] hover:bg-[#166534]'}`}>
            {busy && <Loader2 size={16} className="animate-spin" />} {yes}
          </button>
        </div>
      </div>
    </div>
  );
}
