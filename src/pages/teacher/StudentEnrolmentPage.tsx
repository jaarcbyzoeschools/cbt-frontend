// ================================================================
//  CBT SYSTEM — STUDENT ENROLMENT PAGE
//  File    : src/pages/teacher/StudentEnrolmentPage.tsx
//  Design  : Vibrant Institutional Light Mode
//
//  Addition: "My Subjects" and "My Class" sections, visible only
//  to role === 'teacher', placed above the existing Enrolment
//  panel. Reuses this file's existing ToastNotification/toast
//  state and StatusBadge rather than introducing duplicates.
//    — My Subjects : every subject the teacher is assigned to,
//                    expandable to show students offering it.
//    — My Class    : if the teacher is a class teacher, their full
//                    homeroom roster — activate/suspend scoped to
//                    their own classroom, plus report card viewing.
// ================================================================

import React from 'react';
import { Plus, Upload, RefreshCw } from 'lucide-react';
import StudentResultModal from './StudentResultModal';
import { ToastNotification } from './enrolment/ToastNotification';
import { MySubjectsPanel } from './enrolment/MySubjectsPanel';
import { MyClassPanel } from './enrolment/MyClassPanel';
import { StudentDetailModal } from './enrolment/StudentDetailModal';
import { useEnrolmentPage } from './enrolment/useEnrolmentPage';
import { ManualEntryTab } from './enrolment/ManualEntryTab';
import { BulkUploadTab } from './enrolment/BulkUploadTab';
import { StudentListSection } from './enrolment/StudentListSection';

export default function StudentEnrolmentPage(): React.JSX.Element {
  const p = useEnrolmentPage();
  const { activeMode, setActiveMode, myClassroom, myClassroomLoading, setStudents, selectedStudent, setSelectedStudent, isLoadingStudents, filterClassId, filterDeptId, filterActive, searchQuery, toast, setToast, resultModalStudentId, setResultModalStudentId, role, fetchStudents } = p;

  return (
    <div className="space-y-6">

      {/* ── Page header ─────────────────────────────────────── */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-[#0B1F14] text-2xl font-bold tracking-tight">
            Student Enrolment
          </h1>
          <p className="text-[#6B8479] text-base mt-1">
            Register students individually or in bulk via Excel upload.
          </p>
        </div>
        <button
          type      = "button"
          onClick   = {() => void fetchStudents({
            classId: filterClassId || undefined,
            deptId : filterDeptId  || undefined,
            active : filterActive  || undefined,
            search : searchQuery   || undefined,
          })}
          disabled  = {isLoadingStudents}
          className = "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-[#3D5347] bg-white border border-[#D7F2E0] hover:border-[#22B85C] transition-all disabled:opacity-50"
        >
          <RefreshCw size={15} className={isLoadingStudents ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>


      {/* ── My Subjects / My Class — teacher only ───────────── */}
      {role === 'teacher' && (
        <>
          <MySubjectsPanel onToast={setToast} />
          <MyClassPanel    onToast={setToast} />
        </>
      )}


      {/* ── Enrolment panel ─────────────────────────────────────
           Admin/Super Admin always see this. A teacher only sees
           it once we've confirmed they're an actual class teacher
           — a subject-only teacher never gets this panel at all,
           not even a disabled/blocked version of it. ──────────── */}
      {(role !== 'teacher' || (!myClassroomLoading && myClassroom !== null)) && (
      <div className="bg-white border border-[#D7F2E0] rounded-2xl overflow-hidden">

        {/* Tab strip */}
        <div className="flex border-b border-[#D7F2E0]">
          {(['manual', 'bulk'] as const).map((mode) => (
            <button
              key       = {mode}
              type      = "button"
              onClick   = {() => setActiveMode(mode)}
              className = {[
                'flex items-center gap-2 px-6 py-4 text-base font-semibold transition-all border-b-2',
                activeMode === mode
                  ? 'text-[#15803D] border-[#4AE17A] bg-[#E7FBEE]'
                  : 'text-[#6B8479] border-transparent hover:text-[#3D5347] hover:bg-[#F4FBF6]',
              ].join(' ')}
            >
              {mode === 'manual' ? <Plus size={16} /> : <Upload size={16} />}
              {mode === 'manual' ? 'Single Entry' : 'Bulk Upload'}
            </button>
          ))}
        </div>

        <ManualEntryTab p={p} />

        <BulkUploadTab p={p} />
      </div>
      )}


      <StudentListSection p={p} />

      {/* Toast */}
      {toast !== null && (
        <ToastNotification toast={toast} onDismiss={() => setToast(null)} />
      )}

      {/* Result summary modal */}
      {resultModalStudentId !== null && (
        <StudentResultModal
          studentId = {resultModalStudentId}
          onClose   = {() => setResultModalStudentId(null)}
        />
      )}

      {/* Student detail / edit modal */}
      {selectedStudent !== null && (
        <StudentDetailModal
          student = {selectedStudent}
          onClose = {() => setSelectedStudent(null)}
          onSaved = {(updated) => {
            setStudents((prev) => prev.map((s) => s.id === updated.id ? { ...s, ...updated } : s));
            setSelectedStudent((prev) => prev !== null && prev.id === updated.id ? { ...prev, ...updated } : prev);
          }}
        />
      )}
    </div>
  );
}
