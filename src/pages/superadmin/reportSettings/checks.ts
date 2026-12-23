// Same rules the server applies, so mistakes show before Save.
import type { GradeBand, MarksSplit } from '../../../types/reportSettings';

export function scaleProblem(scale: readonly GradeBand[]): string | null {
  if (scale.length < 2) return 'Add at least 2 grades.';
  if (scale.some((b) => b.grade.trim() === '')) return 'Every grade needs a name (for example A1).';
  if (scale.some((b) => !Number.isFinite(b.min) || b.min < 0 || b.min > 100)) return 'Lowest % must be between 0 and 100.';
  const names = scale.map((b) => b.grade.trim().toUpperCase());
  if (new Set(names).size !== names.length) return 'A grade is listed twice.';
  const mins = scale.map((b) => b.min);
  if (new Set(mins).size !== mins.length) return 'Two grades start at the same %.';
  if (!mins.includes(0)) return 'The lowest grade must start at 0, so every score gets a grade.';
  return null;
}

export function marksProblem(m: MarksSplit): string | null {
  const vals = [m.test, m.exam, m.other];
  if (vals.some((v) => !Number.isInteger(v) || v < 0 || v > 100)) return 'Use whole numbers from 0 to 100.';
  const sum = m.test + m.exam + m.other;
  return sum === 100 ? null : `Test + Exam + Other must add up to 100 (now ${sum}).`;
}

/** Highest first, with the top of each band for display. */
export function bandRanges(scale: readonly GradeBand[]): { band: GradeBand; top: number }[] {
  const sorted = [...scale].sort((a, b) => b.min - a.min);
  return sorted.map((band, i) => ({ band, top: i === 0 ? 100 : Math.ceil(sorted[i - 1].min) - 1 }));
}
