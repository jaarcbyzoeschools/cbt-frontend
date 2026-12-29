// Reset a submitted mock sitting, with a reason. The server refuses
// while the candidate is writing or locked (services/resets/rules.js).
import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import axiosInstance from '../../../../api/axiosInstance';
import type { MockAdminCandidate } from '../../../../types/mock';
import { Modal, secondaryBtn, type Toast } from '../trainingUi';
import { apiError } from '../trainingHelpers';
import { ReasonField } from '../../../../components/resets/ReasonField';
import { reasonOk } from '../../../../components/resets/reasonOk';

interface Props {
  readonly candidate: MockAdminCandidate;
  readonly notify   : (t: Toast) => void;
  readonly onClose  : () => void;
  readonly onDone   : () => Promise<void>;
}

export function ResetSittingDialog({ candidate, notify, onClose, onDone }: Props): React.JSX.Element {
  const [reason, setReason] = useState<string>('');
  const [busy, setBusy] = useState<boolean>(false);

  const reset = async (): Promise<void> => {
    setBusy(true);
    try {
      await axiosInstance.delete(`/api/mock/candidates/${candidate.id}/sitting`, { data: { reason: reason.trim() } });
      await onDone();
      notify({ type: 'success', message: `${candidate.full_name} can start the mock again.` });
      onClose();
    } catch (e: unknown) {
      notify({ type: 'error', message: apiError(e, 'Could not reset the sitting.') });
    } finally { setBusy(false); }
  };

  return (
    <Modal title={`Reset ${candidate.full_name}?`} onClose={onClose}>
      <div className="space-y-4">
        <p className="text-[#3D5347] text-base">
          They start the mock again from the beginning with fresh questions and a new clock.
        </p>
        <ReasonField value={reason} onChange={setReason} disabled={busy} />
        <div className="flex justify-end gap-3">
          <button type="button" className={secondaryBtn} onClick={onClose} disabled={busy}>Cancel</button>
          <button type="button" disabled={busy || !reasonOk(reason)} onClick={() => void reset()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-base font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-50">
            {busy && <Loader2 size={16} className="animate-spin" />} Reset sitting
          </button>
        </div>
      </div>
    </Modal>
  );
}
