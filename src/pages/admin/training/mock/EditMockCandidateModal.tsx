// Fix a mock candidate's details, or deactivate them (can't log in).
// Subjects are changed separately (Subjects button). The server
// refuses to deactivate someone who is writing right now.
import React, { useState } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import axiosInstance from '../../../../api/axiosInstance';
import type { MockAdminCandidate } from '../../../../types/mock';
import { Field, inputCls, Modal, primaryBtn, secondaryBtn, type Toast } from '../trainingUi';
import { apiError } from '../trainingHelpers';

interface Props {
  readonly candidate: MockAdminCandidate;
  readonly notify   : (t: Toast) => void;
  readonly onClose  : () => void;
  readonly onSaved  : () => Promise<void>;
}

export function EditMockCandidateModal({ candidate, notify, onClose, onSaved }: Props): React.JSX.Element {
  const [name, setName]     = useState<string>(candidate.full_name);
  const [gender, setGender] = useState<string>(candidate.gender ?? '');
  const [phone, setPhone]   = useState<string>(candidate.phone ?? '');
  const [email, setEmail]   = useState<string>(candidate.email ?? '');
  const [active, setActive] = useState<boolean>(candidate.is_active);
  const [comment, setComment] = useState<string>(candidate.tutor_comment ?? '');
  const [busy, setBusy]     = useState<boolean>(false);
  const [error, setError]   = useState<string | null>(null);

  const submit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (name.trim() === '') { setError('Full name cannot be empty.'); return; }
    setBusy(true); setError(null);
    try {
      await axiosInstance.patch(`/api/training/candidates/${candidate.id}`, {
        full_name: name.trim(), gender: gender || null, phone: phone.trim() || null,
        email: email.trim() || null, is_active: active, tutor_comment: comment,
      });
      await onSaved();
      notify({ type: 'success', message: `${name.trim()} saved.` });
      onClose();
    } catch (err: unknown) {
      setError(apiError(err, 'Could not save the candidate.'));
    } finally { setBusy(false); }
  };

  return (
    <Modal title={`Edit ${candidate.full_name}`} onClose={onClose}>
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
        <Field label="Tutor's comment (optional — printed on their statement)">
          <textarea className={`${inputCls} resize-y`} rows={3} value={comment} maxLength={600} onChange={(e) => setComment(e.target.value)} />
        </Field>
        <label className="flex items-center gap-3 text-base text-[#3D5347]">
          <input type="checkbox" className="h-5 w-5 accent-[#16A34A]" checked={active} onChange={(e) => setActive(e.target.checked)} />
          <span>Active: can log in with PIN <span className="font-mono">{candidate.login_pin}</span></span>
        </label>
        {error !== null && <p className="text-[#991B1B] text-base flex items-center gap-2"><AlertCircle size={16} />{error}</p>}
        <div className="flex justify-end gap-3">
          <button type="button" className={secondaryBtn} onClick={onClose} disabled={busy}>Cancel</button>
          <button type="submit" className={primaryBtn} disabled={busy}>
            {busy && <Loader2 size={16} className="animate-spin" />} Save
          </button>
        </div>
      </form>
    </Modal>
  );
}
