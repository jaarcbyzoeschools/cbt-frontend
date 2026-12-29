// One question with four options, a flag button and previous / next.
import React from 'react';
import { ChevronLeft, ChevronRight, Flag } from 'lucide-react';
import type { AnswerOption, Question } from '../../types/exam';
import { OPTION_KEYS } from '../../types/exam';
import { QuestionStem } from '../question/QuestionStem';
import { OptionBody } from '../question/OptionBody';
import { optionImage } from '../question/optionImage';

interface Props {
  readonly question : Question;
  readonly index    : number;
  readonly total    : number;
  readonly chosen   : AnswerOption | undefined;
  readonly flagged  : boolean;
  readonly onChoose : (option: AnswerOption) => void;
  readonly onFlag   : () => void;
  readonly onPrev   : () => void;
  readonly onNext   : () => void;
}

export function QuestionView(p: Props): React.JSX.Element {
  return (
    <div className="bg-white border border-[#D7F2E0] rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-[#6B8479] text-sm font-semibold">Question {p.index + 1} of {p.total}</p>
        <button type="button" onClick={p.onFlag} data-tour="flag"
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold border
            ${p.flagged ? 'bg-[#FFFBEB] border-[#FCD34D] text-[#92400E]' : 'border-[#D7F2E0] text-[#6B8479] hover:bg-[#F4FBF6]'}`}>
          <Flag size={14} /> {p.flagged ? 'Flagged' : 'Flag'}
        </button>
      </div>

      <div data-tour="question">
        <QuestionStem question={p.question} className="text-[#0B1F14] text-lg leading-relaxed" />
      </div>

      <div className="space-y-2" data-tour="options">
        {OPTION_KEYS.map(({ key, label }) => {
          const on = p.chosen === label;
          return (
            <button key={label} type="button" onClick={() => p.onChoose(label)}
              className={`w-full flex items-start gap-3 text-left px-4 py-3 rounded-xl border transition-colors
                ${on ? 'bg-[#E7FBEE] border-[#4AE17A]' : 'bg-white border-[#D7F2E0] hover:bg-[#F4FBF6]'}`}>
              <span className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0
                ${on ? 'bg-[#4AE17A] text-[#0B1F14]' : 'bg-[#F4FBF6] text-[#3D5347] border border-[#D7F2E0]'}`}>{label}</span>
              <OptionBody text={p.question[key]} image={optionImage(p.question, label)} label={label}
                className="text-[#0B1F14] text-base pt-0.5" />
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between pt-1" data-tour="move">
        <button type="button" onClick={p.onPrev} disabled={p.index === 0}
          className="inline-flex items-center gap-1 px-4 py-2 rounded-xl border border-[#D7F2E0] text-[#3D5347] font-semibold disabled:opacity-40 hover:bg-[#F4FBF6]">
          <ChevronLeft size={16} /> Previous
        </button>
        <button type="button" onClick={p.onNext} disabled={p.index >= p.total - 1}
          className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[#4AE17A] text-[#0B1F14] font-bold disabled:opacity-40 hover:bg-[#22B85C]">
          Next <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
