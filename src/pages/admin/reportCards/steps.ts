// Turn a class's numbers into step states and short texts.
import type { ClassOverview, StepState } from '../../../types/reportCards';

export function gradesStep(c: ClassOverview): { state: StepState; text: string } {
  const { expected, test, exam, other } = c.grades;
  if (expected === 0) return { state: 'warn', text: 'No subjects for this class yet.' };
  const missing = [['test', test], ['exam', exam], ['other', other]]
    .filter(([, n]) => (n as number) < expected).map(([k, n]) => `${expected - (n as number)} ${k}`);
  return missing.length === 0
    ? { state: 'done', text: `All ${expected} subject results are in.` }
    : { state: 'warn', text: `Missing: ${missing.join(', ')} score${missing.length > 1 ? 's' : ''} (of ${expected}).` };
}

export function commentsStep(c: ClassOverview): { state: StepState; text: string } {
  const { done, students } = c.comments;
  if (done === students) return { state: 'done', text: `All ${students} students have a class teacher's comment.` };
  return { state: done === 0 ? 'todo' : 'warn', text: `${done} of ${students} students have a class teacher's comment.` };
}

export function generateStep(c: ClassOverview): { state: StepState; text: string } {
  if (!c.generated) return { state: 'todo', text: 'Not generated yet.' };
  const when = c.generated_at ? new Date(c.generated_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : '';
  return c.pending > 0
    ? { state: 'warn', text: `Generated ${when}. ${c.pending} result${c.pending > 1 ? 's are' : ' is'} still waiting for an Other score.` }
    : { state: 'done', text: `Generated ${when}. Generate again after any change to scores.` };
}

export function approveStep(c: ClassOverview): { state: StepState; text: string } {
  if (!c.approved) return { state: 'todo', text: 'Not approved. Students cannot see their report cards yet.' };
  const when = c.approved_at ? new Date(c.approved_at).toLocaleDateString('en-GB', { dateStyle: 'medium' }) : '';
  return { state: 'done', text: `Approved ${when}${c.approved_by ? ` by ${c.approved_by}` : ''}. Students can download them.` };
}

/** One word for the class list. */
export function overallOf(c: ClassOverview): { label: string; state: StepState } {
  if (c.approved) return { label: 'Approved', state: 'done' };
  if (c.generated) return { label: 'Ready to approve', state: 'warn' };
  return { label: 'In progress', state: 'todo' };
}
