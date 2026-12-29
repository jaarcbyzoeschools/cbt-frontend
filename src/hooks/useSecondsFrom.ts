// ================================================================
//  useSecondsFrom — seconds left from a server time check, ticking
//  File : src/hooks/useSecondsFrom.ts
//
//  sync: { seconds, at } — `seconds` left at `performance.now()`
//  time `at`. Returns the seconds left now, updated every second
//  (null until the first tick or when there is no sync). The clock
//  is read in a timer, never while drawing.
// ================================================================

import { useEffect, useState } from 'react';
import type { MockTimeSync } from '../types/mock';

export function useSecondsFrom(sync: MockTimeSync | null): number | null {
  const [left, setLeft] = useState<number | null>(null);
  useEffect((): (() => void) => {
    if (sync === null) return (): void => { /* nothing to tick */ };
    const tick = (): void => setLeft(Math.max(0, sync.seconds - (performance.now() - sync.at) / 1000));
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 1000);
    return (): void => { window.clearTimeout(first); window.clearInterval(id); };
  }, [sync]);
  return sync === null ? null : left;
}
