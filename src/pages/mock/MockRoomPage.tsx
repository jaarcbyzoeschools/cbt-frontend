// ================================================================
//  CBT SYSTEM — JAMB MOCK EXAM ROOM
//  File  : src/pages/mock/MockRoomPage.tsx
//  Route : /mock/exam
//  One page for all four subjects, one shared timer, one submit.
// ================================================================

import React, { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Loader2 } from 'lucide-react';
import { useMockSession } from '../../hooks/mock/useMockSession';
import { MockSubmitDialog } from '../../components/mock/MockSubmitDialog';
import { MockSubmitFailedBanner } from '../../components/mock/MockSubmitFailedBanner';
import { MockResultScreen } from '../../components/mock/MockResultScreen';
import { TRAINING_LOBBY_PATH } from '../../utils/participant';
import { MockRoomHeader } from './MockRoomHeader';
import { MockRoomBody } from './MockRoomBody';
import { useExamShortcuts } from '../../hooks/useExamShortcuts';
import { useExamIntegrity } from '../../hooks/integrity/useExamIntegrity';
import { IntegrityOverlay } from '../../components/integrity/IntegrityOverlay';
import { IntegrityNotice } from '../../components/integrity/IntegrityNotice';

const MOCK_INTEGRITY = {
  leave     : '/api/mock/session/tab-switch',
  back      : '/api/mock/session/back',
  fullscreen: '/api/mock/session/fullscreen',
  state     : '/api/mock/session/time',
} as const;
import { Calculator } from '../../components/calculator/Calculator';
import { CalculatorButton } from '../../components/calculator/CalculatorButton';

export default function MockRoomPage(): React.JSX.Element {
  const navigate = useNavigate();
  const s = useMockSession();
  const [confirming, setConfirming] = useState<boolean>(false);
  const [calcOpen, setCalcOpen] = useState<boolean>(false);

  const { loaded, submit, store } = s;
  const backToLobby = useCallback((): void => {
    void navigate(TRAINING_LOBBY_PATH, { replace: true, state: { result: true } });
  }, [navigate]);

  const doSubmit = useCallback((): void => { setConfirming(false); void submit.submit(); }, [submit]);

  // Time ran out: send what the candidate has, no questions asked.
  const onExpire = useCallback((): void => { setConfirming(false); void submit.submit(); }, [submit]);

  // Leaving the exam: warn, record, lock (src/hooks/integrity).
  const integrity = useExamIntegrity({
    active   : s.ready && !submit.isSubmitting,
    endpoints: MOCK_INTEGRITY,
    onSubmittedByStaff: backToLobby,
  });

  // JAMB-style keys: A–D answer, N/P move, F flag, 1–4 subject, S submit.
  const { nav } = s;
  const question = nav.subject?.questions[nav.questionIdx] ?? null;
  const calcAllowed = nav.subject?.allow_calculator === true;
  useExamShortcuts(
    s.ready && question !== null && !confirming && !submit.isSubmitting && integrity.overlay === null,
    {
      onOption : (label) => { if (nav.subject && question) store.select(nav.subject.exam_id, question.question_id, label); },
      onNext   : nav.next,
      onPrev   : nav.prev,
      onFlag   : () => { if (question) nav.toggleFlag(question.question_id); },
      onSubject: nav.goSubject,
      onSubmit : () => setConfirming(true),
    },
  );

  if (loaded.isLoading) {
    return (
      <div className="min-h-screen bg-[#F4FBF6] flex items-center justify-center">
        <div className="flex items-center gap-3 text-[#3D5347] text-lg"><Loader2 className="animate-spin" /> Loading your mock exam…</div>
      </div>
    );
  }

  if (loaded.alreadyDone !== null || submit.result !== null) {
    const result = submit.result ?? loaded.alreadyDone;
    return (
      <div className="min-h-screen bg-[#F4FBF6] px-4 py-10">
        {result !== null && <MockResultScreen result={result} onBack={backToLobby} />}
      </div>
    );
  }

  if (loaded.loadError !== null) {
    return (
      <div className="min-h-screen bg-[#F4FBF6] flex items-center justify-center px-4">
        <div className="max-w-md bg-white border border-[#FCA5A5] rounded-2xl p-6 space-y-4 text-center">
          <AlertCircle size={28} className="text-[#991B1B] mx-auto" />
          <p className="text-[#991B1B] text-base">{loaded.loadError}</p>
          <button type="button" onClick={backToLobby}
            className="px-5 py-2.5 rounded-xl bg-[#4AE17A] text-[#0B1F14] font-bold">Back to lobby</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4FBF6]">
      <MockRoomHeader name={loaded.candidateName} tabSwitches={Math.max(s.tabSwitches, integrity.state.tab_switches)} timeSync={s.clock.timeSync}
        disabled={submit.isSubmitting} onExpire={onExpire} onSubmit={() => setConfirming(true)}
        calculator={calcAllowed ? <CalculatorButton open={calcOpen} onToggle={() => setCalcOpen(!calcOpen)} /> : null} />
      {calcAllowed && calcOpen && <Calculator onClose={() => setCalcOpen(false)} />}
      <IntegrityNotice limit={integrity.state.switch_limit} used={integrity.state.tab_switches} awayLimit={integrity.state.away_limit} />
      <IntegrityOverlay kind={integrity.overlay} state={integrity.state} lastAway={integrity.lastAway}
        secondsLeft={s.clock.timeSync ? Math.max(0, s.clock.timeSync.seconds - (performance.now() - s.clock.timeSync.at) / 1000) : null}
        onReturn={integrity.dismiss} onFullscreen={integrity.goFullscreen} />
      <main className="max-w-6xl mx-auto px-4 py-5 space-y-4">
        {submit.failure !== null && (
          <MockSubmitFailedBanner failure={submit.failure} submitting={submit.isSubmitting} onRetry={doSubmit} />
        )}
        <MockRoomBody s={s} />
      </main>
      {confirming && (
        <MockSubmitDialog subjects={loaded.subjects} answered={store.countFor}
          submitting={submit.isSubmitting} onConfirm={doSubmit} onCancel={() => setConfirming(false)} />
      )}
    </div>
  );
}
