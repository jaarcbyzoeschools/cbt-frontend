// "View questions": everything already saved for one exam.
import React, { useEffect, useState } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import { viewQuestionBank } from '../../../api/questionBankUpload';
import type { BankPreview } from '../../../types/bankPreview';
import { BankShell } from './BankShell';
import { BankSummary } from './BankSummary';
import { BankList } from './BankList';
import { usePictureUrls } from './usePictureUrls';

const NO_FILES: readonly File[] = [];

interface Props {
  readonly examId  : number;
  readonly title   : string;
  readonly onClose : () => void;
  readonly actions?: React.ReactNode;   // e.g. "Remove all questions"
}

export function BankViewerModal({ examId, title, onClose, actions }: Props): React.JSX.Element {
  const [data, setData]   = useState<BankPreview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const pic = usePictureUrls(NO_FILES);

  useEffect(() => {
    let live = true;
    viewQuestionBank(examId)
      .then((d) => { if (live) setData(d); })
      .catch((e: unknown) => { if (live) setError((e as { response?: { data?: { message?: string } } }).response?.data?.message ?? 'Could not load the questions.'); });
    return () => { live = false; };
  }, [examId]);

  return (
    <BankShell title={`Questions — ${title}`} onClose={onClose} footer={actions}>
      {data === null && error === null && <div className="flex justify-center py-16"><Loader2 size={28} className="animate-spin text-[#334155]" /></div>}
      {error !== null && <p className="flex items-center gap-2 py-8 text-base text-[#991B1B]"><AlertCircle size={18} />{error}</p>}
      {data !== null && data.questions.length === 0 && <p className="py-12 text-center text-[#64748B]">No questions have been uploaded yet.</p>}
      {data !== null && data.questions.length > 0 && (
        <div className="space-y-4">
          <BankSummary data={data} preview={false} />
          <BankList data={data} preview={false} pic={pic} />
        </div>
      )}
    </BankShell>
  );
}
