// What an import did: counts, and anyone not added with the reason.
import React from 'react';
import { AlertCircle, CheckCircle } from 'lucide-react';
import { Modal, primaryBtn } from '../trainingUi';

export interface ImportReport { message: string; skipped: { name: string; pin?: string; reason: string }[] }

export function ImportReportModal({ report, onClose }: { readonly report: ImportReport; readonly onClose: () => void }): React.JSX.Element {
  return (
    <Modal title="Import finished" onClose={onClose}>
      <div className="space-y-4">
        <p className="flex items-start gap-2 text-base text-[#15803D]"><CheckCircle size={18} className="mt-0.5 shrink-0" />{report.message}</p>
        {report.skipped.length > 0 && (
          <div className="rounded-xl border border-[#FCD34D] bg-[#FFFBEB] px-4 py-3 text-[#92400E]">
            <p className="flex items-center gap-2 font-semibold"><AlertCircle size={16} /> Not added ({report.skipped.length}):</p>
            <ul className="mt-2 max-h-60 list-disc space-y-0.5 overflow-y-auto pl-6 text-sm">
              {report.skipped.map((s, i) => <li key={i}>{s.name}{s.pin ? ` (${s.pin})` : ''}: {s.reason}</li>)}
            </ul>
          </div>
        )}
        <div className="flex justify-end"><button type="button" className={primaryBtn} onClick={onClose}>Done</button></div>
      </div>
    </Modal>
  );
}
