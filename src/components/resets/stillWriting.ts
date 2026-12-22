// After closing an exam: people already writing can still finish.
export function closedMessage(what: string, stillWriting: number | undefined): string {
  const n = stillWriting ?? 0;
  if (n === 0) return `${what} closed. Nobody new can start it.`;
  return `${what} closed. Nobody new can start it; ${n} ${n === 1 ? 'person' : 'people'} already writing can finish.`;
}
