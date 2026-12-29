// Register one candidate and choose their 3 subjects in one step.
import React, { useState } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import axiosInstance from '../../../../api/axiosInstance';
import type { MockPoolSubject } from '../../../../types/mock';
import { Field, inputCls, Modal, primaryBtn, secondaryBtn, type Toast } from '../trainingUi';
import { apiError } from '../trainingHelpers';
import { CHOSEN_COUNT, SubjectPicker } from './SubjectPicker';

interface Props {
  readonly batchId : number;
  readonly pool    : readonly MockPoolSubject[];
  readonly notify  : (t: Toast) => void;
  readonly onClose : () => void;
  readonly onSaved : () => Promise<void>;
}

export function AddMockCandidateModal({ batchId, pool, notify, onClose, onSaved }: Props): React.JSX.Element {
  const [name, setName]     = useState<string>('');
  const [gender, setGender] = useState<string>('');
  const [phone, setPhone]   = useState<string>('');
  const [email, setEmail]   = useState<string>('');
  const [chosen, setChosen] = useState<number[]>([]);
  const [busy, setBusy]     = useState<boolean>(false);
  const [error, setError]   = useState<string | null>(null);

  const submit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setBusy(true); setError(null);
    let createdId: number | null = null;
    try {
      const created = await axiosInstance.post<{ candidate: { id: number; login_pin: string } }>(
        `/api/training/batches/${batchId}/candidates`,
        { full_name: name, gender: gender || null, phone: phone || null, email: email.trim() || null });
      createdId = created.data.candidate.id;
      await axiosInstance.put(`/api/mock/candidates/${createdId}/subjects`, { exam_ids: chosen });
      await onSaved();
      notify({ type: 'success', message: `${name} added. Login PIN: ${created.data.candidate.login_pin}` });
      onClose();
    } catch (err: unknown) {
      if (createdId !== null) {
        await onSaved();
        notify({ type: 'error', message: `${name} was added, but subjects were not saved: ${apiError(err, 'try again from the Subjects button.')}` });
        onClose();
      } else {
        setError(apiError(err, 'Could not add the candidate.'));
      }
    } finally { setBusy(false); }
  };

  return (
    <Modal title="Add candidate" onClose={onClose}>
      <form onSubmit={(e) => void submit(e)} className="space-y-4">
        <Field label="Full name"><input className={inputCls} value={name} maxLength={200} onChange={(e) => setName(e.target.value)} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Gender">
            <select className={inputCls} value={gender} onChange={(e) => setGender(e.target.value)}>
              <option value="">—</option><option value="Male">Male</option><option value="Female">Female</option>
            </select>
          </Field>
          <Field label="Phone (optional)"><input className={inputCls} value={phone} maxLength={30} onChange={(e) => setPhone(e.target.value)} /></Field>
        </div>
        <Field label="Email (optional)"><input type="email" className={inputCls} value={email} maxLength={150} onChange={(e) => setEmail(e.target.value)} /></Field>
        <div>
          <p className="text-[#3D5347] text-sm font-semibold mb-1.5">Subjects</p>
          <SubjectPicker pool={pool} chosen={chosen} onChange={setChosen} />
        </div>
        {error !== null && <p className="text-[#991B1B] text-base flex items-center gap-2"><AlertCircle size={16} />{error}</p>}
        <div className="flex justify-end gap-3 pt-1">
          <button type="button" className={secondaryBtn} onClick={onClose}>Cancel</button>
          <button type="submit" className={primaryBtn} disabled={busy || name.trim() === '' || chosen.length !== CHOSEN_COUNT}>
            {busy && <Loader2 size={16} className="animate-spin" />} Add candidate
          </button>
        </div>
      </form>
    </Modal>
  );
}
