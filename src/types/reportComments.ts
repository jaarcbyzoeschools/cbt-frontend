// Report card comments, attendance and ratings for one class (per term).

export type Ratings = Record<string, number>;

export interface StudentSummary {
  readonly student_id           : number;
  readonly full_name            : string;
  readonly admission_number     : string | null;
  readonly arm_name             : string | null;
  readonly days_present         : number | null;
  readonly days_absent          : number | null;
  readonly total_school_days    : number | null;
  readonly class_teacher_comment: string | null;
  readonly principal_comment    : string | null;
  readonly affective_ratings    : Ratings | null;
  readonly psychomotor_ratings  : Ratings | null;
  readonly next_term_begins     : string | null;
  readonly updated_at           : string | null;
  readonly updated_by_name      : string | null;
}

export type SummaryField =
  | 'days_present' | 'days_absent' | 'total_school_days'
  | 'class_teacher_comment' | 'principal_comment'
  | 'affective_ratings' | 'psychomotor_ratings' | 'next_term_begins';

export interface ClassSummaries {
  readonly period  : { academic_session: string; term: number };
  readonly class   : { label: string; class_id: number; branch_id: number };
  readonly approved: boolean;
  readonly fields  : SummaryField[];
  readonly settings: {
    affective_traits  : string[];
    psychomotor_traits: string[];
    rating_labels     : Record<string, string>;
    comment_bank      : { class_teacher: string[]; principal: string[] };
    sections          : { attendance: boolean; comments: boolean; ratings: boolean };
    next_term_begins  : string | null;
  };
  readonly students: StudentSummary[];
}

/** Editable copy of one student's entries. */
export interface SummaryDraft {
  days_present         : string;
  days_absent          : string;
  total_school_days    : string;
  class_teacher_comment: string;
  principal_comment    : string;
  affective_ratings    : Ratings;
  psychomotor_ratings  : Ratings;
  next_term_begins     : string;
}
