// Up to 2 signatures: title, name, and an optional signature picture.
import React, { useRef, useState } from 'react';
import { ImagePlus, Loader2, Plus, Trash2, X } from 'lucide-react';
import axiosInstance from '../../../api/axiosInstance';
import type { Signature } from '../../../types/reportSettings';
import { Card, Field, inputCls } from './ui';

interface Props {
  readonly value      : Signature[];
  readonly onChange   : (v: Signature[]) => void;
  readonly nameHint?  : string;
  readonly n?         : number;
}

function SignatureRow({ s, onChange, onRemove, nameHint }: {
  readonly s: Signature; readonly onChange: (s: Signature) => void; readonly onRemove: () => void; readonly nameHint?: string;
}): React.JSX.Element {
  const file = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const upload = async (f: File): Promise<void> => {
    setBusy(true); setError(null);
    try {
      const fd = new FormData();
      fd.append('signature', f);
      const r = await axiosInstance.post<{ image_path: string }>('/api/superadmin/report-settings/signature', fd,
        { headers: { 'Content-Type': 'multipart/form-data' } });
      onChange({ ...s, image_path: r.data.image_path });
    } catch (e: unknown) {
      setError((e as { response?: { data?: { message?: string } } }).response?.data?.message ?? 'Could not upload the picture.');
    } finally { setBusy(false); }
  };

  return (
    <div className="rounded-xl border border-[#D7F2E0] bg-[#F8FCF9] p-4 space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Title"><input className={inputCls} value={s.title} maxLength={40} placeholder="Principal" onChange={(e) => onChange({ ...s, title: e.target.value })} /></Field>
        <Field label="Name (optional)" hint={nameHint}><input className={inputCls} value={s.name} maxLength={80} placeholder="Mrs. A. Adeyemi" onChange={(e) => onChange({ ...s, name: e.target.value })} /></Field>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <input ref={file} type="file" accept="image/png,image/jpeg,image/webp" className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void upload(f); }} />
        {s.image_path ? (
          <>
            <img src={`${axiosInstance.defaults.baseURL ?? ''}${s.image_path}`} alt="Signature" className="h-12 max-w-[180px] rounded-lg border border-[#D7F2E0] bg-white object-contain p-1" />
            <button type="button" onClick={() => onChange({ ...s, image_path: null })}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#991B1B] hover:underline"><X size={14} /> Remove picture</button>
          </>
        ) : (
          <button type="button" disabled={busy} onClick={() => file.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl border border-[#D7F2E0] bg-white px-3 py-2 text-sm font-semibold text-[#15803D] hover:border-[#4AE17A] disabled:opacity-50">
            {busy ? <Loader2 size={14} className="animate-spin" /> : <ImagePlus size={14} />} Add signature picture
          </button>
        )}
        <span className="text-xs text-[#6B8479]">PNG with a clear background works best.</span>
        <button type="button" onClick={onRemove} className="ml-auto inline-flex items-center gap-1 text-sm font-semibold text-[#991B1B] hover:underline">
          <Trash2 size={14} /> Remove signature
        </button>
      </div>
      {error && <p className="text-sm text-[#991B1B]">{error}</p>}
    </div>
  );
}

export function SignaturesEditor({ value, onChange, nameHint, n }: Props): React.JSX.Element {
  return (
    <Card n={n} title="Signatures" hint="Up to 2. One prints in the middle; two print left and right.">
      {value.length === 0 && <p className="text-[#6B8479] text-sm">No signature line will be printed.</p>}
      {value.map((s, i) => (
        <SignatureRow key={i} s={s} nameHint={nameHint}
          onChange={(n) => onChange(value.map((x, j) => (j === i ? n : x)))}
          onRemove={() => onChange(value.filter((_, j) => j !== i))} />
      ))}
      {value.length < 2 && (
        <button type="button" onClick={() => onChange([...value, { title: '', name: '', image_path: null }])}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#15803D] hover:underline"><Plus size={15} /> Add a signature</button>
      )}
    </Card>
  );
}
