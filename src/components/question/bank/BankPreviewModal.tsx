// Step between "choose files" and "save": check the file on the
// server (nothing saved) and show every question before saving.
import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, Loader2, Save } from 'lucide-react';
import { previewQuestionBank, type UploadStage } from '../../../api/questionBankUpload';
import type { BankPreview } from '../../../types/bankPreview';
import { UploadStageText } from '../UploadStageText';
import { BankShell } from './BankShell';
import { BankSummary } from './BankSummary';
import { BankList } from './BankList';
import { usePictureUrls } from './usePictureUrls';

interface Props {
  readonly examId  : number;
  readonly title   : string;
  readonly excel   : File;
  readonly pictures: readonly File[];
  readonly onBack  : () => void;                 // close, keep the chosen files
  readonly onSave  : () => Promise<void>;        // the real upload
}

const message = (e: unknown): string =>
  (e as { response?: { data?: { message?: string } } }).response?.data?.message ?? 'Could not check the file. Nothing was saved.';

export function BankPreviewModal({ examId, title, excel, pictures, onBack, onSave }: Props): React.JSX.Element {
  const [data, setData]   = useState<BankPreview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [stage, setStage] = useState<UploadStage | null>(null);
  const [saving, setSaving] = useState<boolean>(false);
  const pic = usePictureUrls(pictures);

  useEffect(() => {
    let live = true;
    previewQuestionBank(examId, excel, pictures, (s) => { if (live) setStage(s); })
      .then((d) => { if (live) setData(d); })
      .catch((e: unknown) => { if (live) setError(message(e)); })
      .finally(() => { if (live) setStage(null); });
    return () => { live = false; };
  }, [examId, excel, pictures]);

  const save = async (): Promise<void> => {
    setSaving(true);
    try { await onSave(); } finally { setSaving(false); }
  };
  const n = data?.summary.will_save ?? 0;

  return (
    <BankShell title={`Check before saving — ${title}`} onClose={saving ? () => undefined : onBack}
      footer={<>
        <p className="mr-auto text-sm text-[#64748B]">Nothing is saved until you press Save.</p>
        <button type="button" onClick={onBack} disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-base font-semibold text-[#334155] hover:bg-[#F1F5F9]">
          <ArrowLeft size={16} /> Back
        </button>
        <button type="button" onClick={() => void save()} disabled={saving || data === null || n === 0}
          className="inline-flex items-center gap-2 rounded-xl bg-[#16A34A] px-5 py-2.5 text-base font-bold text-white hover:bg-[#15803D] disabled:opacity-50">
          {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Save {n} question{n === 1 ? '' : 's'}
        </button>
      </>}>
      {data === null && error === null && (
        <div className="flex flex-col items-center gap-3 py-16 text-[#334155]">
          <Loader2 size={28} className="animate-spin" />
          <p>Checking the file…</p>
          <UploadStageText stage={stage} />
        </div>
      )}
      {error !== null && <p className="flex items-center gap-2 py-8 text-base text-[#991B1B]"><AlertCircle size={18} />{error}</p>}
      {data !== null && (
        <div className="space-y-4">
          <BankSummary data={data} preview />
          <BankList data={data} preview pic={pic} />
        </div>
      )}
    </BankShell>
  );
}
