// The practice paper: questions (upload, view, replace) and remove.
import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Eye, RefreshCw, Trash2, Upload } from 'lucide-react';
import type { PracticePaper } from '../../../../../types/practice';
import { ConfirmDialog, dangerIconBtn, iconBtn, secondaryBtn } from '../../trainingUi';
import { QuestionUploadDialog } from '../../QuestionUploadDialog';
import { BankViewerModal } from '../../../../../components/question/bank/BankViewerModal';
import type { PracticeAdmin } from './usePracticeAdmin';

export function PracticePaperCard({ paper, p }: { readonly paper: PracticePaper; readonly p: PracticeAdmin }): React.JSX.Element {
  const [uploading, setUploading] = useState<boolean>(false);
  const [viewing, setViewing] = useState<boolean>(false);
  const [confirm, setConfirm] = useState<'replace' | 'remove' | null>(null);
  const enough = paper.question_count >= paper.total_questions_to_show;

  return (
    <div className="bg-white border border-[#D7F2E0] rounded-2xl px-5 py-4 flex flex-wrap items-center gap-4">
      <div className="flex-1 min-w-[200px]">
        <p className="text-[#0B1F14] text-base font-semibold">
          {paper.title}
          <span className="ml-2 text-xs font-semibold text-[#1D4ED8] bg-[#EFF6FF] border border-[#BFDBFE] rounded-full px-2 py-0.5">Practice</span>
        </p>
        <p className="text-[#6B8479] text-sm">Each try gets {paper.total_questions_to_show} questions (random from the bank)</p>
      </div>
      <p className={`flex items-center gap-1.5 text-sm font-semibold ${paper.question_count === 0 ? 'text-[#991B1B]' : enough ? 'text-[#15803D]' : 'text-[#92400E]'}`}>
        {enough ? <CheckCircle2 size={15} /> : <AlertTriangle size={15} />}
        {paper.question_count} in bank{paper.question_count > 0 && !enough && ' (tries get fewer)'}
      </p>
      <button type="button" className={secondaryBtn} onClick={() => setUploading(true)}><Upload size={16} /> Upload questions</button>
      {paper.question_count > 0 && (
        <>
          <button type="button" className={iconBtn} title="View questions" aria-label="View questions" onClick={() => setViewing(true)}><Eye size={16} /></button>
          <button type="button" className={secondaryBtn} title="Remove these questions and upload a new file" onClick={() => setConfirm('replace')}><RefreshCw size={16} /> Replace</button>
        </>
      )}
      <button type="button" className={dangerIconBtn} title="Remove the practice round" aria-label="Remove the practice round" onClick={() => setConfirm('remove')}><Trash2 size={16} /></button>

      {uploading && <QuestionUploadDialog examId={paper.id} title={`${paper.title} (practice)`} onClose={() => setUploading(false)} onDone={p.reload} />}
      {viewing && <BankViewerModal examId={paper.id} title={`${paper.title} (practice)`} onClose={() => setViewing(false)} />}
      {confirm === 'replace' && (
        <ConfirmDialog title="Replace practice questions?" confirmLabel="Remove and upload new" isLoading={p.busy}
          message={<>All {paper.question_count} practice questions will be removed, and anyone in the middle of a try is stopped. Scores already made stay.</>}
          onCancel={() => setConfirm(null)}
          onConfirm={() => { void p.send('delete', undefined, 'Practice questions removed. Upload the new file.', '/questions').then((ok) => { setConfirm(null); if (ok) setUploading(true); }); }} />
      )}
      {confirm === 'remove' && (
        <ConfirmDialog title="Remove the practice round?" confirmLabel="Remove" isLoading={p.busy}
          message={<>The practice paper, its questions and every candidate's practice scores will be removed. The real mock is not affected.</>}
          onCancel={() => setConfirm(null)}
          onConfirm={() => { void p.send('delete', undefined, 'Practice round removed.').then(() => setConfirm(null)); }} />
      )}
    </div>
  );
}
