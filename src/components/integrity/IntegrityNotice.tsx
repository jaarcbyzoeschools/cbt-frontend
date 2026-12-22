// The honest warning bar: what leaving the exam actually does.
import React from 'react';
import { ShieldAlert } from 'lucide-react';

export function IntegrityNotice({ limit, used }: { readonly limit: number; readonly used: number }): React.JSX.Element {
  return (
    <div className="flex items-center gap-3 bg-[#FFFBEB] border-b border-[#FCD34D] px-5 py-2.5">
      <ShieldAlert size={14} className="text-[#92400E] flex-shrink-0" />
      <p className="text-[#92400E] text-sm font-semibold">
        Leaving this exam is recorded.
        {limit > 0 && <> After {limit} times your exam will be locked{used > 0 && <> (used: {used} of {limit})</>}.</>}
      </p>
    </div>
  );
}
