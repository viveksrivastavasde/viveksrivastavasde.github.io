/**
 * Full-width artwork behind a section, drawn from the work the section describes.
 * Decorative only: hidden from assistive tech, drifts slightly on scroll (CSS only)
 * and skipped by the browser entirely while off screen.
 */
export function SectionArt({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div aria-hidden="true" className="section-art">
      <div className={`section-art-drift ${className}`}>{children}</div>
    </div>
  );
}

/** Positions on /art/world.svg (1200 × 463). */
const HOME = [894, 225];
const TARGETS: [number, number][] = [
  [240, 126], // US
  [557, 79], // UK
  [578, 75], // Netherlands
  [583, 87], // Luxembourg
  [594, 97], // Switzerland
  [615, 75], // Germany
  [794, 192], // UAE
];

/** Contact: routes from India to the places I am open to working in. */
export function RelocationMap() {
  return (
    <SectionArt className="flex items-start justify-center">
      <div className="relative aspect-[1200/463] w-full min-w-[900px] max-w-[1500px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/world.svg" alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full opacity-35" />
        <svg viewBox="0 0 1200 463" className="absolute inset-0 h-full w-full" fill="none">
          {TARGETS.map(([x, y], i) => (
            <g key={i}>
              <path
                d={`M${HOME[0]} ${HOME[1]}Q${(HOME[0] + x) / 2} ${Math.min(HOME[1], y) - Math.abs(HOME[0] - x) * 0.16} ${x} ${y}`}
                stroke="#ff7a45" strokeOpacity="0.55" strokeWidth="1.2" pathLength={1} className="route" style={{ animationDelay: `${i * 0.35}s` }}
              />
              <circle cx={x} cy={y} r="3" fill="#ff7a45" />
            </g>
          ))}
          <circle cx={HOME[0]} cy={HOME[1]} r="4" fill="#b5f05a" />
          <circle cx={HOME[0]} cy={HOME[1]} r="4" stroke="#b5f05a" className="ping" />
        </svg>
      </div>
    </SectionArt>
  );
}
