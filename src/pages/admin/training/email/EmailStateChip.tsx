import React from 'react';
import type { EmailState } from '../../../../types/resultEmail';

const LOOK: Record<EmailState, { label: string; cls: string }> = {
  sent     : { label: 'Sent',          cls: 'bg-[#E7FBEE] border-[#86EFAC] text-[#15803D]' },
  waiting  : { label: 'Waiting',       cls: 'bg-[#EFF6FF] border-[#BAE6FD] text-[#0369A1]' },
  sending  : { label: 'Sending…',      cls: 'bg-[#EFF6FF] border-[#BAE6FD] text-[#0369A1]' },
  failed   : { label: 'Failed',        cls: 'bg-[#FEF2F2] border-[#FCA5A5] text-[#991B1B]' },
  ready    : { label: 'Not sent yet',  cls: 'bg-white border-[#D7F2E0] text-[#3D5347]' },
  no_email : { label: 'No email',      cls: 'bg-[#FFFBEB] border-[#FCD34D] text-[#92400E]' },
  no_result: { label: 'Did not sit',   cls: 'bg-[#F8FAFC] border-[#E2E8F0] text-[#6B8479]' },
  inactive : { label: 'Deactivated',   cls: 'bg-[#F8FAFC] border-[#E2E8F0] text-[#6B8479]' },
  outdated : { label: 'Old date sent', cls: 'bg-[#FFFBEB] border-[#FCD34D] text-[#92400E]' },
};

export function EmailStateChip({ state }: { readonly state: EmailState }): React.JSX.Element {
  const l = LOOK[state];
  return <span className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${l.cls}`}>{l.label}</span>;
}
