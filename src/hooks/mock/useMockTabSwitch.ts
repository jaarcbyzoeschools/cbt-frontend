// Counts how often the candidate leaves the exam tab and tells the server (fire and forget).
import { useEffect, useState } from 'react';
import axiosInstance from '../../api/axiosInstance';

export function useMockTabSwitch(active: boolean, initial: number): number {
  const [count, setCount] = useState<number>(initial);

  useEffect((): void => { setCount((c: number): number => Math.max(c, initial)); }, [initial]);

  useEffect((): (() => void) => {
    if (!active) return (): void => { /* nothing to undo */ };
    const onChange = (): void => {
      if (document.visibilityState !== 'hidden') return;
      setCount((c: number): number => c + 1);
      void axiosInstance.patch('/api/mock/session/tab-switch').catch((): void => { /* never block the exam */ });
    };
    document.addEventListener('visibilitychange', onChange);
    return (): void => { document.removeEventListener('visibilitychange', onChange); };
  }, [active]);

  return count;
}
