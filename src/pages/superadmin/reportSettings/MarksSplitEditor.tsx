// Test / Exam / Other marks on the school report card (add up to 100).
import React from 'react';
import type { MarksSplit } from '../../../types/reportSettings';
import { marksProblem } from './checks';
import { Card, Field, Problem, inputCls } from './ui';

export function MarksSplitEditor({ value, onChange, n: step }: { readonly value: MarksSplit; readonly onChange: (v: MarksSplit) => void; readonly n?: number }): React.JSX.Element {
  const sum = value.test + value.exam + value.other;
  const n = (k: keyof MarksSplit) => (e: React.ChangeEvent<HTMLInputElement>): void => onChange({ ...value, [k]: Number(e.target.value) });
  return (
    <Card n={step} title="Marks split" hint="How much each part counts. Used for report cards generated after you save; regenerate a class to apply it to cards already made.">
      <div className="grid gap-4 sm:grid-cols-4 items-end">
        <Field label="Test"><input className={inputCls} type="number" min={0} max={100} value={value.test} onChange={n('test')} /></Field>
        <Field label="Exam"><input className={inputCls} type="number" min={0} max={100} value={value.exam} onChange={n('exam')} /></Field>
        <Field label="Other"><input className={inputCls} type="number" min={0} max={100} value={value.other} onChange={n('other')} /></Field>
        <p className={`pb-3 text-base font-bold ${sum === 100 ? 'text-[#15803D]' : 'text-[#991B1B]'}`}>Total: {sum} / 100</p>
      </div>
      <Problem text={marksProblem(value)} />
    </Card>
  );
}
