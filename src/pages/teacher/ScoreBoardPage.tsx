// ================================================================
//  CBT SYSTEM — SCOREBOARD & RESULTS PAGE
//  File    : src/pages/teacher/ScoreboardPage.tsx
//  Design  : Vibrant Institutional Light Mode
//
//  NEW FIX: Class/Department filter dropdowns were previously
//  populated from the full unfiltered system-wide lists for every
//  role — but a restricted teacher's actual visible results are
//  scoped (subject assignments + homeroom), so picking a class/dept
//  outside that scope always silently returned zero results with
//  no explanation, looking like a bug rather than correct scoping.
//  For role === 'teacher', these two dropdowns are now populated
//  from GET /api/teacher/my-visible-classes — the exact same union
//  rule (subject assignment OR homeroom) already enforced server-
//  side in getScoreboardResults, so a restricted teacher can never
//  select a combination that was always going to return nothing.
//  Admin/Super Admin are unaffected — full unfiltered lists, as before.
// ================================================================

import React from "react";
import { RefreshCw, AlertCircle, Loader2, FileDown } from "lucide-react";
import { SummaryBar } from './scoreboard/SummaryBar';
import { ManualScoreModal } from './scoreboard/ManualScoreModal';
import { useScoreboardPage } from './scoreboard/useScoreboardPage';
import { ScoreboardFilters } from './scoreboard/ScoreboardFilters';
import { ResultsTable } from './scoreboard/ResultsTable';

export default function ScoreboardPage(): React.JSX.Element {
  const p = useScoreboardPage();
  const { results, isLoading, error, isExporting, exportError, filters, manualScoreTarget, setManualScoreTarget, setPendingPins, fetchResults, handleExport } = p;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-[#0B1F14] text-2xl font-bold tracking-tight">
            Exam Scoreboard
          </h1>
          <p className="text-[#6B8479] text-base mt-1">
            Review student performance across exams, classes, and terms.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void fetchResults(filters)}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-[#3D5347] bg-white border border-[#D7F2E0] hover:border-[#22B85C] transition-all disabled:opacity-50"
          >
            <RefreshCw size={15} className={isLoading ? "animate-spin" : ""} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => void handleExport()}
            disabled={isExporting || results.length === 0}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-[#0B1F14] bg-[#4AE17A] hover:bg-[#22B85C] transition-colors disabled:opacity-50"
          >
            {isExporting ? (
              <>
                <Loader2 size={15} className="animate-spin" /> Exporting…
              </>
            ) : (
              <>
                <FileDown size={15} /> Export Excel
              </>
            )}
          </button>
        </div>
      </div>

      {exportError !== null && (
        <div className="flex items-start gap-3 bg-[#FEF2F2] border border-[#FCA5A5] rounded-xl px-5 py-4">
          <AlertCircle
            size={18}
            className="text-[#991B1B] flex-shrink-0 mt-0.5"
          />
          <p className="text-[#991B1B] text-base font-semibold">
            {exportError}
          </p>
        </div>
      )}

      <ScoreboardFilters p={p} />

      {!isLoading && results.length > 0 && <SummaryBar results={results} />}

      {error !== null && (
        <div className="flex items-start gap-3 bg-[#FEF2F2] border border-[#FCA5A5] rounded-xl px-5 py-4">
          <AlertCircle
            size={18}
            className="text-[#991B1B] flex-shrink-0 mt-0.5"
          />
          <div>
            <p className="text-[#991B1B] text-base font-semibold">{error}</p>
            <button
              type="button"
              onClick={() => void fetchResults(filters)}
              className="text-[#991B1B] text-sm underline mt-1 hover:opacity-80"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      <ResultsTable p={p} />

      <p className="text-[#6B8479] text-sm text-center">
        Export applies all active filters · Includes every page · Colour-coded
        in Excel
      </p>

      {manualScoreTarget !== null && (
        <ManualScoreModal
          student={manualScoreTarget.student}
          exam={manualScoreTarget.exam}
          cbtScore={manualScoreTarget.cbtScore}
          onClose={() => setManualScoreTarget(null)}
          onSaved={(entry) => {
            setPendingPins((prev) => new Set([...prev, entry.student_id]));
            setManualScoreTarget(null);
          }}
        />
      )}
    </div>
  );
}
