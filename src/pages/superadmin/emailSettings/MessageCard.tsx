// The wording of the result email, for training and for the JAMB mock.
import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { EmailTemplates } from '../../../types/resultEmail';
import { Card, Field, inputCls } from '../reportSettings/ui';

interface Props {
  readonly value      : EmailTemplates;
  readonly defaults   : EmailTemplates;
  readonly placeholders: string[];
  readonly onChange   : (v: EmailTemplates) => void;
}

const HINTS: Record<string, string> = {
  '{name}': "candidate's name", '{course}': 'course', '{batch}': 'batch', '{score}': 'average % (training) or total /400 (mock)', '{school}': 'school name',
};

export function MessageCard({ value, defaults, placeholders, onChange }: Props): React.JSX.Element {
  const [kind, setKind] = useState<'training' | 'mock'>('mock');
  const t = value[kind];
  const set = (p: Partial<typeof t>): void => onChange({ ...value, [kind]: { ...t, ...p } });
  return (
    <Card n={3} title="The message" hint="The Statement of Result is attached as a PDF.">
      <div className="flex gap-2">
        {(['mock', 'training'] as const).map((k) => (
          <button key={k} type="button" onClick={() => setKind(k)}
            className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${kind === k ? 'border-[#4AE17A] bg-[#E7FBEE] text-[#15803D]' : 'border-[#D7F2E0] bg-white text-[#3D5347]'}`}>
            {k === 'mock' ? 'JAMB mock' : 'Training'}
          </button>
        ))}
        <button type="button" onClick={() => onChange({ ...value, [kind]: { ...defaults[kind] } })}
          className="ml-auto inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B8479] hover:text-[#3D5347]"><RotateCcw size={14} /> Back to default</button>
      </div>
      <Field label="Subject">
        <input className={inputCls} value={t.subject} maxLength={200} onChange={(e) => set({ subject: e.target.value })} />
      </Field>
      <Field label="Message">
        <textarea className={`${inputCls} resize-y font-[inherit]`} rows={8} maxLength={3000} value={t.body} onChange={(e) => set({ body: e.target.value })} />
      </Field>
      <p className="text-sm text-[#6B8479]">
        These words are filled in for each candidate:{' '}
        {placeholders.map((p, i) => <span key={p}>{i > 0 && ', '}<code className="rounded bg-[#F4FBF6] px-1 text-[#15803D]">{p}</code> {HINTS[p] ?? ''}</span>)}.
      </p>
    </Card>
  );
}
