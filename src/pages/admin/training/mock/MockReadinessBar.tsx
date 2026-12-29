// Is the mock ready? Shows blockers / warnings and the Open / Close switch.
import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Loader2, Lock, PlayCircle } from 'lucide-react';
import axiosInstance from '../../../../api/axiosInstance';
import type { MockReadiness } from '../../../../types/mock';
import { primaryBtn, secondaryBtn, type Toast } from '../trainingUi';
import { apiError } from '../trainingHelpers';
import { closedMessage } from '../../../../components/resets/stillWriting';

interface Props {
  readonly batchId  : number;
  readonly readiness: MockReadiness | null;
  readonly notify   : (t: Toast) => void;
  readonly onChanged: () => Promise<void>;
}

export function MockReadinessBar({ batchId, readiness, notify, onChanged }: Props): React.JSX.Element | null {
  const [busy, setBusy] = useState<boolean>(false);
  if (readiness === null) return null;

  const toggle = async (): Promise<void> => {
    setBusy(true);
    try {
      const res = await axiosInstance.post<{ still_writing?: number }>(`/api/mock/batches/${batchId}/${readiness.is_open ? 'close' : 'open'}`);
      await onChanged();
      notify({ type: 'success', message: readiness.is_open ? closedMessage('Mock', res.data.still_writing) : 'Mock is open. Candidates can start now.' });
    } catch (e: unknown) {
      notify({ type: 'error', message: apiError(e, 'Could not change the mock status.') });
    } finally { setBusy(false); }
  };

  return (
    <div className="bg-white border border-[#D7F2E0] rounded-2xl p-5 space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-bold border
          ${readiness.is_open ? 'bg-[#E7FBEE] border-[#86EFAC] text-[#15803D]' : 'bg-[#F4FBF6] border-[#D7F2E0] text-[#6B8479]'}`}>
          {readiness.is_open ? <PlayCircle size={14} /> : <Lock size={14} />}
          {readiness.is_open ? 'Open to candidates' : 'Closed'}
        </span>
        <span className="text-[#6B8479] text-sm">{readiness.duration_minutes} minutes · 4 subjects · total 400</span>
        <div className="flex-1" />
        <button type="button" disabled={busy || (!readiness.is_open && !readiness.ready)}
          title={!readiness.is_open && !readiness.ready ? 'Fix the problems listed in red first' : undefined}
          className={readiness.is_open ? secondaryBtn : primaryBtn} onClick={() => void toggle()}>
          {busy && <Loader2 size={16} className="animate-spin" />}
          {readiness.is_open ? 'Close mock' : 'Open mock'}
        </button>
      </div>

      {!readiness.is_open && readiness.blockers.length > 0 && (
        <p className="text-[#991B1B] text-base font-semibold">
          The mock can't open yet. Fix {readiness.blockers.length === 1 ? 'this problem' : `these ${readiness.blockers.length} problems`} first:
        </p>
      )}
      {readiness.blockers.length > 0 && (
        <ul className="space-y-1">
          {readiness.blockers.map((b) => (
            <li key={b} className="flex items-start gap-2 text-[#991B1B] text-sm"><AlertTriangle size={15} className="mt-0.5 flex-shrink-0" />{b}</li>
          ))}
        </ul>
      )}
      {readiness.warnings.length > 0 && (
        <ul className="space-y-1">
          {readiness.warnings.map((w) => (
            <li key={w} className="flex items-start gap-2 text-[#92400E] text-sm"><AlertTriangle size={15} className="mt-0.5 flex-shrink-0" />{w}</li>
          ))}
        </ul>
      )}
      {readiness.ready && readiness.warnings.length === 0 && (
        <p className="flex items-center gap-2 text-[#15803D] text-sm font-semibold"><CheckCircle2 size={15} /> Everything is ready.</p>
      )}
    </div>
  );
}
