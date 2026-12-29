// Part of ExamManagementPage.tsx (moved here; code unchanged).

import React, { useRef, useState } from 'react';
import { Plus, X, AlertCircle, CheckCircle, Loader2, ChevronDown, Upload, Download, BookOpen, FileSpreadsheet, Eye } from 'lucide-react';
import { describeProblems, uploadQuestionBank, type QuestionBankUploadResult, type UploadStage } from '../../../api/questionBankUpload';
import { QuestionPicturesPicker } from '../../../components/question/QuestionPicturesPicker';
import { UploadStageText } from '../../../components/question/UploadStageText';
import { BankPreviewModal } from '../../../components/question/bank/BankPreviewModal';
import { BankViewerModal } from '../../../components/question/bank/BankViewerModal';
import axiosInstance from '../../../api/axiosInstance';
import type { ExamRecord, Toast, QuestionFormState, BulkQuestionResponse, QuestionTab } from './types';

export function QuestionBankPanel({
  exam,
  onQuestionAdded,
}: {
  exam           : ExamRecord;
  onQuestionAdded: (examId: number) => void;
}): React.JSX.Element {
  const [activeTab,    setActiveTab]    = useState<QuestionTab>('manual');
  const [form,         setForm]         = useState<QuestionFormState>({
    questionText: '', optionA: '', optionB: '',
    optionC: '', optionD: '', correctOption: '',
  });
  const [formErrors,   setFormErrors]   = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [manualToast,  setManualToast]  = useState<Toast | null>(null);
  const [uploadFile,   setUploadFile]   = useState<File | null>(null);
  const [isUploading,  setIsUploading]  = useState<boolean>(false);
  const [uploadResult, setUploadResult] = useState<QuestionBankUploadResult | null>(null);
  const [uploadPictures, setUploadPictures] = useState<File[]>([]);
  const [uploadStage,  setUploadStage]  = useState<UploadStage | null>(null);
  const [isDragOver,   setIsDragOver]   = useState<boolean>(false);
  const [checking,     setChecking]     = useState<boolean>(false);   // preview before saving
  const [viewing,      setViewing]      = useState<boolean>(false);   // saved questions
  const fileRef = useRef<HTMLInputElement>(null);

  const VALID_OPTIONS = ['A', 'B', 'C', 'D'];

  const validateManual = (): boolean => {
    const e: Record<string, string> = {};
    if (!form.questionText.trim()) e.questionText  = 'Question text is required.';
    if (!form.optionA.trim())      e.optionA       = 'Option A is required.';
    if (!form.optionB.trim())      e.optionB       = 'Option B is required.';
    if (!form.optionC.trim())      e.optionC       = 'Option C is required.';
    if (!form.optionD.trim())      e.optionD       = 'Option D is required.';
    if (!VALID_OPTIONS.includes(form.correctOption)) e.correctOption = 'Select A, B, C, or D.';
    setFormErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleManualSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    if (!validateManual()) return;
    setIsSubmitting(true);
    try {
      const csvContent =
        'Question Text,Option A,Option B,Option C,Option D,Correct Answer\n' +
        `"${form.questionText.replace(/"/g, '""')}","${form.optionA}","${form.optionB}","${form.optionC}","${form.optionD}","${form.correctOption}"`;
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const fd   = new FormData();
      fd.append('file', blob, 'question.csv');
      const res = await axiosInstance.post<BulkQuestionResponse>(
        `/api/upload/questions?exam_id=${exam.exam_id}`, fd,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );
      if (res.data.inserted_count > 0) {
        setForm({ questionText: '', optionA: '', optionB: '', optionC: '', optionD: '', correctOption: '' });
        setManualToast({ type: 'success', message: 'Question added successfully.' });
        onQuestionAdded(exam.exam_id);
      } else if (res.data.row_errors.length > 0) {
        setManualToast({ type: 'error', message: res.data.row_errors[0]?.errors[0] ?? 'Failed to add question.' });
      }
    } catch {
      setManualToast({ type: 'error', message: 'Failed to add question. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBulkUpload = async (): Promise<void> => {
    if (uploadFile === null) return;
    setIsUploading(true);
    setUploadResult(null);
    try {
      // Excel + any pictures it names (shrunk in the browser first).
      const res = await uploadQuestionBank(exam.exam_id, uploadFile, uploadPictures, setUploadStage);
      setUploadResult(res);
      if (res.inserted_count > 0) { onQuestionAdded(exam.exam_id); setUploadPictures([]); }
    } catch (thrown: unknown) {
      if (thrown !== null && typeof thrown === 'object' && 'response' in thrown) {
        const err = thrown as { response?: { data?: Partial<QuestionBankUploadResult> } };
        const d = err.response?.data;
        setUploadResult({
          success: false, message: d?.message ?? 'Upload failed.',
          inserted_count: 0, error_count: d?.error_count ?? 0, row_errors: d?.row_errors ?? [],
          image_errors: d?.image_errors,
        });
      }
    } finally {
      setIsUploading(false);
      setUploadStage(null);
    }
  };

  const fieldCls = (f: string): string => [
    'w-full bg-white border-2 rounded-xl px-3.5 py-2.5 text-[#0B1F14] text-sm',
    'placeholder:text-[#6B8479] focus:outline-none transition-all',
    formErrors[f]
      ? 'border-[#FCA5A5] focus:border-[#991B1B]'
      : 'border-[#D7F2E0] focus:border-[#4AE17A]',
  ].join(' ');

  return (
    <div className="bg-[#F4FBF6] border-t border-[#D7F2E0]">
      {checking && uploadFile !== null && (
        <BankPreviewModal examId={exam.exam_id} title={exam.exam_title} excel={uploadFile} pictures={uploadPictures}
          onBack={() => setChecking(false)}
          onSave={async () => { await handleBulkUpload(); setChecking(false); }} />
      )}
      {viewing && <BankViewerModal examId={exam.exam_id} title={exam.exam_title} onClose={() => setViewing(false)} />}

      <div className="flex items-center gap-3 px-6 py-3.5 border-b border-[#D7F2E0]">
        <BookOpen size={15} className="text-[#15803D]" />
        <p className="text-[#3D5347] text-base font-semibold">
          Question Bank —{' '}
          <span className="text-[#15803D]">{exam.exam_title}</span>
        </p>
        <span className="ml-auto px-3 py-0.5 rounded-full bg-[#E7FBEE] text-[#15803D] text-sm font-semibold border border-[#86EFAC]">
          {exam.question_count} / {exam.total_questions_to_show} questions
        </span>
        {exam.question_count > 0 && (
          <button type="button" onClick={() => setViewing(true)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] hover:underline">
            <Eye size={14} /> View questions
          </button>
        )}
      </div>

      <div className="flex border-b border-[#D7F2E0]">
        {(['manual', 'upload'] as const).map((tab) => (
          <button
            key       = {tab}
            type      = "button"
            onClick   = {() => setActiveTab(tab)}
            className = {[
              'flex items-center gap-2 px-6 py-3 text-sm font-semibold transition-all border-b-2',
              activeTab === tab
                ? 'text-[#15803D] border-[#4AE17A] bg-[#E7FBEE]'
                : 'text-[#6B8479] border-transparent hover:text-[#3D5347] hover:bg-[#F4FBF6]',
            ].join(' ')}
          >
            {tab === 'manual' ? <Plus size={14} /> : <Upload size={14} />}
            {tab === 'manual' ? 'Manual Entry' : 'Excel Upload'}
          </button>
        ))}
      </div>

      {activeTab === 'manual' && (
        <div className="p-6">
          {manualToast !== null && (
            <div className={[
              'flex items-center gap-2 mb-4 px-4 py-3 rounded-xl border text-base',
              manualToast.type === 'success'
                ? 'bg-[#E7FBEE] border-[#86EFAC] text-[#15803D]'
                : 'bg-[#FEF2F2] border-[#FCA5A5] text-[#991B1B]',
            ].join(' ')}>
              {manualToast.type === 'success'
                ? <CheckCircle size={16} />
                : <AlertCircle size={16} />
              }
              {manualToast.message}
              <button type="button" onClick={() => setManualToast(null)} className="ml-auto">
                <X size={14} />
              </button>
            </div>
          )}

          <form onSubmit={handleManualSubmit} noValidate className="space-y-4">
            <div>
              <label className="block text-[#3D5347] text-sm font-semibold mb-1.5">
                Question Text
              </label>
              <textarea
                rows        = {3}
                value       = {form.questionText}
                onChange    = {(e) => { setForm((p) => ({ ...p, questionText: e.target.value })); setFormErrors((p) => ({ ...p, questionText: '' })); }}
                disabled    = {isSubmitting}
                placeholder = "Enter the full question stem…"
                className   = {`${fieldCls('questionText')} resize-none`}
              />
              {formErrors.questionText && <p className="text-[#991B1B] text-sm mt-1">{formErrors.questionText}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              {(['A', 'B', 'C', 'D'] as const).map((letter) => {
                const key = `option${letter}` as keyof QuestionFormState;
                return (
                  <div key={letter}>
                    <label className="block text-[#3D5347] text-sm font-semibold mb-1.5">
                      Option {letter}
                    </label>
                    <input
                      type        = "text"
                      value       = {form[key]}
                      onChange    = {(e) => { setForm((p) => ({ ...p, [key]: e.target.value })); setFormErrors((p) => ({ ...p, [key]: '' })); }}
                      disabled    = {isSubmitting}
                      placeholder = {`Choice ${letter}`}
                      className   = {fieldCls(key)}
                    />
                    {formErrors[key] && <p className="text-[#991B1B] text-sm mt-0.5">{formErrors[key]}</p>}
                  </div>
                );
              })}
            </div>

            <div className="flex items-end gap-4">
              <div className="flex-1">
                <label className="block text-[#3D5347] text-sm font-semibold mb-1.5">
                  Correct Answer
                </label>
                <div className="relative">
                  <select
                    value     = {form.correctOption}
                    onChange  = {(e) => { setForm((p) => ({ ...p, correctOption: e.target.value })); setFormErrors((p) => ({ ...p, correctOption: '' })); }}
                    disabled  = {isSubmitting}
                    className = {`${fieldCls('correctOption')} appearance-none pr-10 ${form.correctOption === '' ? 'text-[#6B8479]' : 'text-[#15803D] font-bold'}`}
                  >
                    <option value="" disabled>Select…</option>
                    {VALID_OPTIONS.map((o) => (
                      <option key={o} value={o} className="text-[#0B1F14] font-bold">{o}</option>
                    ))}
                  </select>
                  <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B8479] pointer-events-none" />
                </div>
                {formErrors.correctOption && <p className="text-[#991B1B] text-sm mt-0.5">{formErrors.correctOption}</p>}
              </div>
              <button
                type      = "submit"
                disabled  = {isSubmitting}
                className = "flex items-center gap-2 px-5 py-2.5 rounded-xl text-base font-bold text-[#0B1F14] bg-[#4AE17A] hover:bg-[#22B85C] transition-colors disabled:opacity-50"
              >
                {isSubmitting ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}
                Add Question
              </button>
            </div>
          </form>
        </div>
      )}

      {activeTab === 'upload' && (
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between gap-3 bg-white border border-[#D7F2E0] rounded-xl px-5 py-3.5">
            <div className="flex items-center gap-2">
              <FileSpreadsheet size={16} className="text-[#15803D]" />
              <p className="text-[#3D5347] text-sm font-semibold">
                Columns: Question Text · Option A–D · Correct Answer (optional: Section, Group, Image)
              </p>
            </div>
            <a
              href      = "/templates/question_upload_template.xlsx"
              download
              className = "flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4AE17A] hover:bg-[#22B85C] text-[#0B1F14] text-sm font-bold transition-colors flex-shrink-0"
            >
              <Download size={14} /> Template
            </a>
          </div>

          <div
            onDragOver = {(e) => { e.preventDefault(); setIsDragOver(true); }}
            onDragLeave= {() => setIsDragOver(false)}
            onDrop     = {(e: React.DragEvent<HTMLDivElement>) => {
              e.preventDefault();
              setIsDragOver(false);
              const f = e.dataTransfer.files[0];
              if (f !== undefined) { setUploadFile(f); setUploadResult(null); }
            }}
            onClick    = {() => fileRef.current?.click()}
            className  = {[
              'border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all',
              isDragOver
                ? 'border-[#4AE17A] bg-[#E7FBEE]'
                : uploadFile !== null
                ? 'border-[#86EFAC] bg-[#E7FBEE]'
                : 'border-[#D7F2E0] hover:border-[#22B85C] bg-white',
            ].join(' ')}
          >
            <input
              ref      = {fileRef}
              type     = "file"
              accept   = ".xlsx,.xls,.csv"
              className= "hidden"
              onChange = {(e) => {
                const f = e.target.files?.[0];
                if (f !== undefined) { setUploadFile(f); setUploadResult(null); }
              }}
            />
            <Upload
              size      = {28}
              className = {[
                'mx-auto mb-3',
                isDragOver    ? 'text-[#4AE17A]' :
                uploadFile !== null ? 'text-[#15803D]' :
                'text-[#6B8479]',
              ].join(' ')}
            />
            {uploadFile !== null ? (
              <p className="text-[#15803D] text-base font-semibold">{uploadFile.name}</p>
            ) : (
              <>
                <p className="text-[#3D5347] text-base font-semibold">Drag & drop spreadsheet here</p>
                <p className="text-[#6B8479] text-sm mt-1">or click to browse · .xlsx, .xls, .csv</p>
              </>
            )}
          </div>

          <QuestionPicturesPicker pictures={uploadPictures} onPictures={setUploadPictures} disabled={isUploading} />
          <UploadStageText stage={uploadStage} />

          {uploadFile !== null && (
            <div className="flex items-center justify-between">
              <button
                type      = "button"
                onClick   = {() => { setUploadFile(null); setUploadResult(null); }}
                className = "text-[#6B8479] text-sm hover:text-[#3D5347] transition-colors flex items-center gap-1.5 font-medium"
              >
                <X size={14} /> Remove file
              </button>
              <button
                type      = "button"
                onClick   = {() => { setUploadResult(null); setChecking(true); }}
                disabled  = {isUploading}
                className = "flex items-center gap-2 px-5 py-2.5 rounded-xl text-base font-bold text-[#0B1F14] bg-[#4AE17A] hover:bg-[#22B85C] transition-colors disabled:opacity-50"
              >
                {isUploading
                  ? <><Loader2 size={15} className="animate-spin" /> Uploading…</>
                  : <><Eye size={15} /> Check file</>
                }
              </button>
            </div>
          )}

          {uploadResult !== null && (
            <div className={[
              'rounded-xl border px-5 py-4 text-base',
              uploadResult.inserted_count > 0
                ? 'bg-[#E7FBEE] border-[#86EFAC] text-[#15803D]'
                : 'bg-[#FEF2F2] border-[#FCA5A5] text-[#991B1B]',
            ].join(' ')}>
              <p className="font-semibold">{uploadResult.message}</p>
              {describeProblems(uploadResult).length > 0 && (
                <ul className="mt-2 space-y-1 text-sm max-h-48 overflow-y-auto">
                  {describeProblems(uploadResult).map((line) => <li key={line}>{line}</li>)}
                </ul>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
