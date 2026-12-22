// State of "leaving the exam" for one sitting, as the server reports it.
export interface IntegrityState {
  readonly tab_switches    : number;
  readonly switch_limit    : number;   // 0 = never locks
  readonly locked          : boolean;
  readonly away_seconds    : number;
  readonly fullscreen_exits: number;
  readonly away_limit      : number;   // seconds of ONE trip away that lock it; 0 = off
  readonly lock_reason     : 'switches' | 'away' | null;
  readonly longest_away_seconds: number;
  readonly status?         : string;   // 'active' | 'submitted' | …
}

export interface IntegrityEndpoints {
  readonly leave     : string;   // PATCH
  readonly back      : string;   // PATCH
  readonly fullscreen: string;   // PATCH
  readonly state     : string;   // GET (the session time endpoint)
}

export type IntegrityOverlayKind = 'start' | 'left' | 'fullscreen' | 'locked' | null;

/** One row of the invigilator's live monitor. */
export interface MonitorRow {
  readonly ref             : number;   // session id (papers) or candidate id (mock)
  readonly name            : string;
  readonly code            : string | null;
  readonly status          : 'not_started' | 'in_progress' | 'submitted';
  readonly answered        : number;
  readonly total           : number;
  readonly tab_switches    : number;
  readonly fullscreen_exits: number;
  readonly away_seconds    : number;
  readonly away_now        : boolean;
  readonly locked          : boolean;
  readonly lock_reason     : 'switches' | 'away' | null;
  readonly trip_seconds    : number;   // current trip away (0 = on the page)
  readonly longest_away_seconds: number;
  readonly seconds_left    : number | null;
}
