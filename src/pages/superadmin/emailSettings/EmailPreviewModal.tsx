// How an email looks to candidates (sample candidate, wording on screen).
import React, { useEffect, useState } from 'react';
import { AlertCircle, Monitor, Smartphone, X } from 'lucide-react';
import axiosInstance from '../../../api/axiosInstance';
import type { EmailTemplate } from '../../../types/resultEmail';

interface Props {
  readonly kind    : string;
  readonly template: EmailTemplate;
  readonly onClose : () => void;
}

export function EmailPreviewModal({ kind, template, onClose }: Props): React.JSX.Element {
  const [data, setData] = useState<{ subject: string; html: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [phone, setPhone] = useState<boolean>(false);

  useEffect(() => {
    void axiosInstance.post<{ subject: string; html: string }>('/api/superadmin/email-settings/preview', { kind, template })
      .then((r) => setData(r.data))
      .catch((e: unknown) => setError((e as { response?: { data?: { message?: string } } }).response?.data?.message ?? 'Could not build the preview.'));
  }, [kind, template]);

  useEffect(() => {
    const k = (e: KeyboardEvent): void => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);

  return (
    <>
      <div className="fixed inset-0 z-40 bg-[#0B1F14]/50" onClick={onClose} aria-hidden="true" />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none" role="dialog" aria-modal="true" aria-label="Email preview">
        <div className="pointer-events-auto flex max-h-[92vh] w-full max-w-3xl flex-col rounded-2xl border border-[#D7F2E0] bg-white shadow-2xl">
          <div className="flex items-center gap-3 border-b border-[#D7F2E0] px-5 py-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs text-[#6B8479]">Subject (sample candidate)</p>
              <p className="truncate text-base font-bold text-[#0B1F14]">{data?.subject ?? '…'}</p>
            </div>
            <div className="flex rounded-lg border border-[#D7F2E0] p-0.5">
              <button type="button" onClick={() => setPhone(false)} aria-pressed={!phone} title="Computer"
                className={`rounded-md p-1.5 ${!phone ? 'bg-[#E7FBEE] text-[#15803D]' : 'text-[#6B8479]'}`}><Monitor size={16} /></button>
              <button type="button" onClick={() => setPhone(true)} aria-pressed={phone} title="Phone"
                className={`rounded-md p-1.5 ${phone ? 'bg-[#E7FBEE] text-[#15803D]' : 'text-[#6B8479]'}`}><Smartphone size={16} /></button>
            </div>
            <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-[#6B8479] hover:bg-[#F4FBF6]" aria-label="Close"><X size={18} /></button>
          </div>
          <div className="flex flex-1 justify-center overflow-y-auto bg-[#F1F7F3] p-4">
            {error && <p className="flex items-center gap-2 text-[#991B1B]"><AlertCircle size={16} />{error}</p>}
            {!error && !data && <div className="h-96 w-full animate-pulse rounded-xl bg-white" />}
            {data && (
              <iframe title="Email preview" sandbox="" srcDoc={data.html}
                className="rounded-xl border border-[#D7F2E0] bg-white" style={{ width: phone ? 390 : '100%', height: 720 }} />
            )}
          </div>
        </div>
      </div>
    </>
  );
}
