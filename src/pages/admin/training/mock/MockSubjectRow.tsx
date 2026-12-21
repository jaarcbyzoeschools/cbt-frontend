// One subject: question bank size, upload questions.
import React, { useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Loader2, Pencil, Trash2, Upload } from 'lucide-react';
import axiosInstance from '../../../../api/axiosInstance';
import type { MockPoolSubject } from '../../../../types/mock';
import { apiError, dangerIconBtn, iconBtn, secondaryBtn, type Toast } from '../trainingUi';

interface UploadResponse {
  inserted_count: number;
  error_count   : number;
  row_errors?   : { row?: number; errors?: string[] }[];
}

interface Props {
  readonly subject  : MockPoolSubject;
  readonly notify   : (t: Toast) => void;
  readonly onChanged: () => Promise<void>;
  readonly onRowErrors: (title: string, lines: string[]) => void;
  readonly onEdit     : (s: MockPoolSubject) => void;
  readonly onDelete   : (s: MockPoolSubject) => void;
}

export function MockSubjectRow({ subject, notify, onChanged, onRowErrors, onEdit, onDelete }: Props): React.JSX.Element {
  const input = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState<boolean>(false);
  const enough = subject.question_count >= subject.total_questions_to_show;

  const upload = async (file: File): Promise<void> => {
    setBusy(true);
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await axiosInstance.post<UploadResponse>(
        `/api/upload/questions?exam_id=${subject.id}`, fd,
        { headers: { 'Content-Type': 'multipart/form-data' } });
      await onChanged();
      notify({ type: 'success', message: `${res.data.inserted_count} question(s) added to "${subject.title}".` });
      if (res.data.error_count > 0 && Array.isArray(res.data.row_errors)) {
        onRowErrors(`${res.data.error_count} row(s) were skipped`,
          res.data.row_errors.map((r) => `Row ${r.row ?? '?'}: ${(r.errors ?? []).join('; ')}`));
      }
    } catch (e: unknown) {
      notify({ type: 'error', message: apiError(e, 'Upload failed.') });
    } finally {
      setBusy(false);
      if (input.current !== null) input.current.value = '';
    }
  };

  return (
    <div className="bg-white border border-[#D7F2E0] rounded-2xl px-5 py-4 flex flex-wrap items-center gap-4">
      <div className="flex-1 min-w-[200px]">
        <p className="text-[#0B1F14] text-base font-semibold">
          {subject.title}
          {subject.is_compulsory && <span className="ml-2 text-xs font-bold text-[#15803D] bg-[#E7FBEE] border border-[#86EFAC] rounded-full px-2 py-0.5">Compulsory</span>}
        </p>
        <p className="text-[#6B8479] text-sm">Each candidate gets {subject.total_questions_to_show} questions (random from the bank)</p>
      </div>
      <p className={`flex items-center gap-1.5 text-sm font-semibold ${enough ? 'text-[#15803D]' : 'text-[#991B1B]'}`}>
        {enough ? <CheckCircle2 size={15} /> : <AlertTriangle size={15} />}
        {subject.question_count} in bank
      </p>
      <input ref={input} type="file" accept=".xlsx,.xls,.csv" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) void upload(f); }} />
      <button type="button" className={secondaryBtn} disabled={busy} onClick={() => input.current?.click()}>
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />} Upload questions
      </button>
      <button type="button" className={iconBtn} title="Edit subject" onClick={() => onEdit(subject)}><Pencil size={16} /></button>
      <button type="button" className={dangerIconBtn} title="Delete subject" onClick={() => onDelete(subject)}><Trash2 size={16} /></button>
    </div>
  );
}
