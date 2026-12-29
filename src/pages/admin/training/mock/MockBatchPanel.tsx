// ================================================================
//  CBT SYSTEM — JAMB MOCK ADMIN PANEL
//  File : src/pages/admin/training/mock/MockBatchPanel.tsx
//  Replaces the Papers / Candidates / Results tabs of
//  TrainingBatchPage when the batch is a JAMB mock.
// ================================================================

import React, { useState } from 'react';
import type { TrainingBatch } from '../../../../types/training';
import type { Toast } from '../trainingUi';
import { MockCandidatesTab } from './MockCandidatesTab';
import { MockReadinessBar } from './MockReadinessBar';
import { MockResultsTab } from './MockResultsTab';
import { MockSubjectsTab } from './MockSubjectsTab';
import { useMockAdminData } from './useMockAdminData';
import { LiveMonitor } from '../../../../components/integrity/LiveMonitor';
import { MockPracticeTab } from './practice/MockPracticeTab';

type MockTab = 'subjects' | 'candidates' | 'practice' | 'monitor' | 'results';

interface Props { readonly batch: TrainingBatch; readonly notify: (t: Toast) => void }

export function MockBatchPanel({ batch, notify }: Props): React.JSX.Element {
  const [tab, setTab] = useState<MockTab>('subjects');
  const d = useMockAdminData(batch.id, notify);

  const tabs: { key: MockTab; label: string; count?: number }[] = [
    { key: 'subjects',   label: 'Subjects',   count: d.pool?.length },
    { key: 'candidates', label: 'Candidates', count: d.candidates?.length },
    { key: 'practice',   label: 'Practice' },
    { key: 'monitor',    label: 'Live monitor' },
    { key: 'results',    label: 'Results' },
  ];

  const changed = async (): Promise<void> => { await d.reloadAll(); };

  return (
    <div className="space-y-5">
      <MockReadinessBar batchId={batch.id} readiness={d.readiness} notify={notify} onChanged={changed} />

      <div className="flex gap-1 border-b border-[#D7F2E0]">
        {tabs.map((t) => (
          <button key={t.key} type="button"
            // Fresh statuses each time (Writing / Locked / Submitted change during the exam).
            onClick={() => { setTab(t.key); if (t.key === 'candidates') void d.reloadCandidates(); }}
            className={`px-4 py-2.5 -mb-px border-b-2 text-base font-semibold transition-colors
              ${tab === t.key ? 'border-[#4AE17A] text-[#0B1F14]' : 'border-transparent text-[#6B8479] hover:text-[#15803D]'}`}>
            {t.label}
            {t.count !== undefined && <span className="ml-1.5 px-2 py-0.5 rounded-full bg-[#F4FBF6] border border-[#D7F2E0] text-[#3D5347] text-xs">{t.count}</span>}
          </button>
        ))}
      </div>

      {tab === 'subjects' && <MockSubjectsTab batchId={batch.id} pool={d.pool} isOpen={d.readiness?.is_open === true} notify={notify} onChanged={changed} />}
      {tab === 'candidates' && <MockCandidatesTab batchId={batch.id} pool={d.pool} candidates={d.candidates} notify={notify} onChanged={changed} />}
      {tab === 'monitor' && (
        <LiveMonitor url={`/api/mock/batches/${batch.id}/monitor`}
          unlockUrl={(ref) => `/api/mock/candidates/${ref}/unlock`}
          submitUrl={(ref) => `/api/mock/candidates/${ref}/staff-submit`}
          note="Submit ends the whole mock (all subjects) and marks the answers saved so far." />
      )}
      {tab === 'practice' && <MockPracticeTab batchId={batch.id} notify={notify} />}
      {tab === 'results' && <MockResultsTab batchId={batch.id} notify={notify} />}
    </div>
  );
}
