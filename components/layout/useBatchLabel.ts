// Course and batch name for the training batch page (top bar).
import { useEffect, useState } from 'react';
import axiosInstance from '../../src/api/axiosInstance';

export function useBatchLabel(batchId: number | null): { course: string; batch: string } | null {
  const [label, setLabel] = useState<{ id: number; course: string; batch: string } | null>(null);
  useEffect(() => {
    if (batchId === null || label?.id === batchId) return;
    let live = true;
    void axiosInstance.get<{ batch: { name: string; course_name: string } }>(`/api/training/batches/${batchId}`)
      .then((r) => { if (live) setLabel({ id: batchId, course: r.data.batch.course_name, batch: r.data.batch.name }); })
      .catch(() => { /* informational only */ });
    return () => { live = false; };
  }, [batchId]); // eslint-disable-line react-hooks/exhaustive-deps
  return batchId !== null && label?.id === batchId ? { course: label.course, batch: label.batch } : null;
}
