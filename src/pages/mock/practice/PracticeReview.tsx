// After a practice: the score, then every question with the
// candidate's answer and the right one.
import React from 'react';
import { CheckCircle2, RotateCcw, ArrowLeft, XCircle, MinusCircle } from 'lucide-react';
import type { MockRoomSubject } from '../../../types/mock';
import type { PracticeResult } from '../../../types/practice';
import { OPTION_KEYS } from '../../../types/exam';
import { QuestionStem } from '../../../components/question/QuestionStem';
import { OptionBody } from '../../../components/question/OptionBody';
import { optionImage } from '../../../components/question/optionImage';

interface Props {
  readonly result : PracticeResult;
  readonly subject: MockRoomSubject;
  readonly onAgain: () => void;
  readonly onBack : () => void;
}

const verdict = (p: number): string =>
  p >= 80 ? 'Excellent! You are ready for the real mock.'
  : p >= 50 ? 'Good work. Look at the ones you missed, then try again.'
  : 'Keep practising. Read each question carefully and use the whole time.';

const look = (p: number): { box: string; head: string; big: string } =>
  p >= 70 ? { box: 'border-[#86EFAC]', head: 'bg-[#E7FBEE]', big: 'text-[#15803D]' }
  : p >= 50 ? { box: 'border-[#FCD34D]', head: 'bg-[#FFFBEB]', big: 'text-[#92400E]' }
  : { box: 'border-[#FCA5A5]', head: 'bg-[#FEF2F2]', big: 'text-[#B91C1C]' };

export function PracticeReview({ result, subject, onAgain, onBack }: Props): React.JSX.Element {
  const tone = look(result.percent);
  const byId = new Map(subject.questions.map((q) => [q.question_id, q]));
  const unanswered = result.review.filter((r) => r.chosen === null).length;
  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className={`bg-white border rounded-2xl overflow-hidden ${tone.box}`}>
        <div className={`px-6 py-5 flex flex-wrap items-center gap-4 ${tone.head}`}>
          <div className={`text-5xl font-extrabold tabular-nums ${tone.big}`}>{result.percent}%</div>
          <div className="flex-1 min-w-[200px]">
            <p className="text-[#0B1F14] text-lg font-bold">{result.correct} of {result.total} correct</p>
            <p className="text-[#3D5347] text-base">{verdict(result.percent)}</p>
            {unanswered > 0 && <p className="text-[#92400E] text-sm mt-1">{unanswered} left unanswered. In the real mock, answer every question: there is no penalty for a wrong answer.</p>}
          </div>
        </div>
        <div className="px-6 py-4 flex flex-wrap gap-3">
          <button type="button" onClick={onAgain}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4AE17A] text-[#0B1F14] font-bold hover:bg-[#22B85C]">
            <RotateCcw size={16} /> Practise again
          </button>
          <button type="button" onClick={onBack}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#D7F2E0] text-[#3D5347] font-semibold hover:bg-[#F4FBF6]">
            <ArrowLeft size={16} /> Back to lobby
          </button>
        </div>
      </div>

      <h2 className="text-[#0B1F14] text-xl font-bold">Your answers</h2>
      {result.review.map((r, i) => {
        const q = byId.get(r.question_id);
        if (q === undefined) return null;
        const right = r.chosen !== null && r.chosen === r.correct;
        return (
          <div key={r.question_id} className="bg-white border border-[#D7F2E0] rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              {right ? <CheckCircle2 size={18} className="text-[#15803D]" />
                : r.chosen === null ? <MinusCircle size={18} className="text-[#92400E]" />
                : <XCircle size={18} className="text-[#B91C1C]" />}
              <p className="text-sm font-semibold text-[#6B8479]">
                Question {i + 1} · {right ? 'Correct' : r.chosen === null ? 'Not answered' : 'Wrong'}
              </p>
            </div>
            <QuestionStem question={q} className="text-[#0B1F14] text-base leading-relaxed" />
            <div className="space-y-1.5">
              {OPTION_KEYS.map(({ key, label }) => {
                const isRight = label === r.correct;
                const isMine = label === r.chosen;
                const tone = isRight ? 'bg-[#E7FBEE] border-[#4AE17A]'
                  : isMine ? 'bg-[#FEF2F2] border-[#FCA5A5]' : 'bg-white border-[#EEF5F0]';
                return (
                  <div key={label} className={`flex items-start gap-3 px-3 py-2 rounded-xl border ${tone}`}>
                    <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold bg-white border border-[#D7F2E0] flex-shrink-0">{label}</span>
                    <OptionBody text={q[key]} image={optionImage(q, label)} label={label} className="text-[#0B1F14] text-sm pt-0.5 flex-1" />
                    {isRight && <span className="text-xs font-bold text-[#15803D] pt-1">Right answer</span>}
                    {isMine && !isRight && <span className="text-xs font-bold text-[#B91C1C] pt-1">Your answer</span>}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
