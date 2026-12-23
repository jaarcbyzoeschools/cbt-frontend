// Load a class's entries; save one student.
import { useCallback, useEffect, useState } from 'react';
import axiosInstance from '../../api/axiosInstance';
import type { ClassSummaries, StudentSummary } from '../../types/reportComments';

const msg = (e: unknown, f: string): string => (e as { response?: { data?: { message?: string } } }).response?.data?.message ?? f;

/** params: {} for a class teacher; { class_id, branch_id } for admins. null = not ready yet. */
export function useClassSummaries(params: Record<string, string> | null) {
  const [data, setData]   = useState<ClassSummaries | null>(null);
  const [error, setError] = useState<string | null>(null);
  const key = params === null ? null : JSON.stringify(params);

  const load = useCallback(async (): Promise<void> => {
    if (key === null) return;
    setError(null);
    try {
      const r = await axiosInstance.get<ClassSummaries>('/api/report-cards/summaries', { params: JSON.parse(key) as Record<string, string> });
      setData(r.data);
    } catch (e: unknown) { setData(null); setError(msg(e, 'Could not load the class.')); }
  }, [key]);
  useEffect(() => { void load(); }, [load]);

  /** Returns an error message, or null when saved. */
  const save = async (studentId: number, body: Record<string, unknown>): Promise<string | null> => {
    if (data === null) return 'Not loaded.';
    try {
      const r = await axiosInstance.put<{ summary: Partial<StudentSummary> }>(`/api/report-cards/summaries/${studentId}`,
        { ...body, academic_session: data.period.academic_session, term: data.period.term });
      setData({ ...data, students: data.students.map((s) => (s.student_id === studentId ? { ...s, ...r.data.summary } : s)) });
      return null;
    } catch (e: unknown) { return msg(e, 'Could not save.'); }
  };

  return { data, error, save, reload: load };
}
