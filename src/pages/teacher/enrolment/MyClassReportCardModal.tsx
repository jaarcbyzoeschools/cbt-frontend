// Part of StudentEnrolmentPage.tsx (moved here; code unchanged).

import React, { useEffect, useState } from 'react';
import { X, AlertCircle, Loader2 } from 'lucide-react';
import axiosInstance from '../../../api/axiosInstance';
import type { ReportCardEntry, ReportCardResponse, ActivePeriodResponse } from './types';

// ================================================================
//  MY CLASS — REPORT CARD MODAL
// ================================================================

export function MyClassReportCardModal({
  studentId,
  studentName,
  onClose,
}: {
  studentId  : number;
  studentName: string;
  onClose    : () => void;
}): React.JSX.Element {
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error,     setError]     = useState<string | null>(null);
  const [entries,   setEntries]   = useState<ReportCardEntry[]>([]);
  const [summary,   setSummary]   = useState<ReportCardResponse['summary']>(null);
  const [periodLabel, setPeriodLabel] = useState<string>('');

  useEffect((): void => {
    const load = async (): Promise<void> => {
      setIsLoading(true);
      setError(null);
      try {
        const periodRes = await axiosInstance.get<ActivePeriodResponse>('/api/settings/active-period');
        if (!periodRes.data.success) { setError('Could not determine the active academic period.'); return; }
        const { active_session, active_term } = periodRes.data;
        setPeriodLabel(`${active_session} · Term ${active_term}`);

        const res = await axiosInstance.get<ReportCardResponse>(
          `/api/teacher/my-class/students/${studentId}/report-card?academic_session=${encodeURIComponent(active_session)}&term=${active_term}`
        );
        if (res.data.success) {
          setEntries(res.data.entries);
          setSummary(res.data.summary);
        }
      } catch (thrown: unknown) {
        if (thrown !== null && typeof thrown === 'object' && 'response' in thrown) {
          const err = thrown as { response?: { data?: { message?: string } } };
          setError(err.response?.data?.message ?? 'Failed to load report card.');
        } else {
          setError('Failed to load report card.');
        }
      } finally {
        setIsLoading(false);
      }
    };
    void load();
  }, [studentId]);

  return (
    <>
      <div className="fixed inset-0 z-40 bg-[#0B1F14]/50" onClick={onClose} aria-hidden="true" />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto" role="dialog" aria-modal="true">
        <div className="w-full max-w-xl bg-white border border-[#D7F2E0] rounded-2xl shadow-2xl my-4">
          <div className="flex items-center justify-between px-6 py-5 border-b border-[#D7F2E0] bg-[#F4FBF6] rounded-t-2xl">
            <div>
              <h2 className="text-[#0B1F14] text-lg font-bold">{studentName}</h2>
              <p className="text-[#6B8479] text-sm">{periodLabel || 'Report Card'}</p>
            </div>
            <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-[#6B8479] hover:text-[#0B1F14] hover:bg-[#F4FBF6] transition-colors">
              <X size={18} />
            </button>
          </div>

          <div className="px-6 py-5 max-h-[70vh] overflow-y-auto">
            {isLoading && (
              <div className="flex items-center justify-center gap-2 py-10 text-[#6B8479]">
                <Loader2 size={18} className="animate-spin" /> Loading report card…
              </div>
            )}

            {!isLoading && error !== null && (
              <div className="flex items-start gap-3 bg-[#FEF2F2] border border-[#FCA5A5] rounded-xl px-4 py-3">
                <AlertCircle size={16} className="text-[#991B1B] flex-shrink-0 mt-0.5" />
                <p className="text-[#991B1B] text-sm">{error}</p>
              </div>
            )}

            {!isLoading && error === null && entries.length === 0 && (
              <p className="text-[#6B8479] text-base text-center py-10">
                No report card has been generated for this student yet this term.
              </p>
            )}

            {!isLoading && entries.length > 0 && (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-[#D7F2E0]">
                        {['Subject', 'Test', 'Exam', 'Other', 'Total', 'Grade'].map((h) => (
                          <th key={h} className="text-left px-3 py-2 text-[#3D5347] font-semibold text-xs uppercase tracking-wide">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {entries.map((e, i) => (
                        <tr key={e.subject_name} className={i % 2 === 0 ? 'bg-white' : 'bg-[#F4FBF6]'}>
                          <td className="px-3 py-2 text-[#0B1F14] font-medium">{e.subject_name}</td>
                          <td className="px-3 py-2 text-[#3D5347]">{e.ca_score ?? '—'}{e.ca_max !== null ? `/${e.ca_max}` : ''}</td>
                          <td className="px-3 py-2 text-[#3D5347]">{e.exam_score ?? '—'}{e.exam_max !== null ? `/${e.exam_max}` : ''}</td>
                          <td className="px-3 py-2 text-[#3D5347]">{e.other_score ?? '—'}{e.other_max !== null ? `/${e.other_max}` : ''}</td>
                          <td className="px-3 py-2 text-[#0B1F14] font-bold">
                            {e.is_pending ? (
                              <span className="text-[#92400E] text-xs font-semibold">Pending</span>
                            ) : (
                              e.total_score ?? '—'
                            )}
                          </td>
                          <td className="px-3 py-2">
                            {e.is_pending ? (
                              <span className="px-2 py-0.5 rounded-full bg-[#FFFBEB] border border-[#FCD34D] text-[#92400E] text-xs font-bold">
                                Pending
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full bg-[#E7FBEE] border border-[#86EFAC] text-[#15803D] text-xs font-bold">
                                {e.grade ?? '—'}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {summary !== null && (
                  <div className="mt-5 space-y-3 border-t border-[#D7F2E0] pt-4">
                    {(summary.attendance_present !== undefined || summary.attendance_absent !== undefined) && (
                      <p className="text-[#3D5347] text-sm">
                        <span className="font-semibold">Attendance:</span>{' '}
                        {summary.attendance_present ?? '—'} present · {summary.attendance_absent ?? '—'} absent
                      </p>
                    )}
                    {summary.class_teacher_comment && (
                      <p className="text-[#3D5347] text-sm"><span className="font-semibold">Class Teacher's comment:</span> {summary.class_teacher_comment}</p>
                    )}
                    {summary.principal_comment && (
                      <p className="text-[#3D5347] text-sm"><span className="font-semibold">Principal's comment:</span> {summary.principal_comment}</p>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
