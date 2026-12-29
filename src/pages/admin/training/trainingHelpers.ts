// Plain helpers shared by the training and JAMB mock admin screens
// (the components stay in ./trainingUi.tsx).

import axiosInstance from '../../../api/axiosInstance';

/** Pulls the backend's message out of an axios error. */
export function apiError(thrown: unknown, fallback: string): string {
  if (thrown !== null && typeof thrown === 'object' && 'response' in thrown) {
    const r = (thrown as { response?: { data?: unknown } }).response;
    const data = r?.data;
    if (data !== null && typeof data === 'object' && 'message' in data) {
      const m = (data as { message?: unknown }).message;
      if (typeof m === 'string' && m.trim() !== '') return m;
    }
  }
  return fallback;
}

/** Same as apiError, but also reads JSON error bodies returned as Blobs (file downloads). */
export async function apiErrorFromBlob(thrown: unknown, fallback: string): Promise<string> {
  if (thrown !== null && typeof thrown === 'object' && 'response' in thrown) {
    const data = (thrown as { response?: { data?: unknown } }).response?.data;
    if (data instanceof Blob) {
      try {
        const parsed: unknown = JSON.parse(await data.text());
        if (parsed !== null && typeof parsed === 'object' && 'message' in parsed) {
          const m = (parsed as { message?: unknown }).message;
          if (typeof m === 'string') return m;
        }
      } catch { /* not JSON */ }
    }
  }
  return apiError(thrown, fallback);
}

/** Downloads a file from an authenticated endpoint. */
export async function downloadFile(url: string, fallbackName: string): Promise<void> {
  const res = await axiosInstance.get<Blob>(url, { responseType: 'blob' });
  const disposition = String(res.headers['content-disposition'] ?? '');
  const match = /filename="?([^";]+)"?/i.exec(disposition);
  const name = match?.[1] ?? fallbackName;
  const blobUrl = window.URL.createObjectURL(res.data);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(blobUrl);
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return '';
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  const d = m !== null
    ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
    : new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return `${n}${s[(v - 20) % 10] ?? s[v] ?? s[0]}`;
}

export function gradeClasses(grade: string | null | undefined): string {
  if (!grade) return 'bg-[#F4FBF6] text-[#6B8479] border-[#D7F2E0]';
  if (['A1', 'B2', 'B3'].includes(grade)) return 'bg-[#E7FBEE] text-[#15803D] border-[#86EFAC]';
  if (['C4', 'C5', 'C6'].includes(grade)) return 'bg-[#EFF6FF] text-[#0369A1] border-[#BAE6FD]';
  if (['D7', 'E8'].includes(grade))       return 'bg-[#FFFBEB] text-[#92400E] border-[#FCD34D]';
  return 'bg-[#FEF2F2] text-[#991B1B] border-[#FCA5A5]';
}
