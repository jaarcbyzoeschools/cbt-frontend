// Emailing results to training and JAMB mock candidates.

export type EmailKind = 'result' | 'schedule';
export type EmailState = 'sent' | 'waiting' | 'sending' | 'failed' | 'ready' | 'no_email' | 'no_result' | 'inactive' | 'outdated';

export interface EmailRow {
  readonly candidate_id: number;
  readonly full_name   : string;
  readonly login_pin   : string;
  readonly email       : string | null;
  readonly score       : string | null;
  readonly state       : EmailState;
  readonly can_send    : boolean;
  readonly last_error  : string | null;
  readonly sent_at     : string | null;
  readonly sent_to     : string | null;
  readonly next_try_at : string | null;
  readonly reminder?   : 'waiting' | 'sending' | 'sent' | 'failed' | null;
  readonly reminder_at?: string | null;
}

export interface BatchEmails {
  readonly kind       : EmailKind;
  readonly released   : boolean;
  readonly exam       : { date: string | null; time: string | null; venue: string | null; reminders_on: boolean; date_text: string; time_text: string };
  readonly email_ready: boolean;
  readonly password_unreadable?: boolean;
  readonly daily_limit?: number;
  readonly account_id  : number | null;
  readonly account_label: string;
  readonly accounts    : { id: number; label: string; from_email: string; is_default: boolean; ready: boolean }[];
  readonly rows       : EmailRow[];
  readonly summary    : { candidates: number; sent: number; waiting: number; failed: number; ready: number; no_email: number; no_result: number; outdated: number };
}

export interface EmailAccount {
  id?: number; label: string; is_default: boolean; ready?: boolean;
  host: string; port: number; secure: boolean; user: string; password?: string;
  from_name: string; from_email: string; daily_limit: number;
  has_password?: boolean; password_unreadable?: boolean;
}
export interface EmailTemplate { subject: string; body: string }
export interface EmailTemplates { training: EmailTemplate; mock: EmailTemplate; schedule: EmailTemplate; reminder: EmailTemplate; reminder_time: string }
