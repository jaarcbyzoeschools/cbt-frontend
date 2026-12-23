// ================================================================
//  REPORT CARDS (Admin / Super Admin): every class this term, and
//  for the chosen class the steps in order — grades, comments and
//  ratings, generate, approve, download.
// ================================================================

import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, Award, CheckCircle } from 'lucide-react';
import { useReportCards } from './reportCards/useReportCards';
import { ClassTable } from './reportCards/ClassTable';
import { ClassSteps } from './reportCards/ClassSteps';

export default function ReportCardsPage(): React.JSX.Element {
  const { period, branchId, branchName, classes, error, reload } = useReportCards();
  const [search, setSearch] = useSearchParams();
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const selectedId = Number(search.get('class_id')) || null;
  const selected = classes?.find((c) => c.class_id === selectedId) ?? null;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-[#0B1F14]"><Award size={22} /> Report Cards</h1>
        <p className="mt-1 text-base text-[#6B8479]">
          {period ? `${period.active_session}, ${period.term_label ?? `Term ${period.active_term}`}` : 'Loading the term…'}
          {branchName ? ` · ${branchName}` : ''}
        </p>
      </div>

      {branchId === null && <p className="rounded-xl bg-[#FFFBEB] px-4 py-3 text-[#92400E]">Choose a branch in the sidebar's Branch Context first.</p>}
      {error !== null && <p className="flex items-center gap-2 rounded-xl bg-[#FEF2F2] px-4 py-3 text-[#991B1B]"><AlertCircle size={17} />{error}</p>}
      {note !== null && (
        <p className={`flex items-center gap-2 rounded-xl px-4 py-3 text-base ${note.ok ? 'bg-[#E7FBEE] text-[#15803D]' : 'bg-[#FEF2F2] text-[#991B1B]'}`}>
          {note.ok ? <CheckCircle size={17} /> : <AlertCircle size={17} />}{note.text}
        </p>
      )}

      {classes !== null && classes.length === 0 && <p className="text-[#6B8479]">No classes with active students in this branch.</p>}
      {classes !== null && classes.length > 0 && (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,26rem)_1fr]">
          <ClassTable classes={classes} selected={selectedId} onSelect={(id) => { setSearch({ class_id: String(id) }); setNote(null); }} />
          {selected !== null && period !== null && branchId !== null ? (
            <div className="space-y-3">
              <h2 className="text-xl font-bold text-[#0B1F14]">{selected.class_name}</h2>
              <ClassSteps key={selected.class_id} c={selected} period={period} branchId={branchId} onChange={reload} notify={setNote} />
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-[#D7F2E0] px-5 py-10 text-center text-[#6B8479]">Choose a class to see its steps.</p>
          )}
        </div>
      )}
    </div>
  );
}
