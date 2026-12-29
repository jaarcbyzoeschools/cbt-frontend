// ================================================================
//  CBT SYSTEM — JAMB MOCK: PRACTICE TAB (staff)
//  File : src/pages/admin/training/mock/practice/MockPracticeTab.tsx
//  The practice round ("mock mock"): its paper and questions, when
//  it opens, and how each candidate did.
// ================================================================

import React from 'react';
import type { Toast } from '../../trainingUi';
import { usePracticeAdmin } from './usePracticeAdmin';
import { PracticeSetup } from './PracticeSetup';
import { PracticePaperCard } from './PracticePaperCard';
import { PracticeSettings } from './PracticeSettings';
import { PracticeScores } from './PracticeScores';

export function MockPracticeTab({ batchId, notify }: { readonly batchId: number; readonly notify: (t: Toast) => void }): React.JSX.Element {
  const p = usePracticeAdmin(batchId, notify);
  const d = p.data;
  if (d === null) return <div className="h-24 rounded-2xl bg-white border border-[#D7F2E0] animate-pulse" />;
  if (d.paper === null) return <PracticeSetup p={p} />;
  return (
    <div className="space-y-4">
      <p className="text-[#6B8479] text-sm">
        Candidates practise on the real exam screen with a guided tour. It never counts towards results.
      </p>
      <PracticePaperCard paper={d.paper} p={p} />
      <PracticeSettings key={`${d.settings.mode}|${d.settings.minutes}|${d.paper.total_questions_to_show}|${d.paper.title}`} d={d} p={p} />
      <PracticeScores d={d} onRefresh={() => { void p.reload(); }} />
    </div>
  );
}
