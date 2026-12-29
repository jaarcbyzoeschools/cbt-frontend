// Top bar of the practice room: like the real exam's, plus a
// "Practice — doesn't count" badge and "Show me around".
import React from 'react';
import { Compass, Send } from 'lucide-react';
import { MockTimer } from '../../../components/mock/MockTimer';
import type { MockTimeSync } from '../../../types/mock';

interface Props {
  readonly name       : string;
  readonly timeSync   : MockTimeSync | null;
  readonly disabled   : boolean;
  readonly onExpire   : () => void;
  readonly onSubmit   : () => void;
  readonly onTour     : () => void;
  readonly calculator?: React.ReactNode;
}

export function PracticeHeader(p: Props): React.JSX.Element {
  return (
    <header className="bg-white border-b border-[#D7F2E0] sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[#0B1F14] text-base font-bold truncate">{p.name}</p>
          <p className="text-sm">
            <span className="inline-block font-semibold text-[#1D4ED8] bg-[#EFF6FF] border border-[#BFDBFE] rounded-md px-2 py-0.5">Practice round · doesn't count</span>
          </p>
        </div>
        <button type="button" onClick={p.onTour}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#D7F2E0] text-[#3D5347] text-sm font-semibold hover:bg-[#F4FBF6]">
          <Compass size={16} /> Show me around
        </button>
        {p.calculator !== undefined && p.calculator !== null && <span data-tour="calculator">{p.calculator}</span>}
        <span data-tour="timer"><MockTimer timeSync={p.timeSync} onExpire={p.onExpire} /></span>
        <button type="button" onClick={p.onSubmit} disabled={p.disabled} data-tour="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B1F14] text-white font-bold hover:bg-[#143525] disabled:opacity-50">
          <Send size={16} /> Submit
        </button>
      </div>
    </header>
  );
}
