'use client';

import { useEffect, useState } from 'react';

/** Cycles through words in place. All words are stacked in one grid cell so the line never jumps. */
export default function RotatingWord({ words }: { words: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (words.length < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % words.length), 2400);
    return () => clearInterval(t);
  }, [words.length]);
  return (
    <span className="rotator" aria-live="off">
      <span className="sr-only">{words[0]}</span>
      {words.map((w, k) => (
        <em key={w} aria-hidden="true" className={k === i ? 'on' : k === (i - 1 + words.length) % words.length ? 'out' : ''}>{w}</em>
      ))}
    </span>
  );
}
