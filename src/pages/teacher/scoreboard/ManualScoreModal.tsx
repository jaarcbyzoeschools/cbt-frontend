// Part of ScoreBoardPage.tsx (moved here; code unchanged).

import React, { useEffect, useState } from "react";
import { AlertCircle, Loader2, X, PenLine, Clock as ClockIcon, Lock } from "lucide-react";
import axiosInstance from "../../../api/axiosInstance";
import type { ManualScoreEntry, ManualEntryType, CreateManualScorePayload } from "../../../types/exam";
import type { ManualScoreModalProps } from './types';

export function ManualScoreModal({
  student,
  exam,
  cbtScore,
  onClose,
  onSaved,
}: ManualScoreModalProps): React.JSX.Element {
  // Fixed, not selectable — Component and Absence Replacement are now
  // handled by the dedicated "Enter Grades" screen (Test/Other manual
  // entry). This modal's only remaining legitimate purpose is
  // correcting a CBT score after a technical failure, so there's
  // nothing left to choose.
  const entryType: ManualEntryType = "bonus";
  const [rawScore, setRawScore] = useState<string>("");
  const [note, setNote] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Out of (Max) is no longer editable — it's locked to the exam's
  // actual max_raw_mark. Letting a teacher change it per-entry would
  // mean this one student's score is computed against a different
  // denominator than every other student on the same exam, silently
  // distorting rankings and comparisons.
  const maxRaw = parseFloat(String(exam.max_raw_mark ?? 100));
  const cbtRaw = (cbtScore / 100) * maxRaw;
  const parsedScore = parseFloat(rawScore);

  const wouldExceed = !isNaN(parsedScore) && cbtRaw + parsedScore > maxRaw;

  useEffect((): (() => void) => {
    const h = (e: KeyboardEvent): void => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", h);
    return (): void => document.removeEventListener("keydown", h);
  }, [onClose]);

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    e.preventDefault();
    if (isNaN(parsedScore) || parsedScore <= 0) {
      setError("Score must be a positive number.");
      return;
    }
    if (parsedScore > maxRaw) {
      setError(
        `Score (${parsedScore}) cannot exceed the exam maximum (${maxRaw}).`,
      );
      return;
    }
    if (note.trim() === "") {
      setError(
        "A reason is required to adjust a CBT score — describe the technical failure " +
          '(e.g. "Terminal crashed mid-exam, recovery lost the last 3 answers").',
      );
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      const payload: CreateManualScorePayload = {
        student_id: student.id,
        exam_id: exam.id,
        entry_type: entryType,
        raw_score: parsedScore,
        component_max: maxRaw,
        note: note.trim(),
      };
      const res = await axiosInstance.post<{
        success: boolean;
        entry: ManualScoreEntry;
      }>("/api/teacher/manual-scores", payload);
      if (res.data.success) {
        onSaved(res.data.entry);
        onClose();
      }
    } catch (thrown: unknown) {
      if (
        thrown !== null &&
        typeof thrown === "object" &&
        "response" in thrown
      ) {
        const err = thrown as { response?: { data?: { message?: string } } };
        setError(err.response?.data?.message ?? "Failed to submit entry.");
      } else {
        setError("Failed to submit entry. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const fieldCls = (hasError = false): string =>
    [
      "w-full bg-white border-2 rounded-xl px-4 py-3 text-[#0B1F14] text-base",
      "placeholder:text-[#6B8479] focus:outline-none transition-all",
      hasError
        ? "border-[#FCA5A5] focus:border-[#991B1B]"
        : "border-[#D7F2E0] focus:border-[#4AE17A]",
    ].join(" ");

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-[#0B1F14]/50"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
        role="dialog"
        aria-modal="true"
      >
        <div className="w-full max-w-md bg-white border border-[#D7F2E0] rounded-2xl shadow-2xl my-4">
          <div className="flex items-center justify-between px-6 py-5 border-b border-[#D7F2E0] bg-[#F4FBF6] rounded-t-2xl">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#E7FBEE] border border-[#86EFAC] flex items-center justify-center">
                <PenLine size={17} className="text-[#15803D]" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[#0B1F14] text-base font-bold">
                  Add Manual Score
                </h2>
                <p className="text-[#6B8479] text-sm truncate max-w-[220px]">
                  {student.name} · {exam.title}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#6B8479] hover:text-[#0B1F14] hover:bg-[#F4FBF6] transition-colors flex-shrink-0"
            >
              <X size={18} />
            </button>
          </div>

          <div className="px-6 pt-5 pb-0">
            <div className="flex items-center gap-4 bg-[#F4FBF6] border border-[#D7F2E0] rounded-xl px-4 py-3">
              <div className="flex-1">
                <p className="text-[#6B8479] text-xs font-semibold uppercase tracking-wide">
                  Current CBT Score
                </p>
                <p className="text-[#0B1F14] text-lg font-bold mt-0.5">
                  <span className="text-[#6B8479] text-sm font-normal ml-2"></span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-[#6B8479] text-xs font-semibold uppercase tracking-wide">
                  Exam Max
                </p>
                <p className="text-[#0B1F14] text-lg font-bold mt-0.5">
                  {maxRaw} marks
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
            {error !== null && (
              <div className="flex items-start gap-3 bg-[#FEF2F2] border border-[#FCA5A5] rounded-xl px-4 py-3">
                <AlertCircle
                  size={16}
                  className="text-[#991B1B] flex-shrink-0 mt-0.5"
                />
                <p className="text-[#991B1B] text-base">{error}</p>
              </div>
            )}

            <div className="flex items-start gap-3 bg-[#F5F3FF] border border-[#DDD6FE] rounded-xl px-4 py-3.5">
              <PenLine
                size={16}
                className="text-[#7C3AED] flex-shrink-0 mt-0.5"
              />
              <div>
                <p className="text-[#7C3AED] text-base font-bold">
                  Technical Failure Remediation
                </p>
                <p className="text-[#6B8479] text-sm mt-0.5 leading-relaxed">
                  For technical failures only — a terminal crash, power loss, or
                  recovery issue that cost the student marks they otherwise
                  earned. Requires a stated reason below. Every other kind of
                  manual entry is now handled on the{" "}
                  <span className="font-semibold text-[#3D5347]">
                    Enter Grades
                  </span>{" "}
                  page instead.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[#3D5347] text-base font-semibold mb-2">
                  Score Awarded
                </label>
                <input
                  type="number"
                  min={0.01}
                  step={0.01}
                  value={rawScore}
                  onChange={(e) => {
                    setRawScore(e.target.value);
                    setError(null);
                  }}
                  disabled={isSubmitting}
                  placeholder="e.g. 18"
                  className={fieldCls(wouldExceed)}
                />
              </div>
              <div>
                <label className="block text-[#3D5347] text-base font-semibold mb-2">
                  Out of (Max)
                </label>
                <div className="flex items-center gap-1.5 px-4 py-3.5 bg-[#F4FBF6] border-2 border-[#D7F2E0] rounded-xl">
                  <Lock size={13} className="text-[#6B8479] flex-shrink-0" />
                  <span className="text-[#3D5347] text-base font-semibold tabular-nums">
                    {maxRaw}
                  </span>
                  <span className="text-[#6B8479] text-sm ml-auto">
                    exam maximum
                  </span>
                </div>
              </div>
            </div>

            {wouldExceed && (
              <div className="flex items-start gap-2 bg-[#FFFBEB] border border-[#FCD34D] rounded-xl px-4 py-3">
                <AlertCircle
                  size={15}
                  className="text-[#92400E] flex-shrink-0 mt-0.5"
                />
                <p className="text-[#92400E] text-sm leading-relaxed">
                  Adding {parsedScore} marks to the existing CBT raw score of{" "}
                  {cbtRaw.toFixed(1)} would give{" "}
                  {(cbtRaw + parsedScore).toFixed(1)}/{maxRaw} — above the exam
                  maximum. Reduce the amount.
                </p>
              </div>
            )}

            <div>
              <label className="block text-[#3D5347] text-base font-semibold mb-2">
                {entryType === "bonus" ? (
                  <>
                    Reason{" "}
                    <span className="text-[#991B1B] font-normal">
                      (required)
                    </span>
                  </>
                ) : (
                  <>
                    Note{" "}
                    <span className="text-[#6B8479] font-normal">
                      (optional)
                    </span>
                  </>
                )}
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  setError(null);
                }}
                disabled={isSubmitting}
                placeholder={
                  entryType === "bonus"
                    ? "e.g. Terminal crashed mid-exam, recovery lost the last 3 answers"
                    : "e.g. Biology practical, Oral French exam…"
                }
                maxLength={500}
                className={fieldCls(
                  entryType === "bonus" && error !== null && note.trim() === "",
                )}
              />
            </div>

            <div className="flex items-start gap-2 bg-[#EFF6FF] border border-[#BAE6FD] rounded-xl px-4 py-3">
              <ClockIcon
                size={15}
                className="text-[#0369A1] flex-shrink-0 mt-0.5"
              />
              <p className="text-[#0369A1] text-sm leading-relaxed">
                This entry will be submitted as <strong>pending</strong>. Your
                branch admin must approve it before it affects the student's
                final score.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-5 py-2.5 rounded-xl text-base font-semibold text-[#3D5347] bg-[#F4FBF6] border border-[#D7F2E0] hover:bg-[#E7FBEE] transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || wouldExceed}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-base font-bold text-[#0B1F14] bg-[#4AE17A] hover:bg-[#22B85C] transition-colors disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={15} className="animate-spin" /> Submitting…
                  </>
                ) : (
                  <>
                    <PenLine size={15} /> Submit for Approval
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
