// ================================================================
//  Basic calculator logic (like a simple desk calculator, and like
//  JAMB's): + − × ÷, %, √, ±, decimal point, C, backspace, =.
//  Works left to right as keys are pressed (no BODMAS), e.g.
//  2 + 3 × 4 = 20. Pure functions — no React.
// ================================================================

export type CalcOp = '+' | '-' | '×' | '÷';
export type CalcKey =
  | { readonly t: 'digit'; readonly d: string }   // '0'..'9'
  | { readonly t: 'dot' }
  | { readonly t: 'op'; readonly op: CalcOp }
  | { readonly t: 'equals' }
  | { readonly t: 'clear' }
  | { readonly t: 'back' }
  | { readonly t: 'sqrt' }
  | { readonly t: 'percent' }
  | { readonly t: 'negate' };

export interface CalcState {
  readonly display : string;        // what the screen shows
  readonly acc     : number | null; // running total
  readonly op      : CalcOp | null; // waiting operation
  readonly fresh   : boolean;       // next digit starts a new number
  readonly error   : boolean;
  readonly history : string;        // small line above, e.g. "12 ×"
}

export const INITIAL: CalcState = { display: '0', acc: null, op: null, fresh: true, error: false, history: '' };
const MAX_DIGITS = 12;

export function format(n: number): string {
  if (!Number.isFinite(n)) return 'Error';
  if (n === 0) return '0';
  const abs = Math.abs(n);
  if (abs >= 1e12 || abs < 1e-9) return n.toExponential(6).replace(/\.?0+e/, 'e');
  const s = parseFloat(n.toPrecision(MAX_DIGITS)).toString();
  return s.length > 14 ? parseFloat(n.toPrecision(10)).toString() : s;
}

function apply(a: number, op: CalcOp, b: number): number {
  switch (op) {
    case '+': return a + b;
    case '-': return a - b;
    case '×': return a * b;
    case '÷': return b === 0 ? NaN : a / b;
  }
}

const value = (s: CalcState): number => Number(s.display);
const fail = (): CalcState => ({ ...INITIAL, display: 'Error', error: true });
const show = (s: CalcState, n: number, extra: Partial<CalcState> = {}): CalcState =>
  Number.isFinite(n) ? { ...s, display: format(n), fresh: true, ...extra } : fail();

export function press(s: CalcState, k: CalcKey): CalcState {
  if (s.error && k.t !== 'clear') s = INITIAL;
  switch (k.t) {
    case 'clear': return INITIAL;
    case 'digit': {
      if (s.fresh) return { ...s, display: k.d, fresh: false };
      if (s.display.replace(/[-.]/g, '').length >= MAX_DIGITS) return s;
      return { ...s, display: s.display === '0' ? k.d : s.display + k.d };
    }
    case 'dot': {
      if (s.fresh) return { ...s, display: '0.', fresh: false };
      return s.display.includes('.') ? s : { ...s, display: s.display + '.' };
    }
    case 'back': {
      if (s.fresh) return s;
      const d = s.display.slice(0, -1);
      return { ...s, display: d === '' || d === '-' ? '0' : d };
    }
    case 'negate': return s.display === '0' ? s : { ...s, display: s.display.startsWith('-') ? s.display.slice(1) : '-' + s.display };
    case 'sqrt': {
      const v = value(s);
      return v < 0 ? fail() : show(s, Math.sqrt(v));
    }
    case 'percent': {
      // 200 + 10 % → 10 % of 200 = 20;  on its own: 10 % → 0.1
      const v = value(s);
      const n = s.acc !== null && (s.op === '+' || s.op === '-') ? (s.acc * v) / 100 : v / 100;
      return show(s, n);
    }
    case 'op': {
      if (s.op !== null && !s.fresh && s.acc !== null) {
        const n = apply(s.acc, s.op, value(s));
        return Number.isFinite(n) ? { ...s, acc: n, op: k.op, display: format(n), fresh: true, history: `${format(n)} ${k.op}` } : fail();
      }
      // Pressing a second operator just changes it.
      const acc = s.op !== null && s.fresh && s.acc !== null ? s.acc : value(s);
      return { ...s, acc, op: k.op, fresh: true, history: `${format(acc)} ${k.op}` };
    }
    case 'equals': {
      if (s.op === null || s.acc === null) return { ...s, fresh: true };
      const b = value(s);
      const n = apply(s.acc, s.op, b);
      return Number.isFinite(n)
        ? { ...INITIAL, display: format(n), history: `${format(s.acc)} ${s.op} ${format(b)} =` }
        : fail();
    }
  }
}

/** Maps a keyboard key to a calculator key, or null. */
export function keyFor(e: { key: string }): CalcKey | null {
  const k = e.key;
  if (/^[0-9]$/.test(k)) return { t: 'digit', d: k };
  if (k === '.' || k === ',') return { t: 'dot' };
  if (k === '+') return { t: 'op', op: '+' };
  if (k === '-') return { t: 'op', op: '-' };
  if (k === '*' || k === 'x' || k === 'X') return { t: 'op', op: '×' };
  if (k === '/') return { t: 'op', op: '÷' };
  if (k === 'Enter' || k === '=') return { t: 'equals' };
  if (k === 'Backspace') return { t: 'back' };
  if (k === 'Delete' || k === 'c' || k === 'C') return { t: 'clear' };
  if (k === '%') return { t: 'percent' };
  return null;
}
