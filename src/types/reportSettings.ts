// Report Settings (Super Admin): how the three reports look and grade.

export type ReportKind = 'school' | 'training' | 'mock';

export interface GradeBand   { grade: string; min: number; remark: string }
export interface Signature   { title: string; name: string; image_path: string | null }
export interface MarksSplit  { test: number; exam: number; other: number }

/** This report's own header; custom off = the school's details. */
export interface ReportHeader {
  custom   : boolean;
  name     : string;
  line     : string;   // printed at the bottom of the page
  motto    : string;
  address  : string;   // printed at the bottom of the page
  logo_path: string | null;
}

/** Shared by every report (system_settings). */
export interface SchoolDetails {
  school_name      : string;
  school_motto     : string;
  board_affiliation: string;
  school_address   : string;
}

export interface BaseReportSettings {
  header     : ReportHeader;
  title      : string;
  watermark  : string;
  footer_note: string;
  signatures : Signature[];
}
export interface SchoolReportSettings extends BaseReportSettings {
  scale           : GradeBand[];
  marks           : MarksSplit;
  next_term_begins: string | null;
  subjects_heading: string;
  sections        : { attendance: boolean; comments: boolean; ratings: boolean };
  affective_traits  : string[];
  psychomotor_traits: string[];
  rating_labels     : Record<string, string>;
  comment_bank      : { class_teacher: string[]; principal: string[] };
}
export interface TrainingReportSettings extends BaseReportSettings { scale: GradeBand[] }
export interface MockReportSettings extends BaseReportSettings { score_note: string }

export interface AllReportSettings {
  school  : SchoolReportSettings;
  training: TrainingReportSettings;
  mock    : MockReportSettings;
}
