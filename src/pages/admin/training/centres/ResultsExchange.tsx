// Results tab: export this centre's results, import the other centre's,
// and see both together.
import React, { useState } from 'react';
import { FileDown, FileUp, Loader2, Users } from 'lucide-react';
import { secondaryBtn, type Toast } from '../trainingUi';
import { apiError } from '../trainingHelpers';
import { exportCentreFile, pickJsonFile, postCentreFile } from './centreFiles';
import { CombinedResultsModal } from './CombinedResultsModal';

export function ResultsExchange({ batchId, notify }: { readonly batchId: number; readonly notify: (t: Toast) => void }): React.JSX.Element {
  const [busy, setBusy] = useState<'export' | 'import' | null>(null);
  const [combined, setCombined] = useState<boolean>(false);

  const doExport = async (): Promise<void> => {
    setBusy('export');
    const e = await exportCentreFile(`/api/centres/batches/${batchId}/results/export`, 'Results.json');
    setBusy(null);
    notify(e ? { type: 'error', message: e } : { type: 'success', message: 'Results file saved. Send it to the other centre and import it there on the same batch.' });
  };
  const doImport = async (): Promise<void> => {
    const picked = await pickJsonFile();
    if (!picked) return;
    if ('error' in picked) { notify({ type: 'error', message: picked.error }); return; }
    setBusy('import');
    try {
      const r = await postCentreFile(`/api/centres/batches/${batchId}/results/import`, picked.file);
      notify({ type: 'success', message: (r.data as { message: string }).message });
      setCombined(true);
    } catch (e: unknown) { notify({ type: 'error', message: apiError(e, 'Could not import the file.') }); }
    finally { setBusy(null); }
  };

  return (
    <>
      <button type="button" className={secondaryBtn} onClick={() => setCombined(true)}><Users size={16} /> Combined results</button>
      <button type="button" className={secondaryBtn} disabled={busy !== null} onClick={() => void doExport()} title="A file of this centre's results for the other centre">
        {busy === 'export' ? <Loader2 size={16} className="animate-spin" /> : <FileDown size={16} />} Export for other centre
      </button>
      <button type="button" className={secondaryBtn} disabled={busy !== null} onClick={() => void doImport()} title="Bring in the other centre's results for the combined list">
        {busy === 'import' ? <Loader2 size={16} className="animate-spin" /> : <FileUp size={16} />} Import other centre's results
      </button>
      {combined && <CombinedResultsModal batchId={batchId} notify={notify} onClose={() => setCombined(false)} />}
    </>
  );
}
