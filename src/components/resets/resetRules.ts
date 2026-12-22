// When staff may reset: only after the attempt was submitted.
// Returns why the Reset button is off, or null when it is allowed.
// (The server checks the same rule.)

export type AttemptState = 'not_started' | 'in_progress' | 'locked' | 'submitted';

export function resetBlockedBecause(state: AttemptState): string | null {
  switch (state) {
    case 'not_started': return 'Not started: nothing to reset.';
    case 'in_progress': return 'Writing now. If they must start again, Submit their exam from the Live monitor first, then reset.';
    case 'locked'     : return 'Locked. Use the Live monitor to Unlock them or Submit their exam. You can reset after it is submitted.';
    case 'submitted'  : return null;
  }
}
