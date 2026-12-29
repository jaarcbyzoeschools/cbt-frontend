// Candidates tab: add one, upload many, edit subjects, reset a sitting.
import React, { useMemo, useState } from 'react';
import { ArrowRightLeft, Download, Search, UserPlus } from 'lucide-react';
import { MoveCandidatesModal } from '../move/MoveCandidatesModal';
import { SeatsChip } from '../centres/SeatsChip';
import { CandidateExchange } from '../centres/CandidateExchange';
import type { MockAdminCandidate, MockPoolSubject } from '../../../../types/mock';
import { inputCls, primaryBtn, secondaryBtn, type Toast } from '../trainingUi';
import { apiErrorFromBlob, downloadFile } from '../trainingHelpers';
import { AddMockCandidateModal } from './AddMockCandidateModal';
import { CandidateSubjectsModal } from './CandidateSubjectsModal';
import { EditMockCandidateModal } from './EditMockCandidateModal';
import { MockCandidateTable } from './MockCandidateTable';
import { MockCandidateUpload } from './MockCandidateUpload';
import { ResetSittingDialog } from './ResetSittingDialog';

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
  const [details, setDetails] = useState<MockAdminCandidate | null>(null);
  const [resetting, setResetting] = useState<MockAdminCandidate | null>(null);
  const [moving, setMoving] = useState<boolean>(false);

  const shown = useMemo((): MockAdminCandidate[] => {
    const q = search.trim().toLowerCase();
    const all = candidates ?? [];
    return q === '' ? all : all.filter((c) => c.full_name.toLowerCase().includes(q) || c.login_pin.toLowerCase().includes(q));
  }, [candidates, search]);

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
        <button type="button" className={secondaryBtn} disabled={(candidates?.length ?? 0) === 0} onClick={() => setMoving(true)}>
          <ArrowRightLeft size={16} /> Move to another batch
        </button>
        <CandidateExchange batchId={batchId} notify={notify} onImported={onChanged} />
        <SeatsChip batchId={batchId} refreshKey={candidates} notify={notify} />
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
      {shown.length > 0 && <MockCandidateTable rows={shown} onEdit={setDetails} onSubjects={setEditing} onReset={setResetting} />}

      {adding && pool !== null && (
        <AddMockCandidateModal batchId={batchId} pool={pool} notify={notify} onClose={() => setAdding(false)} onSaved={onChanged} />
      )}
      {details !== null && (
        <EditMockCandidateModal candidate={details} notify={notify} onClose={() => setDetails(null)} onSaved={onChanged} />
      )}
      {editing !== null && pool !== null && (
        <CandidateSubjectsModal candidate={editing} pool={pool} notify={notify} onClose={() => setEditing(null)} onSaved={onChanged} />
      )}
      {moving && candidates !== null && (
        <MoveCandidatesModal batchId={batchId} notify={notify} onClose={() => setMoving(false)} onMoved={onChanged}
          candidates={candidates.map((c) => ({ id: c.id, full_name: c.full_name, login_pin: c.login_pin, started: c.sitting_status !== 'not_started' }))} />
      )}
      {resetting !== null && (
        <ResetSittingDialog candidate={resetting} notify={notify} onClose={() => setResetting(null)} onDone={onChanged} />
      )}
    </div>
  );
}
