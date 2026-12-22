// Small wrappers around the browser's full-screen API.
export const fullscreenSupported = (): boolean =>
  typeof document !== 'undefined' && typeof document.documentElement.requestFullscreen === 'function';

export const isFullscreen = (): boolean =>
  document.fullscreenElement !== null ||
  // Chrome kiosk mode / F11: the window already fills the screen.
  (window.innerHeight >= window.screen.height - 2 && window.innerWidth >= window.screen.width - 2);

export async function enterFullscreen(): Promise<void> {
  if (!fullscreenSupported() || document.fullscreenElement !== null) return;
  try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); }
  catch { /* refused (e.g. no click yet): the overlay asks again */ }
}
