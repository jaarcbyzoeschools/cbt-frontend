// The questions, 10 per page, with a filter and "next problem".
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, SkipForward } from 'lucide-react';
import type { BankPassage, BankPreview, BankQuestion } from '../../../types/bankPreview';
import { BankQuestionCard } from './BankQuestionCard';
import type { PictureSrc } from './usePictureUrls';

const PER_PAGE = 10;
type Filter = 'all' | 'problems' | 'warnings';
const isProblem = (q: BankQuestion): boolean => q.errors.length > 0;
const isWarning = (q: BankQuestion): boolean => q.errors.length === 0 && q.warnings.length > 0;

export function BankList({ data, preview, pic }: { readonly data: BankPreview; readonly preview: boolean; readonly pic: PictureSrc }): React.JSX.Element {
  const [filter, setFilter] = useState<Filter>('all');
  const [page, setPage] = useState<number>(0);
  const top = useRef<HTMLDivElement>(null);
  // New page or filter: back to the first question shown.
  const first = useRef<boolean>(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }   // not on opening: keep the summary in view
    top.current?.scrollIntoView({ block: 'start' });
  }, [page, filter]);

  const numbered = useMemo(() => data.questions.map((q, i) => ({ q, n: i + 1 })), [data.questions]);
  const shown = numbered.filter(({ q }) => filter === 'all' || (filter === 'problems' ? isProblem(q) : isWarning(q)));
  const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE));
  const at = Math.min(page, pages - 1);
  const slice = shown.slice(at * PER_PAGE, at * PER_PAGE + PER_PAGE);
  const passages = useMemo(() => new Map<string, BankPassage>(data.passages.map((p) => [p.code.toLowerCase(), p])), [data.passages]);

  const nProblems = data.questions.filter(isProblem).length;
  const nWarnings = data.questions.filter(isWarning).length;

  // Next question (after this page) with an error, else a warning.
  const nextProblem = (): void => {
    const after = at * PER_PAGE + PER_PAGE;
    const idx = shown.findIndex(({ q }, i) => i >= after && (isProblem(q) || isWarning(q)));
    const first = idx >= 0 ? idx : shown.findIndex(({ q }) => isProblem(q) || isWarning(q));
    if (first >= 0) setPage(Math.floor(first / PER_PAGE));
  };

  const tab = (f: Filter, label: string): React.JSX.Element => (
    <button type="button" onClick={() => { setFilter(f); setPage(0); }}
      className={`rounded-full px-3 py-1 text-sm font-semibold ${filter === f ? 'bg-[#0F172A] text-white' : 'bg-[#F1F5F9] text-[#334155] hover:bg-[#E2E8F0]'}`}>{label}</button>
  );
  const seenGroups = new Set<string>();

  return (
    <div className="space-y-3">
      <div ref={top} className="flex flex-wrap items-center gap-2 scroll-mt-4">
        {tab('all', `All ${data.questions.length}`)}
        {preview && nProblems > 0 && tab('problems', `Won't be saved ${nProblems}`)}
        {nWarnings > 0 && tab('warnings', `To check ${nWarnings}`)}
        {(nProblems + nWarnings) > 0 && filter === 'all' && (
          <button type="button" onClick={nextProblem} className="ml-auto inline-flex items-center gap-1 text-sm font-semibold text-[#B45309] hover:underline">
            <SkipForward size={14} /> Next problem
          </button>
        )}
      </div>

      {slice.length === 0 && <p className="py-8 text-center text-[#64748B]">Nothing to show.</p>}
      {slice.map(({ q, n }) => {
        const g = q.group?.toLowerCase() ?? null;
        const first = g !== null && !seenGroups.has(g);
        if (g !== null) seenGroups.add(g);
        return <BankQuestionCard key={`${q.line}-${n}`} q={q} number={n} passage={g ? passages.get(g) ?? null : null}
          passageOpen={first} showRow={preview} pic={pic} />;
      })}

      {pages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-1">
          <button type="button" disabled={at === 0} onClick={() => setPage(at - 1)} aria-label="Previous page"
            className="rounded-lg border border-[#E2E8F0] p-2 disabled:opacity-40"><ChevronLeft size={18} /></button>
          <span className="text-sm text-[#334155]">Page {at + 1} of {pages}</span>
          <button type="button" disabled={at >= pages - 1} onClick={() => setPage(at + 1)} aria-label="Next page"
            className="rounded-lg border border-[#E2E8F0] p-2 disabled:opacity-40"><ChevronRight size={18} /></button>
        </div>
      )}
    </div>
  );
}
