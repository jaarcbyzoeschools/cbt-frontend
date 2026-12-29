// ================================================================
//  CBT SYSTEM — JAMB MOCK PRACTICE ROUND TYPES
//  File : src/types/practice.ts
//  Mirrors /api/mock/practice/* and /api/mock/batches/:id/practice
// ================================================================

import type { AnswerOption } from './exam';
import type { MockRoomSubject } from './mock';

// ── Candidate ─────────────────────────────────────────────────
export type PracticeState = 'open' | 'closed' | 'over';

/** The practice part of GET /api/mock/me (null when there is none). */
export interface PracticeLobby {
  readonly state       : PracticeState;
  readonly title       : string;
  readonly minutes     : number;
  readonly questions   : number;
  readonly opens_at    : string | null;      // 'YYYY-MM-DD HH:MI' while waiting
  readonly attempts    : number;
  readonly best_percent: number | null;
  readonly last        : { readonly correct: number; readonly total: number } | null;
  readonly resumable   : boolean;
}

export interface PracticeStartResponse {
  readonly success  : boolean;
  readonly attempt  : { readonly id: number; readonly minutes: number; readonly seconds_remaining: number };
  readonly candidate: { readonly id: number; readonly full_name: string; readonly batch_name: string };
  readonly subject  : MockRoomSubject;
}

export interface PracticeReviewRow {
  readonly question_id: number;
  readonly chosen     : AnswerOption | null;
  readonly correct    : AnswerOption | null;
}

export interface PracticeResult {
  readonly correct: number;
  readonly total  : number;
  readonly percent: number;
  readonly review : PracticeReviewRow[];
}

// ── Staff ─────────────────────────────────────────────────────
export type PracticeMode = 'auto' | 'open' | 'closed';

export interface PracticePaper {
  readonly id                     : number;
  readonly title                  : string;
  readonly total_questions_to_show: number;
  readonly question_count         : number;
}

export interface PracticeCandidateRow {
  readonly id          : number;
  readonly full_name   : string;
  readonly login_pin   : string;
  readonly attempts    : number;
  readonly best_percent: number | null;
  readonly last_percent: number | null;
  readonly last_correct: number | null;
  readonly last_total  : number | null;
  readonly last_at     : string | null;
  readonly practising  : boolean;
}

export interface PracticeOverview {
  readonly success   : boolean;
  readonly paper     : PracticePaper | null;
  readonly settings  : { readonly mode: PracticeMode; readonly minutes: number; readonly open: boolean;
                         readonly opens_at: string | null; readonly opens_text: string | null };
  readonly summary   : { readonly candidates: number; readonly practised: number; readonly average_best: number | null };
  readonly candidates: PracticeCandidateRow[];
}
