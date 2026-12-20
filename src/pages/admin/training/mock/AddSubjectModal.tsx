// Create a subject (a paper of this mock): name, questions each candidate gets, compulsory?
import React, { useState } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import axiosInstance from '../../../../api/axiosInstance';
import { apiError, Field, inputCls, Modal, primaryBtn, secondaryBtn, Toggle, type Toast } from '../trainingUi';

interface Props {
  readonly batchId       : number;
  readonly hasCompulsory : boolean;
  readonly onClose       : () => void;
  readonly onCreated     : () => Promise<void>;
  readonly notify        : (t: Toast) => void;
}

export function AddSubjectModal({ batchId, hasCompulsory, onClose, onCreated, notify }: Props): React.JSX.Element {
  const [title, setTitle]   = useState<string>('');
  const [count, setCount]   = useState<string>('40');
  const [comp, setComp]     = useState<boolean>(!hasCompulsory);
  const [busy, setBusy]     = useState<boolean>(false);
  const [error, setError]   = useState<string | null>(null);

  const submit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      await axiosInstance.post(`/api/mock/batches/${batchId}/subjects`, {
        title, total_questions_to_show: Number(count), is_compulsory: comp,
      });
      await onCreated();
      notify({ type: 'success', message: `"${title}" added. Upload its questions next.` });
      onClose();
    } catch (err: unknown) {
      setError(apiError(err, 'Could not add the subject.'));
    } finally { setBusy(false); }
  };

  return (
    <Modal title="Add subject" onClose={onClose}>
      <form onSubmit={(e) => void submit(e)} className="space-y-4">
        <Field label="Subject name"><input className={inputCls} value={title} maxLength={255} placeholder="e.g. Mathematics" onChange={(e) => setTitle(e.target.value)} /></Field>
        <Field label="Questions each candidate gets" hint="English is normally 60, other subjects 40. The subject needs at least this many questions in its bank.">
          <input className={inputCls} type="number" min={1} max={500} value={count} onChange={(e) => setCount(e.target.value)} />
        </Field>
        <Toggle checked={comp} onChange={setComp} disabled={hasCompulsory && !comp}
          label="Compulsory subject (English)"
          description="Added automatically to every candidate. Only one subject can be compulsory." />
        {error !== null && <p className="text-[#991B1B] text-base flex items-center gap-2"><AlertCircle size={16} />{error}</p>}
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" className={secondaryBtn} onClick={onClose}>Cancel</button>
          <button type="submit" className={primaryBtn} disabled={busy || title.trim() === ''}>
            {busy && <Loader2 size={16} className="animate-spin" />} Add subject
          </button>
        </div>
      </form>
    </Modal>
  );
}
