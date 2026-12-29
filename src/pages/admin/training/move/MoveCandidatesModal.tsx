// Move candidates to another batch (e.g. split a cohort into a morning
// and an afternoon group). Only candidates who have not started can move.
import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, ArrowRightLeft, Loader2, Search } from 'lucide-react';
import axiosInstance from '../../../../api/axiosInstance';
import { Field, Modal, inputCls, primaryBtn, secondaryBtn, type Toast } from '../trainingUi';
import { apiError } from '../trainingHelpers';

export interface MovableCandidate {
  readonly id       : number;
  readonly full_name: string;
  readonly login_pin: string;
  readonly started  : boolean;    // started or wrote: stays
}
interface Target { readonly id: number; readonly name: string; readonly course_name: string; readonly candidates: number }

interface Props {
  readonly batchId   : number;
  readonly candidates: MovableCandidate[];
  readonly onClose   : () => void;
  readonly onMoved   : () => void;
  readonly notify    : (t: Toast) => void;
}

export function MoveCandidatesModal({ batchId, candidates, onClose, onMoved, notify }: Props): React.JSX.Element {
  const [targets, setTargets] = useState<Target[] | null>(null);
  const [to, setTo] = useState<string>('');
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [search, setSearch] = useState<string>('');
  const [busy, setBusy] = useState<boolean>(false);
  const [skipped, setSkipped] = useState<{ name: string; reason: string }[] | null>(null);

  useEffect(() => {
    void axiosInstance.get<{ batches: Target[] }>(`/api/training/batches/${batchId}/move-targets`)
      .then((r) => setTargets(r.data.batches)).catch(() => setTargets([]));
  }, [batchId]);

  const movable = candidates.filter((c) => !c.started);
  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q ? candidates.filter((c) => c.full_name.toLowerCase().includes(q) || c.login_pin.toLowerCase().includes(q)) : candidates;
  }, [candidates, search]);
  const toggle = (id: number): void => setPicked((p) => { const n = new Set(p); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const allShownPicked = shown.filter((c) => !c.started).every((c) => picked.has(c.id));

  const move = async (): Promise<void> => {
    setBusy(true); setSkipped(null);
    try {
      const r = await axiosInstance.post<{ message: string; moved: string[]; skipped: { name: string; reason: string }[] }>(
        `/api/training/batches/${batchId}/candidates/move`, { candidate_ids: [...picked], to_batch_id: Number(to) });
      notify({ type: 'success', message: r.data.message });
      if (r.data.moved.length > 0) onMoved();
      if (r.data.skipped.length > 0) { setSkipped(r.data.skipped); setPicked(new Set()); } else onClose();
    } catch (e: unknown) { notify({ type: 'error', message: apiError(e, 'Could not move the candidates.') }); }
    finally { setBusy(false); }
  };

  return (
    <Modal title="Move candidates to another batch" onClose={onClose} wide>
      <div className="space-y-4">
        <p className="text-base text-[#3D5347]">
          They keep their PIN and details. Only candidates who have not started can move. JAMB mock candidates keep their subjects, so the other batch needs subjects with the same names.
        </p>
        {targets !== null && targets.length === 0 && (
          <p className="rounded-xl border border-[#FCD34D] bg-[#FFFBEB] px-4 py-3 text-[#92400E]">There is no other batch of this kind to move to. Create one first (Training &amp; JAMB Mock → the course → New batch).</p>
        )}
        {targets !== null && targets.length > 0 && (
          <Field label="Move to">
            <select className={inputCls} value={to} onChange={(e) => setTo(e.target.value)}>
              <option value="">Choose a batch…</option>
              {targets.map((t) => <option key={t.id} value={t.id}>{t.course_name} · {t.name} ({t.candidates} candidates)</option>)}
            </select>
          </Field>
        )}
        {skipped && (
          <div className="rounded-xl border border-[#FCD34D] bg-[#FFFBEB] px-4 py-3 text-[#92400E]">
            <p className="flex items-center gap-2 font-semibold"><AlertCircle size={16} /> Not moved:</p>
            <ul className="mt-1 list-disc pl-6 text-sm">{skipped.map((s) => <li key={s.name}>{s.name}: {s.reason}</li>)}</ul>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[200px] flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6B8479]" />
            <input className={`${inputCls} !pl-9`} placeholder="Search name or PIN" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <button type="button" className={secondaryBtn} disabled={movable.length === 0}
            onClick={() => setPicked((p) => { const n = new Set(p); for (const c of shown) if (!c.started) { if (allShownPicked) n.delete(c.id); else n.add(c.id); } return n; })}>
            {allShownPicked && shown.some((c) => !c.started) ? 'Untick all shown' : 'Tick all shown'}
          </button>
        </div>
        <ul className="max-h-[40vh] divide-y divide-[#EEF7F1] overflow-y-auto rounded-xl border border-[#D7F2E0]">
          {shown.map((c) => (
            <li key={c.id}>
              <label className={`flex items-center gap-3 px-4 py-2 ${c.started ? 'opacity-60' : 'cursor-pointer hover:bg-[#F8FCF9]'}`}>
                <input type="checkbox" className="h-5 w-5 accent-[#16A34A]" disabled={c.started} checked={picked.has(c.id)} onChange={() => toggle(c.id)} />
                <span className="flex-1 text-base text-[#0B1F14]">{c.full_name} <span className="font-mono text-xs text-[#6B8479]">{c.login_pin}</span></span>
                {c.started && <span className="text-xs text-[#6B8479]">Started — stays</span>}
              </label>
            </li>
          ))}
        </ul>
        <div className="flex justify-end gap-3">
          <button type="button" className={secondaryBtn} onClick={onClose}>Close</button>
          <button type="button" className={primaryBtn} disabled={busy || picked.size === 0 || !to} onClick={() => void move()}>
            {busy ? <Loader2 size={16} className="animate-spin" /> : <ArrowRightLeft size={16} />} Move {picked.size || ''} candidate{picked.size === 1 ? '' : 's'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
