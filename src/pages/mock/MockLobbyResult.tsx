// Released result on the lobby: four scores, total out of 400, statement download.
import React, { useState } from 'react';
import { Award, Download, Loader2 } from 'lucide-react';
import type { MockResultSummary } from '../../types/mock';
import { apiErrorFromBlob, downloadFile } from '../admin/training/trainingHelpers';

export function MockLobbyResult({ result }: { readonly result: MockResultSummary }): React.JSX.Element {
  const [busy, setBusy] = useState<boolean>(false);
  const [err, setErr]   = useState<string | null>(null);

  const download = async (): Promise<void> => {
    setBusy(true); setErr(null);
    try { await downloadFile('/api/mock/me/statement', 'Statement_of_Result.pdf'); }
    catch (e: unknown) { setErr(await apiErrorFromBlob(e, 'Could not download your statement.')); }
    finally { setBusy(false); }
  };

  return (
    <div className="bg-white border border-[#86EFAC] rounded-2xl overflow-hidden">
      <div className="bg-[#E7FBEE] px-5 py-3 flex items-center gap-2">
        <Award size={18} className="text-[#15803D]" />
        <p className="text-[#15803D] text-base font-bold">Your Result</p>
      </div>
      <ul className="divide-y divide-[#D7F2E0]">
        {result.subjects.map((s) => (
          <li key={s.exam_id} className="flex justify-between px-5 py-2.5 text-base">
            <span className="text-[#0B1F14] font-semibold">{s.title}</span>
            <span className="tabular-nums text-[#0B1F14]">{s.score === null ? '—' : s.score.toFixed(0)} / 100</span>
          </li>
        ))}
      </ul>
      <div className="px-5 py-4 flex flex-wrap items-center gap-4 border-t border-[#D7F2E0]">
        <p className="text-[#0B1F14] text-2xl font-bold tabular-nums">
          Total {result.total_score ?? 0} / {result.max_total}
        </p>
        <button type="button" onClick={() => void download()} disabled={busy}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-base font-bold text-[#0B1F14] bg-[#4AE17A] hover:bg-[#22B85C] disabled:opacity-50">
          {busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} Download Statement of Result
        </button>
      </div>
      {err !== null && <p className="text-[#991B1B] text-sm px-5 pb-3">{err}</p>}
    </div>
  );
}
