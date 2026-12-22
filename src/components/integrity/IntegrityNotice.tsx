// The honest warning bar: what leaving the exam actually does.
import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { lockRuleText } from './lockRules';

interface Props {
  readonly limit    : number;   // switches before it locks (0 = off)
  readonly used     : number;
  readonly awayLimit: number;   // seconds of one trip away (0 = off)
}

export function IntegrityNotice({ limit, used, awayLimit }: Props): React.JSX.Element {
  const rule = lockRuleText(limit, awayLimit);
  return (
    <div className="flex items-center gap-3 bg-[#FFFBEB] border-b border-[#FCD34D] px-5 py-2.5">
      <ShieldAlert size={14} className="text-[#92400E] flex-shrink-0" />
      <p className="text-[#92400E] text-sm font-semibold">
        Leaving this exam is recorded.
        {rule !== null && <> {rule}</>}
        {limit > 0 && used > 0 && <> (left: {used} of {limit})</>}
      </p>
    </div>
  );
}
