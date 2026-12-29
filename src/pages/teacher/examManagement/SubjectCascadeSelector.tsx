// Part of ExamManagementPage.tsx (moved here; code unchanged).

import React, { useEffect, useState } from 'react';
import { AlertCircle, ChevronDown } from 'lucide-react';
import axiosInstance from '../../../api/axiosInstance';
import { useAuth } from '../../../context/useAuth';
import { useCurriculumConstraint } from '../../../hooks/useCurriculumConstraint';
import type { Subject, TeacherSubjectAssignment } from '../../../types/exam';
import type { SubjectListResponse, MySubjectsResponse, SubjectSelectorProps } from './types';

export function SubjectCascadeSelector({
  classes,
  departments,
  classId,
  deptId,
  subjectId,
  onClassChange,
  onDeptChange,
  onSubjectChange,
  disabled,
  errors,
}: SubjectSelectorProps): React.JSX.Element {
  const { role } = useAuth();
  const isRestrictedTeacher = role === 'teacher';

  const [subjects,        setSubjects]        = useState<Subject[]>([]);
  const [loadingSubjects, setLoadingSubjects] = useState<boolean>(false);
  const [myAssignedSubjects, setMyAssignedSubjects] = useState<TeacherSubjectAssignment[]>([]);
  const [myAssignedLoaded,   setMyAssignedLoaded]   = useState<boolean>(false);

  const curriculum = useCurriculumConstraint(classId, classes, departments);

  useEffect((): void => {
    if (
      curriculum.effectiveDeptId !== '' &&
      curriculum.effectiveDeptId !== deptId
    ) {
      onDeptChange(curriculum.effectiveDeptId);
      onSubjectChange('');
    }
  }, [curriculum.effectiveDeptId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect((): void => {
    if (!isRestrictedTeacher) { setMyAssignedLoaded(true); return; }
    const load = async (): Promise<void> => {
      try {
        const res = await axiosInstance.get<MySubjectsResponse>('/api/teacher/my-subjects');
        if (res.data.success) setMyAssignedSubjects(res.data.subjects);
      } catch {
        setMyAssignedSubjects([]);
      } finally {
        setMyAssignedLoaded(true);
      }
    };
    void load();
  }, [isRestrictedTeacher]);

  useEffect((): (() => void) => {
    const resolvedDept = curriculum.isDepartmentLocked
      ? curriculum.effectiveDeptId
      : deptId;

    if (!classId || !resolvedDept) { setSubjects([]); return (): void => undefined; }

    if (isRestrictedTeacher) {
      const filtered = myAssignedSubjects
        .filter((s) => String(s.class_id) === classId && String(s.department_id) === resolvedDept)
        .map((s): Subject => ({
          subject_id     : s.subject_id,
          subject_name   : s.subject_name,
          class_id       : s.class_id,
          class_name     : s.class_name,
          department_id  : s.department_id,
          department_name: s.department_name,
        }));
      setSubjects(filtered);
      setLoadingSubjects(!myAssignedLoaded);
      return (): void => undefined;
    }

    let cancelled = false;
    const load = async (): Promise<void> => {
      setLoadingSubjects(true);
      try {
        const res = await axiosInstance.get<SubjectListResponse>(
          `/api/shared/subjects?class_id=${classId}&department_id=${resolvedDept}`
        );
        if (!cancelled && res.data.success) setSubjects(res.data.subjects);
      } catch {
        if (!cancelled) setSubjects([]);
      } finally {
        if (!cancelled) setLoadingSubjects(false);
      }
    };
    void load();
    return (): void => { cancelled = true; };
  }, [classId, deptId, curriculum.isDepartmentLocked, curriculum.effectiveDeptId, isRestrictedTeacher, myAssignedSubjects, myAssignedLoaded]);

  const selCls = (field: string): string => [
    'w-full appearance-none bg-white border-2 rounded-xl px-4 py-3.5 text-base',
    'focus:outline-none transition-all cursor-pointer pr-12',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    errors[field]
      ? 'border-[#FCA5A5] focus:border-[#991B1B]'
      : 'border-[#D7F2E0] focus:border-[#4AE17A]',
  ].join(' ');

  const effectiveDeptValue = curriculum.effectiveDeptId || deptId;

  const noAssignedSubjectsAtAll = isRestrictedTeacher && myAssignedLoaded && myAssignedSubjects.length === 0;

  return (
    <div className="space-y-3">
      {noAssignedSubjectsAtAll && (
        <div className="flex items-start gap-3 bg-[#FFFBEB] border border-[#FCD34D] rounded-xl px-4 py-3">
          <AlertCircle size={16} className="text-[#92400E] flex-shrink-0 mt-0.5" />
          <p className="text-[#92400E] text-sm leading-relaxed">
            You have no subjects assigned yet. Ask your admin to assign you at least one subject before creating an exam.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        <div>
          <label className="block text-[#3D5347] text-base font-semibold mb-2">
            Class Level
          </label>
          <div className="relative">
            <select
              value     = {classId}
              onChange  = {(e) => { onClassChange(e.target.value); onSubjectChange(''); }}
              disabled  = {disabled}
              className = {`${selCls('classId')} ${classId === '' ? 'text-[#6B8479]' : 'text-[#0B1F14]'}`}
            >
              <option value="" disabled>Select class…</option>
              {classes.map((c) => (
                <option key={c.id} value={String(c.id)}>{c.name}</option>
              ))}
            </select>
            <ChevronDown size={15} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6B8479] pointer-events-none" />
          </div>
          {errors.classId && <p className="text-[#991B1B] text-sm mt-1.5">{errors.classId}</p>}
        </div>

        <div>
          <label className="block text-[#3D5347] text-base font-semibold mb-2">
            Department
          </label>
          <div className="relative">
            <select
              value     = {effectiveDeptValue}
              onChange  = {(e) => {
                curriculum.setDeptId(e.target.value);
                onDeptChange(e.target.value);
                onSubjectChange('');
              }}
              disabled  = {disabled || curriculum.isDepartmentLocked}
              className = {[
                selCls('deptId'),
                curriculum.isDepartmentLocked
                  ? 'border-[#FCD34D] bg-[#FFFBEB] opacity-80'
                  : '',
                effectiveDeptValue === '' ? 'text-[#6B8479]' : 'text-[#0B1F14]',
              ].join(' ')}
            >
              <option value="" disabled>
                {curriculum.isDepartmentLocked ? 'General (auto-assigned)' : 'Select dept…'}
              </option>
              {departments.map((d) => (
                <option key={d.id} value={String(d.id)}>{d.name}</option>
              ))}
            </select>
            <ChevronDown size={15} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6B8479] pointer-events-none" />
          </div>
          {curriculum.lockReason !== null && (
            <div className="flex items-start gap-2 mt-2 px-3 py-2 bg-[#FFFBEB] border border-[#FCD34D] rounded-xl">
              <div className="w-1.5 h-1.5 rounded-full bg-[#92400E] flex-shrink-0 mt-1.5" />
              <p className="text-[#92400E] text-sm leading-relaxed">
                {curriculum.lockReason}
              </p>
            </div>
          )}
          {errors.deptId && <p className="text-[#991B1B] text-sm mt-1.5">{errors.deptId}</p>}
        </div>

        <div>
          <label className="block text-[#3D5347] text-base font-semibold mb-2">
            Subject
          </label>
          <div className="relative">
            <select
              value     = {subjectId}
              onChange  = {(e) => onSubjectChange(e.target.value)}
              disabled  = {disabled || loadingSubjects || subjects.length === 0}
              className = {`${selCls('subjectId')} ${subjectId === '' ? 'text-[#6B8479]' : 'text-[#0B1F14]'}`}
            >
              <option value="" disabled>
                {loadingSubjects
                  ? 'Loading…'
                  : subjects.length === 0
                  ? (classId && (deptId || curriculum.effectiveDeptId)
                      ? (isRestrictedTeacher ? 'No subjects assigned for this class/dept' : 'No subjects found')
                      : 'Select class & dept first')
                  : 'Select subject…'
                }
              </option>
              {subjects.map((s) => (
                <option key={s.subject_id} value={String(s.subject_id)}>{s.subject_name}</option>
              ))}
            </select>
            <ChevronDown size={15} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6B8479] pointer-events-none" />
          </div>
          {errors.subjectId && <p className="text-[#991B1B] text-sm mt-1.5">{errors.subjectId}</p>}
        </div>
      </div>
    </div>
  );
}
