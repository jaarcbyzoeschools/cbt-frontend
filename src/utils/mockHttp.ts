// ================================================================
//  CBT SYSTEM — small HTTP helpers for the JAMB mock
//  File : src/utils/mockHttp.ts
// ================================================================

export function statusOf(thrown: unknown): number | null {
  if (thrown !== null && typeof thrown === 'object' && 'response' in thrown) {
    const r = (thrown as { response?: { status?: unknown } }).response;
    if (r !== undefined && r !== null && typeof r.status === 'number') return r.status;
  }
  return null;
}

export function dataOf<T>(thrown: unknown): T | null {
  if (thrown !== null && typeof thrown === 'object' && 'response' in thrown) {
    const r = (thrown as { response?: { data?: unknown } }).response;
    if (r !== undefined && r !== null) return (r.data ?? null) as T | null;
  }
  return null;
}

export function messageOf(thrown: unknown): string {
  const data = dataOf<{ message?: unknown }>(thrown);
  if (data !== null && typeof data.message === 'string' && data.message.trim() !== '') return data.message;
  if (statusOf(thrown) === null) return 'Cannot reach the exam server. Check the network cable, then try again.';
  if (thrown instanceof Error) return thrown.message;
  return 'An unexpected error occurred. Please try again.';
}

export function codeOf(thrown: unknown): string | null {
  const data = dataOf<{ code?: unknown }>(thrown);
  return data !== null && typeof data.code === 'string' ? data.code : null;
}

export function secondsOf(body: unknown): number | null {
  if (body === null || typeof body !== 'object') return null;
  const v = (body as { seconds_remaining?: unknown }).seconds_remaining;
  return typeof v === 'number' && Number.isFinite(v) ? Math.max(0, v) : null;
}

export const sleep = (ms: number): Promise<void> =>
  new Promise<void>((resolve) => { window.setTimeout(resolve, ms); });
