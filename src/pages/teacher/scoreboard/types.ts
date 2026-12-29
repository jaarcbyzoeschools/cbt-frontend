// Part of ScoreBoardPage.tsx (moved here; code unchanged).

import type { ClassLevel, Department, ScoreboardRow, PaginationMeta } from "../../../types/exam";
import type { ManualScoreEntry } from "../../../types/exam";

// ================================================================
//  EXTENDED TYPES
// ================================================================

export interface ScoreboardRowExtended extends ScoreboardRow {
  evaluation_type: "midterm" | "terminal" | null;
  max_raw_mark: number | null;
  score_weight: number | null;
  academic_session: string | null;
  term: number | null;
  raw_score: number | null;
  weighted_score: number | null;
}

export interface FilterState {
  classId: string;
  deptId: string;
  examId: string;
  search: string;
  evaluationType: string;
  session: string;
  term: string;
  page: number;
}

export interface ExamOption {
  exam_id: number;
  exam_title: string;
  subject_name: string;
  class_name: string;
  department_name: string;
  question_count: number;
  created_by_username: string;
}

// NEW — GET /api/teacher/my-visible-classes
export interface MyVisibleClassCombo {
  class_id: number;
  class_name: string;
  department_id: number;
  department_name: string;
}

export interface MyVisibleClassesResponse {
  success: boolean;
  count: number;
  combos: MyVisibleClassCombo[];
}

export interface ExamListResponse {
  success: boolean;
  exams: ExamOption[];
}

export interface ClassListResponse {
  success: boolean;
  classes: ClassLevel[];
}

export interface DeptListResponse {
  success: boolean;
  departments: Department[];
}

export interface ResultsResponse {
  success: boolean;
  pagination: PaginationMeta;
  results: ScoreboardRowExtended[];
}

export interface ManualScoreModalProps {
  student: { id: number; name: string; pin: string };
  exam: {
    id: number;
    title: string;
    max_raw_mark: number | null;
    evaluation_type: string | null;
  };
  cbtScore: number;
  onClose: () => void;
  onSaved: (entry: ManualScoreEntry) => void;
}
