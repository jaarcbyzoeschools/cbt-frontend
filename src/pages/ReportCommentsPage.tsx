// ================================================================
//  REPORT CARD COMMENTS — attendance, comments and ratings per
//  student for the active term. Class teachers see their own class;
//  admins pick a class (and also write the principal's comment).
//  Locked once the class's report cards are approved.
// ================================================================

import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle, ChevronRight, Loader2, Lock, MessageSquareText, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBranchContext } from '../../components/layout/StaffSidebar';
import type { SummaryDraft } from '../types/reportComments';
import { useClassSummaries } from './reportComments/useClassSummaries';
import { StudentList } from './reportComments/StudentList';
import { StudentSummaryForm } from './reportComments/StudentSummaryForm';
import { ClassPicker } from './reportComments/ClassPicker';
import { draftProblem, toBody, toDraft } from './reportComments/draft';

export default function ReportCommentsPage(): React.JSX.Element {
  const { staffUser, role } = useAuth();
  const activeBranch = useBranchContext();
  const [search, setSearch] = useSearchParams();
  const isAdmin = role === 'admin' || role === 'super_admin';
  const branchId = role === 'super_admin' ? activeBranch?.id ?? null : staffUser?.branch_id ?? null;
  const classId = search.get('class_id') ?? '';

  const params = useMemo<Record<string, string> | null>(() => {
    if (!isAdmin) return {} as Record<string, string>;
    if (!classId || branchId === null) return null;
    return { class_id: classId, branch_id: String(branchId) };
  }, [isAdmin, classId, branchId]);
  const { data, error, save } = useClassSummaries(params);

  const [selected, setSelected] = useState<number | null>(null);
  const [draft, setDraft]       = useState<SummaryDraft | null>(null);
  const [busy, setBusy]         = useState<boolean>(false);
  const [note, setNote]         = useState<{ ok: boolean; text: string } | null>(null);

  const student = data?.students.find((s) => s.student_id === selected) ?? null;
  const original = useMemo(() => (student ? JSON.stringify(toDraft(student)) : ''), [student]);
  const dirty = draft !== null && JSON.stringify(draft) !== original;

  // First student, or the one named in the link (?student=…).
  useEffect(() => {
    if (!data || data.students.length === 0) return;
    const want = Number(search.get('student'));
    const pick = data.students.find((s) => s.student_id === want) ?? (selected === null ? data.students[0] : null);
    if (pick && pick.student_id !== selected) { setSelected(pick.student_id); setDraft(toDraft(pick)); }
  }, [data]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (id: number): void => {
    if (dirty && !window.confirm('You have unsaved changes for this student. Leave without saving?')) return;
    const s = data?.students.find((x) => x.student_id === id);
    if (s) { setSelected(id); setDraft(toDraft(s)); setNote(null); }
  };

  const doSave = async (next: boolean): Promise<void> => {
    if (!data || !student || !draft) return;
    setBusy(true);
    const e = await save(student.student_id, toBody(draft, data.fields));
    setBusy(false);
    if (e !== null) { setNote({ ok: false, text: e }); return; }
    setNote({ ok: true, text: `Saved for ${student.full_name}.` });
    if (next) {
      const i = data.students.findIndex((s) => s.student_id === student.student_id);
      const n = data.students[i + 1];
      if (n) { setSelected(n.student_id); setDraft(toDraft(n)); }
    }
  };

  const problem = draft ? draftProblem(draft) : null;
  const locked = data?.approved === true;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-[#0B1F14]"><MessageSquareText size={22} /> Report Card Comments</h1>
          <p className="mt-1 text-base text-[#6B8479]">
            {data ? `${data.class.label} · ${data.period.academic_session}, Term ${data.period.term}` : 'Attendance, comments and ratings that print on each student\'s report card.'}
          </p>
        </div>
        {isAdmin && <ClassPicker value={classId} onChange={(id) => { setSearch(id ? { class_id: id } : {}); setSelected(null); setDraft(null); }} />}
      </div>

      {isAdmin && role === 'super_admin' && branchId === null && (
        <p className="rounded-xl bg-[#FFFBEB] px-4 py-3 text-[#92400E]">Choose a branch in the sidebar's Branch Context first.</p>
      )}
      {isAdmin && branchId !== null && !classId && <p className="text-[#6B8479]">Choose a class to start.</p>}
      {error !== null && <p className="flex items-center gap-2 rounded-xl bg-[#FEF2F2] px-4 py-3 text-[#991B1B]"><AlertCircle size={17} />{error}</p>}

      {locked && (
        <p className="flex items-center gap-2 rounded-xl border border-[#FCD34D] bg-[#FFFBEB] px-4 py-3 text-[#92400E]">
          <Lock size={16} /> These report cards are approved, so they are locked. An admin can un-approve the class to make changes.
        </p>
      )}

      {data !== null && data.students.length === 0 && <p className="text-[#6B8479]">No active students in this class.</p>}
      {data !== null && data.students.length > 0 && student !== null && draft !== null && (
        <div className="grid items-start gap-5 lg:grid-cols-[18rem_1fr]">
          <StudentList data={data} selected={selected} onSelect={choose} />
          <div className="space-y-4 rounded-2xl border border-[#D7F2E0] bg-[#FBFEFC] p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-xl font-bold text-[#0B1F14]">{student.full_name}</h2>
              <p className="text-sm text-[#6B8479]">
                {student.admission_number ?? ''}{student.updated_by_name ? ` · last saved by ${student.updated_by_name}` : ''}
              </p>
            </div>
            <StudentSummaryForm data={data} draft={draft} locked={locked} onChange={(d) => { setDraft(d); setNote(null); }} />
            {problem !== null && <p className="text-sm font-semibold text-[#991B1B]">{problem}</p>}
            {note !== null && (
              <p className={`flex items-center gap-2 text-sm font-semibold ${note.ok ? 'text-[#15803D]' : 'text-[#991B1B]'}`}>
                {note.ok ? <CheckCircle size={15} /> : <AlertCircle size={15} />}{note.text}
              </p>
            )}
            {!locked && (
              <div className="flex flex-wrap justify-end gap-3 border-t border-[#D7F2E0] pt-4">
                <button type="button" disabled={busy || !dirty || problem !== null} onClick={() => void doSave(false)}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#D7F2E0] bg-white px-4 py-2.5 text-base font-semibold text-[#15803D] hover:border-[#4AE17A] disabled:opacity-50">
                  {busy ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Save
                </button>
                <button type="button" disabled={busy || problem !== null} onClick={() => void doSave(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#4AE17A] px-5 py-2.5 text-base font-bold text-[#0B1F14] hover:bg-[#22B85C] disabled:opacity-50">
                  Save and next <ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
