// Export a centre file (download) and read one to import.
import axiosInstance from '../../../../api/axiosInstance';
import { apiErrorFromBlob, downloadFile } from '../trainingHelpers';

export async function exportCentreFile(url: string, fallbackName: string): Promise<string | null> {
  try { await downloadFile(url, fallbackName); return null; }
  catch (e: unknown) { return apiErrorFromBlob(e, 'Could not export.'); }
}

/** Ask for a .json file and read it. Resolves null if cancelled. */
export function pickJsonFile(): Promise<{ file: unknown } | { error: string } | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = async () => {
      const f = input.files?.[0];
      if (!f) { resolve(null); return; }
      if (f.size > 9 * 1024 * 1024) { resolve({ error: 'The file is too big.' }); return; }
      try { resolve({ file: JSON.parse(await f.text()) as unknown }); }
      catch { resolve({ error: 'This is not a file exported from the CBT system (it could not be read).' }); }
    };
    input.click();
  });
}

export const postCentreFile = (url: string, file: unknown) => axiosInstance.post(url, { file });
