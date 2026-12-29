// Part of ExamManagementPage.tsx (moved here; code unchanged).

import type { ClassLevel, Department, Subject, Exam, TeacherSubjectAssignment } from '../../../types/exam';

export interface ExamRecord extends Exam {
  exam_id                 : number;
  subject_id              : number;
  exam_title              : string;
  is_active               : boolean;
  question_count          : number;
  evaluation_type         : 'midterm' | 'terminal' | null;
  max_raw_mark            : number | null;
  score_weight            : number | null;
  academic_session        : string | null;
  term                    : number | null;
  created_by              : number;
  created_by_username     : string;
  switch_limit?           : number;   // leaves before the exam locks (0 = never)
  away_limit_seconds?     : number;   // one trip away this long locks it (0 = off)
}

export interface ActivePeriod {
  display       : string;
  active_session: string;
  active_term   : number;
  term_label    : string;
}

export interface Toast { type: 'success' | 'error'; message: string }

export interface QuestionFormState {
  questionText : string;
  optionA      : string;
  optionB      : string;
  optionC      : string;
  optionD      : string;
  correctOption: string;
}

export interface BulkQuestionResponse {
  success       : boolean;
  message       : string;
  inserted_count: number;
  error_count   : number;
  row_errors    : Array<{ row: number; preview: string; errors: string[] }>;
}

export interface ExamListResponse    { success: boolean; exams: ExamRecord[] }

export interface ClassListResponse   { success: boolean; classes: ClassLevel[] }

export interface DeptListResponse    { success: boolean; departments: Department[] }

export interface SubjectListResponse { success: boolean; subjects: Subject[] }

export interface MySubjectsResponse  { success: boolean; subjects: TeacherSubjectAssignment[] }

export interface ToggleResponse      { success: boolean; still_writing?: number; exam: { id: number; is_active: boolean } }

export interface DeleteResponse      { success: boolean; message: string }

export interface ActivePeriodResponse {
  success       : boolean;
  display       : string;
  active_session: string;
  active_term   : number;
  term_label    : string;
}

export interface ExistingExam {
  exam_id            : number;
  exam_title         : string;
  created_by_username: string;
  created_by_branch  : string | null;
  question_count     : number;
}

export interface DuplicateCheckResponse {
  success      : boolean;
  has_duplicate: boolean;
  existing_exam: ExistingExam | null;
}

export interface SubjectSelectorProps {
  classes        : ClassLevel[];
  departments    : Department[];
  classId        : string;
  deptId         : string;
  subjectId      : string;
  onClassChange  : (v: string) => void;
  onDeptChange   : (v: string) => void;
  onSubjectChange: (v: string) => void;
  disabled       : boolean;
  errors         : Record<string, string>;
}

export interface ExamModalProps {
  classes      : ClassLevel[];
  departments  : Department[];
  editingExam? : ExamRecord;
  activePeriod : ActivePeriod | null;
  periodLoading: boolean;
  onClose      : () => void;
  onSaved      : (exam: ExamRecord, isEdit: boolean) => void;
}

export type QuestionTab = 'manual' | 'upload';
