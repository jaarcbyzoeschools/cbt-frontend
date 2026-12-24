// ================================================================
//  Back button: the page you were on before, inside the staff pages.
//  Keeps its own list of the pages visited in this tab (not the
//  login page, not other sites), so Back never leaves the system.
//  With nothing before (first page after sign-in, or a page opened
//  from a link), Back goes one level up instead (pageMap parent).
// ================================================================

import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useNavigationType } from 'react-router-dom';

interface Entry { readonly key: string; readonly path: string }
const STORE = 'cbt-staff-back';
const MAX = 50;

function load(owner: string): Entry[] {
  try {
    const raw = JSON.parse(sessionStorage.getItem(STORE) ?? 'null') as { owner: string; stack: Entry[] } | null;
    return raw && raw.owner === owner ? raw.stack : [];
  } catch { return []; }
}
function save(owner: string, stack: Entry[]): void {
  try { sessionStorage.setItem(STORE, JSON.stringify({ owner, stack: stack.slice(-MAX) })); } catch { /* storage off: Back still works for this page */ }
}

/**
 * owner: who is signed in (a new sign-in starts a fresh list).
 * fallback: page one level up, used when there is no earlier page.
 * Returns where Back goes and a go() that goes there.
 */
export function useBackStack(owner: string, fallback: string | null) {
  const location = useLocation();
  const navType = useNavigationType();
  const navigate = useNavigate();
  // Kept only across a page reload (same history entry). A fresh sign-in
  // or a link opened in a new visit starts a new list, so Back never
  // walks back to the sign-in page.
  const [stack, setStack] = useState<Entry[]>(() => {
    const saved = load(owner);
    return saved.some((e) => e.key === location.key) ? saved : [];
  });
  const here: Entry = { key: location.key, path: location.pathname + location.search };

  useEffect(() => {
    setStack((prev0) => {
      const prev = prev0;
      let next: Entry[];
      const at = prev.findIndex((e) => e.key === here.key);
      if (at >= 0) next = prev.slice(0, at + 1);                       // came back (our Back or the browser's)
      else if (navType === 'REPLACE' && prev.length > 0) next = [...prev.slice(0, -1), here];
      else if (prev.length > 0 && prev[prev.length - 1].path === here.path) next = [...prev.slice(0, -1), here];
      else next = [...prev, here];
      save(owner, next);
      return next;
    });
  }, [location.key]); // eslint-disable-line react-hooks/exhaustive-deps

  const before = stack.length >= 2 && stack[stack.length - 1].key === here.key ? stack[stack.length - 2] : null;
  const target = before?.path ?? fallback;

  const go = (): void => {
    if (before) navigate(-1);            // the real previous page: keeps the browser's history in step
    else if (fallback) navigate(fallback);
  };
  return { target, hasPrevious: before !== null, go };
}
