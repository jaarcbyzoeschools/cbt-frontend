// Part of ExamManagementPage.tsx (moved here; code unchanged).

import React, { useEffect, useRef, useState } from 'react';
import { ClipboardList, Plus, X, AlertCircle, Loader2, ChevronDown, BookOpen, Calendar, Tag, Award, Lock } from 'lucide-react';
import { AwayLimitSelect } from '../../../components/integrity/AwayLimitSelect';
import axiosInstance from '../../../api/axiosInstance';
import type { ExamRecord, ExistingExam, DuplicateCheckResponse, ExamModalProps } from './types';
import { SubjectCascadeSelector } from './SubjectCascadeSelector';

export function ExamModal({
  classes,
  departments,
  editingExam,
  activePeriod,
  periodLoading,
  onClose,
  onSaved,
  onNavigateToExam,
}: ExamModalProps & {
  onNavigateToExam?: (examId: number) => void;
}): React.JSX.Element {
  const isEdit = editingExam !== undefined;

  const [title,       setTitle]       = useState<string>(editingExam?.exam_title ?? '');
  const [classId,     setClassId]     = useState<string>('');
  const [deptId,      setDeptId]      = useState<string>('');
  const [subjectId,   setSubjectId]   = useState<string>(
    editingExam?.subject_id !== undefined ? String(editingExam.subject_id) : ''
  );
  const [duration,    setDuration]    = useState<string>(
    editingExam?.duration_minutes !== undefined ? String(editingExam.duration_minutes) : ''
  );
  const [totalQ,      setTotalQ]      = useState<string>(
    editingExam?.total_questions_to_show !== undefined
      ? String(editingExam.total_questions_to_show)
      : ''
  );
  const [evalType,    setEvalType]    = useState<string>(
    editingExam?.evaluation_type ?? 'terminal'
  );
  const [switchLimit, setSwitchLimit] = useState<string>(String(editingExam?.switch_limit ?? 3));
  const [awayLimit,   setAwayLimit]   = useState<number>(editingExam?.away_limit_seconds ?? 60);
  const [errors,      setErrors]      = useState<Record<string, string>>({});
  const [apiError,    setApiError]    = useState<string | null>(null);
  const [isSubmitting,setIsSubmitting]= useState<boolean>(false);
  const [duplicateWarning, setDuplicateWarning] = useState<ExistingExam | null>(null);
  const [checkingDuplicate, setCheckingDuplicate] = useState<boolean>(false);
  const duplicateCheckRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect((): (() => void) => {
    const h = (e: KeyboardEvent): void => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', h);
    return (): void => document.removeEventListener('keydown', h);
  }, [onClose]);

  useEffect((): (() => void) => {
    if (isEdit || !subjectId || !activePeriod) {
      setDuplicateWarning(null);
      return (): void => undefined;
    }

    if (duplicateCheckRef.current !== null) {
      clearTimeout(duplicateCheckRef.current);
    }

    duplicateCheckRef.current = setTimeout(async (): Promise<void> => {
      setCheckingDuplicate(true);
      try {
        const res = await axiosInstance.get<DuplicateCheckResponse>(
          `/api/teacher/exams/check-duplicate` +
          `?subject_id=${subjectId}` +
          `&evaluation_type=${evalType}` +
          `&academic_session=${encodeURIComponent(activePeriod.active_session)}` +
          `&term=${activePeriod.active_term}`
        );
        if (res.data.success && res.data.has_duplicate && res.data.existing_exam !== null) {
          setDuplicateWarning(res.data.existing_exam);
        } else {
          setDuplicateWarning(null);
        }
      } catch {
        setDuplicateWarning(null);
      } finally {
        setCheckingDuplicate(false);
      }
    }, 300);

    return (): void => {
      if (duplicateCheckRef.current !== null) clearTimeout(duplicateCheckRef.current);
    };
  }, [subjectId, evalType, activePeriod, isEdit]);



  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!title.trim())                      e.title     = 'Exam title is required.';
    if (!isEdit && !subjectId)              e.subjectId = 'Please select a subject.';
    if (!isEdit && !classId)                e.classId   = 'Please select a class.';
    if (!duration || Number(duration) <= 0) e.duration  = 'Duration must be a positive number.';
    if (!totalQ   || Number(totalQ)   <= 0) e.totalQ    = 'Questions to show must be a positive number.';
    if (!/^\d+$/.test(switchLimit) || Number(switchLimit) > 50) e.switchLimit = 'Use a whole number from 0 (never lock) to 50.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    if (!validate()) return;
    setIsSubmitting(true);
    setApiError(null);

    try {
      let res;
      if (isEdit && editingExam !== undefined) {
        res = await axiosInstance.put<{ success: boolean; exam: ExamRecord }>(
          `/api/teacher/exams/${editingExam.exam_id}`,
          {
            title                   : title.trim(),
            duration_minutes        : Number(duration),
            total_questions_to_show : Number(totalQ),
            evaluation_type         : evalType,
            switch_limit            : Number(switchLimit),
            away_limit_seconds      : awayLimit,
          }
        );
      } else {
        res = await axiosInstance.post<{ success: boolean; exam: ExamRecord }>(
          '/api/teacher/exams',
          {
            title                   : title.trim(),
            subject_id              : Number(subjectId),
            duration_minutes        : Number(duration),
            total_questions_to_show : Number(totalQ),
            evaluation_type         : evalType,
            switch_limit            : Number(switchLimit),
            away_limit_seconds      : awayLimit,
          }
        );
      }
      if (res.data.success) onSaved(res.data.exam, isEdit);

    } catch (thrown: unknown) {
      if (thrown !== null && typeof thrown === 'object' && 'response' in thrown) {
        const err = thrown as {
          response?: {
            status?: number;
            data?: {
              message?     : string;
              code?        : string;
              existing_exam?: ExistingExam;
            }
          }
        };

        if (
          err.response?.status === 409 &&
          err.response.data?.code === 'DUPLICATE_EXAM' &&
          err.response.data.existing_exam !== undefined
        ) {
          setDuplicateWarning(err.response.data.existing_exam);
          setApiError(err.response.data.message ?? 'This exam already exists.');
        } else {
          setApiError(err.response?.data?.message ?? 'Failed to save exam.');
        }
      } else {
        setApiError('Failed to save exam. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const fieldCls = (f: string): string => [
    'w-full bg-white border-2 rounded-xl px-4 py-3.5 text-[#0B1F14] text-base',
    'placeholder:text-[#6B8479] focus:outline-none transition-all duration-100',
    errors[f]
      ? 'border-[#FCA5A5] focus:border-[#991B1B]'
      : 'border-[#D7F2E0] focus:border-[#4AE17A]',
  ].join(' ');


  return (
    <>
      <div
        className  = "fixed inset-0 z-40 bg-[#0B1F14]/50"
        onClick    = {onClose}
        aria-hidden= "true"
      />
      <div
        className = "fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
        role      = "dialog"
        aria-modal= "true"
      >
        <div className="w-full max-w-lg bg-white border border-[#D7F2E0] rounded-2xl shadow-2xl my-4">

          <div className="flex items-center justify-between px-6 py-5 border-b border-[#D7F2E0] bg-[#F4FBF6] rounded-t-2xl">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#E7FBEE] border border-[#86EFAC] flex items-center justify-center">
                <ClipboardList size={17} className="text-[#15803D]" />
              </div>
              <h2 className="text-[#0B1F14] text-lg font-bold">
                {isEdit ? 'Edit Exam' : 'Create New Exam'}
              </h2>
            </div>
            <button
              type      = "button"
              onClick   = {onClose}
              className = "p-1.5 rounded-lg text-[#6B8479] hover:text-[#0B1F14] hover:bg-[#F4FBF6] transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="px-6 py-6 space-y-5">

            {!isEdit && (
              <div className={[
                'flex items-center gap-3 rounded-xl px-4 py-3.5 border-2',
                periodLoading
                  ? 'bg-[#F4FBF6] border-[#D7F2E0]'
                  : 'bg-[#E7FBEE] border-[#86EFAC]',
              ].join(' ')}>
                <Calendar
                  size      = {16}
                  className = {periodLoading ? 'text-[#6B8479]' : 'text-[#15803D]'}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[#6B8479] text-sm font-medium uppercase tracking-wide">
                    This exam will be tagged to
                  </p>
                  {periodLoading ? (
                    <div className="h-4 w-48 bg-[#D7F2E0] rounded animate-pulse mt-1" />
                  ) : activePeriod !== null ? (
                    <p className="text-[#15803D] text-base font-bold mt-0.5">
                      {activePeriod.display}
                    </p>
                  ) : (
                    <p className="text-[#6B8479] text-base mt-0.5">
                      Period not configured — contact the Super Admin.
                    </p>
                  )}
                </div>
                <span className="text-[#6B8479] text-sm flex-shrink-0">Auto-stamped</span>
              </div>
            )}

            {duplicateWarning !== null && (
              <div className="bg-[#FEF2F2] border-2 border-[#FCA5A5] rounded-xl px-5 py-4 space-y-3">
                <div className="flex items-start gap-3">
                  <AlertCircle size={18} className="text-[#991B1B] flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-[#991B1B] text-base font-bold">
                      This exam already exists
                    </p>
                    <p className="text-[#991B1B] text-sm mt-0.5 leading-relaxed">
                      A {evalType === 'midterm' ? 'CA / Midterm' : 'Terminal'} exam for this
                      subject already exists for the current academic period.
                      Upload your questions to the existing exam instead of creating a new one.
                    </p>
                  </div>
                </div>

                <div className="bg-white border border-[#FCA5A5] rounded-xl px-4 py-3 space-y-1.5">
                  <p className="text-[#0B1F14] text-sm font-bold">
                    "{duplicateWarning.exam_title}"
                  </p>
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="text-[#6B8479] text-sm">
                      Created by <span className="font-semibold text-[#3D5347]">
                        {duplicateWarning.created_by_username}
                      </span>
                    </span>
                    {duplicateWarning.created_by_branch !== null && (
                      <>
                        <span className="text-[#D7F2E0] text-sm">·</span>
                        <span className="text-[#6B8479] text-sm">
                          {duplicateWarning.created_by_branch}
                        </span>
                      </>
                    )}
                    <span className="text-[#D7F2E0] text-sm">·</span>
                    <span className="text-[#6B8479] text-sm">
                      {duplicateWarning.question_count} question(s) uploaded
                    </span>
                  </div>
                </div>

                {onNavigateToExam !== undefined && (
                  <button
                    type      = "button"
                    onClick   = {() => {
                      onClose();
                      onNavigateToExam(duplicateWarning.exam_id);
                    }}
                    className = "w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-semibold transition-colors"
                  >
                    <BookOpen size={14} />
                    Go to existing exam and add questions there
                  </button>
                )}
              </div>
            )}

            {checkingDuplicate && !isEdit && subjectId !== '' && (
              <div className="flex items-center gap-2 text-[#6B8479] text-sm">
                <Loader2 size={14} className="animate-spin" />
                Checking for existing exams…
              </div>
            )}

            {apiError !== null && duplicateWarning === null && (
              <div className="flex items-start gap-3 bg-[#FEF2F2] border border-[#FCA5A5] rounded-xl px-4 py-3">
                <AlertCircle size={16} className="text-[#991B1B] flex-shrink-0 mt-0.5" />
                <p className="text-[#991B1B] text-base">{apiError}</p>
              </div>
            )}

            <div>
              <label className="block text-[#3D5347] text-base font-semibold mb-2">
                Exam Title
              </label>
              <input
                type        = "text"
                value       = {title}
                onChange    = {(e) => { setTitle(e.target.value); setErrors((p) => ({ ...p, title: '' })); }}
                disabled    = {isSubmitting}
                placeholder = "e.g., SS2 Chemistry – First Term Exam"
                className   = {fieldCls('title')}
              />
              {errors.title && <p className="text-[#991B1B] text-sm mt-1.5">{errors.title}</p>}
            </div>

            {!isEdit && (
              <SubjectCascadeSelector
                classes        = {classes}
                departments    = {departments}
                classId        = {classId}
                deptId         = {deptId}
                subjectId      = {subjectId}
                onClassChange  = {setClassId}
                onDeptChange   = {setDeptId}
                onSubjectChange= {setSubjectId}
                disabled       = {isSubmitting}
                errors         = {errors}
              />
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[#3D5347] text-base font-semibold mb-2">
                  Duration (minutes)
                </label>
                <input
                  type        = "number"
                  min         = {1}
                  value       = {duration}
                  onChange    = {(e) => { setDuration(e.target.value); setErrors((p) => ({ ...p, duration: '' })); }}
                  disabled    = {isSubmitting}
                  placeholder = "60"
                  className   = {fieldCls('duration')}
                />
                {errors.duration && <p className="text-[#991B1B] text-sm mt-1.5">{errors.duration}</p>}
              </div>
              <div>
                <label className="block text-[#3D5347] text-base font-semibold mb-2">
                  Questions to Show
                </label>
                <input
                  type        = "number"
                  min         = {1}
                  value       = {totalQ}
                  onChange    = {(e) => { setTotalQ(e.target.value); setErrors((p) => ({ ...p, totalQ: '' })); }}
                  disabled    = {isSubmitting}
                  placeholder = "40"
                  className   = {fieldCls('totalQ')}
                />
                {errors.totalQ && <p className="text-[#991B1B] text-sm mt-1.5">{errors.totalQ}</p>}
              </div>
            </div>

            <div>
              <label className="block text-[#3D5347] text-base font-semibold mb-2">
                Lock after leaving the exam (times)
              </label>
              <input
                type        = "number"
                min         = {0}
                max         = {50}
                value       = {switchLimit}
                onChange    = {(e) => { setSwitchLimit(e.target.value); setErrors((p) => ({ ...p, switchLimit: '' })); }}
                disabled    = {isSubmitting}
                className   = {fieldCls('switchLimit')}
              />
              <p className="text-[#6B8479] text-sm mt-1.5">
                If a student switches tab or window this many times, the exam locks until you unlock or submit it from the live monitor. 0 = never lock.
              </p>
              {errors.switchLimit && <p className="text-[#991B1B] text-sm mt-1.5">{errors.switchLimit}</p>}
            </div>

            <div>
              <label htmlFor="away-limit" className="block text-[#3D5347] text-base font-semibold mb-2">
                Lock after one trip away of
              </label>
              <AwayLimitSelect id="away-limit" value={awayLimit} onChange={setAwayLimit} disabled={isSubmitting} className={fieldCls('awayLimit')} />
              <p className="text-[#6B8479] text-sm mt-1.5">
                If a student stays on another tab or window this long, the exam locks at that moment, even on their first switch.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">

              <div>
                <label className="block text-[#3D5347] text-base font-semibold mb-2">
                  Exam Type
                </label>
                <div className="relative">
                  <select
                    value     = {evalType}
                    onChange  = {(e) => {
                      const t = e.target.value;
                      setEvalType(t);
                     
                    }}
                    disabled  = {isSubmitting}
                    className = "w-full appearance-none bg-white border-2 border-[#D7F2E0] rounded-xl px-4 py-3.5 text-base text-[#0B1F14] focus:outline-none focus:border-[#4AE17A] transition-all cursor-pointer pr-12 disabled:opacity-50"
                  >
                    <option value="terminal">Terminal Exam</option>
                    <option value="midterm">CA / Midterm</option>
                  </select>
                  <ChevronDown size={15} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6B8479] pointer-events-none" />
                </div>
                <div className="mt-2">
                  <span className={[
                    'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-sm font-semibold border',
                    evalType === 'midterm'
                      ? 'bg-[#EFF6FF] text-[#0369A1] border-[#BAE6FD]'
                      : 'bg-[#F5F3FF] text-[#7C3AED] border-[#DDD6FE]',
                  ].join(' ')}>
                    <Tag size={11} />
                    {evalType === 'midterm' ? 'CA / Midterm' : 'Terminal Exam'}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-[#3D5347] text-base font-semibold mb-2">
                  Max Mark
                </label>
                <div className="flex items-center gap-1.5 px-4 py-3.5 bg-[#F4FBF6] border-2 border-[#D7F2E0] rounded-xl">
                  <Lock size={13} className="text-[#6B8479] flex-shrink-0" />
                  <span className="text-[#3D5347] text-base font-semibold tabular-nums">
                    {evalType === 'midterm' ? '30' : '60'}
                  </span>
                  <span className="text-[#6B8479] text-sm ml-auto">
                    {evalType === 'midterm' ? 'matches 30% weight' : 'matches 60% weight'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3 bg-[#F4FBF6] border border-[#D7F2E0] rounded-xl px-4 py-3.5">
              <Award size={15} className="text-[#6B8479] flex-shrink-0 mt-0.5" />
              <p className="text-[#3D5347] text-sm leading-relaxed">
                <strong className="text-[#0B1F14]">How this counts toward the report card:</strong>{' '}
                Report card grades use a fixed, school-wide split — Exam 60%, Test 30%, Other 10% —
                set once for every subject, not per exam. Max Mark is fixed to match each
                component's weight exactly (Test out of 30, Exam out of 60), so every exam of the
                same type is scored against the same denominator across the whole school.
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type      = "button"
                onClick   = {onClose}
                disabled  = {isSubmitting}
                className = "px-5 py-2.5 rounded-xl text-base font-semibold text-[#3D5347] bg-[#F4FBF6] border border-[#D7F2E0] hover:bg-[#E7FBEE] transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type      = "submit"
                disabled  = {isSubmitting}
                className = "flex items-center gap-2 px-6 py-2.5 rounded-xl text-base font-bold text-[#0B1F14] bg-[#4AE17A] hover:bg-[#22B85C] transition-colors disabled:opacity-50"
              >
                {isSubmitting
                  ? <><Loader2 size={16} className="animate-spin" /> Saving…</>
                  : <><Plus size={16} /> {isEdit ? 'Save Changes' : 'Create Exam'}</>
                }
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
