// The practice round on the mock lobby: open, opening soon, or over.
import React from 'react';
import { Clock, Dumbbell, PlayCircle, RotateCcw } from 'lucide-react';
import type { PracticeLobby } from '../../../types/practice';
import { opensWhen } from './practiceText';

interface Props {
  readonly practice: PracticeLobby;
  readonly onStart : () => void;
}


export function PracticeCard({ practice: p, onStart }: Props): React.JSX.Element {
  const canGo = p.state === 'open' || p.resumable;
  const label = p.resumable ? 'Continue practice' : p.attempts > 0 ? 'Practise again' : 'Start practice';
  const Icon = p.resumable || p.attempts === 0 ? PlayCircle : RotateCcw;
  return (
    <div className={`rounded-2xl p-5 space-y-3 border ${canGo ? 'bg-[#EFF6FF] border-[#93C5FD]' : 'bg-white border-[#D7F2E0]'}`}>
      <div className="flex items-center gap-2">
        <Dumbbell size={18} className="text-[#1D4ED8]" />
        <p className="text-[#0B1F14] text-base font-bold flex-1">Practice round</p>
        <span className="text-xs font-semibold text-[#1D4ED8] bg-white border border-[#BFDBFE] rounded-md px-2 py-0.5">Doesn't count</span>
      </div>
      {p.state === 'over' && !p.resumable ? (
        <p className="text-[#3D5347] text-base">The practice round has ended.</p>
      ) : (
        <p className="text-[#3D5347] text-base">
          Get used to the exam screen before your real mock: {p.questions} {p.title} questions in {p.minutes} minutes.
          You will see your score and the right answers at the end.
        </p>
      )}
      {p.attempts > 0 && (
        <p className="text-[#0B1F14] text-sm">
          Best: <b>{p.best_percent}%</b>
          {p.last !== null && <> · Last: <b>{p.last.correct} of {p.last.total}</b></>}
          {' · '}{p.attempts} {p.attempts === 1 ? 'try' : 'tries'}
        </p>
      )}
      {canGo ? (
        <button type="button" onClick={onStart}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-base font-bold text-white bg-[#1D4ED8] hover:bg-[#1E40AF]">
          <Icon size={18} /> {label}
        </button>
      ) : p.state === 'closed' && (
        <p className="inline-flex items-center gap-2 text-[#3D5347] text-sm font-semibold">
          <Clock size={16} /> {p.opens_at !== null ? `Opens at ${opensWhen(p.opens_at)}` : 'Not open yet. The exam officer will open it.'}
        </p>
      )}
    </div>
  );
}
