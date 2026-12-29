// A batch's seats at this centre.
import { useCallback, useEffect, useState } from 'react';
import axiosInstance from '../../../../api/axiosInstance';
import type { SeatInfo } from '../../../../types/centres';

export function useSeats(batchId: number, refreshKey: unknown) {
  const [seats, setSeats] = useState<SeatInfo | null>(null);
  const load = useCallback(async (): Promise<void> => {
    try { setSeats((await axiosInstance.get<SeatInfo>(`/api/centres/batches/${batchId}/seats`)).data); }
    catch { setSeats(null); }
  }, [batchId]);
  useEffect(() => { void load(); }, [load, refreshKey]);
  return { seats, reload: load };
}
