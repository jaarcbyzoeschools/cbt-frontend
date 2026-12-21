// The instruction banner and, for passage questions, the passage
// itself. On wide screens the passage sits beside the question.
import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, Info } from 'lucide-react';
import type { QuestionContext } from './paperContext';
import { RichText } from './RichText';
import { QuestionPicture } from './QuestionPicture';

export function InstructionBanner({ ctx, range }: { readonly ctx: QuestionContext; readonly range: { first: number; last: number } | null }): React.JSX.Element | null {
  if (!ctx.instruction && !ctx.section) return null;
  return (
    <div className="flex items-start gap-2 rounded-xl border border-[#FCD34D] bg-[#FFFBEB] px-4 py-3 text-[#92400E]">
      <Info size={18} className="mt-0.5 flex-shrink-0" />
      <div className="text-base">
        {ctx.section && <p className="text-xs font-bold uppercase tracking-wide">{ctx.section.name}</p>}
        {range && <p className="text-sm font-semibold">Questions {range.first + 1}–{range.last + 1}</p>}
        {ctx.instruction && <p><RichText text={ctx.instruction} /></p>}
      </div>
    </div>
  );
}

export function PassagePanel({ ctx }: { readonly ctx: QuestionContext }): React.JSX.Element | null {
  const [open, setOpen] = useState<boolean>(true);
  const g = ctx.group;
  if (g === null || (!g.passage && !g.image_url)) return null;
  return (
    <section className="rounded-2xl border-2 border-[#D1D9E0] bg-white lg:sticky lg:top-4 lg:max-h-[calc(100vh-10rem)] flex flex-col">
      <button type="button" onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-5 py-3 border-b border-[#E2E8F0] text-[#0F172A] font-bold text-base lg:cursor-default">
        <BookOpen size={18} /> <span className="flex-1 text-left">Read this first</span>
        <span className="lg:hidden">{open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}</span>
      </button>
      <div className={`${open ? 'block' : 'hidden'} lg:block overflow-y-auto px-5 py-4 space-y-3`}>
        <QuestionPicture src={g.image_url} alt="Passage picture" />
        {g.passage && <p className="text-[#1F2937] text-base leading-relaxed"><RichText text={g.passage} /></p>}
      </div>
    </section>
  );
}

/** Puts the passage beside (wide screens) or above (phones) the question. */
export function WithPassage({ ctx, children }: { readonly ctx: QuestionContext; readonly children: React.ReactNode }): React.JSX.Element {
  const has = ctx.group !== null && (!!ctx.group.passage || !!ctx.group.image_url);
  if (!has) return <>{children}</>;
  return (
    <div className="grid gap-5 lg:grid-cols-2 items-start">
      <PassagePanel ctx={ctx} />
      <div>{children}</div>
    </div>
  );
}
