// The two ways an exam locks, in plain words for candidates and staff.
import { formatAway } from './formatAway';

/** "Leaving 3 times, or staying away for 1 min, locks your exam." */
export function lockRuleText(switchLimit: number, awayLimit: number): string | null {
  const parts = [
    switchLimit > 0 ? `leaving ${switchLimit} ${switchLimit === 1 ? 'time' : 'times'}` : null,
    awayLimit > 0 ? `staying away for ${formatAway(awayLimit)}` : null,
  ].filter(Boolean) as string[];
  if (parts.length === 0) return null;
  const text = parts.join(', or ');
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}, locks your exam.`;
}

/** Monitor header: "3 switches or 1 min away" / "never". */
export function lockAfterText(switchLimit: number, awayLimit: number): string {
  const parts = [
    switchLimit > 0 ? `${switchLimit} switches` : null,
    awayLimit > 0 ? `${formatAway(awayLimit)} away` : null,
  ].filter(Boolean);
  return parts.length === 0 ? 'never' : parts.join(' or ');
}

/** The time-away choices offered in settings (seconds; 0 = off). */
export const AWAY_LIMIT_CHOICES: readonly { readonly value: number; readonly label: string }[] = [
  { value: 0,   label: 'Off' },
  { value: 30,  label: '30 seconds' },
  { value: 60,  label: '1 minute' },
  { value: 120, label: '2 minutes' },
  { value: 300, label: '5 minutes' },
];
