// ================================================================
//  Leaving the exam: detect, warn, record, lock.
//  File : src/hooks/integrity/useExamIntegrity.ts
//
//  - asks for full screen at the start (needs one click)
//  - tab / window hidden  → tells the server (counts; may LOCK)
//  - comes back           → tells the server (adds time away) and
//                           shows the red "you left" warning
//  - leaves full screen   → tells the server and shows a warning
//                           (recorded, never counts toward the lock)
//  - locked               → lock screen; checks every 5 s whether an
//                           invigilator unlocked or submitted it
//  The server is the judge: counts and the lock come from it.
// ================================================================

import { useCallback, useEffect, useRef, useState } from 'react';
import { useLatest } from '../useLatest';
import axiosInstance from '../../api/axiosInstance';
import type { IntegrityEndpoints, IntegrityOverlayKind, IntegrityState } from '../../types/integrity';
import { enterFullscreen, fullscreenSupported, isFullscreen } from './fullscreen';

const LOCK_POLL_MS = 5000;

const EMPTY: IntegrityState = {
  tab_switches: 0, switch_limit: 0, locked: false, away_seconds: 0, fullscreen_exits: 0,
  away_limit: 0, lock_reason: null, longest_away_seconds: 0,
};

function readState(data: unknown, prev: IntegrityState): IntegrityState {
  if (data === null || typeof data !== 'object') return prev;
  const d = data as Partial<IntegrityState>;
  return {
    tab_switches    : typeof d.tab_switches === 'number' ? d.tab_switches : prev.tab_switches,
    switch_limit    : typeof d.switch_limit === 'number' ? d.switch_limit : prev.switch_limit,
    locked          : typeof d.locked === 'boolean' ? d.locked : prev.locked,
    away_seconds    : typeof d.away_seconds === 'number' ? d.away_seconds : prev.away_seconds,
    fullscreen_exits: typeof d.fullscreen_exits === 'number' ? d.fullscreen_exits : prev.fullscreen_exits,
    away_limit      : typeof d.away_limit === 'number' ? d.away_limit : prev.away_limit,
    lock_reason     : d.lock_reason === 'away' || d.lock_reason === 'switches' ? d.lock_reason
                    : d.locked === false ? null : prev.lock_reason,
    longest_away_seconds: typeof d.longest_away_seconds === 'number' ? d.longest_away_seconds : prev.longest_away_seconds,
    status          : typeof d.status === 'string' ? d.status : prev.status,
  };
}

export interface ExamIntegrity {
  readonly state      : IntegrityState;
  readonly overlay    : IntegrityOverlayKind;
  readonly lastAway   : number;            // seconds of the last trip away
  readonly dismiss    : () => void;        // "Return to the exam"
  readonly goFullscreen: () => void;       // "Return to full screen" / "Start"
}

interface Options {
  readonly active   : boolean;             // questions on screen, not submitted
  readonly endpoints: IntegrityEndpoints;
  readonly onSubmittedByStaff: () => void; // an invigilator submitted it
}

export function useExamIntegrity({ active, endpoints, onSubmittedByStaff }: Options): ExamIntegrity {
  const [state, setState]     = useState<IntegrityState>(EMPTY);
  const [overlay, setOverlay] = useState<IntegrityOverlayKind>(null);
  const [lastAway, setLastAway] = useState<number>(0);
  const leftAt   = useRef<number | null>(null);
  const stateRef = useLatest<IntegrityState>(state);
  const staffRef = useLatest(onSubmittedByStaff);

  const apply = useCallback((data: unknown): IntegrityState => {
    const next = readState(data, stateRef.current);
    stateRef.current = next;
    setState(next);
    if (next.status === 'submitted') staffRef.current();
    return next;
  }, [staffRef, stateRef]);

  const send = useCallback(async (url: string): Promise<IntegrityState | null> => {
    try { return apply((await axiosInstance.patch<unknown>(url)).data); }
    catch { return null; }   // never block the exam
  }, [apply]);

  // Initial state (a refresh may land on a locked exam) + full-screen prompt.
  useEffect((): void => {
    if (!active) return;
    void axiosInstance.get<unknown>(endpoints.state)
      .then((r) => {
        const s = apply(r.data);
        if (s.locked) setOverlay('locked');
        else if (fullscreenSupported() && !isFullscreen()) setOverlay('start');
      })
      .catch((): void => { /* keep going */ });
  }, [active, endpoints.state, apply]);

  // Leaving and coming back.
  useEffect((): (() => void) => {
    if (!active) return (): void => { /* off */ };
    const onVisibility = (): void => {
      if (document.visibilityState === 'hidden') {
        if (leftAt.current === null) leftAt.current = performance.now();
        void send(endpoints.leave).then((s) => { if (s?.locked) setOverlay('locked'); });
        return;
      }
      const away = leftAt.current === null ? 0 : Math.round((performance.now() - leftAt.current) / 1000);
      leftAt.current = null;
      setLastAway(away);
      void send(endpoints.back).then((s) => {
        setOverlay(s?.locked || stateRef.current.locked ? 'locked' : 'left');
      });
    };
    document.addEventListener('visibilitychange', onVisibility);
    return (): void => { document.removeEventListener('visibilitychange', onVisibility); };
  }, [active, endpoints.leave, endpoints.back, send, stateRef]);

  // Leaving full screen (Esc): warn and record, never counts.
  useEffect((): (() => void) => {
    if (!active || !fullscreenSupported()) return (): void => { /* off */ };
    const onChange = (): void => {
      if (document.fullscreenElement !== null) return;
      void send(endpoints.fullscreen);
      setOverlay((o) => (o === 'locked' || o === 'left' ? o : 'fullscreen'));
    };
    document.addEventListener('fullscreenchange', onChange);
    return (): void => { document.removeEventListener('fullscreenchange', onChange); };
  }, [active, endpoints.fullscreen, send]);

  // While locked: has an invigilator unlocked or submitted it?
  useEffect((): (() => void) => {
    if (!active || overlay !== 'locked') return (): void => { /* off */ };
    const id = window.setInterval((): void => {
      void axiosInstance.get<unknown>(endpoints.state)
        .then((r) => { const s = apply(r.data); if (!s.locked) setOverlay(isFullscreen() ? null : 'start'); })
        .catch((): void => { /* try again */ });
    }, LOCK_POLL_MS);
    return (): void => { window.clearInterval(id); };
  }, [active, overlay, endpoints.state, apply]);

  const dismiss = useCallback((): void => {
    setOverlay(stateRef.current.locked ? 'locked' : null);
    if (fullscreenSupported() && !isFullscreen()) void enterFullscreen();
  }, [stateRef]);

  const goFullscreen = useCallback((): void => {
    void enterFullscreen().then((): void => { setOverlay(stateRef.current.locked ? 'locked' : null); });
  }, [stateRef]);

  return { state, overlay: active ? overlay : null, lastAway, dismiss, goFullscreen };
}
