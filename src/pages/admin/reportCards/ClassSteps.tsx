// One class, step by step: grades → comments → generate → approve → download.
import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardCheck, Loader2, MessageSquareText, PenLine, RefreshCw, Undo2 } from 'lucide-react';
import axiosInstance from '../../../api/axiosInstance';
import type { ActivePeriod } from '../../../types/exam';
import type { ClassOverview } from '../../../types/reportCards';
import { approveStep, commentsStep, generateStep, gradesStep } from './steps';
import { Step, btnPrimary, btnSecondary, btnWarn } from './Step';
import { Downloads } from './Downloads';
import { apiMsg } from './useReportCards';

interface Props {
  readonly c       : ClassOverview;
  readonly period  : ActivePeriod;
  readonly branchId: number;
  readonly onChange: () => Promise<void>;
  readonly notify  : (n: { ok: boolean; text: string }) => void;
}

export function ClassSteps({ c, period, branchId, onChange, notify }: Props): React.JSX.Element {
  const navigate = useNavigate();
  const [busy, setBusy] = useState<'generate' | 'approve' | 'unapprove' | null>(null);
  const [signName, setSignName] = useState<string>('');
  const params = useMemo(() => ({ academic_session: period.active_session, term: period.active_term, class_id: c.class_id, branch_id: branchId }),
    [period, c.class_id, branchId]);

  const act = async (kind: 'generate' | 'approve' | 'unapprove', body: object, ok: (d: Record<string, unknown>) => string): Promise<void> => {
    if (kind === 'unapprove' && !window.confirm(`Un-approve ${c.class_name}? Students will not be able to download their report cards until you approve again.`)) return;
    setBusy(kind);
    try {
      const r = await axiosInstance.post<Record<string, unknown>>(`/api/admin/report-cards/${kind}`, { ...params, ...body });
      notify({ ok: true, text: ok(r.data) });
      await onChange();
    } catch (e: unknown) { notify({ ok: false, text: apiMsg(e, 'Something went wrong.') }); }
    finally { setBusy(null); }
  };

  const g = gradesStep(c), cm = commentsStep(c), gen = generateStep(c), ap = approveStep(c);
  return (
    <ol className="space-y-3">
      <Step n={1} title="Grades" state={g.state} text={g.text}>
        <button type="button" className={btnSecondary} onClick={() => navigate('/dashboard/teacher/grades')}><PenLine size={16} /> Enter grades</button>
      </Step>
      <Step n={2} title="Comments and ratings" state={cm.state} text={cm.text}>
        <button type="button" className={btnSecondary} disabled={c.approved}
          title={c.approved ? 'Un-approve first to change comments' : undefined}
          onClick={() => navigate(`/dashboard/teacher/report-comments?class_id=${c.class_id}`)}>
          <MessageSquareText size={16} /> Open comments and ratings
        </button>
      </Step>
      <Step n={3} title="Generate" state={gen.state} text={gen.text}>
        <button type="button" className={c.generated ? btnSecondary : btnPrimary} disabled={busy !== null}
          onClick={() => void act('generate', {}, (d) => `${c.class_name}: ${String(d.students_processed ?? 0)} report cards generated.`)}>
          {busy === 'generate' ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />} {c.generated ? 'Generate again' : 'Generate report cards'}
        </button>
        {c.approved && <p className="text-sm text-[#92400E]">Already approved: generating again updates the cards students download.</p>}
      </Step>
      <Step n={4} title="Approve" state={ap.state} text={ap.text}>
        {!c.approved ? (
          <div className="flex flex-wrap items-center gap-3">
            <input value={signName} maxLength={80} onChange={(e) => setSignName(e.target.value)} placeholder="Name to print as approver (optional)"
              className="min-w-[16rem] flex-1 rounded-xl border-2 border-[#D7F2E0] bg-white px-4 py-2 text-base focus:border-[#4AE17A] focus:outline-none" />
            <button type="button" className={btnPrimary} disabled={busy !== null || !c.generated}
              title={!c.generated ? 'Generate first' : undefined}
              onClick={() => void act('approve', { signature_name: signName || undefined }, () => `${c.class_name} approved. Students can now download their report cards.`)}>
              {busy === 'approve' ? <Loader2 size={16} className="animate-spin" /> : <ClipboardCheck size={16} />} Approve
            </button>
          </div>
        ) : (
          <button type="button" className={btnWarn} disabled={busy !== null}
            onClick={() => void act('unapprove', {}, () => `${c.class_name} un-approved. You can change comments and scores now.`)}>
            {busy === 'unapprove' ? <Loader2 size={16} className="animate-spin" /> : <Undo2 size={16} />} Un-approve to make changes
          </button>
        )}
      </Step>
      <Step n={5} title="Download and print" state={c.approved ? 'done' : 'todo'}
        text={c.approved ? 'Download one PDF for the whole class, or a single student.' : 'Available once the class is approved.'}>
        {c.approved && <Downloads params={params} className={c.class_name} onError={(m) => notify({ ok: false, text: m })} />}
      </Step>
    </ol>
  );
}
