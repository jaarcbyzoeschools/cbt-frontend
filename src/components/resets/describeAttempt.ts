import type { PreviousAttempt } from '../../types/resets';

// "22 Dec · power failure · was locked · left exam 3 of 3 · away 4.5 min"
export function describeAttempt(a: PreviousAttempt): string {
  const when = new Date(a.reset_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const left = a.switch_limit ? `${a.tab_switches} of ${a.switch_limit}` : String(a.tab_switches);
  return [
    when, a.reason,
    a.was_locked ? 'was locked' : null,
    `left exam ${left}`,
    a.away_seconds > 0 ? `away ${Math.round((a.away_seconds / 60) * 10) / 10} min` : null,
    a.submitted_by_staff ? 'submitted by staff' : null,
  ].filter(Boolean).join(' · ');
}
