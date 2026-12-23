// Everything for one student: attendance, comments, ratings.
import React from 'react';
import type { ClassSummaries, SummaryDraft } from '../../types/reportComments';
import { CommentField } from './CommentField';
import { RatingsEditor } from './RatingsEditor';

interface Props {
  readonly data    : ClassSummaries;
  readonly draft   : SummaryDraft;
  readonly locked  : boolean;
  readonly onChange: (d: SummaryDraft) => void;
}

const numCls = 'w-full rounded-xl border-2 border-[#D7F2E0] bg-white px-3 py-2 text-base text-[#0B1F14] focus:border-[#4AE17A] focus:outline-none disabled:bg-[#F8FAFC]';

export function StudentSummaryForm({ data, draft, locked, onChange }: Props): React.JSX.Element {
  const { fields, settings: st } = data;
  const can = (f: string): boolean => fields.includes(f as never);
  const set = (patch: Partial<SummaryDraft>): void => onChange({ ...draft, ...patch });

  return (
    <div className="space-y-5">
      {st.sections.attendance && can('days_present') && (
        <fieldset className="space-y-2">
          <legend className="text-base font-bold text-[#0B1F14]">Attendance</legend>
          <div className="grid grid-cols-3 gap-3">
            {([['days_present', 'Days present'], ['days_absent', 'Days absent'], ['total_school_days', 'School days']] as const).map(([k, label]) => (
              <label key={k} className="block">
                <span className="mb-1 block text-sm font-semibold text-[#3D5347]">{label}</span>
                <input type="number" min={0} max={400} className={numCls} value={draft[k]} disabled={locked}
                  onChange={(e) => set({ [k]: e.target.value } as Partial<SummaryDraft>)} />
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {st.sections.comments && can('class_teacher_comment') && (
        <CommentField label="Class teacher's comment" value={draft.class_teacher_comment} bank={st.comment_bank.class_teacher}
          disabled={locked} onChange={(v) => set({ class_teacher_comment: v })} />
      )}
      {st.sections.comments && can('principal_comment') && (
        <CommentField label="Principal's comment" value={draft.principal_comment} bank={st.comment_bank.principal}
          disabled={locked} onChange={(v) => set({ principal_comment: v })} />
      )}

      {st.sections.ratings && can('affective_ratings') && (
        <div className="grid gap-4 xl:grid-cols-2">
          <RatingsEditor title="Affective traits" traits={st.affective_traits} labels={st.rating_labels}
            value={draft.affective_ratings} disabled={locked} onChange={(r) => set({ affective_ratings: r })} />
          <RatingsEditor title="Psychomotor skills" traits={st.psychomotor_traits} labels={st.rating_labels}
            value={draft.psychomotor_ratings} disabled={locked} onChange={(r) => set({ psychomotor_ratings: r })} />
        </div>
      )}

      {can('next_term_begins') && (
        <label className="block max-w-xs">
          <span className="mb-1 block text-sm font-semibold text-[#3D5347]">This student's next term date (optional)</span>
          <input type="date" className={numCls} value={draft.next_term_begins} disabled={locked} onChange={(e) => set({ next_term_begins: e.target.value })} />
          <span className="mt-1 block text-xs text-[#6B8479]">
            Leave empty to use the school date{st.next_term_begins ? ` (${new Date(st.next_term_begins).toLocaleDateString('en-GB')})` : ''}.
          </span>
        </label>
      )}
    </div>
  );
}
