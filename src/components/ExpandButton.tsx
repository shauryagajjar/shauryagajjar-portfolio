import React from 'react';

interface ExpandButtonProps {
  lead: React.ReactNode;
  tail: React.ReactNode;
  onClick: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

const SLOTS: Array<
  | { kind: 'o' }
  | { kind: 'badge'; key: string; rotate: number; widthEm: number }
> = [
  { kind: 'o' },
  { kind: 'badge', key: 'trovio', rotate: 9, widthEm: 1.35 },
  { kind: 'o' },
  { kind: 'o' },
  { kind: 'badge', key: 'aura', rotate: -11, widthEm: 1.35 },
  { kind: 'o' },
  { kind: 'badge', key: 'lumen', rotate: 8, widthEm: 1.35 },
  { kind: 'o' },
];

function SlotGlyph({ kind }: { kind: string }) {
  if (kind === 'trovio') {
    return (
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5.5" fill="#742BFA" />
        <path
          d="M8.5 7.5h7v10l-3.5-2.6L8.5 17.5v-10Z"
          fill="#fafafa"
        />
      </svg>
    );
  }
  if (kind === 'aura') {
    return (
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5.5" fill="#1590ff" />
        <circle cx="9.2" cy="12" r="2.1" fill="#fafafa" />
        <circle cx="14.8" cy="12" r="2.1" fill="#fafafa" />
        <path d="M7.5 16.5h9" stroke="#fafafa" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5.5" fill="#04170c" stroke="#00ff66" strokeWidth="1.4" />
      <path d="M7.5 9.5l3 2.5-3 2.5" stroke="#00ff66" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="12.5" y1="14.5" x2="16.5" y2="14.5" stroke="#00ff66" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Recreates javii.es's signature expanding hover link ("I'm bo[o][sticker]o...red ->"),
 * adapted cleanly to Shaurya's identity ("Explore what I build ->" / "Curiou[o][icon]...s? ->")
 * that smoothly scrolls to the Projects showcase.
 */
export default function ExpandButton({ lead, tail, onClick }: ExpandButtonProps) {
  return (
    <a
      href="#projects"
      aria-label="Curious? Jump to projects"
      className="expand-cta"
      onClick={onClick}
    >
      {lead}
      <span aria-hidden="true">
        {SLOTS.map((slot, idx) =>
          slot.kind === 'o' ? (
            <span
              key={idx}
              className="expand-cta-o"
              style={{ '--k': idx } as React.CSSProperties}
            >
              o
            </span>
          ) : (
            <span
              key={slot.key}
              className="expand-cta-slot"
              style={
                {
                  '--k': idx,
                  '--w': `${slot.widthEm}em`,
                } as React.CSSProperties
              }
            >
              <span
                className="expand-cta-slot-inner"
                style={
                  {
                    '--r': `${slot.rotate}deg`,
                    '--t': '1.35em',
                  } as React.CSSProperties
                }
              >
                <SlotGlyph kind={slot.key} />
              </span>
            </span>
          )
        )}
      </span>
      {tail}
    </a>
  );
}
