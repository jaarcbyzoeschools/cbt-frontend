// Numbered buttons for jumping to any question of the current subject.
import React from 'react';
import type { AnswerMap } from '../../types/exam';
import type { Question } from '../../types/exam';

interface Props {
  readonly questions: readonly Question[];
  readonly answers  : AnswerMap;
  readonly current  : number;
  readonly flagged  : ReadonlySet<number>;
  readonly onGo     : (index: number) => void;
}

export function QuestionGrid({ questions, answers, current, flagged, onGo }: Props): React.JSX.Element {
  return (
    <div className="bg-white border border-[#D7F2E0] rounded-2xl p-4">
      <p className="text-[#0B1F14] text-sm font-bold mb-3">Questions</p>
      <div className="grid grid-cols-8 sm:grid-cols-10 lg:grid-cols-5 gap-1.5">
        {questions.map((q, i) => {
          const answered = answers[String(q.question_id)] !== undefined;
          const here = i === current;
          const cls = here ? 'ring-2 ring-[#0B1F14] ' : '';
          const tone = flagged.has(q.question_id)
            ? 'bg-[#FFFBEB] border-[#FCD34D] text-[#92400E]'
            : answered ? 'bg-[#4AE17A] border-[#22B85C] text-[#0B1F14]'
                       : 'bg-white border-[#D7F2E0] text-[#3D5347]';
          return (
            <button key={q.question_id} type="button" onClick={() => onGo(i)}
              className={`h-9 rounded-lg border text-sm font-semibold tabular-nums ${cls}${tone}`}>
              {i + 1}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-xs text-[#6B8479]">
        <span><span className="inline-block w-3 h-3 rounded bg-[#4AE17A] align-middle mr-1" />Answered</span>
        <span><span className="inline-block w-3 h-3 rounded bg-[#FFFBEB] border border-[#FCD34D] align-middle mr-1" />Flagged</span>
        <span><span className="inline-block w-3 h-3 rounded border border-[#D7F2E0] align-middle mr-1" />Not answered</span>
      </div>
    </div>
  );
}
