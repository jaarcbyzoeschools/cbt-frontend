// One section of ScoreBoardPage.tsx (moved here; markup unchanged).

import React from "react";
import { BarChart3, PenLine } from "lucide-react";
import { getScoreColour, formatScorePercentage } from "../../../utils/scoreColour";
import { formatSubmittedAt } from "../../../utils/timeFormatter";
import { EvalTypeBadge, WeightedScoreCell, SessionTermLabel } from './Cells';
import { Pagination } from './Pagination';
import type { ScoreboardPage } from './useScoreboardPage';

export function ResultsTable({ p }: { readonly p: ScoreboardPage }): React.JSX.Element {
  const { results, pagination, isLoading, error, setManualScoreTarget, pendingPins, setFilter, hasActiveFilters, clearAllFilters } = p;
  return (
    <>
      <div className="bg-white border border-[#D7F2E0] rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#D7F2E0] bg-[#F4FBF6]">
          <div className="flex items-center gap-3">
            <BarChart3 size={18} className="text-[#3D5347]" />
            <h2 className="text-[#0B1F14] text-base font-bold">Results</h2>
            {pagination !== null && !isLoading && (
              <span className="px-2.5 py-0.5 rounded-full bg-[#E7FBEE] border border-[#86EFAC] text-[#15803D] text-sm font-semibold">
                {pagination.total_records.toLocaleString()} total
              </span>
            )}
          </div>
          {pagination !== null && !isLoading && (
            <p className="text-[#6B8479] text-sm">
              Page {pagination.current_page} of {pagination.total_pages}
            </p>
          )}
        </div>

        {isLoading && (
          <div className="divide-y divide-[#F4FBF6]">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="px-6 py-4 flex items-center gap-4 animate-pulse"
              >
                <div className="w-10 h-10 rounded-full bg-[#F4FBF6] flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-[#F4FBF6] rounded w-1/4" />
                  <div className="h-3 bg-[#F4FBF6] rounded w-1/3" />
                </div>
                <div className="h-7 w-20 bg-[#F4FBF6] rounded-full" />
                <div className="h-9 w-16 bg-[#F4FBF6] rounded" />
                <div className="h-4 w-24 bg-[#F4FBF6] rounded" />
              </div>
            ))}
          </div>
        )}

        {!isLoading && results.length === 0 && error === null && (
          <div className="flex flex-col items-center justify-center py-20 text-center px-6">
            <div className="w-16 h-16 rounded-2xl bg-[#F4FBF6] border border-[#D7F2E0] flex items-center justify-center mb-5">
              <BarChart3 size={28} className="text-[#6B8479]" />
            </div>
            <p className="text-[#0B1F14] text-lg font-bold">No results found</p>
            <p className="text-[#6B8479] text-base mt-1.5 max-w-xs leading-relaxed">
              {hasActiveFilters
                ? "No results match your current filters. Try adjusting or clearing them."
                : "Student results will appear here after exams are submitted."}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-5 text-[#15803D] text-base font-semibold underline hover:text-[#22B85C] transition-colors"
              >
                Clear all filters
              </button>
            )}
          </div>
        )}

        {!isLoading && results.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#D7F2E0]">
                  {[
                    "Student",
                    "Branch",
                    "Class",
                    "Department",
                    "Exam",
                    "Type",
                    "Period",
                    "Score",
                    "Raw / Weighted",
                    "Correct / Total",
                    "Submitted",
                    "Actions",
                  ].map((h) => (
                    <th
                      key={h}
                      className="text-left px-5 py-3.5 text-[#3D5347] font-semibold text-sm uppercase tracking-wider whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {results.map((row, rowIdx) => {
                  const colour = getScoreColour(row.score_percentage);
                  const isEven = rowIdx % 2 === 0;
                  return (
                    <tr
                      key={row.result_id}
                      className={`border-b border-[#F4FBF6] hover:bg-[#E7FBEE] transition-colors ${isEven ? "bg-white" : "bg-[#F4FBF6]"}`}
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={[
                              "w-9 h-9 rounded-full border-2 flex items-center justify-center flex-shrink-0",
                              colour.borderClass,
                              colour.bgClass,
                            ].join(" ")}
                          >
                            <span
                              className={`text-sm font-bold ${colour.textClass}`}
                            >
                              {row.full_name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <p className="text-[#0B1F14] text-base font-semibold truncate max-w-[120px]">
                              {row.full_name}
                            </p>
                            <p className="text-[#6B8479] text-sm font-mono">
                              {row.login_pin}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="text-[#3D5347] text-sm whitespace-nowrap">
                          {row.branch_name}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span className="text-[#3D5347] text-sm">
                          {row.class_name}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span className="text-[#3D5347] text-sm whitespace-nowrap">
                          {row.department_name}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className="text-[#3D5347] text-sm max-w-[160px] truncate block"
                          title={row.exam_title}
                        >
                          {row.exam_title}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <EvalTypeBadge type={row.evaluation_type} />
                      </td>

                      <td className="px-5 py-4">
                        <SessionTermLabel
                          session={row.academic_session}
                          term={row.term}
                        />
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-base font-bold tabular-nums ${colour.textClass}`}
                          >
                            {formatScorePercentage(row.score_percentage)}
                          </span>
                          <span
                            className={`hidden sm:inline px-2 py-0.5 rounded-lg text-sm font-semibold ${colour.badgeClass}`}
                          >
                            {colour.bandLabel}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <WeightedScoreCell
                          scorePercentage={row.score_percentage}
                          maxRawMark={row.max_raw_mark}
                          scoreWeight={row.score_weight}
                          rawScore={row.raw_score}
                          weightedScore={row.weighted_score}
                        />
                      </td>

                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className="text-[#3D5347] text-sm tabular-nums">
                          <span className={colour.textClass + " font-bold"}>
                            {row.correct_answers}
                          </span>
                          <span className="text-[#6B8479]">
                            {" "}
                            / {row.total_questions}
                          </span>
                        </span>
                      </td>

                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className="text-[#6B8479] text-sm">
                          {formatSubmittedAt(row.submitted_at)}
                        </span>
                        {row.submitted_late === true && (
                          <span
                            title="Time ran out before this exam was submitted. Only the answers saved before time ended were graded."
                            className="ml-2 inline-flex items-center rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-semibold text-[#92400E]"
                          >
                            Late
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            title="Add manual score"
                            onClick={() =>
                              setManualScoreTarget({
                                student: {
                                  id: row.student_id,
                                  name: row.full_name,
                                  pin: row.login_pin,
                                },
                                exam: {
                                  id: row.exam_id,
                                  title: row.exam_title,
                                  max_raw_mark: row.max_raw_mark,
                                  evaluation_type: row.evaluation_type,
                                },
                                cbtScore: row.score_percentage,
                              })
                            }
                            className="p-2 rounded-lg text-[#6B8479] hover:text-[#15803D] hover:bg-[#E7FBEE] transition-colors"
                          >
                            <PenLine size={15} />
                          </button>
                          {pendingPins.has(row.student_id) && (
                            <span
                              title="Pending manual score awaiting admin approval"
                              className="w-2 h-2 rounded-full bg-amber-400 flex-shrink-0"
                            />
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {pagination !== null && !isLoading && results.length > 0 && (
          <Pagination
            meta={pagination}
            onPageChange={(p) => setFilter("page", p)}
          />
        )}
      </div>
    </>
  );
}
