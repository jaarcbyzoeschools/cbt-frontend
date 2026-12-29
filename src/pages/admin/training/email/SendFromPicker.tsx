// "Send from": which email account this batch's results go out from.
import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import axiosInstance from '../../../../api/axiosInstance';
import type { BatchEmails } from '../../../../types/resultEmail';
import { type Toast } from '../trainingUi';
import { apiError } from '../trainingHelpers';

interface Props {
  readonly batchId : number;
  readonly data    : BatchEmails;
  readonly onSaved : () => Promise<void>;
  readonly notify  : (t: Toast) => void;
}

export function SendFromPicker({ batchId, data, onSaved, notify }: Props): React.JSX.Element | null {
  const [busy, setBusy] = useState<boolean>(false);
  if (data.accounts.length === 0) return null;
  const change = async (id: number): Promise<void> => {
    setBusy(true);
    try {
      await axiosInstance.patch(`/api/result-emails/batches/${batchId}/account`, { account_id: id });
      await onSaved();
      notify({ type: 'success', message: `This batch now sends from ${data.accounts.find((a) => a.id === id)?.label ?? 'that account'}.` });
    } catch (e: unknown) { notify({ type: 'error', message: apiError(e, 'Could not change the account.') }); }
    finally { setBusy(false); }
  };
  return (
    <label className="flex flex-wrap items-center gap-3 rounded-xl border border-[#D7F2E0] bg-[#F8FCF9] px-4 py-3">
      <span className="text-base font-semibold text-[#3D5347]">Send from</span>
      <select value={data.account_id ?? ''} disabled={busy || data.accounts.length < 2} onChange={(e) => void change(Number(e.target.value))}
        className="min-w-[16rem] flex-1 rounded-xl border-2 border-[#D7F2E0] bg-white px-3 py-2 text-base text-[#0B1F14] focus:border-[#4AE17A] focus:outline-none disabled:bg-[#F8FAFC]">
        {data.accounts.map((a) => (
          <option key={a.id} value={a.id}>{a.label} · {a.from_email}{a.is_default ? ' (main)' : ''}{a.ready ? '' : ' (not ready)'}</option>
        ))}
      </select>
      {busy && <Loader2 size={16} className="animate-spin text-[#15803D]" />}
      {data.accounts.length < 2 && <span className="w-full text-sm text-[#6B8479]">Only one account is set up. A Super Admin can add more in Email Settings.</span>}
    </label>
  );
}
