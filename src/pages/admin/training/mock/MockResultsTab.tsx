// Results tab: four scores per candidate, total out of 400, rank, exports.
import React, { useCallback, useEffect, useState } from 'react';
import { Download, FileText, Loader2, Mail, RefreshCw } from 'lucide-react';
import { EmailResultsModal } from '../email/EmailResultsModal';
import { ResultsExchange } from '../centres/ResultsExchange';
import axiosInstance from '../../../../api/axiosInstance';
import type { MockResultsResponse } from '../../../../types/mock';
import { secondaryBtn, type Toast } from '../trainingUi';
import { apiError, apiErrorFromBlob, downloadFile, ordinal } from '../trainingHelpers';
import { RetakeBadge } from '../../../../components/resets/RetakeBadge';

interface Props { readonly batchId: number; readonly notify: (t: Toast) => void }

export function MockResultsTab({ batchId, notify }: Props): React.JSX.Element {
  const [data, setData] = useState<MockResultsResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [emailing, setEmailing] = useState<boolean>(false);

  const load = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const res = await axiosInstance.get<MockResultsResponse>(`/api/mock/batches/${batchId}/results`);
      setData(res.data);
    } catch (e: unknown) {
      notify({ type: 'error', message: apiError(e, 'Failed to load results.') });
    } finally { setLoading(false); }
  }, [batchId, notify]);

  useEffect((): void => { void load(); }, [load]);

  const download = async (key: string, url: string, name: string): Promise<void> => {
    setBusy(key);
    try { await downloadFile(url, name); }
    catch (e: unknown) { notify({ type: 'error', message: await apiErrorFromBlob(e, 'Download failed.') }); }
    finally { setBusy(null); }
  };

  const rows = data?.rows ?? [];
  const sat = rows.filter((r) => r.sat);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-[#6B8479] text-sm flex-1">
          {sat.length} of {rows.length} candidates have written. Scores are out of 100 per subject, 400 in total.
        </p>
        <button type="button" className={secondaryBtn} onClick={() => void load()} disabled={loading}>
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
        <button type="button" className={secondaryBtn} disabled={busy !== null}
          onClick={() => void download('xlsx', `/api/mock/batches/${batchId}/results/export`, 'JAMB_Mock_Results.xlsx')}>
          {busy === 'xlsx' ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} Excel
        </button>
        <button type="button" className={secondaryBtn} disabled={busy !== null || sat.length === 0}
          onClick={() => void download('pdf', `/api/mock/batches/${batchId}/statements`, 'Statements_of_Result.pdf')}>
          {busy === 'pdf' ? <Loader2 size={16} className="animate-spin" /> : <FileText size={16} />} All statements (PDF)
        </button>
        <button type="button" className={secondaryBtn} disabled={sat.length === 0} onClick={() => setEmailing(true)}>
          <Mail size={16} /> Email results
        </button>
        <ResultsExchange batchId={batchId} notify={notify} />
      </div>
      {emailing && <EmailResultsModal batchId={batchId} notify={notify} onClose={() => setEmailing(false)} />}

      {rows.length === 0 && !loading && (
        <div className="bg-white border border-[#D7F2E0] rounded-2xl px-6 py-10 text-center text-[#6B8479]">No candidates yet.</div>
      )}
      {rows.length > 0 && (
        <div className="bg-white border border-[#D7F2E0] rounded-2xl overflow-x-auto">
          <table className="w-full text-left text-base">
            <thead>
              <tr className="text-[#6B8479] text-sm border-b border-[#D7F2E0]">
                <th className="px-4 py-3 font-semibold">Position</th>
                <th className="px-4 py-3 font-semibold">Candidate</th>
                <th className="px-4 py-3 font-semibold">Subjects (each /100)</th>
                <th className="px-4 py-3 font-semibold text-right">Total /400</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D7F2E0]">
              {[...rows].sort((a, b) => (a.position ?? 1e9) - (b.position ?? 1e9)).map((r) => (
                <tr key={r.candidate.id}>
                  <td className="px-4 py-3 tabular-nums text-[#3D5347]">{r.position !== null ? ordinal(r.position) : '—'}</td>
                  <td className="px-4 py-3 text-[#0B1F14] font-semibold">
                    {r.candidate.full_name}
                    {r.submitted_late && <span className="ml-2 text-xs text-[#92400E]">late</span>}
                    <span className="ml-2"><RetakeBadge attempts={r.previous_attempts ?? []} /></span>
                  </td>
                  <td className="px-4 py-3 text-sm text-[#3D5347]">
                    {r.subjects.length === 0 ? '—' : r.subjects.map((s) => `${s.title}: ${s.score === null ? '—' : s.score.toFixed(0)}`).join(' · ')}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-[#0B1F14] font-bold">{r.total === null ? '—' : r.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
