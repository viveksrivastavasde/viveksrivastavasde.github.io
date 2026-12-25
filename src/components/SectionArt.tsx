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

/** Small seeded generator, so server and client draw the same points. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

const QUERY = [1130, 190];
const CLUSTERS = [
  { x: 1140, y: 200, spread: 95, n: 40, fill: "#ff7a45" },
  { x: 160, y: 170, spread: 120, n: 44, fill: "#7dd3fc" },
  { x: 1230, y: 640, spread: 130, n: 44, fill: "#9a9ca6" },
  { x: 230, y: 700, spread: 140, n: 44, fill: "#b5f05a" },
];
const rand = seeded(42);
const POINTS = CLUSTERS.flatMap((c) =>
  Array.from({ length: c.n }, () => {
    const angle = rand() * Math.PI * 2;
    const r = Math.sqrt(-2 * Math.log(rand() || 0.01)) * c.spread * 0.6;
    return { x: Math.round(c.x + Math.cos(angle) * r), y: Math.round(c.y + Math.sin(angle) * r), fill: c.fill };
  }),
);
const NEAREST = [...POINTS].sort((a, b) => Math.hypot(a.x - QUERY[0], a.y - QUERY[1]) - Math.hypot(b.x - QUERY[0], b.y - QUERY[1])).slice(0, 6);

/** AI: an embedding space, with one query finding its six nearest neighbours. */
export function EmbeddingSpace() {
  return (
    <SectionArt>
      <svg viewBox="0 0 1400 900" preserveAspectRatio="xMidYMin slice" className="h-[900px] w-full opacity-60">
        {CLUSTERS.map((c) => (
          <path
            key={c.fill}
            d={POINTS.filter((p) => p.fill === c.fill).map((p) => `M${p.x} ${p.y}h0`).join("")}
            stroke={c.fill} strokeWidth="4" strokeLinecap="round" strokeOpacity="0.6"
          />
        ))}
        {NEAREST.map((p, i) => (
          <line key={i} x1={QUERY[0]} y1={QUERY[1]} x2={p.x} y2={p.y} stroke="#ff7a45" pathLength={1} className="route" style={{ animationDelay: `${i * 0.2}s` }} />
        ))}
        <circle cx={QUERY[0]} cy={QUERY[1]} r="7" fill="#fff" />
        <circle cx={QUERY[0]} cy={QUERY[1]} r="7" fill="none" stroke="#fff" className="ping" />
      </svg>
    </SectionArt>
  );
}

const SOURCE = ["EMP_NO", "Pay Dt", "GROSS$", "ded_401k", "Acct#", "Emp Name", "RTN", "HireDate"];
const TARGET = ["employee_id", "pay_date", "gross_pay", "deduction_amt", "account_no", "full_name", "routing_no", "hire_date"];

/** Experience: messy vendor payroll columns being mapped to a clean schema, in the space beside the heading. */
export function PayrollMapping() {
  return (
    <SectionArt className="hidden lg:block">
      <svg viewBox="0 0 560 270" className="absolute right-[max(2rem,calc(50%-34.5rem))] top-[88px] w-[500px] opacity-80" fontFamily="var(--font-mono)" fontSize="12">
        {SOURCE.map((s, i) => {
          const y0 = 18 + ((i * 3) % 8) * 33;
          const y1 = 18 + i * 33;
          const d = `M84 ${y0}C220 ${y0} 280 ${y1} 424 ${y1}`;
          return (
            <g key={s}>
              <text x="0" y={y0 + 4} fill="#7d808c">{s}</text>
              <path d={d} fill="none" stroke="#7dd3fc" strokeOpacity="0.25" />
              <path d={d} fill="none" stroke="#ff7a45" strokeWidth="2" strokeLinecap="round" pathLength={100} className="packet" style={{ animationDelay: `${i * -1.1}s` }} />
              <text x="434" y={y1 + 4} fill="#ff7a45" fillOpacity="0.9">{TARGET[i]}</text>
            </g>
          );
        })}
      </svg>
    </SectionArt>
  );
}

/** Work: a blueprint grid lit from above, so the screenshots stay the focus. */
export function Blueprint() {
  return (
    <SectionArt>
      <div className="blueprint h-full w-full" />
    </SectionArt>
  );
}
