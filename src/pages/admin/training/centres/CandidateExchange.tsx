// Candidates tab: export this batch's candidates for the other centre,
// or import the other centre's file (PINs kept).
import React, { useState } from 'react';
import { FileDown, FileUp, Loader2 } from 'lucide-react';
import { secondaryBtn, type Toast } from '../trainingUi';
import { apiError } from '../trainingHelpers';
import { exportCentreFile, pickJsonFile, postCentreFile } from './centreFiles';
import { ImportReportModal, type ImportReport } from './ImportReportModal';

export function CandidateExchange({ batchId, onImported, notify }: { readonly batchId: number; readonly onImported: () => void; readonly notify: (t: Toast) => void }): React.JSX.Element {
  const [busy, setBusy] = useState<'export' | 'import' | null>(null);
  const [report, setReport] = useState<ImportReport | null>(null);

  const doExport = async (): Promise<void> => {
    setBusy('export');
    const e = await exportCentreFile(`/api/centres/batches/${batchId}/candidates/export`, 'Candidates.json');
    setBusy(null);
    notify(e ? { type: 'error', message: e } : { type: 'success', message: 'Candidates file saved. Send it to the other centre and import it there on the same batch.' });
  };
  const doImport = async (): Promise<void> => {
    const picked = await pickJsonFile();
    if (!picked) return;
    if ('error' in picked) { notify({ type: 'error', message: picked.error }); return; }
    setBusy('import');
    try {
      const r = await postCentreFile(`/api/centres/batches/${batchId}/candidates/import`, picked.file);
      const d = r.data as ImportReport;
      setReport({ message: d.message, skipped: d.skipped ?? [] });
      onImported();
    } catch (e: unknown) { notify({ type: 'error', message: apiError(e, 'Could not import the file.') }); }
    finally { setBusy(null); }
  };

  return (
    <>
      <button type="button" className={secondaryBtn} disabled={busy !== null} onClick={() => void doExport()} title="A file of this batch's candidates (with PINs) for the other centre">
        {busy === 'export' ? <Loader2 size={16} className="animate-spin" /> : <FileDown size={16} />} Export for other centre
      </button>
      <button type="button" className={secondaryBtn} disabled={busy !== null} onClick={() => void doImport()} title="Add the candidates from the other centre's file (PINs kept)">
        {busy === 'import' ? <Loader2 size={16} className="animate-spin" /> : <FileUp size={16} />} Import from other centre
      </button>
      {report && <ImportReportModal report={report} onClose={() => setReport(null)} />}
    </>
  );
}
