// Two centres, one server each: this centre's settings, seats, and the
// combined results of both centres.

export interface CentreSettings { name: string; code: string; seats_per_batch: number }

export interface SeatInfo {
  readonly limit         : number | null;   // null = no limit
  readonly used          : number;
  readonly own           : boolean;         // the batch has its own number
  readonly centre_default: number;
}

export interface CombinedRow {
  readonly login_pin  : string;
  readonly full_name  : string;
  readonly gender     : string | null;
  readonly subjects   : { title: string; score: number | null }[];
  readonly total      : number;
  readonly max_total  : number | null;
  readonly centre_code: string;
  readonly centre_name: string;
  readonly here       : boolean;
}

export interface CombinedResults {
  readonly subjects: string[];
  readonly centres : { code: string; name: string; count: number; here: boolean; imported_at?: string | null }[];
  readonly rows    : CombinedRow[];
  readonly mock    : boolean;
}
