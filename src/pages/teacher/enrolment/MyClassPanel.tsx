// Part of StudentEnrolmentPage.tsx (moved here; code unchanged).

import React, { useCallback, useEffect, useState } from 'react';
import { Loader2, UserX, FileText, Star } from 'lucide-react';
import axiosInstance from '../../../api/axiosInstance';
import type { MyClassTeacherAssignmentResponse, MyClassRosterStudent } from '../../../types/exam';
import { maskPin } from '../../../utils/pinFormatter';
import type { Toast, MyClassRosterResponse, MyClassRosterStudentExtended } from './types';
import { StatusBadge } from './StatusBadge';
import { MyClassReportCardModal } from './MyClassReportCardModal';
import { StudentDetailModal } from './StudentDetailModal';

export function MyClassPanel({ onToast }: { onToast: (t: Toast) => void }): React.JSX.Element | null {
  const [isLoading,   setIsLoading]   = useState<boolean>(true);
  const [isClassTeacher, setIsClassTeacher] = useState<boolean>(false);
  const [classroomLabel, setClassroomLabel] = useState<string>('');
  const [roster,       setRoster]     = useState<MyClassRosterStudentExtended[]>([]);
  const [togglingId,   setTogglingId] = useState<number | null>(null);
  const [reportCardTarget, setReportCardTarget] = useState<MyClassRosterStudent | null>(null);
  const [selectedStudent,  setSelectedStudent]  = useState<MyClassRosterStudentExtended | null>(null);

  const fetchRoster = useCallback(async (): Promise<void> => {
    try {
      const res = await axiosInstance.get<MyClassRosterResponse>('/api/teacher/my-class/students');
      if (res.data.success) setRoster(res.data.students);
    } catch {
      onToast({ type: 'error', message: 'Failed to load your class roster.' });
    }
  }, [onToast]);

  useEffect((): void => {
    const load = async (): Promise<void> => {
      setIsLoading(true);
      try {
        const res = await axiosInstance.get<MyClassTeacherAssignmentResponse>('/api/teacher/my-class');
        if (res.data.success && res.data.is_class_teacher && res.data.assignment !== null) {
          setIsClassTeacher(true);
          const a = res.data.assignment;
          setClassroomLabel(`${a.class_name}${a.arm_name} · ${a.department_name}`);
          await fetchRoster();
        }
      } catch {
        /* not a class teacher, or fetch failed — panel simply won't render */
      } finally {
        setIsLoading(false);
      }
    };
    void load();
  }, [fetchRoster]);

  const handleToggle = async (student: MyClassRosterStudent): Promise<void> => {
    setTogglingId(student.student_id);
    try {
      const action = student.is_active ? 'suspend' : 'reactivate';
      await axiosInstance.put(`/api/teacher/my-class/students/${student.student_id}/status`, { action });
      setRoster((prev) => prev.map((s) => s.student_id === student.student_id ? { ...s, is_active: !s.is_active } : s));
      onToast({ type: 'success', message: `${student.full_name} ${action === 'suspend' ? 'suspended' : 'reactivated'}.` });
    } catch {
      onToast({ type: 'error', message: 'Failed to update student status.' });
    } finally {
      setTogglingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white border border-[#D7F2E0] rounded-2xl p-6">
        <Loader2 size={18} className="animate-spin text-[#6B8479]" />
      </div>
    );
  }

  if (!isClassTeacher) return null;

  return (
    <div className="bg-white border border-[#D7F2E0] rounded-2xl overflow-hidden">
      <div className="flex items-center gap-3 px-6 py-4 border-b border-[#D7F2E0] bg-[#EFF6FF]">
        <Star size={18} className="text-[#0369A1]" />
        <div>
          <h2 className="text-[#0B1F14] text-base font-bold">My Class</h2>
          <p className="text-[#0369A1] text-sm">{classroomLabel}</p>
        </div>
        <span className="ml-auto px-2.5 py-0.5 rounded-full bg-white border border-[#BAE6FD] text-[#0369A1] text-sm font-semibold">
          {roster.length} students
        </span>
      </div>

      {roster.length === 0 ? (
        <p className="text-[#6B8479] text-base px-6 py-8 text-center">No students in this classroom yet.</p>
      ) : (
        <div className="divide-y divide-[#F4FBF6]">
          {roster.map((student, i) => (
            <div key={student.student_id} className={`flex items-center gap-3 px-6 py-3.5 ${i % 2 === 0 ? 'bg-white' : 'bg-[#F4FBF6]'}`}>
              <button
                type      = "button"
                onClick   = {() => setSelectedStudent(student)}
                className = "flex items-center gap-3 text-left flex-1 min-w-0 group"
              >
                <div className="w-9 h-9 rounded-full bg-[#E7FBEE] border border-[#86EFAC] flex items-center justify-center flex-shrink-0 overflow-hidden">
                  {student.photo_path ? (
                    <img
                      src       = {`${axiosInstance.defaults.baseURL ?? ''}${student.photo_path}`}
                      alt       = {student.full_name}
                      className = "w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-[#15803D] text-sm font-bold">{student.full_name.charAt(0).toUpperCase()}</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[#0B1F14] text-base font-semibold truncate group-hover:text-[#0369A1] group-hover:underline transition-colors">{student.full_name}</p>
                  <p className="text-[#6B8479] text-sm">{maskPin(student.login_pin)}</p>
                </div>
              </button>
              <StatusBadge active={student.is_active} />
              <button
                type="button"
                title="View report card"
                onClick={() => setReportCardTarget(student)}
                className="p-2 rounded-lg text-[#6B8479] hover:text-[#0369A1] hover:bg-[#EFF6FF] transition-colors flex-shrink-0"
              >
                <FileText size={16} />
              </button>
              <button
                type="button"
                title={student.is_active ? 'Suspend' : 'Reactivate'}
                onClick={() => void handleToggle(student)}
                disabled={togglingId === student.student_id}
                className={[
                  'p-2 rounded-lg transition-colors flex-shrink-0',
                  togglingId === student.student_id ? 'opacity-50 cursor-not-allowed' : '',
                  student.is_active
                    ? 'text-[#6B8479] hover:text-[#92400E] hover:bg-[#FFFBEB]'
                    : 'text-[#6B8479] hover:text-[#15803D] hover:bg-[#E7FBEE]',
                ].join(' ')}
              >
                {togglingId === student.student_id
                  ? <Loader2 size={16} className="animate-spin" />
                  : <UserX size={16} />
                }
              </button>
            </div>
          ))}
        </div>
      )}

      {reportCardTarget !== null && (
        <MyClassReportCardModal
          studentId  ={reportCardTarget.student_id}
          studentName={reportCardTarget.full_name}
          onClose    ={() => setReportCardTarget(null)}
        />
      )}

      {selectedStudent !== null && (
        <StudentDetailModal
          student = {{
            id       : selectedStudent.student_id,
            full_name: selectedStudent.full_name,
            login_pin: selectedStudent.login_pin,
            is_active: selectedStudent.is_active,
            arm_name : null,
            gender              : selectedStudent.gender,
            residential_address : selectedStudent.residential_address,
            mother_name         : selectedStudent.mother_name,
            father_name         : selectedStudent.father_name,
            admission_number    : selectedStudent.admission_number,
            photo_path          : selectedStudent.photo_path,
          }}
          onClose = {() => setSelectedStudent(null)}
          onSaved = {(updated) => {
            setRoster((prev) => prev.map((s) => s.student_id === updated.id ? { ...s, ...updated } : s));
            setSelectedStudent((prev) => prev !== null && prev.student_id === updated.id ? { ...prev, ...updated } : prev);
          }}
        />
      )}
    </div>
  );
}
