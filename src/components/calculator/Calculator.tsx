// ================================================================
//  The on-screen basic calculator: a small panel the candidate can
//  drag out of the way. While it is open, the number keys, + − * /,
//  Enter and Backspace go to the calculator; Esc closes it.
// ================================================================

import React, { useEffect, useRef, useState } from 'react';
import { useLatest } from '../../hooks/useLatest';
import { GripHorizontal, X } from 'lucide-react';
import { INITIAL, keyFor, press, type CalcKey, type CalcState } from './calcEngine';

type Btn = { label: string; key: CalcKey; kind?: 'op' | 'fn' | 'eq' };
const D = (d: string): Btn => ({ label: d, key: { t: 'digit', d } });
const ROWS: Btn[][] = [
  [{ label: 'C', key: { t: 'clear' }, kind: 'fn' }, { label: '⌫', key: { t: 'back' }, kind: 'fn' },
   { label: '%', key: { t: 'percent' }, kind: 'fn' }, { label: '√', key: { t: 'sqrt' }, kind: 'fn' }],
  [D('7'), D('8'), D('9'), { label: '÷', key: { t: 'op', op: '÷' }, kind: 'op' }],
  [D('4'), D('5'), D('6'), { label: '×', key: { t: 'op', op: '×' }, kind: 'op' }],
  [D('1'), D('2'), D('3'), { label: '−', key: { t: 'op', op: '-' }, kind: 'op' }],
  [{ label: '±', key: { t: 'negate' }, kind: 'fn' }, D('0'), { label: '.', key: { t: 'dot' } }, { label: '+', key: { t: 'op', op: '+' }, kind: 'op' }],
];
const tone = (k?: Btn['kind']): string =>
  k === 'op' ? 'bg-[#E0F2FE] text-[#075985] hover:bg-[#BAE6FD]'
  : k === 'fn' ? 'bg-[#F1F5F9] text-[#334155] hover:bg-[#E2E8F0]'
  : 'bg-white text-[#0F172A] hover:bg-[#F8FAFC] border border-[#E2E8F0]';

export function Calculator({ onClose }: { readonly onClose: () => void }): React.JSX.Element {
  const [state, setState] = useState<CalcState>(INITIAL);
  const [pos, setPos] = useState<{ x: number; y: number }>(() => ({
    x: Math.max(8, window.innerWidth - 300), y: Math.max(8, window.innerHeight - 470),
  }));
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const closeRef = useLatest(onClose);

  const hit = (k: CalcKey): void => setState((s) => press(s, k));

  useEffect((): (() => void) => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.key === 'Escape') { e.preventDefault(); closeRef.current(); return; }
      const k = keyFor(e);
      if (k !== null) { e.preventDefault(); e.stopPropagation(); hit(k); }
    };
    window.addEventListener('keydown', onKey, true);
    return (): void => { window.removeEventListener('keydown', onKey, true); };
  }, [closeRef]);

  const onDown = (e: React.PointerEvent): void => {
    drag.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent): void => {
    if (drag.current === null) return;
    setPos({
      x: Math.min(Math.max(0, e.clientX - drag.current.dx), window.innerWidth - 270),
      y: Math.min(Math.max(0, e.clientY - drag.current.dy), window.innerHeight - 120),
    });
  };

  return (
    <div role="dialog" aria-label="Calculator" style={{ left: pos.x, top: pos.y }}
      className="fixed z-40 w-[264px] select-none rounded-2xl border border-[#CBD5E1] bg-[#F8FAFC] shadow-2xl">
      <div onPointerDown={onDown} onPointerMove={onMove} onPointerUp={() => { drag.current = null; }}
        className="flex items-center gap-2 px-3 py-2 cursor-move touch-none text-[#475569]">
        <GripHorizontal size={16} /><span className="flex-1 text-sm font-semibold">Calculator</span>
        <button type="button" aria-label="Close calculator" onClick={onClose} onPointerDown={(e) => e.stopPropagation()}
          className="p-1 rounded-md hover:bg-[#E2E8F0]"><X size={16} /></button>
      </div>
      <div className="mx-3 mb-2 rounded-xl bg-[#0F172A] px-3 py-2 text-right">
        <p className="h-4 text-xs text-[#94A3B8] truncate">{state.history}</p>
        <p className="font-mono text-2xl font-bold text-white truncate" aria-live="polite">{state.display}</p>
      </div>
      <div className="grid grid-cols-4 gap-1.5 px-3">
        {ROWS.flat().map((b) => (
          <button key={b.label} type="button" onClick={() => hit(b.key)}
            className={`h-11 rounded-lg text-lg font-semibold transition-colors ${tone(b.kind)}`}>{b.label}</button>
        ))}
      </div>
      <div className="px-3 pt-1.5 pb-3">
        <button type="button" onClick={() => hit({ t: 'equals' })}
          className="h-11 w-full rounded-lg bg-[#0F172A] text-lg font-bold text-white hover:bg-[#1E293B]">=</button>
        <p className="pt-2 text-center text-[11px] text-[#64748B]">Keyboard works too · Esc closes</p>
      </div>
    </div>
  );
}
