// "112 of 120 seats used" on the Candidates tab; Super Admins can change the number.
import React, { useState } from 'react';
import { Armchair, Loader2, Pencil } from 'lucide-react';
import axiosInstance from '../../../../api/axiosInstance';
import { useAuth } from '../../../../context/useAuth';
import { Field, Modal, inputCls, primaryBtn, secondaryBtn, type Toast } from '../trainingUi';
import { apiError } from '../trainingHelpers';
import { useSeats } from './useSeats';

export function SeatsChip({ batchId, refreshKey, notify }: { readonly batchId: number; readonly refreshKey: unknown; readonly notify: (t: Toast) => void }): React.JSX.Element | null {
  const { role } = useAuth();
  const { seats, reload } = useSeats(batchId, refreshKey);
  const [editing, setEditing] = useState<boolean>(false);
  const [value, setValue] = useState<string>('');
  const [useCentre, setUseCentre] = useState<boolean>(true);
  const [busy, setBusy] = useState<boolean>(false);
  if (!seats) return null;

  const full = seats.limit !== null && seats.used >= seats.limit;
  const open = (): void => { setUseCentre(!seats.own); setValue(String(seats.limit ?? 0)); setEditing(true); };
  const save = async (): Promise<void> => {
    setBusy(true);
    try {
      const r = await axiosInstance.put<{ over: number }>(`/api/centres/batches/${batchId}/seats`, { seat_limit: useCentre ? null : Number(value) });
      notify({ type: 'success', message: r.data.over > 0 ? `Saved. This batch already has ${r.data.over} more candidate${r.data.over === 1 ? '' : 's'} than seats; nobody is removed, but no one more can be added.` : 'Seats saved.' });
      setEditing(false); await reload();
    } catch (e: unknown) { notify({ type: 'error', message: apiError(e, 'Could not save the seats.') }); }
    finally { setBusy(false); }
  };

  return (
    <>
      <span className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold ${full ? 'border-[#FCD34D] bg-[#FFFBEB] text-[#92400E]' : 'border-[#D7F2E0] bg-white text-[#3D5347]'}`}>
        <Armchair size={15} />
        {seats.limit === null ? `${seats.used} candidates · no seat limit` : `${seats.used} of ${seats.limit} seats used${full ? ' · full' : ''}`}
        {role === 'super_admin' && (
          <button type="button" onClick={open} className="ml-1 rounded p-0.5 text-[#15803D] hover:bg-[#E7FBEE]" aria-label="Change seats" title="Change seats"><Pencil size={13} /></button>
        )}
      </span>
      {editing && (
        <Modal title="Seats for this batch" onClose={() => setEditing(false)}>
          <div className="space-y-4">
            <p className="text-base text-[#3D5347]">How many candidates this batch can hold at this centre, usually the number of computers. Deactivated candidates don't take a seat.</p>
            <label className="flex items-start gap-3">
              <input type="radio" className="mt-1 h-4 w-4 accent-[#16A34A]" checked={useCentre} onChange={() => setUseCentre(true)} />
              <span className="text-base text-[#0B1F14]">Use the centre's number ({seats.centre_default > 0 ? seats.centre_default : 'no limit'}), set in Centre Settings</span>
            </label>
            <label className="flex items-start gap-3">
              <input type="radio" className="mt-1 h-4 w-4 accent-[#16A34A]" checked={!useCentre} onChange={() => setUseCentre(false)} />
              <span className="text-base text-[#0B1F14]">A different number for this batch</span>
            </label>
            {!useCentre && (
              <Field label="Seats" hint="0 = no limit">
                <input type="number" min={0} className={inputCls} value={value} onChange={(e) => setValue(e.target.value)} />
              </Field>
            )}
            <div className="flex justify-end gap-3">
              <button type="button" className={secondaryBtn} onClick={() => setEditing(false)}>Cancel</button>
              <button type="button" className={primaryBtn} disabled={busy || (!useCentre && !/^\d+$/.test(value))} onClick={() => void save()}>
                {busy && <Loader2 size={16} className="animate-spin" />} Save
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
