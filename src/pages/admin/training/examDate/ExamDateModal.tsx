// Set the batch's exam date, start time, venue and the day-before reminder.
import React, { useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import axiosInstance from '../../../../api/axiosInstance';
import type { TrainingBatch } from '../../../../types/training';
import { Field, Modal, Toggle, inputCls, primaryBtn, secondaryBtn, type Toast } from '../trainingUi';
import { apiError } from '../trainingHelpers';

interface Props {
  readonly batch  : TrainingBatch;
  readonly onClose: () => void;
  readonly onSaved: (changed: boolean) => void;
  readonly notify : (t: Toast) => void;
}

export function ExamDateModal({ batch, onClose, onSaved, notify }: Props): React.JSX.Element {
  const [date, setDate] = useState<string>(batch.exam_date?.slice(0, 10) ?? '');
  const [time, setTime] = useState<string>(batch.exam_time?.slice(0, 5) ?? '');
  const [venue, setVenue] = useState<string>(batch.exam_venue ?? '');
  const [remind, setRemind] = useState<boolean>(batch.reminders_on !== false);
  const [busy, setBusy] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const save = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      const r = await axiosInstance.patch<{ changed: boolean }>(`/api/exam-dates/batches/${batch.id}`,
        { exam_date: date || null, exam_time: time || null, exam_venue: venue, reminders_on: remind });
      notify({ type: 'success', message: 'Exam date saved.' });
      onSaved(r.data.changed);
      onClose();
    } catch (err: unknown) { setError(apiError(err, 'Could not save the exam date.')); }
    finally { setBusy(false); }
  };

  return (
    <Modal title="Exam date" onClose={onClose}>
      <form onSubmit={(e) => void save(e)} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Date"><input type="date" className={inputCls} value={date} onChange={(e) => setDate(e.target.value)} /></Field>
          <Field label="Start time"><input type="time" className={inputCls} value={time} onChange={(e) => setTime(e.target.value)} /></Field>
        </div>
        <Field label="Venue (optional)" hint='e.g. "ICT Lab 2, JAARC Ogbomoso"'>
          <input className={inputCls} value={venue} maxLength={150} onChange={(e) => setVenue(e.target.value)} />
        </Field>
        <Toggle checked={remind} onChange={setRemind} label="Send a reminder the day before"
          description="Goes out automatically to every candidate with an email, at the time set in Email Settings (4:00 pm unless changed). The server must be on." />
        {batch.exam_date && <p className="text-sm text-[#92400E]">If you change the date, time or venue, candidates already told will show as "Old date" so you can email them again.</p>}
        {error && <p className="text-sm font-semibold text-[#991B1B]">{error}</p>}
        <div className="flex justify-end gap-3">
          <button type="button" className={secondaryBtn} onClick={onClose}>Cancel</button>
          <button type="submit" className={primaryBtn} disabled={busy}>{busy ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Save</button>
        </div>
      </form>
    </Modal>
  );
}
