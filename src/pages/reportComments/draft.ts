// Turn a saved summary into an editable draft and back.
import type { ClassSummaries, StudentSummary, SummaryDraft, SummaryField } from '../../types/reportComments';

const str = (n: number | null | undefined): string => (n === null || n === undefined ? '' : String(n));

export function toDraft(s: StudentSummary): SummaryDraft {
  return {
    days_present: str(s.days_present), days_absent: str(s.days_absent), total_school_days: str(s.total_school_days),
    class_teacher_comment: s.class_teacher_comment ?? '', principal_comment: s.principal_comment ?? '',
    affective_ratings: { ...(s.affective_ratings ?? {}) }, psychomotor_ratings: { ...(s.psychomotor_ratings ?? {}) },
    next_term_begins: s.next_term_begins ?? '',
  };
}

/** Only the fields this user may change. */
export function toBody(d: SummaryDraft, fields: readonly SummaryField[]): Record<string, unknown> {
  const all: Record<SummaryField, unknown> = {
    days_present: d.days_present === '' ? null : Number(d.days_present),
    days_absent: d.days_absent === '' ? null : Number(d.days_absent),
    total_school_days: d.total_school_days === '' ? null : Number(d.total_school_days),
    class_teacher_comment: d.class_teacher_comment, principal_comment: d.principal_comment,
    affective_ratings: d.affective_ratings, psychomotor_ratings: d.psychomotor_ratings,
    next_term_begins: d.next_term_begins || null,
  };
  return Object.fromEntries(fields.map((f) => [f, all[f]]));
}

/** Same check as the server, shown before Save. */
export function draftProblem(d: SummaryDraft): string | null {
  const n = [d.days_present, d.days_absent, d.total_school_days].map((v) => (v === '' ? null : Number(v)));
  if (n.some((v) => v !== null && (!Number.isInteger(v) || v < 0 || v > 400))) return 'Attendance must be whole numbers from 0 to 400.';
  const [p, a, t] = n;
  if (t !== null && (p ?? 0) + (a ?? 0) > t) return 'Days present plus days absent cannot be more than the school days.';
  return null;
}

/** How complete a student's entries are, for the list. */
export function progressOf(s: StudentSummary, data: ClassSummaries): { done: number; total: number } {
  const { settings: st, fields } = data;
  const checks: boolean[] = [];
  if (st.sections.attendance && fields.includes('days_present')) checks.push(s.days_present !== null && s.total_school_days !== null);
  if (st.sections.comments && fields.includes('class_teacher_comment')) checks.push(!!s.class_teacher_comment);
  if (st.sections.comments && fields.includes('principal_comment')) checks.push(!!s.principal_comment);
  if (st.sections.ratings && fields.includes('affective_ratings')) {
    const rated = (r: Record<string, number> | null, traits: string[]): boolean => traits.every((t) => Object.keys(r ?? {}).some((k) => k.toLowerCase() === t.toLowerCase()));
    checks.push(rated(s.affective_ratings, st.affective_traits) && rated(s.psychomotor_ratings, st.psychomotor_traits));
  }
  return { done: checks.filter(Boolean).length, total: checks.length };
}
