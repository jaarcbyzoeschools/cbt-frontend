// What the candidate sees after submitting. Scores only show once released.
import React from 'react';
import { CheckCircle2, Lock } from 'lucide-react';
import type { MockResultSummary } from '../../types/mock';

interface Props {
  readonly result: MockResultSummary;
  readonly onBack: () => void;
}

export function MockResultScreen({ result, onBack }: Props): React.JSX.Element {
  return (
    <div className="max-w-xl mx-auto bg-white border border-[#86EFAC] rounded-2xl overflow-hidden">
      <div className="bg-[#E7FBEE] px-6 py-4 flex items-center gap-2">
        <CheckCircle2 size={22} className="text-[#15803D]" />
        <h1 className="text-[#15803D] text-xl font-bold">Mock exam submitted</h1>
      </div>
      <div className="px-6 py-5 space-y-4">
        {result.submitted_late && (
          <p className="text-[#92400E] text-sm bg-[#FFFBEB] border border-[#FCD34D] rounded-lg px-3 py-2">
            Your time had run out, so only the answers saved before time ended were marked.
          </p>
        )}
        {result.results_visible ? (
          <>
            <ul className="divide-y divide-[#D7F2E0] border border-[#D7F2E0] rounded-xl">
              {result.subjects.map((s) => (
                <li key={s.exam_id} className="flex justify-between px-4 py-2 text-base">
                  <span className="text-[#0B1F14] font-semibold">{s.title}</span>
                  <span className="tabular-nums text-[#0B1F14]">{s.score === null ? '—' : s.score.toFixed(0)} / 100</span>
                </li>
              ))}
            </ul>
            <p className="text-[#0B1F14] text-2xl font-bold tabular-nums">
              Total: {result.total_score ?? 0} / {result.max_total}
            </p>
          </>
        ) : (
          <div className="flex items-start gap-3 bg-[#F4FBF6] border border-[#D7F2E0] rounded-xl px-4 py-3">
            <Lock size={18} className="text-[#6B8479] mt-0.5" />
            <p className="text-[#3D5347] text-base">
              Your answers have been received. Your scores will appear in your lobby once results are released.
            </p>
          </div>
        )}
        <button type="button" onClick={onBack}
          className="px-5 py-2.5 rounded-xl bg-[#4AE17A] text-[#0B1F14] font-bold hover:bg-[#22B85C]">
          Back to lobby
        </button>
      </div>
    </div>
  );
}
