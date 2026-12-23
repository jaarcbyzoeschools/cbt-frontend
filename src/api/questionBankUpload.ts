// Uploads an Excel question bank plus the pictures it refers to.
import axiosInstance from './axiosInstance';
import { shrinkImage } from '../utils/shrinkImage';
import type { BankPreview } from '../types/bankPreview';

// Shrink each picture once: the preview and the real upload reuse it.
const shrunk = new WeakMap<File, Blob>();
async function shrinkOnce(f: File): Promise<Blob> {
  const hit = shrunk.get(f);
  if (hit) return hit;
  const b = await shrinkImage(f);
  shrunk.set(f, b);
  return b;
}

async function buildForm(excel: File | Blob, pictures: readonly File[], onStage: ((s: UploadStage) => void) | undefined, excelName: string): Promise<FormData> {
  const fd = new FormData();
  fd.append('file', excel, excel instanceof File ? excel.name : excelName);
  for (let i = 0; i < pictures.length; i++) {
    onStage?.({ kind: 'pictures', done: i, total: pictures.length });
    fd.append('images', await shrinkOnce(pictures[i]), pictures[i].name);
  }
  return fd;
}

export interface RowError { readonly row?: number; readonly sheet?: string; readonly preview?: string; readonly errors: string[] }

export interface QuestionBankUploadResult {
  readonly success        : boolean;
  readonly message        : string;
  readonly inserted_count : number;
  readonly error_count    : number;
  readonly row_errors     : RowError[];
  readonly passages_count?: number;
  readonly sections_count?: number;
  readonly images_saved?  : number;
  readonly unused_images? : string[];
  readonly image_errors?  : string[];
}

export type UploadStage =
  | { readonly kind: 'pictures'; readonly done: number; readonly total: number }
  | { readonly kind: 'sending'; readonly percent: number };

export async function uploadQuestionBank(
  examId: number,
  excel: File | Blob,
  pictures: readonly File[],
  onStage?: (s: UploadStage) => void,
  excelName = 'questions.xlsx',
): Promise<QuestionBankUploadResult> {
  const fd = await buildForm(excel, pictures, onStage, excelName);
  const res = await axiosInstance.post<QuestionBankUploadResult>(`/api/upload/questions?exam_id=${examId}`, fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 5 * 60 * 1000,
    onUploadProgress: (e) => {
      if (e.total) onStage?.({ kind: 'sending', percent: Math.round((e.loaded / e.total) * 100) });
    },
  });
  return res.data;
}

/** One line per problem, for showing after an upload. */
export function describeProblems(r: QuestionBankUploadResult): string[] {
  const lines = (r.row_errors ?? []).map((e) => {
    const where = e.sheet ? `${e.sheet} sheet, row ${e.row ?? '?'}` : `Row ${e.row ?? '?'}`;
    return `${where}: ${e.errors.join('; ')}`;
  });
  for (const m of r.image_errors ?? []) lines.push(m);
  if ((r.unused_images ?? []).length > 0) lines.push(`Pictures not used by any row: ${(r.unused_images ?? []).join(', ')}`);
  return lines;
}

/** Check the file and show what would be saved. Saves nothing. */
export async function previewQuestionBank(
  examId: number, excel: File, pictures: readonly File[], onStage?: (s: UploadStage) => void,
): Promise<BankPreview> {
  const fd = await buildForm(excel, pictures, onStage, 'questions.xlsx');
  const res = await axiosInstance.post<BankPreview>(`/api/upload/questions?exam_id=${examId}&preview=1`, fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 5 * 60 * 1000,
    onUploadProgress: (e) => {
      if (e.total) onStage?.({ kind: 'sending', percent: Math.round((e.loaded / e.total) * 100) });
    },
  });
  return res.data;
}

/** Everything already saved for one exam. */
export async function viewQuestionBank(examId: number): Promise<BankPreview & { exam: { id: number; title: string } }> {
  const res = await axiosInstance.get<BankPreview & { exam: { id: number; title: string } }>(`/api/upload/questions?exam_id=${examId}`);
  return res.data;
}
