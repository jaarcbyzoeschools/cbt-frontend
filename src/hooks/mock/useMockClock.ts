// ================================================================
//  File : src/hooks/mock/useMockClock.ts
//  The ONE shared clock for all four subjects.
//
//  Holds the server's latest "seconds left" reading and the moment
//  it arrived (PC stopwatch, not the PC's date), then re-asks the
//  server every minute and whenever the candidate returns to the tab.
// ================================================================

import { useCallback, useEffect, useRef, useState } from 'react';
import axiosInstance from '../../api/axiosInstance';
import type { MockTimeSync } from '../../types/mock';
import { secondsOf, statusOf } from '../../utils/mockHttp';
import { TIME_RESYNC_MS } from './mockConstants';

export interface MockClock {
  readonly timeSync : MockTimeSync | null;
  readonly applySeconds: (seconds: number | null) => void;
}

export function useMockClock(active: boolean): MockClock {
  const [timeSync, setTimeSync] = useState<MockTimeSync | null>(null);
  const stoppedRef = useRef<boolean>(false);

  const applySeconds = useCallback((seconds: number | null): void => {
    if (seconds === null) return;
    setTimeSync({ seconds, at: performance.now() });
  }, []);

  const resync = useCallback(async (): Promise<void> => {
    if (!active || stoppedRef.current) return;
    try {
      const res = await axiosInstance.get<unknown>('/api/mock/session/time');
      applySeconds(secondsOf(res.data));
    } catch (thrown: unknown) {
      if (statusOf(thrown) === 404) stoppedRef.current = true;
    }
  }, [active, applySeconds]);

  useEffect((): (() => void) => {
    const id = window.setInterval((): void => { void resync(); }, TIME_RESYNC_MS);
    const onVisible = (): void => { if (document.visibilityState === 'visible') void resync(); };
    document.addEventListener('visibilitychange', onVisible);
    return (): void => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [resync]);

  return { timeSync, applySeconds };
}
