// The working area: subject tabs, current question, question grid.
import React from 'react';
import { QuestionGrid } from '../../components/mock/QuestionGrid';
import { QuestionView } from '../../components/mock/QuestionView';
import { SubjectTabs } from '../../components/mock/SubjectTabs';
import type { MockSession } from '../../hooks/mock/useMockSession';
import { ShortcutHint } from '../../components/question/ShortcutHint';
import { InstructionBanner, WithPassage } from '../../components/question/PassagePanel';
import { contextFor, EMPTY_CONTENT, groupRange } from '../../components/question/paperContext';

export function MockRoomBody({ s }: { readonly s: MockSession }): React.JSX.Element {
  const { nav, store, loaded } = s;
  const subject  = nav.subject;
  const question = subject?.questions[nav.questionIdx] ?? null;
  const subjectAnswers = subject === null ? {} : (store.answers[String(subject.exam_id)] ?? {});
  const content = subject === null ? EMPTY_CONTENT : { groups: subject.groups ?? [], sections: subject.sections ?? [] };
  const ctx = contextFor(question, content);

  return (
    <div className="space-y-4">
      <SubjectTabs subjects={loaded.subjects} current={nav.subjectIdx}
        answered={store.countFor} onSelect={nav.goSubject} />

      {subject !== null && question !== null ? (
        <div className="grid lg:grid-cols-[1fr_280px] gap-4 items-start">
          <div className="space-y-4 min-w-0">
          <InstructionBanner ctx={ctx} range={groupRange(subject.questions, nav.questionIdx)} />
          <WithPassage ctx={ctx}>
          <QuestionView
            question={question} index={nav.questionIdx} total={subject.questions.length}
            chosen={subjectAnswers[String(question.question_id)]}
            flagged={nav.flagged.has(question.question_id)}
            onChoose={(o) => store.select(subject.exam_id, question.question_id, o)}
            onFlag={() => nav.toggleFlag(question.question_id)}
            onPrev={nav.prev} onNext={nav.next} />
          </WithPassage>
          <ShortcutHint subjects />
          </div>
          <QuestionGrid questions={subject.questions} answers={subjectAnswers}
            current={nav.questionIdx} flagged={nav.flagged} onGo={nav.goQuestion} />
        </div>
      ) : (
        <p className="text-[#6B8479] text-base">This subject has no questions.</p>
      )}
    </div>
  );
}
