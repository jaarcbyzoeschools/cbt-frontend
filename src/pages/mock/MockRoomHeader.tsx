// Top bar of the mock exam room: name, tab-switch count, shared timer, submit.
import React from 'react';
import { Send } from 'lucide-react';
import { MockTimer } from '../../components/mock/MockTimer';
import type { MockTimeSync } from '../../types/mock';

interface Props {
  readonly name       : string;
  readonly tabSwitches: number;
  readonly timeSync   : MockTimeSync | null;
  readonly disabled   : boolean;
  readonly onExpire   : () => void;
  readonly onSubmit   : () => void;
  readonly calculator?: React.ReactNode;   // button, when the subject allows it
}

export function MockRoomHeader(p: Props): React.JSX.Element {
  return (
    <header className="bg-white border-b border-[#D7F2E0] sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[#0B1F14] text-base font-bold truncate">{p.name}</p>
          <p className="text-[#6B8479] text-sm">JAMB Mock Exam · one timer for all subjects</p>
        </div>
        {p.tabSwitches > 0 && (
          <span className="text-sm font-semibold text-[#92400E] bg-[#FFFBEB] border border-[#FCD34D] rounded-lg px-2.5 py-1">
            Tab switches: {p.tabSwitches}
          </span>
        )}
        {p.calculator}
        <MockTimer timeSync={p.timeSync} onExpire={p.onExpire} />
        <button type="button" onClick={p.onSubmit} disabled={p.disabled}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B1F14] text-white font-bold hover:bg-[#143525] disabled:opacity-50">
          <Send size={16} /> Submit
        </button>
      </div>
    </header>
  );
}
