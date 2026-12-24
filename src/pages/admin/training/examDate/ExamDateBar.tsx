// On the batch page: when the exam is, and buttons to set it and email it.
import React, { useState } from 'react';
import { BellRing, BellOff, CalendarClock, Mail, MapPin, Pencil } from 'lucide-react';
import type { TrainingBatch } from '../../../../types/training';
import { secondaryBtn, type Toast } from '../trainingUi';
import { ExamDateModal } from './ExamDateModal';
import { EmailResultsModal } from '../email/EmailResultsModal';
import { dateText, timeText } from './examDateText';

interface Props {
  readonly batch   : TrainingBatch;
  readonly onSaved : () => void;
  readonly notify  : (t: Toast) => void;
}

export function ExamDateBar({ batch, onSaved, notify }: Props): React.JSX.Element {
  const [editing, setEditing] = useState<boolean>(false);
  const [emailing, setEmailing] = useState<boolean>(false);
  const has = !!batch.exam_date;
  return (
    <div className={`flex flex-wrap items-center gap-3 rounded-xl border px-5 py-3 ${has ? 'border-[#BAE6FD] bg-[#EFF6FF]' : 'border-dashed border-[#D7F2E0] bg-white'}`}>
      <CalendarClock size={20} className={has ? 'text-[#0369A1]' : 'text-[#6B8479]'} />
      <div className="min-w-[14rem] flex-1">
        {has ? (
          <>
            <p className="text-base font-bold text-[#0B1F14]">Exam: {dateText(batch.exam_date)}{batch.exam_time ? `, ${timeText(batch.exam_time)}` : ''}</p>
            <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#3D5347]">
              <span className="inline-flex items-center gap-1"><MapPin size={13} /> {batch.exam_venue || 'Venue not set'}</span>
              <span className="inline-flex items-center gap-1">
                {batch.reminders_on !== false ? <><BellRing size={13} /> Reminder the day before</> : <><BellOff size={13} /> No reminder</>}
              </span>
            </p>
          </>
        ) : (
          <p className="text-base text-[#6B8479]">No exam date yet. Set it to email candidates their date, time and PIN.</p>
        )}
      </div>
      <button type="button" className={secondaryBtn} onClick={() => setEditing(true)}>
        <Pencil size={15} /> {has ? 'Change' : 'Set exam date'}
      </button>
      {has && (
        <button type="button" className={secondaryBtn} onClick={() => setEmailing(true)}>
          <Mail size={15} /> Email exam date
        </button>
      )}
      {editing && <ExamDateModal batch={batch} notify={notify} onClose={() => setEditing(false)} onSaved={() => onSaved()} />}
      {emailing && <EmailResultsModal batchId={batch.id} kind="schedule" notify={notify} onClose={() => setEmailing(false)} />}
    </div>
  );
}
