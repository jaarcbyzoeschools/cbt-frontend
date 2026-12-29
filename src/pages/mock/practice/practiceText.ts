// Wording helpers for the practice round.

/** 'YYYY-MM-DD HH:MI' -> "9:30 am" (today) or "9:30 am on Saturday 10 January". */
export function opensWhen(at: string): string {
  const [d, t] = at.split(' ');
  const [h, m] = t.split(':').map(Number);
  const time = `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
  const today = new Date();
  const iso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  if (d === iso) return time;
  const [y, mo, day] = d.split('-').map(Number);
  return `${time} on ${new Date(y, mo - 1, day).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}`;
}
