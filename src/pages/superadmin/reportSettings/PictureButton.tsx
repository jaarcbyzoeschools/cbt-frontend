// Show a picture with Change / Remove, or an Add button.
import React, { useRef, useState } from 'react';
import { ImagePlus, Loader2, X } from 'lucide-react';
import axiosInstance from '../../../api/axiosInstance';

interface Props {
  readonly path     : string | null;
  readonly addLabel : string;
  readonly upload   : (f: File) => Promise<string | null>;   // error or null
  readonly onRemove?: () => void;
  readonly round?   : boolean;
}

export function PictureButton({ path, addLabel, upload, onRemove, round }: Props): React.JSX.Element {
  const file = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const pick = async (f: File): Promise<void> => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) { setError('Use a JPEG, PNG or WEBP picture.'); return; }
    if (f.size > 2 * 1024 * 1024) { setError('The picture must be under 2 MB.'); return; }
    setBusy(true); setError(null);
    setError(await upload(f));
    setBusy(false);
  };
  return (
    <div className="flex flex-wrap items-center gap-3">
      <input ref={file} type="file" accept="image/png,image/jpeg,image/webp" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void pick(f); }} />
      {path && <img src={`${axiosInstance.defaults.baseURL ?? ''}${path}`} alt="Logo"
        className={`h-14 w-14 border border-[#D7F2E0] bg-white object-cover ${round ? 'rounded-full' : 'rounded-lg'}`} />}
      <button type="button" disabled={busy} onClick={() => file.current?.click()}
        className="inline-flex items-center gap-2 rounded-xl border border-[#D7F2E0] bg-white px-3 py-2 text-sm font-semibold text-[#15803D] hover:border-[#4AE17A] disabled:opacity-50">
        {busy ? <Loader2 size={14} className="animate-spin" /> : <ImagePlus size={14} />} {path ? 'Change' : addLabel}
      </button>
      {path && onRemove && (
        <button type="button" onClick={onRemove} className="inline-flex items-center gap-1 text-sm font-semibold text-[#991B1B] hover:underline"><X size={14} /> Remove</button>
      )}
      {error && <span className="text-sm text-[#991B1B]">{error}</span>}
    </div>
  );
}
