// The picture file of one option of a question, if it has one.

import type { AnswerOption, Question } from '../../types/exam';

export function optionImage(q: Question, label: AnswerOption): string | null {
  switch (label) {
    case 'A': return q.option_a_image ?? null;
    case 'B': return q.option_b_image ?? null;
    case 'C': return q.option_c_image ?? null;
    case 'D': return q.option_d_image ?? null;
  }
}
