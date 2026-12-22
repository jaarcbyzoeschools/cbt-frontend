// Full-screen panel with the live monitor of one ordinary paper.
import React from 'react';
import { MonitorPlay, X } from 'lucide-react';
import { LiveMonitor } from './LiveMonitor';

export function ExamMonitorModal({ examId, title, onClose }: { readonly examId: number; readonly title: string; readonly onClose: () => void }): React.JSX.Element {
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#F8FAFC]">
      <header className="flex items-center gap-3 border-b border-[#E2E8F0] bg-white px-5 py-3">
        <MonitorPlay size={20} className="text-[#1D4ED8]" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-bold text-[#0F172A]">Live monitor — {title}</p>
          <p className="text-sm text-[#64748B]">Only students who have opened this exam are listed.</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close monitor" className="rounded-lg p-2 hover:bg-[#F1F5F9]"><X size={20} /></button>
      </header>
      <main className="flex-1 overflow-y-auto p-5">
        <LiveMonitor url={`/api/monitor/exams/${examId}`}
          unlockUrl={(ref) => `/api/monitor/sessions/${ref}/unlock`}
          submitUrl={(ref) => `/api/monitor/sessions/${ref}/submit`} />
      </main>
    </div>
  );
}
