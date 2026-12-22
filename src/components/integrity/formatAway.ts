// "1 min 20 s" style durations.
export function formatAway(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60);
  const r = s % 60;
  if (m < 60) return r === 0 ? `${m} min` : `${m} min ${r} s`;
  return `${Math.floor(m / 60)} h ${m % 60} min`;
}
