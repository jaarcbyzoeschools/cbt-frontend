// Part of StudentEnrolmentPage.tsx (moved here; code unchanged).

import React, { useCallback, useEffect, useState } from 'react';
import { Loader2, ChevronRight, BookOpen } from 'lucide-react';
import axiosInstance from '../../../api/axiosInstance';
import type { TeacherSubjectAssignment, SubjectStudent } from '../../../types/exam';
import { maskPin } from '../../../utils/pinFormatter';
import type { Toast, MySubjectsResponse, SubjectStudentsResponse } from './types';
import { StatusBadge } from './StatusBadge';

// ================================================================
//  MY SUBJECTS PANEL
// ================================================================

export function MySubjectsPanel({ onToast }: { onToast: (t: Toast) => void }): React.JSX.Element {
  const [subjects,   setSubjects]   = useState<TeacherSubjectAssignment[]>([]);
  const [isLoading,  setIsLoading]  = useState<boolean>(true);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [students,   setStudents]   = useState<Record<number, SubjectStudent[]>>({});
  const [loadingStudents, setLoadingStudents] = useState<number | null>(null);

  useEffect((): void => {
    const load = async (): Promise<void> => {
      setIsLoading(true);
      try {
        const res = await axiosInstance.get<MySubjectsResponse>('/api/teacher/my-subjects');
        if (res.data.success) setSubjects(res.data.subjects);
      } catch {
        onToast({ type: 'error', message: 'Failed to load your subject assignments.' });
      } finally {
        setIsLoading(false);
      }
    };
    void load();
  }, [onToast]);

  const toggleExpand = useCallback(async (subjectId: number): Promise<void> => {
    if (expandedId === subjectId) { setExpandedId(null); return; }
    setExpandedId(subjectId);
    if (students[subjectId] !== undefined) return;
    setLoadingStudents(subjectId);
    try {
      const res = await axiosInstance.get<SubjectStudentsResponse>(
        `/api/teacher/subjects/${subjectId}/students`
      );
      if (res.data.success) setStudents((prev) => ({ ...prev, [subjectId]: res.data.students }));
    } catch {
      onToast({ type: 'error', message: 'Failed to load students for this subject.' });
    } finally {
      setLoadingStudents(null);
    }
  }, [expandedId, students, onToast]);

  return (
    <div className="bg-white border border-[#D7F2E0] rounded-2xl overflow-hidden">
      <div className="flex items-center gap-3 px-6 py-4 border-b border-[#D7F2E0] bg-[#F4FBF6]">
        <BookOpen size={18} className="text-[#15803D]" />
        <h2 className="text-[#0B1F14] text-base font-bold">My Subjects</h2>
        {!isLoading && (
          <span className="px-2.5 py-0.5 rounded-full bg-[#E7FBEE] border border-[#86EFAC] text-[#15803D] text-sm font-semibold">
            {subjects.length}
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="p-6"><Loader2 size={18} className="animate-spin text-[#6B8479]" /></div>
      ) : subjects.length === 0 ? (
        <p className="text-[#6B8479] text-base px-6 py-8 text-center">
          No subjects assigned yet. Ask your admin to assign you a subject.
        </p>
      ) : (
        <div className="divide-y divide-[#F4FBF6]">
          {subjects.map((s) => {
            const isExpanded = expandedId === s.subject_id;
            const list = students[s.subject_id];
            return (
              <div key={s.assignment_id}>
                <button
                  type="button"
                  onClick={() => void toggleExpand(s.subject_id)}
                  className="w-full flex items-center gap-3 px-6 py-3.5 text-left hover:bg-[#F4FBF6] transition-colors"
                >
                  <ChevronRight size={16} className={`text-[#6B8479] transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                  <div className="flex-1">
                    <p className="text-[#0B1F14] text-base font-semibold">{s.subject_name}</p>
                    <p className="text-[#6B8479] text-sm">{s.class_name} · {s.department_name}</p>
                  </div>
                </button>

                {isExpanded && (
                  <div className="bg-[#F4FBF6] px-6 py-4">
                    {loadingStudents === s.subject_id ? (
                      <div className="flex items-center gap-2 text-[#6B8479] text-sm"><Loader2 size={14} className="animate-spin" /> Loading students…</div>
                    ) : list === undefined || list.length === 0 ? (
                      <p className="text-[#6B8479] text-sm">No students found for this subject.</p>
                    ) : (
                      <div className="space-y-1.5">
                        {list.map((st) => (
                          <div key={st.student_id} className="flex items-center gap-3 bg-white border border-[#D7F2E0] rounded-xl px-4 py-2.5">
                            <div className="w-8 h-8 rounded-full bg-[#E7FBEE] border border-[#86EFAC] flex items-center justify-center flex-shrink-0">
                              <span className="text-[#15803D] text-sm font-bold">{st.full_name.charAt(0).toUpperCase()}</span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-[#0B1F14] text-sm font-semibold truncate">{st.full_name}</p>
                              <p className="text-[#6B8479] text-xs">
                                {maskPin(st.login_pin)} · {st.class_name}{st.arm_name ?? ''} · {st.branch_name}
                              </p>
                            </div>
                            <StatusBadge active={st.is_active} />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
