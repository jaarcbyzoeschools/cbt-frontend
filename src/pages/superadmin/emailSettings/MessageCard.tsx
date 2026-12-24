// The wording of each email: results (JAMB mock, training), the exam
// date, and the reminder the day before (with the time it goes out).
import React, { useState } from 'react';
import { Eye, RotateCcw } from 'lucide-react';
import { EmailPreviewModal } from './EmailPreviewModal';
import type { EmailTemplates } from '../../../types/resultEmail';
import { Card, Field, inputCls } from '../reportSettings/ui';

type Kind = 'mock' | 'training' | 'schedule' | 'reminder';

interface Props {
  readonly value              : EmailTemplates;
  readonly defaults           : EmailTemplates;
  readonly placeholders       : string[];
  readonly schedulePlaceholders: string[];
  readonly onChange           : (v: EmailTemplates) => void;
}

const TABS: { key: Kind; label: string; hint: string }[] = [
  { key: 'mock',     label: 'JAMB mock result', hint: 'The Statement of Result is attached as a PDF.' },
  { key: 'training', label: 'Training result',  hint: 'The Statement of Result is attached as a PDF.' },
  { key: 'schedule', label: 'Exam date',        hint: 'Sent from "Email exam date" on a batch. Training and JAMB mock use the same wording.' },
  { key: 'reminder', label: 'Reminder',         hint: 'Sent automatically the day before the exam, to batches with reminders on.' },
];

const HINTS: Record<string, string> = {
  '{name}': "candidate's name", '{course}': 'course', '{batch}': 'batch', '{score}': 'average % (training) or total /400 (mock)',
  '{school}': 'school name', '{date}': 'exam date, e.g. Saturday, 9 January 2027', '{time}': 'start time, e.g. 9:00 am',
  '{venue}': 'venue', '{pin}': "candidate's login PIN",
};

export function MessageCard({ value, defaults, placeholders, schedulePlaceholders, onChange }: Props): React.JSX.Element {
  const [kind, setKind] = useState<Kind>('mock');
  const [previewing, setPreviewing] = useState<boolean>(false);
  const t = value[kind];
  const tab = TABS.find((x) => x.key === kind)!;
  const words = kind === 'schedule' || kind === 'reminder' ? schedulePlaceholders : placeholders;
  const set = (p: Partial<typeof t>): void => onChange({ ...value, [kind]: { ...t, ...p } });
  return (
    <Card n={3} title="The messages" hint={tab.hint}>
      <div className="flex flex-wrap gap-2">
        {TABS.map((k) => (
          <button key={k.key} type="button" onClick={() => setKind(k.key)}
            className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${kind === k.key ? 'border-[#4AE17A] bg-[#E7FBEE] text-[#15803D]' : 'border-[#D7F2E0] bg-white text-[#3D5347]'}`}>
            {k.label}
          </button>
        ))}
        <button type="button" onClick={() => setPreviewing(true)}
          className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-[#D7F2E0] px-3 py-1 text-sm font-semibold text-[#15803D] hover:border-[#4AE17A]"><Eye size={14} /> Preview</button>
        <button type="button" onClick={() => onChange({ ...value, [kind]: { ...defaults[kind] } })}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B8479] hover:text-[#3D5347]"><RotateCcw size={14} /> Back to default</button>
      </div>
      {kind === 'reminder' && (
        <div className="max-w-xs">
          <Field label="Reminders go out at" hint="The day before the exam (server time).">
            <input type="time" className={inputCls} value={value.reminder_time} onChange={(e) => onChange({ ...value, reminder_time: e.target.value || '16:00' })} />
          </Field>
        </div>
      )}
      <Field label="Subject">
        <input className={inputCls} value={t.subject} maxLength={200} onChange={(e) => set({ subject: e.target.value })} />
      </Field>
      <Field label="Message">
        <textarea className={`${inputCls} resize-y font-[inherit]`} rows={8} maxLength={3000} value={t.body} onChange={(e) => set({ body: e.target.value })} />
      </Field>
      <p className="text-sm text-[#6B8479]">
        The email is designed for you: the school's logo and name at the top, and {kind === 'schedule' || kind === 'reminder' ? 'the date, time, venue and PIN' : 'the score'} in a highlighted card under the opening lines. Leave blank lines between paragraphs.
      </p>
      <p className="text-sm text-[#6B8479]">
        These words are filled in for each candidate:{' '}
        {words.map((p, i) => <span key={p}>{i > 0 && ', '}<code className="rounded bg-[#F4FBF6] px-1 text-[#15803D]">{p}</code> {HINTS[p] ?? ''}</span>)}.
      </p>
      {previewing && <EmailPreviewModal kind={kind} template={t} onClose={() => setPreviewing(false)} />}
    </Card>
  );
}
