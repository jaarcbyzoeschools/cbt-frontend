// A question / option / passage picture. Tap to see it full size.
import React, { useState } from 'react';
import { X } from 'lucide-react';

interface Props {
  readonly src      : string | null | undefined;
  readonly alt      : string;
  readonly small?   : boolean;   // inside an option button
  readonly lazy?    : boolean;   // default true; false inside scrolling windows (bank preview)
}

export function QuestionPicture({ src, alt, small = false, lazy = true }: Props): React.JSX.Element | null {
  const [big, setBig] = useState<boolean>(false);
  if (!src) return null;
  return (
    <>
      <img src={src} alt={alt} loading={lazy ? 'lazy' : 'eager'} draggable={false}
        onClick={(e) => { e.stopPropagation(); if (!small) setBig(true); }}
        className={small
          ? 'max-h-32 max-w-full rounded-lg border border-[#E2E8F0] bg-white'
          : 'max-h-80 max-w-full rounded-xl border border-[#E2E8F0] bg-white cursor-zoom-in'} />
      {big && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => setBig(false)}>
          <img src={src} alt={alt} className="max-h-full max-w-full rounded-xl bg-white" />
          <button type="button" aria-label="Close picture" onClick={() => setBig(false)}
            className="absolute top-4 right-4 p-2 rounded-full bg-white text-[#0F172A]"><X size={20} /></button>
        </div>
      )}
    </>
  );
}
