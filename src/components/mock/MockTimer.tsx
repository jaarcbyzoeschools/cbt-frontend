// Countdown for the shared mock clock. Counts with the PC stopwatch from the
// server's last reading, so a wrong date/time on the PC has no effect.
import React, { useEffect, useRef, useState } from 'react';
import { Clock } from 'lucide-react';
import type { MockTimeSync } from '../../types/mock';

interface Props {
  readonly timeSync: MockTimeSync | null;
  readonly onExpire: () => void;
}

export function formatClock(total: number): string {
  const t = Math.max(0, Math.floor(total));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = t % 60;
  const two = (n: number): string => String(n).padStart(2, '0');
  return `${two(h)}:${two(m)}:${two(s)}`;
}

export function MockTimer({ timeSync, onExpire }: Props): React.JSX.Element {
  const [left, setLeft] = useState<number | null>(null);
  const firedRef = useRef<boolean>(false);
  const expireRef = useRef<() => void>(onExpire);
  expireRef.current = onExpire;

  useEffect((): (() => void) => {
    if (timeSync === null) return (): void => { /* wait for the server */ };
    const tick = (): void => {
      const remaining = Math.max(0, timeSync.seconds - (performance.now() - timeSync.at) / 1000);
      setLeft(remaining);
      if (remaining <= 0 && !firedRef.current) {
        firedRef.current = true;
        expireRef.current();
      }
    };
    tick();
    const id = window.setInterval(tick, 500);
    return (): void => { window.clearInterval(id); };
  }, [timeSync]);

  const urgent = left !== null && left <= 300;
  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border font-mono text-lg font-bold tabular-nums
      ${urgent ? 'bg-[#FEF2F2] border-[#FCA5A5] text-[#991B1B]' : 'bg-white border-[#D7F2E0] text-[#0B1F14]'}`}
      aria-label="Time left">
      <Clock size={16} />
      {left === null ? '--:--:--' : formatClock(left)}
    </div>
  );
}
