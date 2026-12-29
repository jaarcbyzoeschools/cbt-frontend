// Excel template download + bulk upload of candidates with their subjects.
import React, { useRef, useState } from 'react';
import { Download, FileSpreadsheet, Loader2, Upload } from 'lucide-react';
import axiosInstance from '../../../../api/axiosInstance';
import { Modal, secondaryBtn, type Toast } from '../trainingUi';
import { apiError, apiErrorFromBlob, downloadFile } from '../trainingHelpers';

interface Props {
  readonly batchId : number;
  readonly notify  : (t: Toast) => void;
  readonly onUploaded: () => Promise<void>;
}

interface UploadFail { message?: string; errors?: { row?: number; message?: string; errors?: string[] }[] }

export function MockCandidateUpload({ batchId, notify, onUploaded }: Props): React.JSX.Element {
  const input = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy]   = useState<boolean>(false);
  const [lines, setLines] = useState<string[] | null>(null);

  const template = async (): Promise<void> => {
    try { await downloadFile(`/api/mock/candidate-template?batch_id=${batchId}`, 'JAMB_Mock_Candidates.xlsx'); }
    catch (e: unknown) { notify({ type: 'error', message: await apiErrorFromBlob(e, 'Could not download the template.') }); }
  };

  const upload = async (file: File): Promise<void> => {
    setBusy(true);
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await axiosInstance.post<{ created_count: number }>(
        `/api/mock/batches/${batchId}/candidates/upload`, fd,
        { headers: { 'Content-Type': 'multipart/form-data' } });
      await onUploaded();
      notify({ type: 'success', message: `${res.data.created_count} candidate(s) added with their subjects.` });
    } catch (e: unknown) {
      const data = (e as { response?: { data?: UploadFail } }).response?.data;
      if (data?.errors !== undefined && data.errors.length > 0) {
        setLines(data.errors.map((r) => {
          const text = r.message ?? (r.errors ?? []).join('; ');
          return r.row !== undefined ? `Row ${r.row}: ${text}` : text;
        }));
      }
      notify({ type: 'error', message: apiError(e, 'Upload failed. Nothing was saved.') });
    } finally {
      setBusy(false);
      if (input.current !== null) input.current.value = '';
    }
  };

  return (
    <>
      <button type="button" className={secondaryBtn} onClick={() => void template()}>
        <Download size={16} /> Excel template
      </button>
      <input ref={input} type="file" accept=".xlsx,.xls,.csv" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) void upload(f); }} />
      <button type="button" className={secondaryBtn} disabled={busy} onClick={() => input.current?.click()}>
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
        <FileSpreadsheet size={16} /> Upload Excel
      </button>
      {lines !== null && (
        <Modal title="Fix these rows and upload again" onClose={() => setLines(null)}>
          <ul className="space-y-1 text-base text-[#991B1B] max-h-72 overflow-y-auto">
            {lines.map((l) => <li key={l}>{l}</li>)}
          </ul>
          <p className="text-[#6B8479] text-sm pt-3">Nothing was saved.</p>
        </Modal>
      )}
    </>
  );
}
