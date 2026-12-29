// "Retake a paper": only a paper the candidate has SUBMITTED can be
// reset, with a reason; the old attempt is kept (services/resets).
import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import axiosInstance from '../../../api/axiosInstance';
import type { TrainingCandidate, TrainingPaper } from '../../../types/training';
import type { PaperState } from '../../../types/resets';
import { Field, Modal, inputCls, secondaryBtn, type Toast } from './trainingUi';
import { apiError } from './trainingHelpers';
import { ReasonField } from '../../../components/resets/ReasonField';
import { reasonOk } from '../../../components/resets/reasonOk';
import { resetBlockedBecause } from '../../../components/resets/resetRules';

interface Props {
  readonly candidate: TrainingCandidate;
  readonly papers   : readonly TrainingPaper[];
  readonly notify   : (t: Toast) => void;
  readonly onClose  : () => void;
  readonly onDone   : () => Promise<void>;
}

const LABEL: Record<PaperState | 'not_started', string> = {
  not_started: 'not started', in_progress: 'writing now', locked: 'locked', submitted: 'submitted',
};

export function RetakePaperModal({ candidate, papers, notify, onClose, onDone }: Props): React.JSX.Element {
  const [paperId, setPaperId] = useState<string>('');
  const [reason, setReason]   = useState<string>('');
  const [busy, setBusy]       = useState<boolean>(false);

  const stateOf = (id: number): PaperState | 'not_started' => candidate.paper_states?.[String(id)] ?? 'not_started';
  const chosen  = papers.find((p) => String(p.id) === paperId);
  const blocked = chosen ? resetBlockedBecause(stateOf(chosen.id)) : null;

  const reset = async (): Promise<void> => {
    if (!chosen) return;
    setBusy(true);
    try {
      await axiosInstance.delete(`/api/training/candidates/${candidate.id}/papers/${chosen.id}`, { data: { reason: reason.trim() } });
      notify({ type: 'success', message: `${candidate.full_name} can now retake "${chosen.title}".` });
      onClose();
      await onDone();
    } catch (err: unknown) {
      notify({ type: 'error', message: apiError(err, 'Failed to reset paper.') });
    } finally { setBusy(false); }
  };

  return (
    <Modal title={`Retake a paper — ${candidate.full_name}`} onClose={onClose}>
      <div className="space-y-4">
        <p className="text-[#3D5347] text-base">
          For a paper they have submitted. They sit it again with fresh questions; the old attempt stays in the results.
        </p>
        <Field label="Paper">
          <select className={inputCls} value={paperId} onChange={(e) => setPaperId(e.target.value)} disabled={busy}>
            <option value="">Choose a paper…</option>
            {papers.map((p) => {
              const st = stateOf(p.id);
              return <option key={p.id} value={String(p.id)} disabled={st !== 'submitted'}>{p.title} ({LABEL[st]})</option>;
            })}
          </select>
        </Field>
        {blocked !== null && <p className="text-[#991B1B] text-sm">{blocked}</p>}
        <ReasonField value={reason} onChange={setReason} disabled={busy} />
        <div className="flex justify-end gap-3">
          <button type="button" className={secondaryBtn} onClick={onClose} disabled={busy}>Cancel</button>
          <button type="button" disabled={busy || !chosen || blocked !== null || !reasonOk(reason)} onClick={() => void reset()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-base font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-50">
            {busy && <Loader2 size={16} className="animate-spin" />} Reset paper
          </button>
        </div>
      </div>
    </Modal>
  );
}
