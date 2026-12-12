import React from 'react';

export interface GlitchSequencer {
  (text: string, className?: string): React.ReactElement;
  at: () => number;
}

/**
 * Recreates javii.es's exact per-character chromatic glitch reveal sequencer.
 * Each character receives a deterministic golden-ratio jittered entrance delay (--d),
 * a rotating oklch hue (--h), word-local index (--j), and local hover ripple index (--r).
 */
export function createGlitchSequencer({
  start = 120,
  step = 1.8,
  jitter = 30,
}: {
  start?: number;
  step?: number;
  jitter?: number;
} = {}): GlitchSequencer {
  let cursor = 0;

  const render = ((text: string, className?: string) => {
    const startIdx = cursor;
    let rippleIdx = 0;

    const words = text.split(/(\s+)/).map((token, tokenIdx) => {
      if (!token.trim()) return token;

      const chars = [...token].map((char, charIdx) => {
        const globalIdx = cursor++;
        const hash = (Math.imul(globalIdx + 1, 0x9e3779b1) >>> 0) / 0x100000000;
        const delayMs = Math.round(start + globalIdx * step + hash * jitter);
        const hueDeg = (11 * globalIdx) % 360;
        const r = rippleIdx++;

        return (
          <span
            key={`${charIdx}-${char}`}
            style={
              {
                '--d': `${delayMs}ms`,
                '--h': `${hueDeg}deg`,
                '--j': charIdx,
                '--r': r,
              } as React.CSSProperties
            }
          >
            {char}
          </span>
        );
      });

      return (
        <span key={tokenIdx} className="glitch-word">
          {chars}
        </span>
      );
    });

    const d0 = `${Math.round(start + startIdx * step)}ms`;

    return (
      <span className={className} style={{ '--d0': d0 } as React.CSSProperties}>
        <span className="sr-only select-none">{text}</span>
        <span aria-hidden="true" className="glitch-text">
          {words}
        </span>
      </span>
    );
  }) as GlitchSequencer;

  render.at = () => Math.round(start + cursor * step);
  return render;
}
