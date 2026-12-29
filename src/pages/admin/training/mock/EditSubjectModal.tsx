// Change a subject's name or how many questions each candidate gets.
import React, { useState } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import axiosInstance from '../../../../api/axiosInstance';
import type { MockPoolSubject } from '../../../../types/mock';
import { Field, inputCls, Modal, primaryBtn, secondaryBtn, Toggle, type Toast } from '../trainingUi';
import { apiError } from '../trainingHelpers';

interface Props {
  readonly subject : MockPoolSubject;
  readonly isOpen  : boolean;              // mock currently open to candidates
  readonly notify  : (t: Toast) => void;
  readonly onClose : () => void;
  readonly onSaved : () => Promise<void>;
}

export function EditSubjectModal({ subject, isOpen, notify, onClose, onSaved }: Props): React.JSX.Element {
  const [title, setTitle] = useState<string>(subject.title);
  const [count, setCount] = useState<string>(String(subject.total_questions_to_show));
  const [calc, setCalc]   = useState<boolean>(subject.allow_calculator === true);
  const [busy, setBusy]   = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const n = Number(count);
  const short = Number.isInteger(n) && n > subject.question_count;

  const submit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      await axiosInstance.patch(`/api/mock/subjects/${subject.id}`, { title, total_questions_to_show: n, allow_calculator: calc });
      await onSaved();
      notify({ type: 'success', message: `"${title}" saved.` });
      onClose();
    } catch (err: unknown) {
      setError(apiError(err, 'Could not save the subject.'));
    } finally { setBusy(false); }
  };

  return (
    <Modal title={`Edit — ${subject.title}`} onClose={onClose}>
      <form onSubmit={(e) => void submit(e)} className="space-y-4">
        <Field label="Subject name">
          <input className={inputCls} value={title} maxLength={255} onChange={(e) => setTitle(e.target.value)} />
        </Field>
        <Field label="Questions each candidate gets"
          hint={`The bank has ${subject.question_count} question(s). JAMB uses 60 for English and 40 for the others.`}>
          <input className={inputCls} type="number" min={1} max={500} value={count}
            disabled={isOpen} onChange={(e) => setCount(e.target.value)} />
        </Field>
        {isOpen && (
          <p className="text-[#92400E] text-sm bg-[#FFFBEB] border border-[#FCD34D] rounded-lg px-3 py-2">
            The mock is open, so only the name can change. Close the mock to change the number of questions.
          </p>
        )}
        {!isOpen && short && (
          <p className="text-[#92400E] text-sm">
            Upload {n - subject.question_count} more question(s) before you can open the mock.
          </p>
        )}
        <Toggle checked={calc} onChange={setCalc} label="On-screen calculator"
          description="Show a basic calculator in the exam room for this subject." />
        {error !== null && <p className="text-[#991B1B] text-base flex items-center gap-2"><AlertCircle size={16} />{error}</p>}
        <div className="flex justify-end gap-3 pt-1">
          <button type="button" className={secondaryBtn} onClick={onClose}>Cancel</button>
          <button type="submit" className={primaryBtn} disabled={busy || title.trim() === '' || !Number.isInteger(n) || n < 1}>
            {busy && <Loader2 size={16} className="animate-spin" />} Save
          </button>
        </div>
      </form>
    </Modal>
  );
}
