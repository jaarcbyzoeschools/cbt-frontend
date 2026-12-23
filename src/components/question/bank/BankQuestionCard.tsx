// One question as candidates will see it, with the correct answer
// marked (staff only) and any problem with its Excel row.
import React, { useState } from 'react';
import { AlertCircle, AlertTriangle, BookOpen, CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';
import type { BankPassage, BankQuestion } from '../../../types/bankPreview';
import { RichText } from '../RichText';
import { QuestionPicture } from '../QuestionPicture';
import type { PictureSrc } from './usePictureUrls';

interface Props {
  readonly q          : BankQuestion;
  readonly number     : number;
  readonly passage    : BankPassage | null;
  readonly passageOpen: boolean;          // open by default (first of its group on the page)
  readonly showRow    : boolean;          // preview: show the Excel row number
  readonly pic        : PictureSrc;
}

function PassageBox({ p, open: start, pic }: { readonly p: BankPassage; readonly open: boolean; readonly pic: PictureSrc }): React.JSX.Element {
  const [open, setOpen] = useState<boolean>(start);
  return (
    <div className="rounded-xl border border-[#D1D9E0] bg-[#F8FAFC]">
      <button type="button" onClick={() => setOpen(!open)} className="flex w-full items-center gap-2 px-4 py-2 text-sm font-bold text-[#0F172A]">
        <BookOpen size={15} /> Passage {p.code}{open ? <ChevronUp size={15} className="ml-auto" /> : <ChevronDown size={15} className="ml-auto" />}
      </button>
      {open && (
        <div className="space-y-2 border-t border-[#E2E8F0] px-4 py-3 text-base text-[#334155]">
          {p.instruction && <p className="font-semibold"><RichText text={p.instruction} /></p>}
          {p.passage && <p className="whitespace-pre-line"><RichText text={p.passage} /></p>}
          <QuestionPicture lazy={false} src={pic(p.image, p.image_url)} alt={`Passage ${p.code}`} />
        </div>
      )}
    </div>
  );
}

export function BankQuestionCard({ q, number, passage, passageOpen, showRow, pic }: Props): React.JSX.Element {
  const bad = q.errors.length > 0;
  const warn = !bad && q.warnings.length > 0;
  const border = bad ? 'border-[#FCA5A5]' : warn ? 'border-[#FCD34D]' : 'border-[#E2E8F0]';
  return (
    <article id={`bank-q-${q.line}`} className={`rounded-2xl border-2 ${border} bg-white p-4 space-y-3`}>
      <header className="flex flex-wrap items-center gap-2 text-sm">
        <span className="rounded-full bg-[#0F172A] px-2.5 py-0.5 font-bold text-white">Q{number}</span>
        {showRow && <span className="text-[#64748B]">Excel row {q.line}</span>}
        {q.section && <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 font-semibold text-[#1D4ED8]">{q.section}</span>}
        {q.group && <span className="rounded-full bg-[#F1F5F9] px-2 py-0.5 font-semibold text-[#334155]">Group {q.group}</span>}
        {bad && <span className="ml-auto inline-flex items-center gap-1 font-bold text-[#B91C1C]"><AlertCircle size={14} /> Will not be saved</span>}
        {warn && <span className="ml-auto inline-flex items-center gap-1 font-bold text-[#B45309]"><AlertTriangle size={14} /> Check this</span>}
      </header>

      {q.errors.length > 0 && (
        <ul className="rounded-xl bg-[#FEF2F2] px-4 py-2 text-sm text-[#991B1B] space-y-0.5">{q.errors.map((e) => <li key={e}>• {e}</li>)}</ul>
      )}
      {q.warnings.length > 0 && (
        <ul className="rounded-xl bg-[#FFFBEB] px-4 py-2 text-sm text-[#92400E] space-y-0.5">{q.warnings.map((w) => <li key={w}>• {w}</li>)}</ul>
      )}

      {passage && <PassageBox p={passage} open={passageOpen} pic={pic} />}

      <div className="space-y-2 text-base text-[#0F172A]">
        {q.question_text && <p><RichText text={q.question_text} /></p>}
        <QuestionPicture lazy={false} src={pic(q.image, q.image_url)} alt="Question picture" />
      </div>

      <ol className="grid gap-2 sm:grid-cols-2">
        {q.options.map((o) => {
          const right = o.key === q.correct_option;
          return (
            <li key={o.key} className={`flex items-start gap-3 rounded-xl border px-3 py-2 ${right ? 'border-[#86EFAC] bg-[#F0FDF4]' : 'border-[#E2E8F0]'}`}>
              <span className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg text-sm font-bold ${right ? 'bg-[#16A34A] text-white' : 'bg-[#F1F5F9] text-[#334155]'}`}>{o.key}</span>
              <span className="flex flex-col gap-1 text-base text-[#0F172A]">
                {o.text ? <RichText text={o.text} /> : !o.image && !o.image_url ? <em className="text-[#B91C1C]">empty</em> : null}
                <QuestionPicture lazy={false} src={pic(o.image, o.image_url)} alt={`Option ${o.key}`} small />
              </span>
              {right && <CheckCircle2 size={18} className="ml-auto mt-1 flex-shrink-0 text-[#16A34A]" aria-label="Correct answer" />}
            </li>
          );
        })}
      </ol>
      {!q.correct_option && <p className="text-sm text-[#B91C1C]">No correct answer given.</p>}
    </article>
  );
}
