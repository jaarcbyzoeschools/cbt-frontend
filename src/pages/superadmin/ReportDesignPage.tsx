// ================================================================
//  REPORT DESIGN (Super Admin): everything about how the school
//  report card, the training statement and the JAMB mock statement
//  look and grade, laid out in the order it prints, top to bottom.
//  The school's details (name, motto, logo, bottom line, address)
//  are shared by every report; a report can use its own header.
//  Nothing changes on a report until Save (except a new school logo).
// ================================================================

import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle, Eye, FileText, Loader2, RotateCcw, Save } from 'lucide-react';
import type { AllReportSettings, ReportKind, SchoolDetails } from '../../types/reportSettings';
import { useReportSettings } from './reportSettings/useReportSettings';
import { useSchoolDetails } from './reportSettings/useSchoolDetails';
import { HeaderEditor, type SharedSchool } from './reportSettings/HeaderEditor';
import { GeneralFields } from './reportSettings/GeneralFields';
import { BottomEditor } from './reportSettings/BottomEditor';
import { SignaturesEditor } from './reportSettings/SignaturesEditor';
import { GradingScaleEditor } from './reportSettings/GradingScaleEditor';
import { MarksSplitEditor } from './reportSettings/MarksSplitEditor';
import { SectionsCard, SubjectsHeadingCard } from './reportSettings/SchoolExtras';
import { CommentsRatingsEditor } from './reportSettings/CommentsRatingsEditor';
import { MockExtras } from './reportSettings/MockExtras';
import { commentsProblem, marksProblem, scaleProblem } from './reportSettings/checks';

const TABS: { key: ReportKind; label: string; name: string }[] = [
  { key: 'school',   label: 'School report card',  name: 'school report card' },
  { key: 'training', label: 'Training statement',  name: 'training statement' },
  { key: 'mock',     label: 'JAMB mock statement', name: 'JAMB mock statement' },
];

function problemsOf(kind: ReportKind, d: AllReportSettings, school: SchoolDetails): string | null {
  if (!d[kind].header.custom && school.school_name.trim() === '') return 'The school name cannot be empty.';
  if (d[kind].header.custom && d[kind].header.name.trim() === '') return "This report's own header needs a name.";
  if (d[kind].signatures.some((s) => s.title.trim() === '')) return 'Every signature needs a title.';
  if (kind === 'school') return scaleProblem(d.school.scale) ?? marksProblem(d.school.marks) ?? commentsProblem(d.school);
  if (kind === 'training') return scaleProblem(d.training.scale);
  return null;
}

export default function ReportDesignPage(): React.JSX.Element {
  const { saved, defaults, error, save, preview } = useReportSettings();
  const sd = useSchoolDetails();
  const [tab, setTab]       = useState<ReportKind>('school');
  const [draft, setDraft]   = useState<AllReportSettings | null>(null);
  const [school, setSchool] = useState<SchoolDetails | null>(null);
  const [busy, setBusy]     = useState<'save' | 'preview' | null>(null);
  const [note, setNote]     = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => { if (saved && draft === null) setDraft(structuredClone(saved)); }, [saved, draft]);
  useEffect(() => { if (sd.saved && school === null) setSchool({ ...sd.saved }); }, [sd.saved, school]);

  const loadError = error ?? sd.error;
  if (loadError !== null && (draft === null || school === null)) {
    return <p className="flex items-center gap-2 text-[#991B1B]"><AlertCircle size={17} />{loadError}</p>;
  }
  if (draft === null || saved === null || defaults === null || school === null || sd.saved === null) {
    return <div className="h-64 bg-white border border-[#D7F2E0] rounded-2xl animate-pulse" />;
  }

  const set = <K extends ReportKind>(k: K, v: AllReportSettings[K]): void => { setDraft({ ...draft, [k]: v }); setNote(null); };
  const shared: SharedSchool = {
    value: school, onChange: (v) => { setSchool(v); setNote(null); },
    logoPath: sd.logoPath, uploadLogo: sd.uploadLogo,
  };
  const reportChanged = JSON.stringify(draft[tab]) !== JSON.stringify(saved[tab]);
  const schoolChanged = JSON.stringify(school) !== JSON.stringify(sd.saved);
  const otherTabs = TABS.filter((t) => t.key !== tab && JSON.stringify(draft[t.key]) !== JSON.stringify(saved[t.key]));
  const problem = problemsOf(tab, draft, school);

  const doSave = async (): Promise<void> => {
    setBusy('save');
    const e = (schoolChanged ? await sd.save(school) : null) ?? (reportChanged ? await save(tab, draft[tab]) : null);
    setBusy(null);
    setNote(e === null ? { ok: true, text: 'Saved. Reports printed from now on use these settings.' } : { ok: false, text: e });
  };
  const doPreview = async (): Promise<void> => {
    setBusy('preview');
    const e = await preview(tab, draft[tab], school);
    setBusy(null);
    if (e !== null) setNote({ ok: false, text: e });
  };
  const name = TABS.find((t) => t.key === tab)?.name ?? '';

  return (
    <div className="max-w-4xl space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-[#0B1F14] text-2xl font-bold tracking-tight"><FileText size={22} /> Report Design</h1>
        <p className="text-[#6B8479] text-base mt-1">Everything about how each report looks and grades, in the order it prints, from the top of the page down.</p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-[#D7F2E0]">
        {TABS.map((t) => (
          <button key={t.key} type="button" onClick={() => { setTab(t.key); setNote(null); }}
            className={`px-4 py-2.5 -mb-px border-b-2 text-base font-semibold ${tab === t.key ? 'border-[#16A34A] text-[#0B1F14]' : 'border-transparent text-[#6B8479] hover:text-[#3D5347]'}`}>
            {t.label}
          </button>
        ))}
      </div>

      <HeaderEditor header={draft[tab].header} reportName={name} school={shared}
        onHeader={(h) => set(tab, { ...draft[tab], header: h })} />

      {tab === 'school' && <>
        <GeneralFields value={draft.school} onChange={(v) => set('school', v)} />
        <SubjectsHeadingCard n={3} value={draft.school} onChange={(v) => set('school', v)} />
        <MarksSplitEditor n={4} value={draft.school.marks} onChange={(m) => set('school', { ...draft.school, marks: m })} />
        <GradingScaleEditor n={5} value={draft.school.scale} onChange={(s) => set('school', { ...draft.school, scale: s })} />
        <SectionsCard n={6} value={draft.school} onChange={(v) => set('school', v)} />
        <CommentsRatingsEditor n={7} value={draft.school} onChange={(v) => set('school', v)} />
        <SignaturesEditor n={8} value={draft.school.signatures} onChange={(s) => set('school', { ...draft.school, signatures: s })}
          nameHint="Empty: the name of the admin who approved the report cards." />
        <BottomEditor n={9} value={draft.school} onChange={(v) => set('school', v)} school={shared} />
      </>}
      {tab === 'training' && <>
        <GeneralFields value={draft.training} onChange={(v) => set('training', v)} provisionalNote />
        <GradingScaleEditor n={3} value={draft.training.scale} onChange={(s) => set('training', { ...draft.training, scale: s })}
          hint="Grades for training papers and the overall result. Separate from the school report card." />
        <SignaturesEditor n={4} value={draft.training.signatures} onChange={(s) => set('training', { ...draft.training, signatures: s })} />
        <BottomEditor n={5} value={draft.training} onChange={(v) => set('training', v)} school={shared} />
      </>}
      {tab === 'mock' && <>
        <GeneralFields value={draft.mock} onChange={(v) => set('mock', v)} provisionalNote />
        <MockExtras n={3} value={draft.mock} onChange={(v) => set('mock', v)} />
        <SignaturesEditor n={4} value={draft.mock.signatures} onChange={(s) => set('mock', { ...draft.mock, signatures: s })} />
        <BottomEditor n={5} value={draft.mock} onChange={(v) => set('mock', v)} school={shared} />
      </>}

      {note !== null && (
        <p className={`flex items-center gap-2 rounded-xl px-4 py-3 text-base ${note.ok ? 'bg-[#E7FBEE] text-[#15803D]' : 'bg-[#FEF2F2] text-[#991B1B]'}`}>
          {note.ok ? <CheckCircle size={17} /> : <AlertCircle size={17} />}{note.text}
        </p>
      )}

      <div className="sticky bottom-0 flex flex-wrap items-center gap-3 rounded-2xl border border-[#D7F2E0] bg-white/95 px-5 py-3 backdrop-blur">
        <button type="button" onClick={() => set(tab, structuredClone(defaults[tab]))}
          title="The school's details are not changed"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#6B8479] hover:text-[#3D5347]"><RotateCcw size={14} /> Back to defaults</button>
        {(reportChanged || schoolChanged) && <span className="text-sm text-[#92400E]">Unsaved changes</span>}
        {otherTabs.length > 0 && <span className="text-sm text-[#92400E]">Also unsaved: {otherTabs.map((t) => t.label).join(', ')}</span>}
        <span className="ml-auto" />
        <button type="button" disabled={busy !== null || problem !== null} onClick={() => void doPreview()}
          title={tab === 'school' ? 'Uses a student from the most recently approved class' : undefined}
          className="inline-flex items-center gap-2 rounded-xl border border-[#D7F2E0] bg-white px-4 py-2.5 text-base font-semibold text-[#15803D] hover:border-[#4AE17A] disabled:opacity-50">
          {busy === 'preview' ? <Loader2 size={16} className="animate-spin" /> : <Eye size={16} />}
          {tab === 'school' ? ' Preview with a real student' : ' Preview with a sample student'}
        </button>
        <button type="button" disabled={busy !== null || problem !== null || !(reportChanged || schoolChanged)} onClick={() => void doSave()}
          className="inline-flex items-center gap-2 rounded-xl bg-[#4AE17A] px-6 py-2.5 text-base font-bold text-[#0B1F14] hover:bg-[#22B85C] disabled:opacity-50">
          {busy === 'save' ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Save
        </button>
      </div>
      {problem !== null && <p className="text-sm font-semibold text-[#991B1B]">{problem}</p>}
    </div>
  );
}
