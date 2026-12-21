// Candidates tab: add one, upload many, edit subjects, reset a sitting.
import React, { useMemo, useState } from 'react';
import { Download, Search, UserPlus } from 'lucide-react';
import axiosInstance from '../../../../api/axiosInstance';
import type { MockAdminCandidate, MockPoolSubject } from '../../../../types/mock';
import {
  apiError, apiErrorFromBlob, ConfirmDialog, downloadFile, inputCls, primaryBtn, secondaryBtn, type Toast,
} from '../trainingUi';
import { AddMockCandidateModal } from './AddMockCandidateModal';
import { CandidateSubjectsModal } from './CandidateSubjectsModal';
import { MockCandidateTable } from './MockCandidateTable';
import { MockCandidateUpload } from './MockCandidateUpload';

interface Props {
  readonly batchId   : number;
  readonly pool      : MockPoolSubject[] | null;
  readonly candidates: MockAdminCandidate[] | null;
  readonly notify    : (t: Toast) => void;
  readonly onChanged : () => Promise<void>;
}

export function MockCandidatesTab({ batchId, pool, candidates, notify, onChanged }: Props): React.JSX.Element {
  const [search, setSearch]   = useState<string>('');
  const [adding, setAdding]   = useState<boolean>(false);
  const [editing, setEditing] = useState<MockAdminCandidate | null>(null);
  const [resetting, setResetting] = useState<MockAdminCandidate | null>(null);
  const [busy, setBusy] = useState<boolean>(false);

  const shown = useMemo((): MockAdminCandidate[] => {
    const q = search.trim().toLowerCase();
    const all = candidates ?? [];
    return q === '' ? all : all.filter((c) => c.full_name.toLowerCase().includes(q) || c.login_pin.toLowerCase().includes(q));
  }, [candidates, search]);

  const doReset = async (): Promise<void> => {
    if (resetting === null) return;
    setBusy(true);
    try {
      await axiosInstance.delete(`/api/mock/candidates/${resetting.id}/sitting`);
      await onChanged();
      notify({ type: 'success', message: `${resetting.full_name} can start the mock again.` });
    } catch (e: unknown) {
      notify({ type: 'error', message: apiError(e, 'Could not reset the sitting.') });
    } finally { setBusy(false); setResetting(null); }
  };

  const exportPins = async (): Promise<void> => {
    try { await downloadFile(`/api/training/batches/${batchId}/candidates/export`, 'Candidates.xlsx'); }
    catch (e: unknown) { notify({ type: 'error', message: await apiErrorFromBlob(e, 'Could not export the list.') }); }
  };

  const poolReady = pool !== null && pool.length > 0;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6B8479]" />
          <input className={`${inputCls} pl-10`} placeholder="Search name or PIN" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <MockCandidateUpload batchId={batchId} notify={notify} onUploaded={onChanged} />
        <button type="button" className={secondaryBtn} onClick={() => void exportPins()}><Download size={16} /> PIN list</button>
        <button type="button" className={primaryBtn} disabled={!poolReady} onClick={() => setAdding(true)}><UserPlus size={16} /> Add candidate</button>
      </div>

      {!poolReady && pool !== null && (
        <p className="text-[#92400E] text-sm">Add the subjects first, then you can register candidates.</p>
      )}
      {candidates === null && <div className="h-24 rounded-2xl bg-white border border-[#D7F2E0] animate-pulse" />}
      {candidates !== null && shown.length === 0 && (
        <div className="bg-white border border-[#D7F2E0] rounded-2xl px-6 py-10 text-center text-[#6B8479]">
          {candidates.length === 0 ? 'No candidates yet.' : 'No candidate matches your search.'}
        </div>
      )}
      {shown.length > 0 && <MockCandidateTable rows={shown} onSubjects={setEditing} onReset={setResetting} />}

      {adding && pool !== null && (
        <AddMockCandidateModal batchId={batchId} pool={pool} notify={notify} onClose={() => setAdding(false)} onSaved={onChanged} />
      )}
      {editing !== null && pool !== null && (
        <CandidateSubjectsModal candidate={editing} pool={pool} notify={notify} onClose={() => setEditing(null)} onSaved={onChanged} />
      )}
      {resetting !== null && (
        <ConfirmDialog title={`Reset ${resetting.full_name}?`}
          message="Their answers and scores are deleted and the clock is cleared. They can start the mock from the beginning with fresh questions."
          confirmLabel="Reset sitting" isLoading={busy} onConfirm={() => void doReset()} onCancel={() => setResetting(null)} />
      )}
    </div>
  );
}
