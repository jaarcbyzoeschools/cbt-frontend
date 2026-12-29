// Part of ExamManagementPage.tsx (moved here; code unchanged).

import React from 'react';
import { Calendar, Tag } from 'lucide-react';

export function EvalTypeBadge({
  type,
}: {
  type: 'midterm' | 'terminal' | null | undefined;
}): React.JSX.Element | null {
  if (type === null || type === undefined) return null;
  return (
    <span className={[
      'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-sm font-semibold border',
      type === 'midterm'
        ? 'bg-[#EFF6FF] text-[#0369A1] border-[#BAE6FD]'
        : 'bg-[#F5F3FF] text-[#7C3AED] border-[#DDD6FE]',
    ].join(' ')}>
      <Tag size={11} />
      {type === 'midterm' ? 'CA / Midterm' : 'Terminal'}
    </span>
  );
}

export function SessionTermLabel({
  session,
  term,
}: {
  session: string | null | undefined;
  term   : number | null | undefined;
}): React.JSX.Element | null {
  if (!session) return null;
  return (
    <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F4FBF6] border border-[#D7F2E0] text-[#6B8479] text-sm font-medium">
      <Calendar size={11} />
      {session}
      {term !== null && term !== undefined && <> · T{term}</>}
    </span>
  );
}
