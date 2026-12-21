// Finds the passage and the instruction that apply to a question.
import type { PaperContent, Question, QuestionGroup, QuestionSection } from '../../types/exam';

export interface QuestionContext {
  readonly group      : QuestionGroup | null;
  readonly section    : QuestionSection | null;
  readonly instruction: string | null;
}

export const EMPTY_CONTENT: PaperContent = { groups: [], sections: [] };

export function contextFor(q: Question | null, content: PaperContent): QuestionContext {
  if (q === null) return { group: null, section: null, instruction: null };
  const group = content.groups.find((g) => g.id === q.group_id) ?? null;
  const sectionId = group?.section_id ?? q.section_id ?? null;
  const section = content.sections.find((s) => s.id === sectionId) ?? null;
  return { group, section, instruction: group?.instruction ?? section?.instruction ?? null };
}

/** Questions of the same passage around index i, e.g. "Questions 3–7". */
export function groupRange(questions: readonly Question[], i: number): { first: number; last: number } | null {
  const gid = questions[i]?.group_id;
  if (gid === null || gid === undefined) return null;
  let first = i, last = i;
  while (first > 0 && questions[first - 1].group_id === gid) first--;
  while (last < questions.length - 1 && questions[last + 1].group_id === gid) last++;
  return { first, last };
}
