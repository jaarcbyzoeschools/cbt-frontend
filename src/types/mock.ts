// ================================================================
//  CBT SYSTEM — JAMB MOCK TYPES
//  File : src/types/mock.ts
//  Mirrors /api/mock/* (backend controllers/mock/*).
// ================================================================

import type { PreviousAttempt } from './resets';
import type { AnswerMap, Question, QuestionGroup, QuestionSection } from './exam';
import type { PracticeLobby } from './practice';

// ── Candidate side ──────────────────────────────────────────────

export type MockLobbyStatus = 'subjects_not_set' | 'closed' | 'ready' | 'in_progress' | 'submitted';

export interface MockSubjectInfo {
  readonly exam_id        : number;
  readonly title          : string;
  readonly is_compulsory  : boolean;
  readonly total_questions: number;
}

export interface MockSubjectResult {
  readonly exam_id        : number;
  readonly title          : string;
  readonly is_compulsory  : boolean;
  readonly total_questions: number | null;
  readonly correct_answers: number | null;   // null until released
  readonly score          : number | null;   // out of 100, null until released
}

export interface MockResultSummary {
  readonly results_visible: boolean;
  readonly submitted_at   : string | null;
  readonly submitted_late : boolean;
  readonly subjects       : MockSubjectResult[];
  readonly total_score    : number | null;   // out of max_total
  readonly max_total      : number;
}

export interface MockLobbyResponse {
  readonly success         : boolean;
  readonly candidate       : { readonly id: number; readonly full_name: string; readonly batch_name: string };
  readonly status          : MockLobbyStatus;
  readonly duration_minutes: number;
  readonly subjects        : MockSubjectInfo[];
  readonly results_released: boolean;
  readonly result          : MockResultSummary | null;
  readonly practice?       : PracticeLobby | null;   // null: no practice round
}

export interface MockRoomSubject {
  readonly exam_id        : number;
  readonly title          : string;
  readonly is_compulsory  : boolean;
  readonly total_questions: number;
  readonly questions      : Question[];
  readonly allow_calculator?: boolean;
  readonly groups?        : QuestionGroup[];     // passages
  readonly sections?      : QuestionSection[];   // instructions
  readonly saved_answers  : AnswerMap;
}

export interface MockOpenResponse {
  readonly success: boolean;
  readonly sitting: {
    readonly sitting_id       : number;
    readonly status           : string;
    readonly tab_switches     : number;
    readonly duration_minutes : number;
    readonly seconds_remaining: number;
  };
  readonly candidate: { readonly id: number; readonly full_name: string; readonly batch_name: string };
  readonly subjects : MockRoomSubject[];
}

export interface MockSubmitResponse {
  readonly success         : boolean;
  readonly already_submitted: boolean;
  readonly message         : string;
  readonly result          : MockResultSummary;
}

/** Answers of every subject, keyed by exam id (as text). */
export type MockAnswers = Record<string, AnswerMap>;

export type MockSubmitErrorKind = 'retryable' | 'closed' | 'expired' | 'blocked';

export interface MockTimeSync {
  readonly seconds: number;   // seconds left, according to the server
  readonly at     : number;   // performance.now() when that arrived
}

// ── Admin side ──────────────────────────────────────────────────

export interface MockPoolSubject {
  readonly id                     : number;
  readonly title                  : string;
  readonly is_compulsory          : boolean;
  readonly is_active              : boolean;
  readonly paper_order            : number | null;
  readonly total_questions_to_show: number;
  readonly question_count         : number;
  readonly allow_calculator?      : boolean;
}

export interface MockReadinessPaper extends MockPoolSubject {
  readonly candidate_count: number;
}

export interface MockReadiness {
  readonly ready                      : boolean;
  readonly is_open                    : boolean;
  readonly blockers                   : string[];
  readonly warnings                   : string[];
  readonly papers                     : MockReadinessPaper[];
  readonly duration_minutes           : number;
  readonly candidates_without_subjects: number;
}

export type MockSittingStatus = 'not_started' | 'in_progress' | 'locked' | 'submitted';

export interface MockAdminCandidate {
  readonly id            : number;
  readonly batch_id      : number;
  readonly full_name     : string;
  readonly login_pin     : string;
  readonly phone         : string | null;
  readonly email         : string | null;
  readonly gender        : 'Male' | 'Female' | null;
  readonly is_active     : boolean;
  readonly tutor_comment?: string | null;   // printed on their statement
  readonly sitting_status: MockSittingStatus;
  readonly reset_count?  : number;         // times their sitting was reset (retakes)
  readonly subjects      : { readonly exam_id: number; readonly title: string; readonly is_compulsory: boolean }[];
}

export interface MockResultSubject {
  readonly exam_id        : number;
  readonly title          : string;
  readonly is_compulsory  : boolean;
  readonly taken          : boolean;
  readonly score          : number | null;
  readonly correct_answers: number | null;
  readonly total_questions: number | null;
}

export interface MockResultRow {
  readonly candidate     : { readonly id: number; readonly full_name: string; readonly login_pin: string; readonly gender: string | null };
  readonly subjects      : MockResultSubject[];
  readonly sat           : boolean;
  readonly submitted_late: boolean;
  readonly total         : number | null;
  readonly max_total     : number;
  readonly position      : number | null;
  readonly previous_attempts?: readonly PreviousAttempt[];   // earlier attempts that were reset
}

export interface MockResultsResponse {
  readonly success     : boolean;
  readonly rows        : MockResultRow[];
  readonly ranked_count: number;
}
