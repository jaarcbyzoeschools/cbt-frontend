// Shown when the final submit did not go through. Answers are safe.
import React from 'react';
import { AlertCircle, Loader2, RefreshCw } from 'lucide-react';
import type { SubmitFailure } from '../../hooks/mock/useMockSubmit';

interface Props {
  readonly failure   : SubmitFailure;
  readonly submitting: boolean;
  readonly onRetry   : () => void;
}

export function MockSubmitFailedBanner({ failure, submitting, onRetry }: Props): React.JSX.Element {
  const canRetry = failure.kind === 'retryable';
  return (
    <div className="flex flex-wrap items-center gap-3 bg-[#FEF2F2] border border-[#FCA5A5] rounded-xl px-5 py-4">
      <AlertCircle size={20} className="text-[#991B1B] flex-shrink-0" />
      <div className="flex-1 min-w-[200px]">
        <p className="text-[#991B1B] text-base font-bold">Your exam has not been submitted yet</p>
        <p className="text-[#991B1B] text-sm">{failure.message}</p>
        <p className="text-[#991B1B] text-sm">Your answers are saved. Do not close this page.</p>
      </div>
      {canRetry && (
        <button type="button" onClick={onRetry} disabled={submitting}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#991B1B] text-white font-bold disabled:opacity-60">
          {submitting ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />} Try again
        </button>
      )}
    </div>
  );
}
