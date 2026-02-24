'use client';
import { useMemo } from 'react';

export function Waveform({ rms, silent }: { rms: number; silent: boolean }) {
  const bars = useMemo(() => Array.from({ length: 24 }, (_, i) => {
    const amp = silent ? 3 : Math.max(3, Math.min(36, rms * 800 + (i % 5) * 2));
    return amp;
  }), [rms, silent]);
  return <div className="flex h-12 items-end gap-1">{bars.map((h, i) => <div key={i} className="w-1 rounded bg-cyan-400" style={{ height: h }} />)}</div>;
}
