// The main card of the mock lobby: what the candidate can do right now.
import React from 'react';
import { CheckCircle2, Clock, Lock, PlayCircle } from 'lucide-react';
import type { MockLobbyResponse } from '../../types/mock';

interface Props {
  readonly data   : MockLobbyResponse;
  readonly onStart: () => void;
}

export function MockLobbyAction({ data, onStart }: Props): React.JSX.Element {
  switch (data.status) {
    case 'ready':
    case 'in_progress': {
      const resuming = data.status === 'in_progress';
      return (
        <div className="bg-white border border-[#4AE17A] rounded-2xl p-5 space-y-3 shadow-sm">
          <div className="flex items-center gap-2 text-[#0B1F14]">
            <Clock size={18} /> <p className="text-base font-bold">{data.duration_minutes} minutes for all subjects</p>
          </div>
          <p className="text-[#3D5347] text-base">
            You can move between subjects freely. One timer runs for the whole mock.
            {resuming && ' Your time is still running — continue now.'}
          </p>
          <button type="button" onClick={onStart}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-base font-bold text-[#0B1F14] bg-[#4AE17A] hover:bg-[#22B85C]">
            <PlayCircle size={18} /> {resuming ? 'Continue mock exam' : 'Start mock exam'}
          </button>
        </div>
      );
    }
    case 'submitted':
      return (
        <div className="flex items-center gap-3 bg-[#E7FBEE] border border-[#86EFAC] rounded-2xl px-5 py-4">
          <CheckCircle2 size={20} className="text-[#15803D] flex-shrink-0" />
          <p className="text-[#15803D] text-base font-semibold">
            You have submitted your mock exam.
            {!data.results_released && ' Your scores will appear here once results are released.'}
          </p>
        </div>
      );
    case 'subjects_not_set':
      return (
        <div className="flex items-center gap-3 bg-[#FFFBEB] border border-[#FCD34D] rounded-2xl px-5 py-4">
          <Lock size={18} className="text-[#92400E] flex-shrink-0" />
          <p className="text-[#92400E] text-base">Your subjects have not been set yet. Please see the registrar.</p>
        </div>
      );
    default:
      return (
        <div className="flex items-center gap-3 bg-white border border-[#D7F2E0] rounded-2xl px-5 py-4">
          <Lock size={18} className="text-[#6B8479] flex-shrink-0" />
          <p className="text-[#3D5347] text-base">The mock has not been opened yet. Wait for the exam officer to tell you to start.</p>
        </div>
      );
  }
}
