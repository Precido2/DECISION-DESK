import type { ReactNode } from "react";

export function DeskMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <rect width="64" height="64" rx="16" fill="var(--dd-seal)" />
      <circle cx="32" cy="32" r="20" fill="none" stroke="#fff5e6" strokeWidth="3" strokeDasharray="2 4" />
      <path
        d="M32 16v30M20 22h24M20 22l-6 12h12zM44 22l-6 12h12zM24 46h16"
        fill="none"
        stroke="#fff5e6"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DeskWordmark() {
  return (
    <span className="dd-wordmark">
      <DeskMark size={26} />
      <span>
        Decision <b>Desk</b>
      </span>
    </span>
  );
}

/** Animated balance scale that tips as if weighing two options. */
export function DeskHeroArt() {
  return (
    <svg className="dd-heroart" viewBox="0 0 240 150" role="img" aria-label="A scale weighing two options">
      <circle cx="120" cy="78" r="64" className="dd-heroart__halo" />
      <path d="M120 24v92M92 116h56" className="dd-heroart__post" />
      <g className="dd-heroart__beam">
        <path d="M50 40h140" className="dd-heroart__post" />
        <g className="dd-heroart__pan dd-heroart__pan--l">
          <path d="M50 40l-20 40M50 40l20 40" className="dd-heroart__string" />
          <path d="M26 80h48a24 12 0 0 1-48 0z" fill="var(--dd-c2)" />
          <circle cx="50" cy="72" r="8" fill="var(--dd-c3)" />
        </g>
        <g className="dd-heroart__pan dd-heroart__pan--r">
          <path d="M190 40l-20 40M190 40l20 40" className="dd-heroart__string" />
          <path d="M166 80h48a24 12 0 0 1-48 0z" fill="var(--dd-seal)" />
          <rect x="182" y="64" width="16" height="16" rx="3" fill="var(--dd-c4)" />
        </g>
      </g>
      <circle cx="120" cy="24" r="7" fill="var(--dd-ink)" />
    </svg>
  );
}

const svg = (children: ReactNode) => (
  <svg viewBox="0 0 32 32" width="28" height="28" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {children}
  </svg>
);

export const ICONS = {
  laptop: svg(<><rect x="6" y="8" width="20" height="13" rx="2" stroke="currentColor" /><path d="M3 25h26" stroke="currentColor" /></>),
  home: svg(<><path d="M5 15L16 6l11 9" stroke="currentColor" /><path d="M8 14v12h16V14" stroke="currentColor" /><path d="M14 26v-7h4v7" stroke="currentColor" /></>),
  week: svg(<><rect x="5" y="7" width="22" height="19" rx="3" stroke="currentColor" /><path d="M5 13h22M11 4v5M21 4v5" stroke="currentColor" /><path d="M10 19h4M17 19h5" stroke="currentColor" /></>),
  job: svg(<><rect x="5" y="10" width="22" height="15" rx="3" stroke="currentColor" /><path d="M12 10V7h8v3M5 17h22" stroke="currentColor" /></>),
  phone: svg(<><rect x="9" y="4" width="14" height="24" rx="3" stroke="currentColor" /><path d="M14 24h4" stroke="currentColor" /></>),
};
