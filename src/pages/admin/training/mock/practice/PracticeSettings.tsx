// When the practice opens, how long a try lasts, how many questions.
// (Remounted with a new key when the saved values change.)
import React, { useState } from 'react';
import { Save } from 'lucide-react';
import type { PracticeMode, PracticeOverview } from '../../../../../types/practice';
import { Field, inputCls, primaryBtn } from '../../trainingUi';
import type { PracticeAdmin } from './usePracticeAdmin';

const MODES: { value: PracticeMode; label: string }[] = [
  { value: 'auto',   label: '30 min before the exam' },
  { value: 'open',   label: 'Open now' },
  { value: 'closed', label: 'Closed' },
];

function status(d: PracticeOverview): { text: string; tone: string } {
  if (d.settings.open) return { text: 'Open now: candidates can practise.', tone: 'text-[#15803D] bg-[#E7FBEE] border-[#86EFAC]' };
  if (d.settings.mode === 'closed') return { text: 'Closed.', tone: 'text-[#3D5347] bg-[#F4FBF6] border-[#D7F2E0]' };
  if (d.settings.opens_text !== null) return { text: `Opens at ${d.settings.opens_text}.`, tone: 'text-[#1D4ED8] bg-[#EFF6FF] border-[#BFDBFE]' };
  return { text: 'Set the exam date and time (above) so it can open by itself, or choose "Open now".', tone: 'text-[#92400E] bg-[#FFFBEB] border-[#FCD34D]' };
}

export function PracticeSettings({ d, p }: { readonly d: PracticeOverview; readonly p: PracticeAdmin }): React.JSX.Element {
  const paper = d.paper!;
  const [mode, setMode] = useState<PracticeMode>(d.settings.mode);
  const [minutes, setMinutes] = useState<string>(String(d.settings.minutes));
  const [count, setCount] = useState<string>(String(paper.total_questions_to_show));
  const [title, setTitle] = useState<string>(paper.title);

  const changed = mode !== d.settings.mode || minutes !== String(d.settings.minutes)
    || count !== String(paper.total_questions_to_show) || title !== paper.title;
  const s = status(d);

  return (
    <div className="bg-white border border-[#D7F2E0] rounded-2xl p-5 space-y-4">
      <p className={`text-sm font-semibold border rounded-lg px-3 py-2 ${s.tone}`}>{s.text}</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Field label="Opens">
          <select className={inputCls} value={mode} onChange={(e) => setMode(e.target.value as PracticeMode)}>
            {MODES.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
          </select>
        </Field>
        <Field label="Minutes per try"><input className={inputCls} type="number" min={1} max={180} value={minutes} onChange={(e) => setMinutes(e.target.value)} /></Field>
        <Field label="Questions per try"><input className={inputCls} type="number" min={1} max={100} value={count} onChange={(e) => setCount(e.target.value)} /></Field>
        <Field label="Subject"><input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
      </div>
      <button type="button" className={primaryBtn} disabled={!changed || p.busy}
        onClick={() => { void p.send('patch', { mode, minutes: Number(minutes), total_questions_to_show: Number(count), title }, 'Practice settings saved.'); }}>
        <Save size={16} /> Save
      </button>
    </div>
  );
}
