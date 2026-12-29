// ================================================================
//  CBT SYSTEM — STUDENT PIN INPUT FORMATTER & VALIDATOR
//  File    : src/utils/pinFormatter.ts
//
//  Student exam PINs (mirrors backend utils/studentPin.js):
//    — new PINs: 6 characters; older PINs: 5 characters
//    — letters A–Z and digits 0–9, case-insensitive on input
//  The login page logs in by itself after the 6th character; an
//  older 5-character PIN logs in with Enter or the Log in button.
// ================================================================

/** Length of new PINs (and the number of boxes on the login page). */
export const PIN_LENGTH = 6 as const;
/** Older PINs are this long and still work. */
export const OLD_PIN_LENGTH = 5 as const;

/** A PIN that may be sent to the server: 5 (old) or 6 (new) characters. */
export const PIN_PATTERN: RegExp = /^[A-Z0-9]{5,6}$/;

const INVALID_CHAR_PATTERN: RegExp = /[^A-Z0-9]/g;

/** Uppercase, letters and digits only, at most PIN_LENGTH long. */
export function sanitisePin(raw: string): string {
  return raw.toUpperCase().replace(INVALID_CHAR_PATTERN, '').slice(0, PIN_LENGTH);
}

/** 5 or 6 valid characters: can be sent. */
export function isValidPin(pin: string): boolean {
  return PIN_PATTERN.test(pin);
}

/** All 6 boxes filled: log in straight away. */
export function isCompletePin(pin: string): boolean {
  return pin.length === PIN_LENGTH && PIN_PATTERN.test(pin);
}

/** Pads to PIN_LENGTH with the placeholder: 'AB3' -> 'AB3___'. */
export function formatPinDisplay(pin: string, placeholder: string = '_'): string {
  return sanitisePin(pin).padEnd(PIN_LENGTH, placeholder);
}

/** Exactly PIN_LENGTH entries, '' for empty boxes. */
export function pinToCharArray(pin: string): string[] {
  const chars = sanitisePin(pin).split('');
  while (chars.length < PIN_LENGTH) chars.push('');
  return chars;
}

/** Hides all but the first two characters: 'ABC234' -> 'AB****', 'ADA01' -> 'AD***'. */
export function maskPin(pin: string): string {
  const p = String(pin ?? '').trim().toUpperCase();
  if (p.length < OLD_PIN_LENGTH) return formatPinDisplay(p);
  return p.slice(0, 2) + '*'.repeat(p.length - 2);
}
