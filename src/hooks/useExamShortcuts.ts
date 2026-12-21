// ================================================================
//  JAMB-style keyboard shortcuts for the exam rooms
//    A B C D  choose an option      N  next question
//    P        previous question     S  submit (asks to confirm)
//    F        flag / unflag         1–4  switch subject (mock)
//  Ignored while typing in a box or holding Ctrl / Alt / ⌘.
// ================================================================

import { useEffect, useRef } from 'react';
import type { AnswerOption } from '../types/exam';

export interface ExamShortcutHandlers {
  readonly onOption : (label: AnswerOption) => void;
  readonly onNext   : () => void;
  readonly onPrev   : () => void;
  readonly onSubmit : () => void;
  readonly onFlag?  : () => void;
  readonly onSubject?: (index: number) => void;
}

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

export function useExamShortcuts(enabled: boolean, handlers: ExamShortcutHandlers): void {
  // Latest handlers without re-adding the listener on every render.
  const ref = useRef<ExamShortcutHandlers>(handlers);
  ref.current = handlers;

  useEffect((): (() => void) => {
    if (!enabled) return (): void => { /* off */ };
    const onKey = (e: KeyboardEvent): void => {
      if (e.ctrlKey || e.altKey || e.metaKey || e.repeat || isTyping(e.target)) return;
      const k = e.key.toLowerCase();
      const h = ref.current;
      let handled = true;
      if (k === 'a' || k === 'b' || k === 'c' || k === 'd') h.onOption(k.toUpperCase() as AnswerOption);
      else if (k === 'n' || e.key === 'ArrowRight') h.onNext();
      else if (k === 'p' || e.key === 'ArrowLeft') h.onPrev();
      else if (k === 's') h.onSubmit();
      else if (k === 'f' && h.onFlag) h.onFlag();
      else if (/^[1-9]$/.test(k) && h.onSubject) h.onSubject(Number(k) - 1);
      else handled = false;
      if (handled) e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return (): void => { window.removeEventListener('keydown', onKey); };
  }, [enabled]);
}

/** Y = yes, N / Esc = no — for the "submit now?" dialog. */
export function useConfirmKeys(active: boolean, onYes: () => void, onNo: () => void): void {
  const ref = useRef({ onYes, onNo });
  ref.current = { onYes, onNo };
  useEffect((): (() => void) => {
    if (!active) return (): void => { /* off */ };
    const onKey = (e: KeyboardEvent): void => {
      if (e.ctrlKey || e.altKey || e.metaKey || e.repeat) return;
      const k = e.key.toLowerCase();
      if (k === 'y') { e.preventDefault(); ref.current.onYes(); }
      else if (k === 'n' || e.key === 'Escape') { e.preventDefault(); ref.current.onNo(); }
    };
    window.addEventListener('keydown', onKey);
    return (): void => { window.removeEventListener('keydown', onKey); };
  }, [active]);
}
