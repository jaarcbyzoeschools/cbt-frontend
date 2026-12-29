// Part of StudentEnrolmentPage.tsx (moved here; code unchanged).

import type { ClassLevel, Department, StudentRecord, TeacherSubjectAssignment, SubjectStudent, MyClassRosterStudent, ClassArm } from '../../../types/exam';

// ================================================================
//  TYPES
// ================================================================

export interface ClassListResponse    { success: boolean; classes    : ClassLevel[]   }

export interface DeptListResponse     { success: boolean; departments: Department[]   }

export interface ArmListResponse      { success: boolean; arms: ClassArm[] }

// Shared across every place a student's extended profile shows up
// (admin table, class-teacher roster, detail modal, update payload)
// — defined once here instead of repeated per-type. All optional:
// types/exam.ts's base types may not yet declare any of this, and
// every field here is genuinely optional data a school may not have
// on file yet.
export interface ExtendedProfileFields {
  gender?                : string | null;
  residential_address?   : string | null;
  mother_name?           : string | null;
  father_name?           : string | null;
  admission_number?      : string | null;
  photo_path?            : string | null;
  father_phone?          : string | null;
  mother_phone?          : string | null;
  guardian_name?         : string | null;
  guardian_relationship? : string | null;
  guardian_phone?        : string | null;
  date_of_birth?         : string | null;
  state_of_origin?       : string | null;
  lga?                   : string | null;
  blood_group?           : string | null;
  genotype?              : string | null;
  previous_school?       : string | null;
  date_joined?           : string | null;
}

// Locally extended — types/exam.ts's StudentRecord may not yet
// declare the new profile fields; the backend already returns them
// (listStudents was updated), so this keeps the frontend type-safe
// without editing a file not available in this session.
export type StudentRecordExtended = StudentRecord & ExtendedProfileFields;

export interface StudentListResponse  { success: boolean; count: number; students: StudentRecordExtended[] }

export interface CreateStudentResponse {
  success: boolean;
  message: string;
  student: StudentRecord & { login_pin: string };
}

export interface BulkUploadResponse {
  success          : boolean;
  message          : string;
  inserted_count   : number;
  error_count      : number;
  inserted_students: Array<{ id: number; full_name: string; login_pin: string }>;
  row_errors       : Array<{ row: number; full_name: string; errors: string[] }>;
}

export interface UploadSummary {
  inserted_count   : number;
  error_count      : number;
  inserted_students: Array<{ id: number; full_name: string; login_pin: string }>;
  row_errors       : Array<{ row: number; full_name: string; errors: string[] }>;
}

export interface Toast     { type: 'success' | 'error'; message: string }

export type ActiveMode = 'manual' | 'bulk';

export interface MySubjectsResponse    { success: boolean; subjects: TeacherSubjectAssignment[] }

export interface SubjectStudentsResponse { success: boolean; students: SubjectStudent[] }

export interface MyClassRosterResponse { success: boolean; students: MyClassRosterStudent[] }

export interface ReportCardEntry {
  subject_name : string;
  ca_score     : number | null;
  ca_max       : number | null;
  exam_score   : number | null;
  exam_max     : number | null;
  other_score  : number | null;
  other_max    : number | null;
  total_score  : number | null;
  grade        : string | null;
  remark       : string | null;
  is_pending   : boolean;
}

export interface ReportCardResponse {
  success: boolean;
  entries: ReportCardEntry[];
  summary: {
    attendance_present?: number;
    attendance_absent?  : number;
    class_teacher_comment?: string | null;
    principal_comment?    : string | null;
  } | null;
}

export interface ActivePeriodResponse {
  success: boolean; active_session: string; active_term: number;
}

// ================================================================
//  MY CLASS PANEL
// ================================================================

// Locally extended — same reasoning as StudentRecordExtended above:
// the backend endpoint powering this roster may not yet return the
// new profile fields (that update wasn't made to whichever
// controller powers /api/teacher/my-class/students — not available
// in this session to confirm/edit safely). Fields are optional here
// so the modal degrades gracefully to "not provided" rather than
// erroring if the backend genuinely doesn't send them yet.
export type MyClassRosterStudentExtended = MyClassRosterStudent & ExtendedProfileFields;

// ================================================================
//  STUDENT DETAIL MODAL — NEW
//  Opens when a student's name is clicked. Shows every profile
//  field and lets it all be edited, including the photo. Does NOT
//  allow reassigning Class/Department/Arm/Branch — that's a
//  transfer operation with its own implications and belongs in a
//  dedicated promotion flow, not ad-hoc profile editing.
// ================================================================

export interface DetailStudent extends ExtendedProfileFields {
  id                  : number;
  full_name           : string;
  login_pin           : string;
  is_active           : boolean;
  class_name?          : string | null;
  department_name?     : string | null;
  branch_name?         : string | null;
  arm_name?           : string | null;
}

export interface UpdateStudentResponse {
  success: boolean;
  message: string;
  student: {
    id: number; full_name: string; gender: string | null;
    residential_address: string | null; mother_name: string | null;
    father_name: string | null; admission_number: string | null;
    photo_path: string | null;
    father_phone: string | null; mother_phone: string | null;
    guardian_name: string | null; guardian_relationship: string | null;
    guardian_phone: string | null; date_of_birth: string | null;
    state_of_origin: string | null; lga: string | null;
    blood_group: string | null; genotype: string | null;
    previous_school: string | null; date_joined: string | null;
  };
}

// What a save action can actually report back — only the profile
// fields this modal edits, never class_name/department_name/etc,
// which are read-only context and never part of an update. Keeping
// this narrow (rather than reusing Partial<DetailStudent>, whose
// context fields are typed nullable) is what avoids the type
// mismatch when merging into StudentRecordExtended/
// MyClassRosterStudentExtended below — those inherit non-nullable
// versions of those same field names from their base types.
export interface StudentProfileUpdate extends ExtendedProfileFields {
  id        : number;
  full_name?: string;
}
