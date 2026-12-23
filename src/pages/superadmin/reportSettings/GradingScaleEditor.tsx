// Grades with their lowest %. Shown highest first with each range.
import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { GradeBand } from '../../../types/reportSettings';
import { bandRanges, scaleProblem } from './checks';
import { Card, Problem, inputCls } from './ui';

interface Props {
  readonly value   : GradeBand[];
  readonly onChange: (v: GradeBand[]) => void;
  readonly hint?   : string;
  readonly n?      : number;
}

export function GradingScaleEditor({ value, onChange, hint, n }: Props): React.JSX.Element {
  const ranges = bandRanges(value);
  const set = (band: GradeBand, patch: Partial<GradeBand>): void => onChange(value.map((b) => (b === band ? { ...b, ...patch } : b)));
  return (
    <Card n={n} title="Grading scale" hint={hint ?? 'Every score gets the grade whose lowest % it reaches. The last grade must start at 0.'}>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-base">
          <thead>
            <tr className="text-sm text-[#6B8479]">
              <th className="py-1 pr-3 font-semibold">Grade</th>
              <th className="py-1 pr-3 font-semibold">Lowest %</th>
              <th className="py-1 pr-3 font-semibold">Range</th>
              <th className="py-1 pr-3 font-semibold">Remark</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {ranges.map(({ band, top }) => (
              <tr key={value.indexOf(band)}>
                <td className="py-1 pr-3 w-28"><input className={inputCls} value={band.grade} maxLength={6} aria-label="Grade" onChange={(e) => set(band, { grade: e.target.value })} /></td>
                <td className="py-1 pr-3 w-28"><input className={inputCls} type="number" min={0} max={100} value={band.min} aria-label="Lowest %" onChange={(e) => set(band, { min: Number(e.target.value) })} /></td>
                <td className="py-1 pr-3 w-28 text-sm text-[#3D5347] tabular-nums whitespace-nowrap">{band.min} – {Math.max(band.min, top)}</td>
                <td className="py-1 pr-3"><input className={inputCls} value={band.remark} maxLength={30} aria-label="Remark" onChange={(e) => set(band, { remark: e.target.value })} /></td>
                <td className="py-1 text-right">
                  <button type="button" aria-label={`Remove grade ${band.grade}`} disabled={value.length <= 2}
                    onClick={() => onChange(value.filter((b) => b !== band))} className="p-2 text-[#991B1B] disabled:opacity-30"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button type="button" disabled={value.length >= 15} onClick={() => onChange([...value, { grade: '', min: 0, remark: '' }])}
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#15803D] hover:underline disabled:opacity-40"><Plus size={15} /> Add a grade</button>
      <Problem text={scaleProblem(value)} />
    </Card>
  );
}
