// "Add pictures (optional)" button on its own, for pages that already
// have their own Excel drop zone.
import React, { useRef } from 'react';
import { Image as ImageIcon, X } from 'lucide-react';

interface Props {
  readonly pictures  : readonly File[];
  readonly onPictures: (f: File[]) => void;
  readonly disabled? : boolean;
}

export function QuestionPicturesPicker({ pictures, onPictures, disabled = false }: Props): React.JSX.Element {
  const pic = useRef<HTMLInputElement | null>(null);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <input ref={pic} type="file" accept="image/png,image/jpeg,image/gif,image/webp" multiple className="hidden"
        onChange={(e) => { onPictures([...pictures, ...Array.from(e.target.files ?? [])]); e.target.value = ''; }} />
      <button type="button" disabled={disabled} onClick={() => pic.current?.click()}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-dashed border-[#D7F2E0] bg-white text-[#3D5347] text-sm font-semibold hover:border-[#22B85C] disabled:opacity-50">
        <ImageIcon size={16} /> {pictures.length ? `${pictures.length} picture(s) — add more` : 'Add pictures (optional)'}
      </button>
      {pictures.length > 0 && (
        <button type="button" disabled={disabled} onClick={() => onPictures([])}
          className="inline-flex items-center gap-1 text-sm text-[#6B8479] hover:text-[#991B1B]"><X size={14} /> Remove pictures</button>
      )}
      <span className="text-[#6B8479] text-xs">Only if the Excel names pictures in its Image columns.</span>
    </div>
  );
}
