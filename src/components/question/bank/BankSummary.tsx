// Top of the preview: what will be saved, and what needs attention.
import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Image as ImageIcon } from 'lucide-react';
import type { BankPreview } from '../../../types/bankPreview';

const Chip = ({ children, tone }: { readonly children: React.ReactNode; readonly tone: 'ok' | 'bad' | 'warn' | 'info' }): React.JSX.Element => {
  const cls = { ok: 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]', bad: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FCA5A5]',
                warn: 'bg-[#FFFBEB] text-[#92400E] border-[#FCD34D]', info: 'bg-[#F8FAFC] text-[#334155] border-[#E2E8F0]' }[tone];
  return <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-semibold ${cls}`}>{children}</span>;
};

export function BankSummary({ data, preview }: { readonly data: BankPreview; readonly preview: boolean }): React.JSX.Element {
  const s = data.summary;
  const pics = data.pictures;
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {preview
          ? <Chip tone="ok"><CheckCircle2 size={14} /> {s.will_save} of {s.rows} will be saved</Chip>
          : <Chip tone="info">{s.rows} questions</Chip>}
        {(s.with_errors ?? 0) > 0 && <Chip tone="bad"><AlertCircle size={14} /> {s.with_errors} won't be saved</Chip>}
        {(s.with_warnings ?? 0) > 0 && <Chip tone="warn"><AlertTriangle size={14} /> {s.with_warnings} to check</Chip>}
        {s.sections > 0 && <Chip tone="info">{s.sections} section(s)</Chip>}
        {s.passages > 0 && <Chip tone="info">{s.passages} passage(s)</Chip>}
        {preview && s.existing_count !== undefined && s.existing_count > 0 && (
          <Chip tone="info">Already in this bank: {s.existing_count} · after saving: {s.existing_count + (s.will_save ?? 0)}</Chip>
        )}
      </div>
      {pics && (pics.missing.length > 0 || pics.unused.length > 0 || pics.errors.length > 0) && (
        <div className="rounded-xl border border-[#FCD34D] bg-[#FFFBEB] px-4 py-2 text-sm text-[#92400E] space-y-0.5">
          <p className="flex items-center gap-1.5 font-bold"><ImageIcon size={14} /> Pictures</p>
          {pics.missing.length > 0 && <p>Named in the Excel file but not picked: <b>{pics.missing.join(', ')}</b></p>}
          {pics.unused.length > 0 && <p>Picked but not used by any row: {pics.unused.join(', ')}</p>}
          {pics.errors.map((e) => <p key={e}>{e}</p>)}
        </div>
      )}
      {(data.sheet_errors ?? []).length > 0 && (
        <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-2 text-sm text-[#991B1B] space-y-0.5">
          {(data.sheet_errors ?? []).map((e, i) => <p key={i}>{e.sheet} sheet, row {e.row ?? '?'}: {e.errors.join('; ')}</p>)}
        </div>
      )}
    </div>
  );
}
