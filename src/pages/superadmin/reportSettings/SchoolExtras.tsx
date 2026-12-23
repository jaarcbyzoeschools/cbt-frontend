// School report card only: table heading, next term date, sections.
import React from 'react';
import type { SchoolReportSettings } from '../../../types/reportSettings';
import { Card, Field, inputCls } from './ui';

const SECTIONS: { key: keyof SchoolReportSettings['sections']; label: string; hint: string }[] = [
  { key: 'attendance', label: 'Attendance', hint: 'Days present / absent / school days' },
  { key: 'comments',   label: 'Comments',   hint: "Class teacher's and principal's comments" },
  { key: 'ratings',    label: 'Psychomotor and affective ratings', hint: 'Ratings 1–5 by the class teacher' },
];

export function SchoolExtras({ value, onChange }: { readonly value: SchoolReportSettings; readonly onChange: (v: SchoolReportSettings) => void }): React.JSX.Element {
  return (
    <Card title="On the report card">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Heading over the subjects table">
          <input className={inputCls} value={value.subjects_heading} maxLength={60} onChange={(e) => onChange({ ...value, subjects_heading: e.target.value })} />
        </Field>
        <Field label="Next term begins" hint="Printed on every card this term, unless a student has their own date.">
          <input className={inputCls} type="date" value={value.next_term_begins ?? ''} onChange={(e) => onChange({ ...value, next_term_begins: e.target.value || null })} />
        </Field>
      </div>
      <div className="space-y-2">
        <p className="text-[#3D5347] text-base font-semibold">Print these sections</p>
        {SECTIONS.map((s) => (
          <label key={s.key} className="flex items-start gap-3">
            <input type="checkbox" className="mt-1 h-5 w-5 accent-[#16A34A]" checked={value.sections[s.key]}
              onChange={(e) => onChange({ ...value, sections: { ...value.sections, [s.key]: e.target.checked } })} />
            <span><span className="text-base text-[#0B1F14] font-semibold">{s.label}</span><span className="block text-sm text-[#6B8479]">{s.hint}</span></span>
          </label>
        ))}
      </div>
    </Card>
  );
}
