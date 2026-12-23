// Pictures for the preview come from the files the user picked (not
// yet on the server): one object URL per file, freed on close.
import { useEffect, useMemo } from 'react';

export type PictureSrc = (name: string | null | undefined, url?: string | null) => string | null;

export function usePictureUrls(files: readonly File[]): PictureSrc {
  const map = useMemo(() => {
    const m = new Map<string, string>();
    for (const f of files) m.set(f.name.split(/[\\/]/).pop()!.toLowerCase(), URL.createObjectURL(f));
    return m;
  }, [files]);
  useEffect(() => () => { for (const u of map.values()) URL.revokeObjectURL(u); }, [map]);
  return (name, url) => url ?? (name ? map.get(name.toLowerCase()) ?? null : null);
}
