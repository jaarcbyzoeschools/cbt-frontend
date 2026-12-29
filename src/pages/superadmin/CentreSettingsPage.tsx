// ================================================================
//  CENTRE SETTINGS (Super Admin): which centre this server is.
//  The code goes into every new candidate PIN (TA…, TB…) so the two
//  centres' servers never hand out the same PIN; seats per batch is
//  how many candidates one batch can hold here.
// ================================================================

import React, { useEffect, useState } from 'react';
import { AlertCircle, Building, CheckCircle, Loader2, Save } from 'lucide-react';
import axiosInstance from '../../api/axiosInstance';
import type { CentreSettings } from '../../types/centres';
import { Card, Field, inputCls } from './reportSettings/ui';

const msg = (e: unknown, f: string): string => (e as { response?: { data?: { message?: string } } }).response?.data?.message ?? f;

export default function CentreSettingsPage(): React.JSX.Element {
  const [saved, setSaved] = useState<CentreSettings | null>(null);
  const [v, setV] = useState<CentreSettings | null>(null);
  const [busy, setBusy] = useState<boolean>(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    void axiosInstance.get<{ centre: CentreSettings }>('/api/superadmin/centre')
      .then((r) => { setSaved(r.data.centre); setV(r.data.centre); })
      .catch((e: unknown) => setNote({ ok: false, text: msg(e, 'Could not load the centre settings.') }));
  }, []);

  if (!v || !saved) {
    return note ? <p className="flex items-center gap-2 text-[#991B1B]"><AlertCircle size={17} />{note.text}</p>
      : <div className="h-64 animate-pulse rounded-2xl border border-[#D7F2E0] bg-white" />;
  }
  const changed = JSON.stringify(v) !== JSON.stringify(saved);
  const codeChanged = !!saved.code && v.code.toUpperCase() !== saved.code;

  const save = async (): Promise<void> => {
    setBusy(true);
    try {
      const r = await axiosInstance.put<{ centre: CentreSettings }>('/api/superadmin/centre', v);
      setSaved(r.data.centre); setV(r.data.centre);
      setNote({ ok: true, text: 'Saved. New candidates get PINs starting T' + r.data.centre.code + '.' });
    } catch (e: unknown) { setNote({ ok: false, text: msg(e, 'Could not save.') }); }
    finally { setBusy(false); }
  };

  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-[#0B1F14]"><Building size={22} /> Centre Settings</h1>
        <p className="mt-1 text-base text-[#6B8479]">Which centre this server is. Each centre has its own server; set this once on each.</p>
      </div>
      {!saved.code && (
        <p className="rounded-xl border border-[#FCD34D] bg-[#FFFBEB] px-4 py-3 text-[#92400E]">
          Not set yet. Until it is, PINs have no centre letter and candidates and results can't be exported to the other centre.
        </p>
      )}
      <Card n={1} title="This centre">
        <div className="grid gap-4 sm:grid-cols-[1fr_10rem]">
          <Field label="Name" hint='Shown on the other centre&apos;s combined results, e.g. "Centre 1 – Ogbomoso"'>
            <input className={inputCls} value={v.name} maxLength={100} onChange={(e) => { setV({ ...v, name: e.target.value }); setNote(null); }} />
          </Field>
          <Field label="Code (one letter)" hint="A, B, …">
            <input className={`${inputCls} text-center font-mono text-lg uppercase`} value={v.code} maxLength={1}
              onChange={(e) => { setV({ ...v, code: e.target.value.toUpperCase().replace(/[^A-Z]/g, '') }); setNote(null); }} />
          </Field>
        </div>
        <p className="text-sm text-[#6B8479]">
          New candidate PINs start with T and this letter: <code className="rounded bg-[#F4FBF6] px-1 text-[#15803D]">T{v.code || '?'}7K2Q</code>.
          Give the other centre a <b>different</b> letter, so the two servers can never give out the same PIN. PINs already given out don't change.
        </p>
        {codeChanged && <p className="text-sm font-semibold text-[#92400E]">Changing the letter only affects new PINs. Make sure the other centre isn't using {v.code || 'it'}.</p>}
      </Card>
      <Card n={2} title="Seats" hint="How many candidates one batch can hold here, usually the number of computers for one sitting.">
        <div className="max-w-xs">
          <Field label="Seats per batch" hint="0 = no limit. A Super Admin can give one batch a different number from its Candidates tab.">
            <input type="number" min={0} className={inputCls} value={v.seats_per_batch}
              onChange={(e) => { setV({ ...v, seats_per_batch: Math.max(0, Math.floor(Number(e.target.value) || 0)) }); setNote(null); }} />
          </Field>
        </div>
      </Card>
      {note && (
        <p className={`flex items-center gap-2 rounded-xl px-4 py-3 text-base ${note.ok ? 'bg-[#E7FBEE] text-[#15803D]' : 'bg-[#FEF2F2] text-[#991B1B]'}`}>
          {note.ok ? <CheckCircle size={17} /> : <AlertCircle size={17} />}{note.text}
        </p>
      )}
      <div className="flex justify-end">
        <button type="button" disabled={busy || !changed} onClick={() => void save()}
          className="inline-flex items-center gap-2 rounded-xl bg-[#4AE17A] px-6 py-2.5 text-base font-bold text-[#0B1F14] hover:bg-[#22B85C] disabled:opacity-50">
          {busy ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Save
        </button>
      </div>
    </div>
  );
}
