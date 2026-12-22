// Small "Retake" tag next to a result; hover / tap shows the earlier attempts.
import React from 'react';
import { History } from 'lucide-react';
import type { PreviousAttempt } from '../../types/resets';
import { describeAttempt } from './describeAttempt';

interface Props {
  readonly attempts: readonly PreviousAttempt[];
  readonly examId? : number;          // training: only this paper's attempts
}

export function RetakeBadge({ attempts, examId }: Props): React.JSX.Element | null {
  const mine = examId === undefined ? attempts : attempts.filter((a) => a.exam_id === examId);
  if (mine.length === 0) return null;
  const locked = mine.some((a) => a.was_locked);
  const detail = mine.map((a) => `Earlier attempt: ${describeAttempt(a)}`).join('\n');
  return (
    <span title={detail}
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-xs font-semibold cursor-help ${
        locked ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]' : 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'}`}>
      <History size={12} /> Retake{mine.length > 1 ? ` ×${mine.length}` : ''}{locked ? ' · was locked' : ''}
    </span>
  );
}
