// Pictures for the preview come from the files the user picked (not
// yet on the server): one object URL per file, freed on close.
//
// The URLs are freed a moment AFTER the window closes, and only if it
// really closed. In development React closes and reopens every window
// once on purpose (StrictMode); freeing them straight away broke every
// picture in the "Check file" preview there.
import { useEffect, useMemo, useRef } from 'react';

export type PictureSrc = (name: string | null | undefined, url?: string | null) => string | null;

export function usePictureUrls(files: readonly File[]): PictureSrc {
  const map = useMemo(() => {
    const m = new Map<string, string>();
    for (const f of files) m.set(f.name.split(/[\\/]/).pop()!.toLowerCase(), URL.createObjectURL(f));
    return m;
  }, [files]);

  const inUse = useRef<Map<string, string> | null>(null);
  useEffect(() => {
    inUse.current = map;
    return () => {
      inUse.current = null;
      window.setTimeout(() => {
        if (inUse.current === map) return;            // reopened straight away: still needed
        for (const u of map.values()) URL.revokeObjectURL(u);
      }, 0);
    };
  }, [map]);

  return (name, url) => url ?? (name ? map.get(name.toLowerCase()) ?? null : null);
}
