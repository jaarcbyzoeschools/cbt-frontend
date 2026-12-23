// Step 5: the class's report cards as one PDF, or one student at a time.
import React, { useEffect, useState } from 'react';
import { Download, Files, Loader2 } from 'lucide-react';
import axiosInstance from '../../../api/axiosInstance';
import type { ReportCardSummaryListItem } from '../../../types/exam';
import { apiMsg, saveBlob } from './useReportCards';
import { btnPrimary } from './Step';

interface Props {
  readonly params   : { academic_session: string; term: number; class_id: number; branch_id: number };
  readonly className: string;
  readonly onError  : (m: string) => void;
}

export function Downloads({ params, className, onError }: Props): React.JSX.Element {
  const [students, setStudents] = useState<ReportCardSummaryListItem[]>([]);
  const [busy, setBusy] = useState<number | 'all' | null>(null);

  useEffect(() => {
    void axiosInstance.get<{ summaries: ReportCardSummaryListItem[] }>('/api/admin/report-cards/summaries', { params })
      .then((r) => setStudents(r.data.summaries ?? [])).catch(() => setStudents([]));
  }, [params]);

  const get = async (id: number | 'all', url: string, p: object, name: string): Promise<void> => {
    setBusy(id);
    try {
      const r = await axiosInstance.get(url, { params: p, responseType: 'blob' });
      saveBlob(r.data as BlobPart, name);
    } catch (e: unknown) {
      const data = (e as { response?: { data?: Blob } }).response?.data;
      let m = 'Could not download.';
      if (data instanceof Blob) { try { m = (JSON.parse(await data.text()) as { message?: string }).message ?? m; } catch { /* not JSON */ } }
      else m = apiMsg(e, m);
      onError(m);
    } finally { setBusy(null); }
  };

  return (
    <div className="space-y-3">
      <button type="button" className={btnPrimary} disabled={busy !== null}
        onClick={() => void get('all', '/api/admin/report-cards/bulk-pdf', params, `ReportCards_${className.replace(/\W+/g, '_')}.pdf`)}>
        {busy === 'all' ? <Loader2 size={16} className="animate-spin" /> : <Files size={16} />} Download the whole class (one PDF)
      </button>
      <ul className="max-h-80 divide-y divide-[#EEF7F1] overflow-y-auto rounded-xl border border-[#D7F2E0]">
        {students.map((s) => (
          <li key={s.student_id} className="flex items-center gap-3 px-4 py-2">
            <span className="flex-1 truncate text-base text-[#0B1F14]">{s.full_name}</span>
            <button type="button" disabled={busy !== null}
              onClick={() => void get(s.student_id, `/api/admin/report-cards/${s.student_id}/pdf`,
                { academic_session: params.academic_session, term: params.term }, `ReportCard_${s.full_name.replace(/\s+/g, '_')}.pdf`)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#BAE6FD] bg-[#EFF6FF] px-3 py-1.5 text-sm font-semibold text-[#0369A1] hover:bg-[#DBEAFE] disabled:opacity-50">
              {busy === s.student_id ? <Loader2 size={13} className="animate-spin" /> : <Download size={13} />} PDF
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
