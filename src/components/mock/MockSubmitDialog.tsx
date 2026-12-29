// "Are you sure?" before submitting. Lists unanswered questions per subject.
import React from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';
import type { MockRoomSubject } from '../../types/mock';
import { useConfirmKeys } from '../../hooks/useExamShortcuts';

interface Props {
  readonly subjects  : readonly MockRoomSubject[];
  readonly answered  : (examId: number) => number;
  readonly submitting: boolean;
  readonly onConfirm : () => void;
  readonly onCancel  : () => void;
  readonly title?   : string;          // default: "Submit the whole mock?"
  readonly note?    : string;
}

export function MockSubmitDialog({ subjects, answered, submitting, onConfirm, onCancel, title, note }: Props): React.JSX.Element {
  const unanswered = subjects.reduce((n, s) => n + (s.questions.length - answered(s.exam_id)), 0);
  useConfirmKeys(!submitting, onConfirm, onCancel);   // Y = submit, N / Esc = back
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
        <div className="flex items-center gap-2">
          <AlertTriangle size={20} className={unanswered > 0 ? 'text-[#92400E]' : 'text-[#15803D]'} />
          <h2 className="text-[#0B1F14] text-xl font-bold">{title ?? 'Submit the whole mock?'}</h2>
        </div>
        <p className="text-[#3D5347] text-base">
          {note ?? `This submits all ${subjects.length} subjects together. You cannot change anything afterwards.`}
        </p>
        <ul className="divide-y divide-[#D7F2E0] border border-[#D7F2E0] rounded-xl">
          {subjects.map((s) => {
            const left = s.questions.length - answered(s.exam_id);
            return (
              <li key={s.exam_id} className="flex items-center justify-between px-4 py-2 text-base">
                <span className="text-[#0B1F14] font-semibold">{s.title}</span>
                <span className={left > 0 ? 'text-[#92400E] font-semibold' : 'text-[#15803D] font-semibold'}>
                  {left > 0 ? `${left} unanswered` : 'All answered'}
                </span>
              </li>
            );
          })}
        </ul>
        <div className="flex gap-3 justify-end pt-1">
          <button type="button" onClick={onCancel} disabled={submitting}
            className="px-4 py-2 rounded-xl border border-[#D7F2E0] text-[#3D5347] font-semibold hover:bg-[#F4FBF6] disabled:opacity-50">
            Go back <span className="text-xs font-normal opacity-70">(N)</span>
          </button>
          <button type="button" onClick={onConfirm} disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#4AE17A] text-[#0B1F14] font-bold hover:bg-[#22B85C] disabled:opacity-60">
            {submitting && <Loader2 size={16} className="animate-spin" />} Submit now <span className="text-xs font-normal opacity-70">(Y)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
