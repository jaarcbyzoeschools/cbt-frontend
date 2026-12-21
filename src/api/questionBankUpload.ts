// Uploads an Excel question bank plus the pictures it refers to.
import axiosInstance from './axiosInstance';
import { shrinkImage } from '../utils/shrinkImage';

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
  const fd = new FormData();
  fd.append('file', excel, excel instanceof File ? excel.name : excelName);
  for (let i = 0; i < pictures.length; i++) {
    onStage?.({ kind: 'pictures', done: i, total: pictures.length });
    fd.append('images', await shrinkImage(pictures[i]), pictures[i].name);
  }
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
