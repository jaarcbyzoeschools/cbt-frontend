// "Replace questions": empty a subject's bank, then upload the new file.
import React, { useState } from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';
import axiosInstance from '../../../../api/axiosInstance';
import type { MockPoolSubject } from '../../../../types/mock';
import { dangerBtn, Modal, secondaryBtn } from '../trainingUi';
import { apiError } from '../trainingHelpers';

interface Props {
  readonly subject : MockPoolSubject;
  readonly isOpen  : boolean;                  // mock open to candidates
  readonly onClose : () => void;
  readonly onCleared: () => Promise<void>;     // reload, then open the upload dialog
}

export function ReplaceQuestionsDialog({ subject, isOpen, onClose, onCleared }: Props): React.JSX.Element {
  const [busy, setBusy]   = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const clear = async (): Promise<void> => {
    setBusy(true); setError(null);
    try {
      await axiosInstance.delete(`/api/mock/subjects/${subject.id}/questions`);
      await onCleared();
    } catch (e: unknown) {
      setError(apiError(e, 'Could not clear the questions.'));
    } finally { setBusy(false); }
  };

  return (
    <Modal title={`Replace questions — ${subject.title}`} onClose={busy ? () => undefined : onClose}>
      <div className="space-y-4">
        <div className="flex items-start gap-2 rounded-xl border border-[#FCD34D] bg-[#FFFBEB] px-4 py-3 text-[#92400E]">
          <AlertTriangle size={18} className="mt-0.5 flex-shrink-0" />
          <div className="text-base space-y-1">
            <p>All <b>{subject.question_count}</b> question(s) of {subject.title}, with their passages, sections and pictures, will be removed.</p>
            <p className="text-sm">The subject, its question count and the candidates who have it stay. You'll upload the new file next.</p>
          </div>
        </div>
        {isOpen && (
          <p className="text-[#991B1B] text-sm">The mock is open. Close it first, then replace the questions.</p>
        )}
        {error !== null && <p className="text-[#991B1B] text-base">{error}</p>}
        <div className="flex justify-end gap-3">
          <button type="button" className={secondaryBtn} disabled={busy} onClick={onClose}>Cancel</button>
          <button type="button" className={dangerBtn} disabled={busy || isOpen || subject.question_count === 0} onClick={() => void clear()}>
            {busy && <Loader2 size={16} className="animate-spin" />} Remove questions
          </button>
        </div>
      </div>
    </Modal>
  );
}
