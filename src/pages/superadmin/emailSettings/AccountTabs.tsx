// Pick which account to edit; add or remove accounts.
import React from 'react';
import { Plus, Star, Trash2 } from 'lucide-react';
import type { EmailAccount } from '../../../types/resultEmail';

interface Props {
  readonly accounts: EmailAccount[];
  readonly current : number;
  readonly onPick  : (i: number) => void;
  readonly onAdd   : () => void;
  readonly onRemove: () => void;
}

export function AccountTabs({ accounts, current, onPick, onAdd, onRemove }: Props): React.JSX.Element {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-[#D7F2E0] pb-3">
      {accounts.map((a, i) => (
        <button key={a.id ?? `new-${i}`} type="button" onClick={() => onPick(i)}
          className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-semibold ${i === current ? 'border-[#4AE17A] bg-[#E7FBEE] text-[#15803D]' : 'border-[#D7F2E0] bg-white text-[#3D5347]'}`}>
          {a.is_default && <Star size={13} className="fill-current" aria-label="Main account" />}
          {a.label.trim() || `Account ${i + 1}`}
        </button>
      ))}
      {accounts.length < 10 && (
        <button type="button" onClick={onAdd} className="inline-flex items-center gap-1 rounded-full border border-dashed border-[#86EFAC] px-3 py-1.5 text-sm font-semibold text-[#15803D] hover:bg-[#F4FBF6]">
          <Plus size={14} /> Add account
        </button>
      )}
      {accounts.length > 1 && (
        <button type="button" onClick={onRemove} className="ml-auto inline-flex items-center gap-1 text-sm font-semibold text-[#991B1B] hover:underline">
          <Trash2 size={14} /> Remove this account
        </button>
      )}
    </div>
  );
}
