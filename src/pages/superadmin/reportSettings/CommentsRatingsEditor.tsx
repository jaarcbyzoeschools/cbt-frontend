// School report card: the traits rated 1–5, what each rating means,
// and the ready comments teachers and admins can pick from.
import React from 'react';
import type { SchoolReportSettings } from '../../../types/reportSettings';
import { Card, Problem, inputCls } from './ui';
import { ListEditor } from './ListEditor';
import { commentsProblem } from './checks';

export function CommentsRatingsEditor({ value, onChange, n }: { readonly value: SchoolReportSettings; readonly onChange: (v: SchoolReportSettings) => void; readonly n?: number }): React.JSX.Element {
  const label = (n: number, t: string): void => onChange({ ...value, rating_labels: { ...value.rating_labels, [String(n)]: t } });
  return (
    <Card n={n} title="Comments and ratings" hint="Class teachers rate each student on these and can pick a ready comment, then edit it.">
      <div className="grid gap-6 lg:grid-cols-2">
        <ListEditor label="Affective traits" items={value.affective_traits} max={15} maxLength={40} placeholder="e.g. Punctuality"
          onChange={(l) => onChange({ ...value, affective_traits: l })} />
        <ListEditor label="Psychomotor skills" items={value.psychomotor_traits} max={15} maxLength={40} placeholder="e.g. Handwriting"
          onChange={(l) => onChange({ ...value, psychomotor_traits: l })} />
      </div>
      <div className="space-y-2">
        <p className="text-base font-semibold text-[#3D5347]">What each rating means</p>
        <div className="grid gap-2 sm:grid-cols-5">
          {[5, 4, 3, 2, 1].map((n) => (
            <label key={n} className="flex items-center gap-2">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E7FBEE] font-bold text-[#15803D]">{n}</span>
              <input className={inputCls} value={value.rating_labels[String(n)] ?? ''} maxLength={20} onChange={(e) => label(n, e.target.value)} />
            </label>
          ))}
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <ListEditor label="Ready comments — class teacher" items={value.comment_bank.class_teacher} max={40} maxLength={300} multiline
          placeholder="Add a comment…" onChange={(l) => onChange({ ...value, comment_bank: { ...value.comment_bank, class_teacher: l } })} />
        <ListEditor label="Ready comments — principal" items={value.comment_bank.principal} max={40} maxLength={300} multiline
          placeholder="Add a comment…" onChange={(l) => onChange({ ...value, comment_bank: { ...value.comment_bank, principal: l } })} />
      </div>
      <Problem text={commentsProblem(value)} />
    </Card>
  );
}
