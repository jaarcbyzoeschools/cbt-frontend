// Reset history: an earlier attempt that staff reset so the
// candidate could retake. Kept so a reset never hides a record.
export interface PreviousAttempt {
  readonly exam_id           : number | null;          // null = whole JAMB mock
  readonly kind              : 'mock_sitting' | 'training_paper';
  readonly reason            : string;
  readonly reset_at          : string;
  readonly reset_by_name     : string | null;
  readonly tab_switches      : number;
  readonly switch_limit      : number | null;
  readonly away_seconds      : number;
  readonly fullscreen_exits  : number;
  readonly was_locked        : boolean;
  readonly submitted_by_staff: boolean;
  readonly scores            : readonly { readonly exam_id: number; readonly title: string; readonly score: number | null }[];
}

// Where a candidate is on one training paper.
export type PaperState = 'in_progress' | 'locked' | 'submitted';
