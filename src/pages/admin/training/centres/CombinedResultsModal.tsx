// Both centres' results together, highest score first (no positions).
import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Download, Loader2, Search, Trash2 } from 'lucide-react';
import axiosInstance from '../../../../api/axiosInstance';
import type { CombinedResults } from '../../../../types/centres';
import { Modal, inputCls, secondaryBtn, type Toast } from '../trainingUi';
import { apiError, downloadFile } from '../trainingHelpers';

interface Props { readonly batchId: number; readonly onClose: () => void; readonly notify: (t: Toast) => void }

const key = (s: string): string => s.trim().toLowerCase();

export function CombinedResultsModal({ batchId, onClose, notify }: Props): React.JSX.Element {
  const [data, setData] = useState<CombinedResults | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState<string>('');
  const [centre, setCentre] = useState<string>('all');
  const [busy, setBusy] = useState<boolean>(false);

  const load = async (): Promise<void> => {
    try { setData((await axiosInstance.get<CombinedResults>(`/api/centres/batches/${batchId}/results/combined`)).data); }
    catch (e: unknown) { setError(apiError(e, 'Could not load the combined results.')); }
  };
  useEffect(() => { void load(); }, [batchId]); // eslint-disable-line react-hooks/exhaustive-deps

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (data?.rows ?? []).filter((r) => (centre === 'all' || r.centre_code === centre)
      && (!q || r.full_name.toLowerCase().includes(q) || r.login_pin.toLowerCase().includes(q)));
  }, [data, search, centre]);

  const remove = async (code: string, name: string): Promise<void> => {
    if (!window.confirm(`Take ${name}'s results out of the combined list? You can import their file again later.`)) return;
    try { await axiosInstance.delete(`/api/centres/batches/${batchId}/results/${code}`); await load(); notify({ type: 'success', message: `${name}'s results removed.` }); }
    catch (e: unknown) { notify({ type: 'error', message: apiError(e, 'Could not remove them.') }); }
  };

  return (
    <Modal title="Combined results (both centres)" onClose={onClose} wide>
      <div className="space-y-4">
        {error && <p className="flex items-center gap-2 text-[#991B1B]"><AlertCircle size={16} />{error}</p>}
        {!data && !error && <div className="h-40 animate-pulse rounded-xl bg-[#F4FBF6]" />}
        {data && (
          <>
            <div className="flex flex-wrap gap-2">
              {data.centres.map((c) => (
                <span key={c.code} className="inline-flex items-center gap-2 rounded-xl border border-[#D7F2E0] bg-[#F8FCF9] px-3 py-2 text-sm">
                  <b className="text-[#0B1F14]">{c.name}</b> <span className="text-[#6B8479]">{c.count} sat{c.here ? ' · this centre' : ' · imported'}</span>
                  {!c.here && <button type="button" onClick={() => void remove(c.code, c.name)} className="text-[#991B1B]" title="Remove these imported results" aria-label={`Remove ${c.name}`}><Trash2 size={13} /></button>}
                </span>
              ))}
              {data.centres.every((c) => c.here) && <span className="text-sm text-[#92400E]">No results from the other centre yet. Use "Import other centre's results".</span>}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative min-w-[200px] flex-1">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6B8479]" />
                <input className={`${inputCls} !pl-9`} placeholder="Search name or PIN" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <select className={`${inputCls} !w-auto`} value={centre} onChange={(e) => setCentre(e.target.value)}>
                <option value="all">Both centres</option>
                {data.centres.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
              </select>
              <button type="button" className={secondaryBtn} disabled={busy} onClick={async () => {
                setBusy(true);
                try { await downloadFile(`/api/centres/batches/${batchId}/results/combined.xlsx`, 'Combined_results.xlsx'); }
                catch { notify({ type: 'error', message: 'Could not download the Excel file.' }); }
                finally { setBusy(false); }
              }}>{busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} Excel</button>
            </div>
            <div className="max-h-[55vh] overflow-auto rounded-xl border border-[#D7F2E0]">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 bg-[#F4FBF6] text-[#3D5347]">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Name</th><th className="px-3 py-2 font-semibold">PIN</th><th className="px-3 py-2 font-semibold">Centre</th>
                    {data.subjects.map((s) => <th key={s} className="px-3 py-2 font-semibold">{s}</th>)}
                    <th className="px-3 py-2 font-semibold">{data.mock ? 'Total /400' : 'Average %'}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.length === 0 && <tr><td colSpan={4 + data.subjects.length} className="px-3 py-6 text-center text-[#6B8479]">Nobody here.</td></tr>}
                  {rows.map((r) => {
                    const by = new Map(r.subjects.map((s) => [key(s.title), s.score]));
                    return (
                      <tr key={r.login_pin} className="border-t border-[#EEF7F1]">
                        <td className="px-3 py-2 font-semibold text-[#0B1F14]">{r.full_name}</td>
                        <td className="px-3 py-2 font-mono text-xs text-[#6B8479]">{r.login_pin}</td>
                        <td className="px-3 py-2 text-[#3D5347]">{r.centre_name}</td>
                        {data.subjects.map((s) => { const v = by.get(key(s)); return <td key={s} className="px-3 py-2 tabular-nums text-[#3D5347]">{v === undefined || v === null ? '—' : Number(v).toFixed(1)}</td>; })}
                        <td className="px-3 py-2 font-bold tabular-nums text-[#15803D]">{Number(r.total).toFixed(1)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="text-sm text-[#6B8479]">Highest score first. Imported results can't be changed here; their own centre is in charge of them.</p>
          </>
        )}
      </div>
    </Modal>
  );
}
