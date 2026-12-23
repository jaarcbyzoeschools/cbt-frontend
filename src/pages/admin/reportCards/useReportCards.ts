// Active term, branch and every class's report card progress.
import { useCallback, useEffect, useState } from 'react';
import axiosInstance from '../../../api/axiosInstance';
import { useAuth } from '../../../context/AuthContext';
import { useBranchContext } from '../../../../components/layout/StaffSidebar';
import type { ActivePeriod } from '../../../types/exam';
import type { ClassOverview } from '../../../types/reportCards';

export const apiMsg = (e: unknown, f: string): string =>
  (e as { response?: { data?: { message?: string } } }).response?.data?.message ?? f;

export function useReportCards() {
  const { staffUser, role } = useAuth();
  const activeBranch = useBranchContext();
  const branchId: number | null = role === 'super_admin' ? (activeBranch?.id ?? null) : (staffUser?.branch_id ?? null);
  const [period, setPeriod]   = useState<ActivePeriod | null>(null);
  const [classes, setClasses] = useState<ClassOverview[] | null>(null);
  const [error, setError]     = useState<string | null>(null);

  useEffect(() => {
    void axiosInstance.get<ActivePeriod>('/api/settings/active-period')
      .then((r) => setPeriod(r.data)).catch(() => setError('Could not load the active term.'));
  }, []);

  const reload = useCallback(async (): Promise<void> => {
    if (!period || branchId === null) return;
    try {
      const r = await axiosInstance.get<{ classes: ClassOverview[] }>('/api/admin/report-cards/overview', {
        params: { academic_session: period.active_session, term: period.active_term, branch_id: branchId },
      });
      setClasses(r.data.classes); setError(null);
    } catch (e: unknown) { setError(apiMsg(e, 'Could not load the classes.')); }
  }, [period, branchId]);
  useEffect(() => { void reload(); }, [reload]);

  return { period, branchId, branchName: role === 'super_admin' ? activeBranch?.name ?? null : null, classes, error, reload };
}

/** Save a PDF response as a download. */
export function saveBlob(data: BlobPart, filename: string): void {
  const url = window.URL.createObjectURL(new Blob([data], { type: 'application/pdf' }));
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  window.URL.revokeObjectURL(url);
}
