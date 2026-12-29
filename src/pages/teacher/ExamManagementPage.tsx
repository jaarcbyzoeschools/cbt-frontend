// ================================================================
//  CBT SYSTEM — EXAM MANAGEMENT PAGE
//  File    : src/pages/teacher/ExamManagementPage.tsx
//  Design  : Vibrant Institutional Light Mode
//
//  Addition: SubjectCascadeSelector now restricts the subject
//  dropdown to a teacher's assigned subjects (fetched once via
//  /api/teacher/my-subjects, filtered client-side by class+dept
//  as the cascade changes) — matching the server-side restriction
//  already enforced in createExamShell. Admins/super admins are
//  unrestricted, same as the backend.
// ================================================================

import React, { useCallback, useEffect, useState } from 'react';
import { ClipboardList, Plus, AlertCircle, RefreshCw, ToggleLeft, MonitorPlay, ToggleRight, Trash2, Edit3, BookOpen, ChevronRight, Clock, Zap, Calendar } from 'lucide-react';

import { ExamMonitorModal } from '../../components/integrity/ExamMonitorModal';
import { closedMessage } from '../../components/resets/stillWriting';
import axiosInstance from '../../api/axiosInstance';
import { useAuth } from '../../context/useAuth';
import type { ClassLevel, Department } from '../../types/exam';
import { formatDuration } from '../../utils/timeFormatter';
import type { ExamRecord, ActivePeriod, Toast, ExamListResponse, ClassListResponse, DeptListResponse, ToggleResponse, DeleteResponse, ActivePeriodResponse } from './examManagement/types';
import { ToastNotification } from './examManagement/ToastNotification';
import { ConfirmDialog } from './examManagement/ConfirmDialog';
import { EvalTypeBadge, SessionTermLabel } from './examManagement/Labels';
import { ExamModal } from './examManagement/ExamModal';
import { QuestionBankPanel } from './examManagement/QuestionBankPanel';

export default function ExamManagementPage(): React.JSX.Element {
  const { staffUser, role } = useAuth();
  const [exams,          setExams]          = useState<ExamRecord[]>([]);
  const [classes,        setClasses]        = useState<ClassLevel[]>([]);
  const [departments,    setDepartments]    = useState<Department[]>([]);
  const [isLoading,      setIsLoading]      = useState<boolean>(true);
  const [error,          setError]          = useState<string | null>(null);
  const [showModal,      setShowModal]      = useState<boolean>(false);
  const [editingExam,    setEditingExam]    = useState<ExamRecord | undefined>(undefined);
  const [deleteTarget,   setDeleteTarget]   = useState<ExamRecord | null>(null);
  const [monitorExam,    setMonitorExam]    = useState<ExamRecord | null>(null);
  const [isDeleting,     setIsDeleting]     = useState<boolean>(false);
  const [expandedExamId, setExpandedExamId] = useState<number | null>(null);
  const [toggling,       setToggling]       = useState<number | null>(null);
  const [toast,          setToast]          = useState<Toast | null>(null);
  const [activePeriod,   setActivePeriod]   = useState<ActivePeriod | null>(null);
  const [periodLoading,  setPeriodLoading]  = useState<boolean>(true);

  useEffect((): void => {
    const fetch = async (): Promise<void> => {
      setPeriodLoading(true);
      try {
        const res = await axiosInstance.get<ActivePeriodResponse>('/api/settings/active-period');
        if (res.data.success) {
          setActivePeriod({
            display       : res.data.display,
            active_session: res.data.active_session,
            active_term   : res.data.active_term,
            term_label    : res.data.term_label,
          });
        }
      } catch { /* non-fatal */ } finally {
        setPeriodLoading(false);
      }
    };
    void fetch();
  }, []);

  const fetchExams = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await axiosInstance.get<ExamListResponse>('/api/teacher/exams');
      if (res.data.success) setExams(res.data.exams);
    } catch {
      setError('Failed to load exams. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchLookups = useCallback(async (): Promise<void> => {
    try {
      const [clsRes, deptRes] = await Promise.all([
        axiosInstance.get<ClassListResponse>('/api/shared/classes'),
        axiosInstance.get<DeptListResponse>('/api/shared/departments'),
      ]);
      if (clsRes.data.success)  setClasses(clsRes.data.classes);
      if (deptRes.data.success) setDepartments(deptRes.data.departments);
    } catch { /* non-fatal */ }
  }, []);

  useEffect((): void => { void fetchExams(); void fetchLookups(); }, [fetchExams, fetchLookups]);

  const handleToggle = async (exam: ExamRecord): Promise<void> => {
    setToggling(exam.exam_id);
    try {
      const res = await axiosInstance.put<ToggleResponse>(`/api/teacher/exams/${exam.exam_id}/toggle`);
      if (res.data.success) {
        setExams((prev) => prev.map((e) =>
          e.exam_id === exam.exam_id ? { ...e, is_active: res.data.exam.is_active } : e
        ));
        setToast({ type: 'success', message: res.data.exam.is_active
          ? `"${exam.exam_title}" is now LIVE.`
          : closedMessage(`"${exam.exam_title}"`, res.data.still_writing) });
      }
    } catch (thrown: unknown) {
      if (thrown !== null && typeof thrown === 'object' && 'response' in thrown) {
        const err = thrown as { response?: { data?: { message?: string } } };
        setToast({ type: 'error', message: err.response?.data?.message ?? 'Failed to toggle exam status.' });
      } else {
        setToast({ type: 'error', message: 'Failed to toggle exam status.' });
      }
    } finally {
      setToggling(null);
    }
  };

  const handleDelete = async (): Promise<void> => {
    if (deleteTarget === null) return;
    setIsDeleting(true);
    try {
      const res = await axiosInstance.delete<DeleteResponse>(`/api/teacher/exams/${deleteTarget.exam_id}`);
      if (res.data.success) {
        setExams((prev) => prev.filter((e) => e.exam_id !== deleteTarget.exam_id));
        setToast({ type: 'success', message: `"${deleteTarget.exam_title}" deleted.` });
        setDeleteTarget(null);
      }
    } catch (thrown: unknown) {
      if (thrown !== null && typeof thrown === 'object' && 'response' in thrown) {
        const err = thrown as { response?: { data?: { message?: string } } };
        setToast({ type: 'error', message: err.response?.data?.message ?? 'Delete failed.' });
      } else {
        setToast({ type: 'error', message: 'Delete failed.' });
      }
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleExamSaved = (exam: ExamRecord, isEdit: boolean): void => {
    if (isEdit) {
      setExams((prev) => prev.map((e) => e.exam_id === exam.exam_id ? { ...e, ...exam } : e));
      setToast({ type: 'success', message: `"${exam.exam_title}" updated.` });
    } else {
      setExams((prev) => [{ ...exam, question_count: 0 }, ...prev]);
      setToast({ type: 'success', message: `"${exam.exam_title}" created. Add questions below.` });
      setExpandedExamId(exam.exam_id);
    }
    setShowModal(false);
    setEditingExam(undefined);
  };

  const handleQuestionAdded = (examId: number): void => {
    setExams((prev) => prev.map((e) =>
      e.exam_id === examId ? { ...e, question_count: e.question_count + 1 } : e
    ));
  };

  return (
    <div className="space-y-6">

      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-[#0B1F14] text-2xl font-bold tracking-tight">
            Exams & Question Banks
          </h1>
          <p className="text-[#6B8479] text-base mt-1">
            Create, manage, and toggle exam availability for your students.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {activePeriod !== null && (
            <div className="hidden sm:flex items-center gap-2 px-3.5 py-2 bg-[#E7FBEE] border border-[#86EFAC] rounded-xl">
              <Calendar size={14} className="text-[#15803D] flex-shrink-0" />
              <p className="text-[#15803D] text-sm font-semibold">
                {activePeriod.display}
              </p>
            </div>
          )}
          <button
            type      = "button"
            onClick   = {() => void fetchExams()}
            disabled  = {isLoading}
            className = "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-[#3D5347] bg-white border border-[#D7F2E0] hover:border-[#22B85C] transition-all disabled:opacity-50"
          >
            <RefreshCw size={15} className={isLoading ? 'animate-spin' : ''} />
            Refresh
          </button>
          <button
            type      = "button"
            onClick   = {() => { setEditingExam(undefined); setShowModal(true); }}
            className = "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-[#0B1F14] bg-[#4AE17A] hover:bg-[#22B85C] transition-colors"
          >
            <Plus size={16} />
            New Exam
          </button>
        </div>
      </div>

      {error !== null && (
        <div className="flex items-start gap-3 bg-[#FEF2F2] border border-[#FCA5A5] rounded-xl px-5 py-4">
          <AlertCircle size={18} className="text-[#991B1B] flex-shrink-0 mt-0.5" />
          <p className="text-[#991B1B] text-base font-semibold">{error}</p>
        </div>
      )}

      <div className="space-y-3">

        {isLoading && Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="bg-white border border-[#D7F2E0] rounded-2xl p-5 animate-pulse h-24" />
        ))}

        {!isLoading && exams.length === 0 && error === null && (
          <div className="flex flex-col items-center justify-center py-20 text-center bg-white border border-[#D7F2E0] rounded-2xl">
            <div className="w-16 h-16 rounded-2xl bg-[#F4FBF6] border border-[#D7F2E0] flex items-center justify-center mb-5">
              <ClipboardList size={28} className="text-[#6B8479]" />
            </div>
            <p className="text-[#0B1F14] text-lg font-bold">No exams yet</p>
            <p className="text-[#6B8479] text-base mt-1.5 max-w-xs leading-relaxed">
              Create your first exam to begin building question banks.
            </p>
            <button
              type      = "button"
              onClick   = {() => setShowModal(true)}
              className = "mt-6 flex items-center gap-2 px-6 py-3 rounded-xl bg-[#4AE17A] hover:bg-[#22B85C] text-[#0B1F14] text-base font-bold transition-colors"
            >
              <Plus size={17} />
              Create First Exam
            </button>
          </div>
        )}

        {!isLoading && exams.map((exam) => {
          const isExpanded = expandedExamId === exam.exam_id;
          return (
            <div
              key       = {exam.exam_id}
              id        = {`exam-row-${exam.exam_id}`}
              className = {[
                'bg-white border-2 rounded-2xl overflow-hidden transition-all duration-200',
                exam.is_active
                  ? 'border-[#4AE17A]'
                  : 'border-[#D7F2E0]',
              ].join(' ')}
            >
              <div className="flex items-center gap-3 px-5 py-4">

                <button
                  type      = "button"
                  onClick   = {() => setExpandedExamId(isExpanded ? null : exam.exam_id)}
                  className = "p-1.5 rounded-lg text-[#6B8479] hover:text-[#15803D] hover:bg-[#E7FBEE] transition-colors flex-shrink-0"
                >
                  <ChevronRight
                    size      = {17}
                    className = {`transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`}
                  />
                </button>

                <div className={[
                  'w-10 h-10 rounded-xl border-2 flex items-center justify-center flex-shrink-0',
                  exam.is_active
                    ? 'bg-[#E7FBEE] border-[#4AE17A]'
                    : 'bg-[#F4FBF6] border-[#D7F2E0]',
                ].join(' ')}>
                  <BookOpen
                    size      = {17}
                    className = {exam.is_active ? 'text-[#15803D]' : 'text-[#6B8479]'}
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-[#0B1F14] text-base font-semibold truncate">
                      {exam.exam_title}
                    </p>
                    {exam.is_active && (
                      <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E7FBEE] border border-[#4AE17A] text-[#15803D] text-sm font-semibold">
                        <Zap size={11} />
                        LIVE
                      </span>
                    )}
                    <EvalTypeBadge type={exam.evaluation_type} />
                    <SessionTermLabel session={exam.academic_session} term={exam.term} />
                  </div>

                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className="text-[#6B8479] text-sm">{exam.subject_name}</span>
                    <span className="text-[#D7F2E0] text-sm">·</span>
                    <span className="text-[#6B8479] text-sm">{exam.class_name}</span>
                    <span className="text-[#D7F2E0] text-sm">·</span>
                    <span className="text-[#6B8479] text-sm">{exam.department_name}</span>
                    <span className="text-[#D7F2E0] text-sm">·</span>
                    <div className="flex items-center gap-1 text-[#6B8479] text-sm">
                      <Clock size={12} />
                      {formatDuration(exam.duration_minutes)}
                    </div>
                    <span className="text-[#D7F2E0] text-sm">·</span>
                    <span className="text-[#6B8479] text-sm">
                      {exam.question_count}/{exam.total_questions_to_show} Q
                    </span>
                    {exam.max_raw_mark !== null && exam.max_raw_mark !== undefined && (
                      <>
                        <span className="text-[#D7F2E0] text-sm">·</span>
                        <span className="text-[#6B8479] text-sm">/{exam.max_raw_mark} marks</span>
                      </>
                    )}
                    <span className="text-[#D7F2E0] text-sm">·</span>
                    <span className="text-[#6B8479] text-sm">by {exam.created_by_username}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1 flex-shrink-0">
                  {(role !== 'teacher' || staffUser?.id === exam.created_by) && (
                    <button
                      type      = "button"
                      onClick   = {() => setMonitorExam(exam)}
                      title     = "Live monitor — who left the exam, who is locked"
                      className = "p-1.5 rounded-lg text-[#6B8479] hover:text-[#1D4ED8] hover:bg-[#EFF6FF] transition-colors"
                    >
                      <MonitorPlay size={18} />
                    </button>
                  )}
                  <button
                    type      = "button"
                    onClick   = {() => void handleToggle(exam)}
                    disabled  = {toggling === exam.exam_id}
                    title     = {exam.is_active ? 'Deactivate exam' : 'Go live'}
                    className = "p-1.5 rounded-lg transition-colors disabled:opacity-50"
                  >
                    {exam.is_active
                      ? <ToggleRight size={24} className="text-[#4AE17A]" />
                      : <ToggleLeft  size={24} className="text-[#6B8479]" />
                    }
                  </button>

                  {(() => {
                    // Edit/Delete deliberately stay creator-only (or
                    // Admin/Super Admin) even though viewing and adding
                    // questions is now shared with every teacher assigned
                    // to the subject — see teacherController.js for why.
                    const isOwnerOrAdmin = role !== 'teacher' || staffUser?.id === exam.created_by;
                    const editTitle = exam.is_active
                      ? 'Deactivate to edit'
                      : isOwnerOrAdmin
                      ? 'Edit exam'
                      : `Only ${exam.created_by_username} can edit this exam`;
                    const deleteTitle = exam.is_active
                      ? 'Deactivate to delete'
                      : isOwnerOrAdmin
                      ? 'Delete exam'
                      : `Only ${exam.created_by_username} can delete this exam`;
                    return (
                      <>
                        <button
                          type      = "button"
                          onClick   = {() => { setEditingExam(exam); setShowModal(true); }}
                          disabled  = {exam.is_active || !isOwnerOrAdmin}
                          title     = {editTitle}
                          className = "p-1.5 rounded-lg text-[#6B8479] hover:text-[#15803D] hover:bg-[#E7FBEE] transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          <Edit3 size={16} />
                        </button>

                        <button
                          type      = "button"
                          onClick   = {() => setDeleteTarget(exam)}
                          disabled  = {exam.is_active || !isOwnerOrAdmin}
                          title     = {deleteTitle}
                          className = "p-1.5 rounded-lg text-[#6B8479] hover:text-[#991B1B] hover:bg-[#FEF2F2] transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          <Trash2 size={16} />
                        </button>
                      </>
                    );
                  })()}
                </div>
              </div>

              {isExpanded && (
                <QuestionBankPanel
                  exam            = {exam}
                  onQuestionAdded = {handleQuestionAdded}
                />
              )}
            </div>
          );
        })}
      </div>

      {showModal && (
        <ExamModal
          classes          = {classes}
          departments      = {departments}
          editingExam      = {editingExam}
          activePeriod     = {activePeriod}
          periodLoading    = {periodLoading}
          onClose          = {() => { setShowModal(false); setEditingExam(undefined); }}
          onSaved          = {handleExamSaved}
          onNavigateToExam = {(examId) => {
            setShowModal(false);
            setEditingExam(undefined);
            setExpandedExamId(examId);
            setTimeout(() => {
              document.getElementById(`exam-row-${examId}`)?.scrollIntoView({
                behavior: 'smooth',
                block   : 'center',
              });
            }, 100);
          }}
        />
      )}

      {monitorExam !== null && (
        <ExamMonitorModal examId={monitorExam.exam_id} title={monitorExam.exam_title} onClose={() => setMonitorExam(null)} />
      )}
      {deleteTarget !== null && (
        <ConfirmDialog
          title        = {`Delete "${deleteTarget.exam_title}"?`}
          message      = {`This will permanently delete the exam and its ${deleteTarget.question_count} question(s). This cannot be undone. Deletion is blocked if student results exist for this exam.`}
          confirmLabel = "Delete Exam"
          isLoading    = {isDeleting}
          onConfirm    = {() => void handleDelete()}
          onCancel     = {() => setDeleteTarget(null)}
        />
      )}

      {toast !== null && (
        <ToastNotification toast={toast} onDismiss={() => setToast(null)} />
      )}
    </div>
  );
}
