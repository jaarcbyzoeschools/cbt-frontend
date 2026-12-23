// One subject: question bank size, upload questions, edit, delete.
import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Eye, Pencil, RefreshCw, Trash2, Upload } from 'lucide-react';
import type { MockPoolSubject } from '../../../../types/mock';
import { dangerIconBtn, iconBtn, secondaryBtn } from '../trainingUi';
import { QuestionUploadDialog } from '../QuestionUploadDialog';
import { ReplaceQuestionsDialog } from './ReplaceQuestionsDialog';
import { BankViewerModal } from '../../../../components/question/bank/BankViewerModal';

interface Props {
  readonly subject  : MockPoolSubject;
  readonly isOpen   : boolean;            // mock open to candidates
  readonly onChanged: () => Promise<void>;
  readonly onEdit   : (s: MockPoolSubject) => void;
  readonly onDelete : (s: MockPoolSubject) => void;
}

export function MockSubjectRow({ subject, isOpen, onChanged, onEdit, onDelete }: Props): React.JSX.Element {
  const [uploading, setUploading] = useState<boolean>(false);
  const [replacing, setReplacing] = useState<boolean>(false);
  const [viewing, setViewing]     = useState<boolean>(false);
  const enough = subject.question_count >= subject.total_questions_to_show;

  return (
    <div className="bg-white border border-[#D7F2E0] rounded-2xl px-5 py-4 flex flex-wrap items-center gap-4">
      <div className="flex-1 min-w-[200px]">
        <p className="text-[#0B1F14] text-base font-semibold">
          {subject.title}
          {subject.is_compulsory && <span className="ml-2 text-xs font-bold text-[#15803D] bg-[#E7FBEE] border border-[#86EFAC] rounded-full px-2 py-0.5">Compulsory</span>}
          {subject.allow_calculator && <span className="ml-2 text-xs font-semibold text-[#075985] bg-[#E0F2FE] border border-[#BAE6FD] rounded-full px-2 py-0.5">Calculator</span>}
        </p>
        <p className="text-[#6B8479] text-sm">Each candidate gets {subject.total_questions_to_show} questions (random from the bank)</p>
      </div>
      <p className={`flex items-center gap-1.5 text-sm font-semibold ${enough ? 'text-[#15803D]' : 'text-[#991B1B]'}`}>
        {enough ? <CheckCircle2 size={15} /> : <AlertTriangle size={15} />}
        {subject.question_count} in bank
      </p>
      <button type="button" className={secondaryBtn} onClick={() => setUploading(true)}>
        <Upload size={16} /> Upload questions
      </button>
      {subject.question_count > 0 && (
        <button type="button" className={iconBtn} title="View questions" aria-label="View questions" onClick={() => setViewing(true)}><Eye size={16} /></button>
      )}
      {subject.question_count > 0 && (
        <button type="button" className={secondaryBtn} title="Remove these questions and upload a new file" onClick={() => setReplacing(true)}>
          <RefreshCw size={16} /> Replace
        </button>
      )}
      <button type="button" className={iconBtn} title="Edit subject" onClick={() => onEdit(subject)}><Pencil size={16} /></button>
      <button type="button" className={dangerIconBtn} title="Delete subject" onClick={() => onDelete(subject)}><Trash2 size={16} /></button>
      {replacing && (
        <ReplaceQuestionsDialog subject={subject} isOpen={isOpen} onClose={() => setReplacing(false)}
          onCleared={async () => { await onChanged(); setReplacing(false); setUploading(true); }} />
      )}
      {viewing && <BankViewerModal examId={subject.id} title={subject.title} onClose={() => setViewing(false)} />}
      {uploading && (
        <QuestionUploadDialog examId={subject.id} title={subject.title}
          onClose={() => setUploading(false)} onDone={onChanged} />
      )}
    </div>
  );
}
