// The keyboard legend shown under the question.
import React from 'react';
import { Keyboard } from 'lucide-react';

const Key = ({ k }: { readonly k: string }): React.JSX.Element => (
  <kbd className="inline-flex min-w-[1.6rem] justify-center rounded-md border border-[#CBD5E1] border-b-2 bg-white px-1.5 py-0.5 font-mono text-xs font-bold text-[#0F172A]">{k}</kbd>
);

export function ShortcutHint({ subjects = false }: { readonly subjects?: boolean }): React.JSX.Element {
  return (
    <div className="hidden md:flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[#64748B]">
      <Keyboard size={16} />
      <span className="flex items-center gap-1"><Key k="A" /><Key k="B" /><Key k="C" /><Key k="D" /> answer</span>
      <span className="flex items-center gap-1"><Key k="N" /> next</span>
      <span className="flex items-center gap-1"><Key k="P" /> previous</span>
      <span className="flex items-center gap-1"><Key k="F" /> flag</span>
      {subjects && <span className="flex items-center gap-1"><Key k="1" />–<Key k="4" /> subject</span>}
      <span className="flex items-center gap-1"><Key k="S" /> submit</span>
    </div>
  );
}
