"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

/**
 * Animated, interactive architecture diagram. Nodes are laid out in a snake; a
 * packet travels the path and hovering a node highlights it. Phones get a
 * two-column version, because the wide one shrinks its labels to about 5px there.
 */
export function ArchitectureDiagram({ nodes, accent = "#ff7a45" }: { nodes: string[]; accent?: string }) {
  return (
    <>
      <Snake nodes={nodes} accent={accent} cols={2} width={300} rowGap={62} className="sm:hidden" />
      <Snake nodes={nodes} accent={accent} cols={Math.ceil(nodes.length / 2)} width={640} rowGap={100} className="hidden sm:block" />
    </>
  );
}

type SnakeProps = { nodes: string[]; accent: string; cols: number; width: number; rowGap: number; className: string };

function Snake({ nodes, accent, cols, width: W, rowGap, className }: SnakeProps) {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);
  // Only animate while on screen: SVG dash/motion animations run on the main thread.
  const ref = useRef<SVGSVGElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const animate = inView && !reduce;
  const rows = Math.ceil(nodes.length / cols);
  const H = 55 + (rows - 1) * rowGap + 31;
  const padX = 74;
  const gap = cols > 1 ? (W - padX * 2) / (cols - 1) : 0;
  const pts = nodes.map((_, i) => {
    const row = Math.floor(i / cols);
    const col = row % 2 ? cols - 1 - (i % cols) : i % cols;
    return { x: padX + col * gap, y: 55 + row * rowGap };
  });
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p.x},${p.y}`).join(" ");

  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} className={`h-auto w-full ${className}`} role="img" aria-label={`Architecture: ${nodes.join(" → ")}`}>
      <path d={d} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" />
      <path
        d={d}
        fill="none"
        stroke={accent}
        strokeOpacity="0.7"
        strokeWidth="1.5"
        strokeDasharray="4 8"
        style={animate ? { animation: "flow 1.6s linear infinite" } : undefined}
      />
      {animate && (
        <circle r="4" fill={accent}>
          <animateMotion dur={`${nodes.length * 0.9}s`} repeatCount="indefinite" path={d} />
        </circle>
      )}
      {pts.map((p, i) => {
        const on = hover === i;
        const w = Math.min(136, Math.max(84, nodes[i].length * 7.2 + 30));
        return (
          <g
            key={nodes[i]}
            className="arch-node"
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            style={{ animationDelay: `${i * 0.08}s` }}
          >
            <rect
              x={p.x - w / 2}
              y={p.y - 19}
              width={w}
              height={38}
              rx={10}
              fill={on ? accent : "#121216"}
              fillOpacity={on ? 0.14 : 1}
              stroke={on ? accent : "rgba(255,255,255,0.14)"}
            />
            <text x={p.x - w / 2 + 10} y={p.y - 24} fontSize="9" fill="var(--color-faint)" fontFamily="var(--font-mono)">
              {String(i + 1).padStart(2, "0")}
            </text>
            <text
              x={p.x}
              y={p.y + 4}
              textAnchor="middle"
              fontSize="11.5"
              fill={on ? "#fff" : "#cfd0d6"}
              fontFamily="var(--font-sans)"
            >
              {nodes[i]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
