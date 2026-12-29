// State, data loading and actions of StudentEnrolmentPage.tsx (moved here; code unchanged).

import React, { useCallback, useEffect, useRef, useState } from 'react';
import axiosInstance from '../../../api/axiosInstance';
import type { ClassLevel, Department, MyClassTeacherAssignmentResponse, ClassArm } from '../../../types/exam';
import { useCurriculumConstraint } from '../../../hooks/useCurriculumConstraint';
import { useBranchContext } from '../../../../components/layout/branchContext';
import { useAuth } from '../../../context/useAuth';
import type { ClassListResponse, DeptListResponse, ArmListResponse, StudentRecordExtended, StudentListResponse, CreateStudentResponse, BulkUploadResponse, UploadSummary, Toast, ActiveMode } from './types';

export function useEnrolmentPage() {

  const [classes,     setClasses]     = useState<ClassLevel[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [activeMode,  setActiveMode]  = useState<ActiveMode>('manual');

  // Manual form
  const [manualForm,       setManualForm]       = useState({
    fullName: '', classId: '', deptId: '', armId: '',
    gender: '', residentialAddress: '', motherName: '', fatherName: '', admissionNumber: '',
    fatherPhone: '', motherPhone: '', guardianName: '', guardianRelationship: '', guardianPhone: '',
    dateOfBirth: '', stateOfOrigin: '', lga: '', bloodGroup: '', genotype: '', previousSchool: '', dateJoined: '',
  });
  const [manualErrors,     setManualErrors]     = useState<Record<string, string>>({});
  const [manualSubmitting, setManualSubmitting] = useState<boolean>(false);
  const [newPinBanner,     setNewPinBanner]     = useState<{ id: number; name: string; pin: string } | null>(null);
  const [showPin,          setShowPin]          = useState<boolean>(false);
  const [photoUploading,   setPhotoUploading]   = useState<boolean>(false);
  const [photoUploaded,    setPhotoUploaded]    = useState<boolean>(false);
  const [photoError,       setPhotoError]       = useState<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [availableArms,    setAvailableArms]    = useState<ClassArm[]>([]);
  const [loadingArms,      setLoadingArms]      = useState<boolean>(false);
  const [myClassroom,        setMyClassroom]        = useState<{
    class_id: number; class_name: string;
    department_id: number; department_name: string;
    arm_id: number; arm_name: string;
  } | null>(null);
  const [myClassroomLoading, setMyClassroomLoading] = useState<boolean>(true);

  // Bulk upload
  const [isDragOver,    setIsDragOver]    = useState<boolean>(false);
  const [uploadFile,    setUploadFile]    = useState<File | null>(null);
  const [isUploading,   setIsUploading]   = useState<boolean>(false);
  const [uploadSummary, setUploadSummary] = useState<UploadSummary | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Student list
  const [students,          setStudents]          = useState<StudentRecordExtended[]>([]);
  const [selectedStudent,   setSelectedStudent]    = useState<StudentRecordExtended | null>(null);
  const [isLoadingStudents, setIsLoadingStudents] = useState<boolean>(true);
  const [filterClassId,     setFilterClassId]     = useState<string>('');
  const [filterDeptId,      setFilterDeptId]      = useState<string>('');
  const [filterActive,      setFilterActive]      = useState<string>('');
  const [searchQuery,       setSearchQuery]       = useState<string>('');
  const [actionLoading,     setActionLoading]     = useState<number | null>(null);
  const [toast,             setToast]             = useState<Toast | null>(null);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Result summary modal
  const [resultModalStudentId, setResultModalStudentId] = useState<number | null>(null);

  const activeBranch = useBranchContext();
  const { role }     = useAuth();

  const curriculum = useCurriculumConstraint(manualForm.classId, classes, departments);

  useEffect((): void => {
    setManualForm((prev) => ({ ...prev, deptId: curriculum.effectiveDeptId, armId: '' }));
  }, [curriculum.effectiveDeptId]);

  // ── Fetch arms for the selected class + department ────────────
  // Arms are optional — a class/dept may have none configured yet,
  // in which case the dropdown simply has nothing to offer and the
  // student is registered without an arm (arm_id stays NULL).
  useEffect(() => {
    const resolvedDept = manualForm.deptId;
    if (!manualForm.classId || !resolvedDept) { setAvailableArms([]); return; }

    const isSuperAdmin = role === 'super_admin';
    if (isSuperAdmin && activeBranch === null) { setAvailableArms([]); return; }

    let cancelled = false;
    const load = async (): Promise<void> => {
      setLoadingArms(true);
      try {
        const qp = new URLSearchParams();
        qp.set('class_id', manualForm.classId);
        qp.set('department_id', resolvedDept);
        if (isSuperAdmin && activeBranch !== null) qp.set('branch_id', String(activeBranch.id));
        const res = await axiosInstance.get<ArmListResponse>(`/api/teacher/arms?${qp.toString()}`);
        if (!cancelled && res.data.success) setAvailableArms(res.data.arms);
      } catch {
        if (!cancelled) setAvailableArms([]);
      } finally {
        if (!cancelled) setLoadingArms(false);
      }
    };
    void load();
    return (): void => { cancelled = true; };
  }, [manualForm.classId, manualForm.deptId, role, activeBranch]);

  // ── Fetch my own classroom (teacher role only) ─────────────────
  // A plain teacher may only enrol students into the ONE arm they
  // are the class teacher of — never any other. Since a teacher can
  // only ever hold one class-teacher assignment (DB-enforced), this
  // is a single fetch, not a picker.
  useEffect((): void => {
    if (role !== 'teacher') { setMyClassroomLoading(false); return; }
    const load = async (): Promise<void> => {
      setMyClassroomLoading(true);
      try {
        const res = await axiosInstance.get<MyClassTeacherAssignmentResponse>('/api/teacher/my-class');
        if (res.data.success && res.data.is_class_teacher && res.data.assignment !== null) {
          const a = res.data.assignment;
          setMyClassroom({
            class_id: a.class_id, class_name: a.class_name,
            department_id: a.department_id, department_name: a.department_name,
            arm_id: a.arm_id, arm_name: a.arm_name,
          });
        }
      } catch { /* not a class teacher, or fetch failed */ } finally {
        setMyClassroomLoading(false);
      }
    };
    void load();
  }, [role]);


  // ── Fetch lookups ────────────────────────────────────────────

  useEffect((): void => {
    const fetch = async (): Promise<void> => {
      try {
        const [clsRes, deptRes] = await Promise.all([
          axiosInstance.get<ClassListResponse>('/api/shared/classes'),
          axiosInstance.get<DeptListResponse>('/api/shared/departments'),
        ]);
        if (clsRes.data.success)  setClasses(clsRes.data.classes);
        if (deptRes.data.success) setDepartments(deptRes.data.departments);
      } catch { /* non-fatal */ }
    };
    void fetch();
  }, []);


  // ── Fetch students ───────────────────────────────────────────

  const fetchStudents = useCallback(async (params?: {
    classId?: string; deptId?: string; active?: string; search?: string;
  }): Promise<void> => {
    setIsLoadingStudents(true);
    try {
      const qp = new URLSearchParams();
      if (params?.classId) qp.set('class_id',      params.classId);
      if (params?.deptId)  qp.set('department_id', params.deptId);
      if (params?.active)  qp.set('is_active',     params.active);
      if (params?.search)  qp.set('search',        params.search);
      const res = await axiosInstance.get<StudentListResponse>(
        `/api/teacher/students?${qp.toString()}`
      );
      if (res.data.success) setStudents(res.data.students);
    } catch { /* silent */ } finally {
      setIsLoadingStudents(false);
    }
  }, []);

  useEffect((): void => {
    if (role === 'teacher') { setIsLoadingStudents(false); return; }
    void fetchStudents({
      classId: filterClassId || undefined,
      deptId : filterDeptId  || undefined,
      active : filterActive  || undefined,
      search : searchQuery   || undefined,
    });
  // searchQuery left out on purpose: typing searches through
  // handleSearchChange (with a short delay), not on every key here.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchStudents, filterClassId, filterDeptId, filterActive, role]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const v = e.target.value;
    setSearchQuery(v);
    if (searchTimer.current !== null) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout((): void => {
      void fetchStudents({
        classId: filterClassId || undefined,
        deptId : filterDeptId  || undefined,
        active : filterActive  || undefined,
        search : v.trim()      || undefined,
      });
    }, 350);
  };


  // ── Manual form submit ───────────────────────────────────────

  const handleManualSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    const isTeacherRole = role === 'teacher';
    const errs: Record<string, string> = {};

    if (!manualForm.fullName.trim()) errs.fullName = 'Full name is required.';

    if (isTeacherRole) {
      // Teacher path — no picker, just needs their own classroom to exist.
      if (myClassroom === null) {
        errs.general = 'You are not currently a class teacher, so you cannot enrol students. Ask your admin to assign you a classroom first.';
      }
    } else {
      if (!manualForm.classId)  errs.classId = 'Please select a class.';
      if (!manualForm.deptId)   errs.deptId  = 'Please select a department.';
      if (!manualForm.armId)    errs.armId   = availableArms.length === 0
        ? 'No arm exists for this class/department yet — create one on the Class Arms page first.'
        : 'Please select an arm.';
    }

    setManualErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const isSuperAdmin = role === 'super_admin';
    if (isSuperAdmin && activeBranch === null) {
      setManualErrors((p) => ({
        ...p,
        general: 'Please select a branch from the Branch Context switcher before enrolling a student.',
      }));
      return;
    }

    setManualSubmitting(true);
    setNewPinBanner(null);
    try {
      const res = await axiosInstance.post<CreateStudentResponse>(
        '/api/teacher/students/manual',
        {
          full_name    : manualForm.fullName.trim(),
          class_id     : isTeacherRole ? myClassroom!.class_id      : Number(manualForm.classId),
          department_id: isTeacherRole ? myClassroom!.department_id : Number(manualForm.deptId),
          arm_id       : isTeacherRole ? myClassroom!.arm_id        : Number(manualForm.armId),
          ...(isSuperAdmin && activeBranch !== null && { branch_id: activeBranch.id }),
          ...(manualForm.gender             !== '' && { gender: manualForm.gender }),
          ...(manualForm.residentialAddress !== '' && { residential_address: manualForm.residentialAddress.trim() }),
          ...(manualForm.motherName         !== '' && { mother_name: manualForm.motherName.trim() }),
          ...(manualForm.fatherName         !== '' && { father_name: manualForm.fatherName.trim() }),
          ...(manualForm.admissionNumber    !== '' && { admission_number: manualForm.admissionNumber.trim() }),
          ...(manualForm.fatherPhone          !== '' && { father_phone: manualForm.fatherPhone.trim() }),
          ...(manualForm.motherPhone          !== '' && { mother_phone: manualForm.motherPhone.trim() }),
          ...(manualForm.guardianName         !== '' && { guardian_name: manualForm.guardianName.trim() }),
          ...(manualForm.guardianRelationship !== '' && { guardian_relationship: manualForm.guardianRelationship.trim() }),
          ...(manualForm.guardianPhone        !== '' && { guardian_phone: manualForm.guardianPhone.trim() }),
          ...(manualForm.dateOfBirth          !== '' && { date_of_birth: manualForm.dateOfBirth }),
          ...(manualForm.stateOfOrigin        !== '' && { state_of_origin: manualForm.stateOfOrigin.trim() }),
          ...(manualForm.lga                  !== '' && { lga: manualForm.lga.trim() }),
          ...(manualForm.bloodGroup           !== '' && { blood_group: manualForm.bloodGroup }),
          ...(manualForm.genotype             !== '' && { genotype: manualForm.genotype }),
          ...(manualForm.previousSchool       !== '' && { previous_school: manualForm.previousSchool.trim() }),
          ...(manualForm.dateJoined           !== '' && { date_joined: manualForm.dateJoined }),
        }
      );
      if (res.data.success) {
        setNewPinBanner({
          id  : res.data.student.id,
          name: res.data.student.full_name,
          pin : res.data.student.login_pin,
        });
        setPhotoUploaded(false);
        setPhotoError(null);
        setManualForm({
          fullName: '', classId: '', deptId: '', armId: '',
          gender: '', residentialAddress: '', motherName: '', fatherName: '', admissionNumber: '',
          fatherPhone: '', motherPhone: '', guardianName: '', guardianRelationship: '', guardianPhone: '',
          dateOfBirth: '', stateOfOrigin: '', lga: '', bloodGroup: '', genotype: '', previousSchool: '', dateJoined: '',
        });
        setShowPin(false);
        void fetchStudents();
      }
    } catch (thrown: unknown) {
      if (thrown !== null && typeof thrown === 'object' && 'response' in thrown) {
        const err = thrown as { response?: { data?: { message?: string } } };
        setToast({ type: 'error', message: err.response?.data?.message ?? 'Failed to register student.' });
      } else {
        setToast({ type: 'error', message: 'Failed to register student.' });
      }
    } finally {
      setManualSubmitting(false);
    }
  };

  // ── Photo upload (post-registration step) ────────────────────
  // Photos can only be attached after the student exists, since
  // the upload endpoint needs a real student ID
  // (POST /api/media/students/:id/photo) — so this is a follow-up
  // action off the success banner, not part of the creation form.
  const handlePhotoSelected = async (e: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = e.target.files?.[0];
    if (file === undefined || newPinBanner === null) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setPhotoError('Only JPEG, PNG, or WEBP images are allowed.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setPhotoError('Image must be under 2MB.');
      return;
    }

    setPhotoUploading(true);
    setPhotoError(null);
    try {
      const fd = new FormData();
      fd.append('photo', file);
      const res = await axiosInstance.post<{ success: boolean; photo_path: string }>(
        `/api/media/students/${newPinBanner.id}/photo`,
        fd,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );
      if (res.data.success) {
        setPhotoUploaded(true);
        void fetchStudents();
      }
    } catch (thrown: unknown) {
      if (thrown !== null && typeof thrown === 'object' && 'response' in thrown) {
        const err = thrown as { response?: { data?: { message?: string } } };
        setPhotoError(err.response?.data?.message ?? 'Failed to upload photo.');
      } else {
        setPhotoError('Failed to upload photo.');
      }
    } finally {
      setPhotoUploading(false);
      if (photoInputRef.current) photoInputRef.current.value = '';
    }
  };


  // ── Bulk upload ──────────────────────────────────────────────

  const handleFileSelect = (file: File): void => {
    const allowed = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'text/csv',
    ];
    if (!allowed.includes(file.type)) {
      setToast({ type: 'error', message: 'Invalid file type. Please upload an .xlsx, .xls, or .csv file.' });
      return;
    }
    setUploadFile(file);
    setUploadSummary(null);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>): void => {
    e.preventDefault();
    setIsDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f !== undefined) handleFileSelect(f);
  };

  const handleBulkUpload = async (): Promise<void> => {
    if (uploadFile === null) return;
    setIsUploading(true);
    setUploadSummary(null);
    try {
      const fd = new FormData();
      fd.append('file', uploadFile);
      const res = await axiosInstance.post<BulkUploadResponse>(
        '/api/upload/students', fd,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );
      setUploadSummary({
        inserted_count   : res.data.inserted_count,
        error_count      : res.data.error_count,
        inserted_students: res.data.inserted_students,
        row_errors       : res.data.row_errors,
      });
      if (res.data.inserted_count > 0) void fetchStudents();
    } catch (thrown: unknown) {
      if (thrown !== null && typeof thrown === 'object' && 'response' in thrown) {
        const err = thrown as { response?: { data?: { message?: string } } };
        setToast({ type: 'error', message: err.response?.data?.message ?? 'Upload failed.' });
      } else {
        setToast({ type: 'error', message: 'Upload failed. Please try again.' });
      }
    } finally {
      setIsUploading(false);
    }
  };


  // ── Status toggle ────────────────────────────────────────────

  const handleToggleStatus = async (
    studentId    : number,
    currentActive: boolean
  ): Promise<void> => {
    setActionLoading(studentId);
    const action = currentActive ? 'suspend' : 'reactivate';
    try {
      const res = await axiosInstance.put<{ success: boolean; message: string }>(
        `/api/teacher/students/${studentId}/status`, { action }
      );
      if (res.data.success) {
        setStudents((prev) => prev.map((s) =>
          s.id === studentId ? { ...s, is_active: !currentActive } : s
        ));
        setToast({
          type   : 'success',
          message: `Student ${action === 'suspend' ? 'suspended' : 'reactivated'} successfully.`,
        });
      }
    } catch {
      setToast({ type: 'error', message: 'Action failed. Please try again.' });
    } finally {
      setActionLoading(null);
    }
  };

  // Shared input class builder for the manual form
  const inputCls = (field: string): string => [
    'w-full bg-white border-2 rounded-xl px-4 py-3.5 text-[#0B1F14] text-base',
    'placeholder:text-[#6B8479] focus:outline-none transition-all duration-100',
    manualErrors[field]
      ? 'border-[#FCA5A5] focus:border-[#991B1B]'
      : 'border-[#D7F2E0] focus:border-[#4AE17A]',
  ].join(' ');


  // ================================================================
  //  RENDER
  // ================================================================


  return {
    classes,
    setClasses,
    departments,
    setDepartments,
    activeMode,
    setActiveMode,
    manualForm,
    setManualForm,
    manualErrors,
    setManualErrors,
    manualSubmitting,
    setManualSubmitting,
    newPinBanner,
    setNewPinBanner,
    showPin,
    setShowPin,
    photoUploading,
    setPhotoUploading,
    photoUploaded,
    setPhotoUploaded,
    photoError,
    setPhotoError,
    availableArms,
    setAvailableArms,
    loadingArms,
    setLoadingArms,
    myClassroom,
    setMyClassroom,
    myClassroomLoading,
    setMyClassroomLoading,
    isDragOver,
    setIsDragOver,
    uploadFile,
    setUploadFile,
    isUploading,
    setIsUploading,
    uploadSummary,
    setUploadSummary,
    students,
    setStudents,
    selectedStudent,
    setSelectedStudent,
    isLoadingStudents,
    setIsLoadingStudents,
    filterClassId,
    setFilterClassId,
    filterDeptId,
    setFilterDeptId,
    filterActive,
    setFilterActive,
    searchQuery,
    setSearchQuery,
    actionLoading,
    setActionLoading,
    toast,
    setToast,
    resultModalStudentId,
    setResultModalStudentId,
    role,
    photoInputRef,
    fileInputRef,
    searchTimer,
    activeBranch,
    curriculum,
    fetchStudents,
    handleSearchChange,
    handleManualSubmit,
    handlePhotoSelected,
    handleFileSelect,
    handleDrop,
    handleBulkUpload,
    handleToggleStatus,
    inputCls,
  };
}

export type EnrolmentPage = ReturnType<typeof useEnrolmentPage>;
