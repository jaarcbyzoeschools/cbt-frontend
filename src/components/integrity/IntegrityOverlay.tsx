// ================================================================
//  Full-screen messages about leaving the exam:
//    start       "Start in full screen"
//    left        red: "You left the exam (2 of 3)"
//    fullscreen  amber: "You left full screen"
//    locked      "Exam locked — call the invigilator"
//  They cover the questions, so nothing can be answered behind them.
// ================================================================

import React from 'react';
import { AlertOctagon, Lock, Maximize, ShieldAlert } from 'lucide-react';
import type { IntegrityOverlayKind, IntegrityState } from '../../types/integrity';
import type { MockTimeSync } from '../../types/mock';
import { formatAway } from './formatAway';
import { useSecondsFrom } from '../../hooks/useSecondsFrom';

interface Props {
  readonly kind        : IntegrityOverlayKind;
  readonly state       : IntegrityState;
  readonly lastAway    : number;
  /** Seconds left, when the page already keeps a ticking count… */
  readonly secondsLeft?: number | null;
  /** …or the server time check, and the lock screen ticks by itself. */
  readonly timeSync?   : MockTimeSync | null;
  readonly onReturn    : () => void;
  readonly onFullscreen: () => void;
}

const Shell = ({ tone, children }: { readonly tone: string; readonly children: React.ReactNode }): React.JSX.Element => (
  <div className={`fixed inset-0 z-[60] flex items-center justify-center p-4 ${tone}`} role="alertdialog" aria-modal="true">
    <div className="w-full max-w-lg rounded-3xl bg-white p-8 text-center shadow-2xl space-y-5">{children}</div>
  </div>
);

const bigBtn = 'inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-lg font-bold transition-colors';

export function IntegrityOverlay({ kind, state, lastAway, secondsLeft, timeSync, onReturn, onFullscreen }: Props): React.JSX.Element | null {
  if (kind === null) return null;
  if (kind === 'locked') return <LockedScreen state={state} lastAway={lastAway} secondsLeft={secondsLeft ?? null} timeSync={timeSync ?? null} />;
  const limit = state.switch_limit;
  const left  = limit > 0 ? Math.max(0, limit - state.tab_switches) : null;

  if (kind === 'start') {
    return (
      <Shell tone="bg-[#0F172A]/80">
        <Maximize size={44} className="mx-auto text-[#1D4ED8]" />
        <h2 className="text-2xl font-bold text-[#0F172A]">Your exam opens in full screen</h2>
        <p className="text-base text-[#475569]">
          Stay on this screen until you submit. Leaving it is recorded
          {limit > 0 ? <> and after <b>{limit}</b> times your exam will be locked.</> : '.'}
        </p>
        <button type="button" onClick={onFullscreen} className={`${bigBtn} bg-[#1D4ED8] text-white hover:bg-[#1E40AF]`}>
          <Maximize size={20} /> Start in full screen
        </button>
      </Shell>
    );
  }

  if (kind === 'fullscreen') {
    return (
      <Shell tone="bg-[#78350F]/70">
        <ShieldAlert size={44} className="mx-auto text-[#B45309]" />
        <h2 className="text-2xl font-bold text-[#0F172A]">You left full screen</h2>
        <p className="text-base text-[#475569]">This has been recorded. Go back to full screen to continue your exam.</p>
        <button type="button" onClick={onFullscreen} className={`${bigBtn} bg-[#B45309] text-white hover:bg-[#92400E]`}>
          <Maximize size={20} /> Return to full screen
        </button>
      </Shell>
    );
  }

  // 'left'
  return (
    <Shell tone="bg-[#7F1D1D]/85">
      <AlertOctagon size={48} className="mx-auto text-[#B91C1C]" />
      <h2 className="text-2xl font-bold text-[#7F1D1D]">You left the exam</h2>
      <p className="text-lg text-[#0F172A]">
        This has been recorded{limit > 0 ? <> — <b>{state.tab_switches} of {limit}</b></> : <> ({state.tab_switches} times)</>}.
      </p>
      {lastAway > 0 && <p className="text-base text-[#475569]">You were away for {formatAway(lastAway)}.</p>}
      {state.away_limit > 0 && (
        <p className="text-base font-semibold text-[#991B1B]">Staying away for {formatAway(state.away_limit)} or more locks your exam.</p>
      )}
      {left !== null && (
        <p className="rounded-2xl bg-[#FEF2F2] px-4 py-3 text-base font-semibold text-[#991B1B]">
          {left === 1 ? 'If you leave once more, your exam will be locked.' : `${left} more times and your exam will be locked.`}
        </p>
      )}
      <button type="button" onClick={onReturn} className={`${bigBtn} bg-[#0F172A] text-white hover:bg-[#1E293B]`}>
        Return to the exam
      </button>
    </Shell>
  );
}

interface LockedProps {
  readonly state      : IntegrityState;
  readonly lastAway   : number;
  readonly secondsLeft: number | null;
  readonly timeSync   : MockTimeSync | null;
}

/** "Exam locked": says "Time is up" once the clock runs out, even while nothing else redraws. */
function LockedScreen({ state, lastAway, secondsLeft, timeSync }: LockedProps): React.JSX.Element {
  const ticking = useSecondsFrom(timeSync);
  const left = timeSync !== null ? ticking : secondsLeft;
  const timeUp = left !== null && left <= 0;
    return (
      <Shell tone="bg-[#450A0A]/85">
        <Lock size={48} className="mx-auto text-[#B91C1C]" />
        <h2 className="text-2xl font-bold text-[#7F1D1D]">Your exam is locked</h2>
        <p className="text-base text-[#475569]">
          {state.lock_reason === 'away'
            ? <>You stayed away from the exam for <b>{formatAway(Math.max(state.longest_away_seconds, lastAway))}</b> (the limit is {formatAway(state.away_limit)}).</>
            : <>You left the exam <b>{state.tab_switches}</b> times
                {state.away_seconds > 0 && <> (away for {formatAway(state.away_seconds)} in total)</>}.</>}
        </p>
        <p className="rounded-2xl bg-[#FEF2F2] px-4 py-3 text-lg font-bold text-[#991B1B]">
          {timeUp ? 'Time is up. The invigilator will submit your exam.' : 'Please raise your hand and call the invigilator.'}
        </p>
        <p className="text-sm text-[#64748B]">Your answers are saved. The clock is still running. This screen opens by itself once you are unlocked.</p>
      </Shell>
    );
}
