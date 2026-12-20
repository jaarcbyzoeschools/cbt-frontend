// Turns the answer store into the request body the mock endpoints expect.
import type { AnswerMap, AnswerOption, StudentAnswer } from '../types/exam';
import type { MockAnswers } from '../types/mock';

export function toAnswerList(map: AnswerMap | undefined): StudentAnswer[] {
  return Object.entries(map ?? {}).map(
    ([questionId, chosen]: [string, AnswerOption]): StudentAnswer => ({
      question_id: Number(questionId), chosen_option: chosen,
    })
  );
}

export function toSubjectsPayload(
  answers: MockAnswers,
  examIds: readonly string[],
): { exam_id: number; answers: StudentAnswer[] }[] {
  return examIds.map((id: string) => ({ exam_id: Number(id), answers: toAnswerList(answers[id]) }));
}
