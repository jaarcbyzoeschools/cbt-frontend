// Pick the Excel file and (optionally) the pictures it refers to.
import React, { useRef } from 'react';
import { FileSpreadsheet, Image as ImageIcon, X } from 'lucide-react';

interface Props {
  readonly excel     : File | null;
  readonly pictures  : readonly File[];
  readonly onExcel   : (f: File | null) => void;
  readonly onPictures: (f: File[]) => void;
  readonly disabled? : boolean;
}

const box = 'w-full flex items-center gap-3 px-4 py-3 rounded-xl border-2 border-dashed text-left transition-colors disabled:opacity-50';

export function QuestionUploadFields({ excel, pictures, onExcel, onPictures, disabled = false }: Props): React.JSX.Element {
  const xl  = useRef<HTMLInputElement | null>(null);
  const pic = useRef<HTMLInputElement | null>(null);
  return (
    <div className="space-y-3">
      <input ref={xl} type="file" accept=".xlsx,.xls,.csv" className="hidden"
        onChange={(e) => { onExcel(e.target.files?.[0] ?? null); e.target.value = ''; }} />
      <input ref={pic} type="file" accept="image/png,image/jpeg,image/gif,image/webp" multiple className="hidden"
        onChange={(e) => { onPictures([...pictures, ...Array.from(e.target.files ?? [])]); e.target.value = ''; }} />

      <button type="button" disabled={disabled} onClick={() => xl.current?.click()}
        className={`${box} ${excel ? 'border-[#86EFAC] bg-[#E7FBEE]' : 'border-[#D7F2E0] bg-white hover:border-[#22B85C]'}`}>
        <FileSpreadsheet size={20} className="text-[#15803D] flex-shrink-0" />
        <span className="flex-1 text-base text-[#0B1F14] font-semibold truncate">{excel ? excel.name : 'Choose the Excel file'}</span>
      </button>

      <button type="button" disabled={disabled} onClick={() => pic.current?.click()}
        className={`${box} ${pictures.length ? 'border-[#86EFAC] bg-[#E7FBEE]' : 'border-[#D7F2E0] bg-white hover:border-[#22B85C]'}`}>
        <ImageIcon size={20} className="text-[#15803D] flex-shrink-0" />
        <span className="flex-1 text-base text-[#0B1F14] font-semibold">
          {pictures.length ? `${pictures.length} picture(s) chosen — click to add more` : 'Add pictures (optional)'}
        </span>
        {pictures.length > 0 && (
          <span role="button" tabIndex={0} aria-label="Remove pictures" className="p-1 rounded hover:bg-white"
            onClick={(e) => { e.stopPropagation(); onPictures([]); }}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); onPictures([]); } }}><X size={16} /></span>
        )}
      </button>
      <p className="text-[#6B8479] text-sm">
        Only needed when the Excel names pictures in its Image columns. Tip: open the pictures folder and press Ctrl+A to pick them all.
      </p>
    </div>
  );
}
