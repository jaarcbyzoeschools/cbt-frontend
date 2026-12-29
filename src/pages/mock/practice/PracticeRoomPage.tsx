// ================================================================
//  CBT SYSTEM — JAMB MOCK PRACTICE ROUND
//  File  : src/pages/mock/practice/PracticeRoomPage.tsx
//  Route : /mock/practice
//  The same exam screen as the real mock (tabs, question, options,
//  flag, question list, timer, submit) with practice questions that
//  never count. A guided tour shows the candidate around the first
//  time; "Show me around" brings it back. After submitting they see
//  their score and the right answers.
// ================================================================

import React, { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Loader2 } from 'lucide-react';
import { usePracticeSession, type PracticeSession } from './usePracticeSession';
import { PracticeHeader } from './PracticeHeader';
import { PracticeReview } from './PracticeReview';
import { PRACTICE_TOUR } from './tourSteps';
import { GuidedTour } from '../../../components/tour/GuidedTour';
import { useMockNav } from '../../../hooks/mock/useMockNav';
import { mockStorageKeys } from '../../../hooks/mock/mockConstants';
import { useExamShortcuts } from '../../../hooks/useExamShortcuts';
import { SubjectTabs } from '../../../components/mock/SubjectTabs';
import { QuestionView } from '../../../components/mock/QuestionView';
import { QuestionGrid } from '../../../components/mock/QuestionGrid';
import { MockSubmitDialog } from '../../../components/mock/MockSubmitDialog';
import { ShortcutHint } from '../../../components/question/ShortcutHint';
import { InstructionBanner, WithPassage } from '../../../components/question/PassagePanel';
import { contextFor, groupRange } from '../../../components/question/paperContext';
import { Calculator } from '../../../components/calculator/Calculator';
import { CalculatorButton } from '../../../components/calculator/CalculatorButton';
import { participantStorageTag, TRAINING_LOBBY_PATH } from '../../../utils/participant';

const Screen = ({ children }: { readonly children: React.ReactNode }): React.JSX.Element => (
  <div className="min-h-screen bg-[#F4FBF6] flex items-center justify-center px-4">{children}</div>
);

export default function PracticeRoomPage(): React.JSX.Element {
  const navigate = useNavigate();
  const s = usePracticeSession();
  const back = useCallback((): void => { void navigate(TRAINING_LOBBY_PATH, { replace: true }); }, [navigate]);

  if (s.error !== null) {
    return (
      <Screen>
        <div className="max-w-md bg-white border border-[#FCA5A5] rounded-2xl p-6 space-y-4 text-center">
          <AlertCircle size={28} className="text-[#991B1B] mx-auto" />
          <p className="text-[#991B1B] text-base">{s.error}</p>
          <button type="button" onClick={back} className="px-5 py-2.5 rounded-xl bg-[#4AE17A] text-[#0B1F14] font-bold">Back to lobby</button>
        </div>
      </Screen>
    );
  }
  if (s.data === null) {
    return <Screen><div className="flex items-center gap-3 text-[#3D5347] text-lg"><Loader2 className="animate-spin" /> Getting your practice ready…</div></Screen>;
  }
  if (s.result !== null) {
    return (
      <div className="min-h-screen bg-[#F4FBF6] px-4 py-8">
        <PracticeReview result={s.result} subject={s.data.subject} onAgain={s.again} onBack={back} />
      </div>
    );
  }
  return <PracticeRoom key={s.data.attempt.id} s={s} />;
}

function PracticeRoom({ s }: { readonly s: PracticeSession }): React.JSX.Element {
  const data = s.data!;
  const owner = useMemo((): string => participantStorageTag(), []);
  const subjects = useMemo(() => [data.subject], [data.subject]);
  const nav = useMockNav(subjects, mockStorageKeys.practicePlace(owner, data.attempt.id));
  const [confirming, setConfirming] = useState<boolean>(false);
  const [calcOpen, setCalcOpen] = useState<boolean>(false);
  const [touring, setTouring] = useState<boolean>((): boolean => {
    try { return localStorage.getItem(mockStorageKeys.practiceTourSeen(owner)) === null; } catch { return true; }
  });
  const endTour = useCallback((): void => {
    setTouring(false);
    try { localStorage.setItem(mockStorageKeys.practiceTourSeen(owner), '1'); } catch { /* ignore */ }
  }, [owner]);

  const subject = nav.subject;
  const question = subject?.questions[nav.questionIdx] ?? null;
  const countFor = useCallback((): number => Object.keys(s.answers).length, [s.answers]);
  const doSubmit = useCallback((): void => { setConfirming(false); void s.submit(); }, [s]);
  const calcAllowed = subject?.allow_calculator === true;

  useExamShortcuts(question !== null && !confirming && !touring && !s.submitting, {
    onOption : (label) => { if (question) s.select(question.question_id, label); },
    onNext   : nav.next,
    onPrev   : nav.prev,
    onFlag   : () => { if (question) nav.toggleFlag(question.question_id); },
    onSubject: nav.goSubject,
    onSubmit : () => setConfirming(true),
  });

  const content = subject === null ? { groups: [], sections: [] } : { groups: subject.groups ?? [], sections: subject.sections ?? [] };
  const ctx = contextFor(question, content);

  return (
    <div className="min-h-screen bg-[#F4FBF6]">
      <PracticeHeader name={data.candidate.full_name} timeSync={s.timeSync} disabled={s.submitting}
        onExpire={doSubmit} onSubmit={() => setConfirming(true)} onTour={() => setTouring(true)}
        calculator={calcAllowed ? <CalculatorButton open={calcOpen} onToggle={() => setCalcOpen(!calcOpen)} /> : null} />
      {calcAllowed && calcOpen && <Calculator onClose={() => setCalcOpen(false)} />}
      <main className="max-w-6xl mx-auto px-4 py-5 space-y-4">
        {s.submitError !== null && (
          <div className="flex items-center gap-3 bg-[#FEF2F2] border border-[#FCA5A5] rounded-xl px-4 py-3">
            <AlertCircle size={18} className="text-[#991B1B]" />
            <p className="flex-1 text-[#991B1B] text-base">{s.submitError}</p>
            <button type="button" onClick={doSubmit} className="px-4 py-2 rounded-lg bg-[#991B1B] text-white font-semibold">Try again</button>
          </div>
        )}
        <div data-tour="subjects" className="inline-block max-w-full">
          <SubjectTabs subjects={subjects} current={0} answered={countFor} onSelect={nav.goSubject} />
        </div>
        {subject !== null && question !== null ? (
          <div className="grid lg:grid-cols-[1fr_280px] gap-4 items-start">
            <div className="space-y-4 min-w-0">
              <InstructionBanner ctx={ctx} range={groupRange(subject.questions, nav.questionIdx)} />
              <WithPassage ctx={ctx}>
                <QuestionView question={question} index={nav.questionIdx} total={subject.questions.length}
                  chosen={s.answers[String(question.question_id)]} flagged={nav.flagged.has(question.question_id)}
                  onChoose={(o) => s.select(question.question_id, o)} onFlag={() => nav.toggleFlag(question.question_id)}
                  onPrev={nav.prev} onNext={nav.next} />
              </WithPassage>
              <ShortcutHint />
            </div>
            <div data-tour="grid">
              <QuestionGrid questions={subject.questions} answers={s.answers} current={nav.questionIdx} flagged={nav.flagged} onGo={nav.goQuestion} />
            </div>
          </div>
        ) : <p className="text-[#6B8479] text-base">There are no practice questions.</p>}
      </main>
      {confirming && (
        <MockSubmitDialog subjects={subjects} answered={countFor} submitting={s.submitting}
          onConfirm={doSubmit} onCancel={() => setConfirming(false)}
          title="Submit your practice?" note="You will see your score and the right answers straight away. Remember: in the real mock you cannot change anything after you submit." />
      )}
      {touring && <GuidedTour steps={PRACTICE_TOUR} onClose={endTour} />}
    </div>
  );
}
