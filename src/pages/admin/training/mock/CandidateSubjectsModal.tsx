// Change the 3 chosen subjects of an existing candidate (until they start).
import React, { useEffect, useState } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import axiosInstance from '../../../../api/axiosInstance';
import type { MockAdminCandidate, MockPoolSubject } from '../../../../types/mock';
import { Modal, primaryBtn, secondaryBtn, type Toast } from '../trainingUi';
import { apiError } from '../trainingHelpers';
import { CHOSEN_COUNT, SubjectPicker } from './SubjectPicker';

interface Props {
  readonly candidate: MockAdminCandidate;
  readonly pool     : readonly MockPoolSubject[];
  readonly notify   : (t: Toast) => void;
  readonly onClose  : () => void;
  readonly onSaved  : () => Promise<void>;
}

export function CandidateSubjectsModal({ candidate, pool, notify, onClose, onSaved }: Props): React.JSX.Element {
  const [chosen, setChosen] = useState<number[]>(
    candidate.subjects.filter((s) => !s.is_compulsory).map((s) => s.exam_id));
  const [busy, setBusy]   = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const locked = candidate.sitting_status !== 'not_started';

  useEffect((): void => { setError(null); }, [chosen]);

  const save = async (): Promise<void> => {
    setBusy(true); setError(null);
    try {
      await axiosInstance.put(`/api/mock/candidates/${candidate.id}/subjects`, { exam_ids: chosen });
      await onSaved();
      notify({ type: 'success', message: `Subjects saved for ${candidate.full_name}.` });
      onClose();
    } catch (e: unknown) {
      setError(apiError(e, 'Could not save the subjects.'));
    } finally { setBusy(false); }
  };

  return (
    <Modal title={`Subjects — ${candidate.full_name}`} onClose={onClose}>
      <div className="space-y-4">
        {locked && (
          <p className="text-[#92400E] text-sm bg-[#FFFBEB] border border-[#FCD34D] rounded-lg px-3 py-2">
            This candidate has already started the mock, so subjects are locked. Reset their sitting first if they must start again.
          </p>
        )}
        <SubjectPicker pool={pool} chosen={chosen} onChange={setChosen} disabled={locked} />
        {error !== null && <p className="text-[#991B1B] text-base flex items-center gap-2"><AlertCircle size={16} />{error}</p>}
        <div className="flex justify-end gap-3">
          <button type="button" className={secondaryBtn} onClick={onClose}>Cancel</button>
          <button type="button" className={primaryBtn} disabled={busy || locked || chosen.length !== CHOSEN_COUNT} onClick={() => void save()}>
            {busy && <Loader2 size={16} className="animate-spin" />} Save subjects
          </button>
        </div>
      </div>
    </Modal>
  );
}
