// Upload questions (Excel + optional pictures) to one paper / subject.
// "Check file" shows every question first; Save does the real upload.
import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Download, Eye } from 'lucide-react';
import { describeProblems, uploadQuestionBank, type QuestionBankUploadResult, type UploadStage } from '../../../api/questionBankUpload';
import { QuestionUploadFields } from '../../../components/question/QuestionUploadFields';
import { UploadStageText } from '../../../components/question/UploadStageText';
import { BankPreviewModal } from '../../../components/question/bank/BankPreviewModal';
import { Modal, primaryBtn, secondaryBtn } from './trainingUi';
import { apiError } from './trainingHelpers';

interface Props {
  readonly examId : number;
  readonly title  : string;
  readonly onClose: () => void;
  readonly onDone : () => Promise<void>;   // reload counts after a successful upload
}

export function QuestionUploadDialog({ examId, title, onClose, onDone }: Props): React.JSX.Element {
  const [excel, setExcel]       = useState<File | null>(null);
  const [pictures, setPictures] = useState<File[]>([]);
  const [stage, setStage]       = useState<UploadStage | null>(null);
  const [result, setResult]     = useState<QuestionBankUploadResult | null>(null);
  const [error, setError]       = useState<string | null>(null);
  const [checking, setChecking] = useState<boolean>(false);
  const busy = stage !== null;

  const send = async (): Promise<void> => {
    if (excel === null) return;
    setError(null); setResult(null);
    try {
      const r = await uploadQuestionBank(examId, excel, pictures, setStage);
      setResult(r);
      await onDone();
    } catch (e: unknown) {
      const data = (e as { response?: { data?: QuestionBankUploadResult } }).response?.data;
      if (data?.row_errors !== undefined) setResult(data);
      setError(apiError(e, 'Upload failed. Nothing was saved.'));
    } finally { setStage(null); }
  };

  const problems = result ? describeProblems(result) : [];
  return (
    <Modal title={`Upload questions — ${title}`} onClose={busy ? () => undefined : onClose}>
      <div className="space-y-4">
        {result === null || error !== null ? (
          <>
            <QuestionUploadFields excel={excel} pictures={pictures} onExcel={setExcel} onPictures={setPictures} disabled={busy} />
            <a href="/templates/question_upload_template.xlsx" download
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] hover:underline">
              <Download size={14} /> Download the Excel template (with passage and picture examples)
            </a>
          </>
        ) : (
          <div className="flex items-start gap-2 rounded-xl bg-[#E7FBEE] border border-[#86EFAC] px-4 py-3 text-[#15803D]">
            <CheckCircle2 size={18} className="mt-0.5 flex-shrink-0" />
            <div className="text-base">
              <p className="font-bold">{result.inserted_count} question(s) added.</p>
              {(result.passages_count ?? 0) > 0 && <p className="text-sm">{result.passages_count} passage(s), {result.images_saved ?? 0} picture(s).</p>}
            </div>
          </div>
        )}
        {error !== null && <p className="flex items-center gap-2 text-[#991B1B] text-base"><AlertCircle size={16} />{error}</p>}
        {problems.length > 0 && (
          <div className="rounded-xl border border-[#FCD34D] bg-[#FFFBEB] px-4 py-3">
            <p className="text-[#92400E] text-sm font-bold mb-1">Skipped or not used</p>
            <ul className="text-[#92400E] text-sm space-y-0.5 max-h-48 overflow-y-auto">{problems.map((l) => <li key={l}>{l}</li>)}</ul>
          </div>
        )}
        <UploadStageText stage={stage} />
        <div className="flex justify-end gap-3">
          <button type="button" className={secondaryBtn} disabled={busy} onClick={onClose}>{result && !error ? 'Done' : 'Cancel'}</button>
          {(result === null || error !== null) && (
            <button type="button" className={primaryBtn} disabled={busy || excel === null} onClick={() => { setError(null); setChecking(true); }}>
              <Eye size={16} /> Check file
            </button>
          )}
        </div>
      </div>
      {checking && excel !== null && (
        <BankPreviewModal examId={examId} title={title} excel={excel} pictures={pictures}
          onBack={() => setChecking(false)}
          onSave={async () => { await send(); setChecking(false); }} />
      )}
    </Modal>
  );
}
