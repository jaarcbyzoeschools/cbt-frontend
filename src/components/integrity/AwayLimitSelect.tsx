// Setting: one trip away this long locks the exam (0 = off).
import React from 'react';
import { AWAY_LIMIT_CHOICES } from './lockRules';
import { formatAway } from './formatAway';

interface Props {
  readonly value    : number;
  readonly onChange : (seconds: number) => void;
  readonly className: string;
  readonly disabled?: boolean;
  readonly id?      : string;
}

export function AwayLimitSelect({ value, onChange, className, disabled = false, id }: Props): React.JSX.Element {
  const known = AWAY_LIMIT_CHOICES.some((c) => c.value === value);
  return (
    <select id={id} className={className} value={value} disabled={disabled} onChange={(e) => onChange(Number(e.target.value))}>
      {AWAY_LIMIT_CHOICES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
      {!known && <option value={value}>{formatAway(value)}</option>}
    </select>
  );
}
