// Subjects tab: the pool of subjects of this mock.
import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import type { MockPoolSubject } from '../../../../types/mock';
import { Modal, primaryBtn, secondaryBtn, type Toast } from '../trainingUi';
import { AddSubjectModal } from './AddSubjectModal';
import { MockSubjectRow } from './MockSubjectRow';

interface Props {
  readonly batchId  : number;
  readonly pool     : MockPoolSubject[] | null;
  readonly notify   : (t: Toast) => void;
  readonly onChanged: () => Promise<void>;
}

export function MockSubjectsTab({ batchId, pool, notify, onChanged }: Props): React.JSX.Element {
  const [adding, setAdding] = useState<boolean>(false);
  const [errors, setErrors] = useState<{ title: string; lines: string[] } | null>(null);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-[#6B8479] text-sm">
          Create the subjects once. Each candidate then writes English plus 3 subjects chosen for them.
        </p>
        <button type="button" className={primaryBtn} onClick={() => setAdding(true)}><Plus size={16} /> Add subject</button>
      </div>

      {pool === null && <div className="h-20 rounded-2xl bg-white border border-[#D7F2E0] animate-pulse" />}
      {pool !== null && pool.length === 0 && (
        <div className="bg-white border border-[#D7F2E0] rounded-2xl px-6 py-10 text-center text-[#6B8479]">
          No subjects yet. Start with English (compulsory, 60 questions), then add the others (40 questions each).
        </div>
      )}
      {pool?.map((s) => (
        <MockSubjectRow key={s.id} subject={s} notify={notify} onChanged={onChanged}
          onRowErrors={(title, lines) => setErrors({ title, lines })} />
      ))}

      {adding && (
        <AddSubjectModal batchId={batchId} hasCompulsory={pool?.some((s) => s.is_compulsory) === true}
          notify={notify} onClose={() => setAdding(false)} onCreated={onChanged} />
      )}
      {errors !== null && (
        <Modal title={errors.title} onClose={() => setErrors(null)}>
          <ul className="space-y-1 text-base text-[#3D5347] max-h-72 overflow-y-auto">
            {errors.lines.map((l) => <li key={l}>{l}</li>)}
          </ul>
          <div className="flex justify-end pt-4"><button type="button" className={secondaryBtn} onClick={() => setErrors(null)}>Close</button></div>
        </Modal>
      )}
    </div>
  );
}
