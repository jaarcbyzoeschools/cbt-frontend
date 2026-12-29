// ================================================================
//  CBT SYSTEM — GUIDED TOUR
//  File : src/components/tour/GuidedTour.tsx
//
//  Darkens the screen except one part (found by its data-tour="…"
//  name) and shows a short note beside it, step by step.
//  Steps whose part isn't on the screen are skipped; a step with no
//  target is shown in the middle.
//  Keys: → or Enter next, ← back, Esc close.
// ================================================================

import React, { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { X } from 'lucide-react';

export interface TourStep {
  readonly target?: string;      // data-tour name
  readonly title  : string;
  readonly text   : string;
}

interface Props {
  readonly steps  : readonly TourStep[];
  readonly onClose: () => void;
}

interface Box { top: number; left: number; width: number; height: number }

const PAD = 8;
const CARD_W = 340;
const find = (name: string): HTMLElement | null => document.querySelector<HTMLElement>(`[data-tour="${name}"]`);

export function GuidedTour({ steps, onClose }: Props): React.JSX.Element | null {
  // Only steps whose part is on the screen (looked up once the screen has drawn).
  const [shown, setShown] = useState<TourStep[]>([]);
  useEffect((): (() => void) => {
    const id = requestAnimationFrame((): void => {
      setShown(steps.filter((s) => s.target === undefined || find(s.target) !== null));
    });
    return (): void => { cancelAnimationFrame(id); };
  }, [steps]);
  const [i, setI] = useState<number>(0);
  const [box, setBox] = useState<Box | null>(null);
  const step = shown[i] ?? null;
  const last = i >= shown.length - 1;

  const measure = useCallback((): void => {
    const el = step?.target !== undefined ? find(step.target) : null;
    if (el === null) { setBox(null); return; }
    const r = el.getBoundingClientRect();
    setBox({ top: r.top - PAD, left: r.left - PAD, width: r.width + PAD * 2, height: r.height + PAD * 2 });
  }, [step]);

  useLayoutEffect((): (() => void) => {
    const el = step?.target !== undefined ? find(step.target) : null;
    el?.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior });
    const id = requestAnimationFrame(measure);
    return (): void => { cancelAnimationFrame(id); };
  }, [step, measure]);

  useEffect((): (() => void) => {
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return (): void => { window.removeEventListener('resize', measure); window.removeEventListener('scroll', measure, true); };
  }, [measure]);

  const next = useCallback((): void => { if (last) onClose(); else setI((n) => n + 1); }, [last, onClose]);
  const back = useCallback((): void => setI((n) => Math.max(0, n - 1)), []);

  useEffect((): (() => void) => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); next(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); back(); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(); }
      else e.stopPropagation();          // no exam shortcuts while the tour is on
    };
    window.addEventListener('keydown', onKey, true);
    return (): void => { window.removeEventListener('keydown', onKey, true); };
  }, [next, back, onClose]);

  if (step === null) return null;

  // The note goes below the part if there is room, else above; centred when there is no part.
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  let cardStyle: React.CSSProperties;
  if (box === null) {
    cardStyle = { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' };
  } else {
    const left = Math.min(Math.max(12, box.left + box.width / 2 - CARD_W / 2), vw - CARD_W - 12);
    const below = box.top + box.height + 12;
    cardStyle = below + 200 < vh
      ? { top: below, left }
      : { top: Math.max(12, box.top - 12), left, transform: 'translateY(-100%)' };
  }

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Guided tour">
      {box === null
        ? <div className="absolute inset-0 bg-black/55" />
        : <div className="absolute rounded-xl ring-4 ring-[#4AE17A] transition-all duration-200 pointer-events-none"
            style={{ ...box, boxShadow: '0 0 0 9999px rgba(0,0,0,0.55)' }} />}
      <div className="absolute bg-white rounded-2xl shadow-2xl p-5 space-y-3" style={{ width: CARD_W, maxWidth: 'calc(100vw - 24px)', ...cardStyle }}>
        <div className="flex items-start gap-3">
          <p className="flex-1 text-[#0B1F14] text-lg font-bold leading-snug">{step.title}</p>
          <button type="button" onClick={onClose} aria-label="Close the tour"
            className="p-1 rounded-lg text-[#6B8479] hover:bg-[#F4FBF6]"><X size={18} /></button>
        </div>
        <p className="text-[#3D5347] text-base leading-relaxed">{step.text}</p>
        <div className="flex items-center gap-2 pt-1">
          <span className="text-sm text-[#6B8479] tabular-nums flex-1">{i + 1} of {shown.length}</span>
          {i > 0 && (
            <button type="button" onClick={back}
              className="px-3 py-2 rounded-xl border border-[#D7F2E0] text-[#3D5347] font-semibold hover:bg-[#F4FBF6]">Back</button>
          )}
          <button type="button" onClick={next} autoFocus
            className="px-4 py-2 rounded-xl bg-[#4AE17A] text-[#0B1F14] font-bold hover:bg-[#22B85C]">
            {last ? 'Start practising' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
}
