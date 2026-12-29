// ================================================================
//  useLatest — a ref that always holds the newest value
//  File : src/hooks/useLatest.ts
//
//  For timers and key listeners set up once that must call the
//  newest callback (or read the newest answers). The ref is updated
//  right after each redraw, before any timer or click can run, so
//  it never lags behind — and it is never written while drawing,
//  which React does not allow.
// ================================================================

import { useLayoutEffect, useRef } from 'react';
import type { MutableRefObject } from 'react';

export function useLatest<T>(value: T): MutableRefObject<T> {
  const ref = useRef<T>(value);
  useLayoutEffect((): void => { ref.current = value; });
  return ref;
}
