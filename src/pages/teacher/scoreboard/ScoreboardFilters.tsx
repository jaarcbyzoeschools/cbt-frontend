// One section of ScoreBoardPage.tsx (moved here; markup unchanged).

import React from "react";
import { Search, ChevronDown, Calendar, Award, X, SlidersHorizontal } from "lucide-react";
import { SESSION_OPTIONS, TERM_OPTIONS, selCls } from './options';
import { FilterSelect, FilterField } from './Filters';
import type { ScoreboardPage } from './useScoreboardPage';

export function ScoreboardFilters({ p }: { readonly p: ScoreboardPage }): React.JSX.Element {
  const { classes, departments, examOptions, filters, setFilter, handleSearchChange, activeFilterCount, hasActiveFilters, clearAllFilters, examsByClass, sortedExamClasses } = p;
  return (
    <>
      <div className="bg-white border border-[#D7F2E0] rounded-2xl px-5 py-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={15} className="text-[#6B8479]" />
            <p className="text-[#3D5347] text-sm font-bold uppercase tracking-wide">
              Filters
            </p>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FEF2F2] border border-[#FCA5A5] text-[#991B1B] text-sm font-semibold hover:bg-[#FEE2E2] transition-colors"
            >
              <X size={12} />
              Clear {activeFilterCount} filter
              {activeFilterCount === 1 ? "" : "s"}
            </button>
          )}
        </div>

        <div className="flex items-end gap-3 flex-wrap mb-3">
          <div className="flex-[2] min-w-[200px]">
            <label className="block text-[#6B8479] text-sm font-semibold uppercase tracking-wide mb-1.5">
              Student
            </label>
            <div className="relative">
              <Search
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B8479] pointer-events-none"
              />
              <input
                type="text"
                value={filters.search}
                onChange={handleSearchChange}
                placeholder="Search student name…"
                className="w-full bg-white border border-[#D7F2E0] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#0B1F14] placeholder:text-[#6B8479] focus:outline-none focus:border-[#4AE17A] transition-all"
              />
            </div>
          </div>

          <FilterField label="Class">
            <FilterSelect
              value={filters.classId}
              onChange={(v) => setFilter("classId", v)}
            >
              <option value="">All Classes</option>
              {classes.map((c) => (
                <option key={c.id} value={String(c.id)}>
                  {c.name}
                </option>
              ))}
            </FilterSelect>
          </FilterField>

          <FilterField label="Department">
            <FilterSelect
              value={filters.deptId}
              onChange={(v) => setFilter("deptId", v)}
            >
              <option value="">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={String(d.id)}>
                  {d.name}
                </option>
              ))}
            </FilterSelect>
          </FilterField>
        </div>

        <div className="flex items-end gap-3 flex-wrap">
          <div className="flex-[2] min-w-[220px]">
            <label className="block text-[#6B8479] text-sm font-semibold uppercase tracking-wide mb-1.5">
              Subject / Exam
            </label>
            <div className="relative">
              <select
                value={filters.examId}
                onChange={(e) => setFilter("examId", e.target.value)}
                className={selCls}
              >
                <option value="">All Subjects & Exams</option>
                {sortedExamClasses.map((className) => (
                  <optgroup key={className} label={`── ${className} ──`}>
                    {examsByClass[className].map((exam) => (
                      <option key={exam.exam_id} value={String(exam.exam_id)}>
                        {exam.subject_name} — {exam.exam_title} · by{" "}
                        {exam.created_by_username}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <ChevronDown
                size={13}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B8479] pointer-events-none"
              />
            </div>
          </div>

          <FilterField label="Exam Type">
            <FilterSelect
              value={filters.evaluationType}
              onChange={(v) => setFilter("evaluationType", v)}
            >
              <option value="">All Types</option>
              <option value="midterm">CA / Midterm</option>
              <option value="terminal">Terminal Exam</option>
            </FilterSelect>
          </FilterField>

          <FilterField label="Session">
            <FilterSelect
              value={filters.session}
              onChange={(v) => setFilter("session", v)}
            >
              <option value="">All Sessions</option>
              {SESSION_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.value}
                </option>
              ))}
            </FilterSelect>
          </FilterField>

          <FilterField label="Term">
            <FilterSelect
              value={filters.term}
              onChange={(v) => setFilter("term", v)}
            >
              <option value="">All Terms</option>
              {TERM_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </FilterSelect>
          </FilterField>
        </div>

        {(filters.evaluationType !== "" ||
          filters.session !== "" ||
          filters.term !== "" ||
          filters.examId !== "") && (
          <div className="flex items-center gap-2 mt-4 pt-4 border-t border-[#F4FBF6] flex-wrap">
            <span className="text-[#6B8479] text-sm font-medium">Active:</span>
            {filters.examId !== "" &&
              (() => {
                const selected = examOptions.find(
                  (e) => String(e.exam_id) === filters.examId,
                );
                if (!selected) return null;
                return (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-sm font-semibold bg-[#E7FBEE] text-[#15803D] border border-[#86EFAC]">
                    {selected.subject_name}
                  </span>
                );
              })()}
            {filters.evaluationType !== "" && (
              <span
                className={[
                  "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-sm font-semibold border",
                  filters.evaluationType === "midterm"
                    ? "bg-[#EFF6FF] text-[#0369A1] border-[#BAE6FD]"
                    : "bg-[#F5F3FF] text-[#7C3AED] border-[#DDD6FE]",
                ].join(" ")}
              >
                <Award size={11} />
                {filters.evaluationType === "midterm"
                  ? "CA / Midterm"
                  : "Terminal Exam"}
              </span>
            )}
            {filters.session !== "" && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-sm font-semibold bg-[#F4FBF6] text-[#3D5347] border border-[#D7F2E0]">
                <Calendar size={11} />
                {filters.session}
              </span>
            )}
            {filters.term !== "" && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-sm font-semibold bg-[#F4FBF6] text-[#3D5347] border border-[#D7F2E0]">
                {TERM_OPTIONS.find((t) => t.value === filters.term)?.label ??
                  `Term ${filters.term}`}
              </span>
            )}
          </div>
        )}
      </div>
    </>
  );
}
