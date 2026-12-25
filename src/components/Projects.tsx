"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { projects, type Project } from "@/data/profile";
import Image from "next/image";
import { ArchitectureDiagram } from "./ArchitectureDiagram";
import { Section } from "./Section";
import { Blueprint } from "./SectionArt";
import { useLens } from "./ui";
import { SectionHeader } from "./Reveal";
import { ArrowUpRight, Close, GitHubIcon } from "./Icons";
import { track } from "./PostHog";

const filters = [
  { key: "all", label: "All" },
  { key: "ai", label: "AI / LLM" },
  { key: "platform", label: "Platforms" },
  { key: "frontend", label: "Frontend" },
] as const;

/** How many cards the "All" view shows before the visitor asks for more. */
const PREVIEW = 7;

export function Projects() {
  const { lens } = useLens();
  const [filter, setFilter] = useState<(typeof filters)[number]["key"]>("all");
  const [open, setOpen] = useState<Project | null>(null);
  const [showAll, setShowAll] = useState(false);
  const grid = useRef<HTMLDivElement>(null);

  // The button disappears once used, so move focus on to the first card it revealed.
  function revealAll() {
    setShowAll(true);
    requestAnimationFrame(() => (grid.current?.children[PREVIEW] as HTMLElement | undefined)?.focus({ preventScroll: true }));
  }

  // Fit for the chosen role and flagship status count equally; ties keep the order in profile.ts.
  const score = (p: Project) => Number(p.lens.includes(lens)) + Number(!!p.featured);
  const matching = projects
    .filter((p) => filter === "all" || p.category === filter)
    .sort((a, b) => score(b) - score(a));
  const list = filter === "all" && !showAll ? matching.slice(0, PREVIEW) : matching;
  const hidden = matching.length - list.length;

  return (
    <Section id="work" art={<Blueprint />}>
      <SectionHeader
        eyebrow="Selected work"
        title="Problems worth solving, with receipts."
        lede="Open any card for the problem, the architecture and what was hard about it."
      />
      <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter projects">
        {filters.map((f) => (
          <button
            key={f.key}
            aria-pressed={filter === f.key}
            onClick={() => setFilter(f.key)}
            className={`rounded-full px-4 py-1.5 text-sm transition-colors ${
              filter === f.key ? "bg-fg text-bg" : "border border-line text-muted hover:text-fg"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <motion.div ref={grid} layout className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* initial={false}: the first cards are in the HTML and must not wait for JavaScript to appear. */}
        <AnimatePresence mode="popLayout" initial={false}>
          {list.map((p, i) => (
            <motion.button
              layout
              key={p.slug}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.35, delay: i * 0.03 }}
              onClick={() => {
                setOpen(p);
                track("project_open", { slug: p.slug });
              }}
              className={`card card-hover group flex flex-col overflow-hidden text-left ${i === 0 && filter === "all" ? "sm:col-span-2 lg:col-span-3 lg:grid lg:grid-cols-[1.25fr_1fr]" : ""}`}
            >
              <Cover project={p} large={i === 0 && filter === "all"} />
              <div className="flex flex-1 flex-col p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-faint">
                    {p.live ? <span className="text-lime">● Live</span> : p.confidential ? "Client work" : p.github ? "Open source" : "Research"}
                  </p>
                  <h3 className={`font-semibold tracking-tight ${i === 0 && filter === "all" ? "text-xl sm:text-2xl" : "text-base"}`}>{p.title}</h3>
                  <p className="mt-1.5 text-sm text-muted">{p.tagline}</p>
                </div>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-muted transition group-hover:rotate-45 group-hover:border-ember/50 group-hover:text-ember">
                  <ArrowUpRight />
                </span>
              </div>
              <ul className="mt-4 flex flex-1 flex-wrap content-start gap-x-5 gap-y-1.5">
                {p.impact.slice(0, i === 0 && filter === "all" ? 3 : 2).map((m) => (
                  <li key={m} className="font-mono text-xs text-fg/80">
                    <span aria-hidden="true" className="text-ember">▲</span> {m}
                  </li>
                ))}
              </ul>
              <p className="mt-4 truncate border-t border-line pt-3 text-xs text-muted">{p.stack.slice(0, 5).join(" · ")}</p>
              </div>
            </motion.button>
          ))}
        </AnimatePresence>
      </motion.div>

      {hidden > 0 && (
        <button
          type="button"
          onClick={revealAll}
          className="mx-auto mt-6 block rounded-full border border-line-strong px-5 py-2.5 text-sm text-muted transition-colors hover:border-ember/50 hover:text-fg"
        >
          Show {hidden} more projects
        </button>
      )}

      <ProjectDialog project={open} onClose={() => setOpen(null)} />
    </Section>
  );
}

/** Card artwork: a real screenshot when there is one, otherwise the system's own pipeline. */
function Cover({ project: p, large }: { project: Project; large: boolean }) {
  const frame = `relative overflow-hidden border-line bg-bg ${large ? "border-b lg:border-b-0 lg:border-r" : "border-b"}`;
  if (p.cover) {
    return (
      <div className={`${frame} aspect-video`}>
        <Image
          src={p.cover}
          alt=""
          width={960}
          height={540}
          sizes={large ? "(min-width: 1024px) 620px, 95vw" : "(min-width: 1024px) 370px, (min-width: 640px) 48vw, 95vw"}
          className="h-full w-full object-cover object-top opacity-90 transition duration-500 group-hover:scale-[1.03] group-hover:opacity-100"
        />
      </div>
    );
  }
  return (
    <div aria-hidden="true" className={`${frame} cover-grid hidden aspect-video place-items-center px-5 sm:grid`}>
      <div className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-2.5">
        {p.architecture.nodes.map((n, i) => (
          <span key={n} className="flex items-center gap-1.5">
            {i > 0 && <span className="text-xs text-ember/70">→</span>}
            <span className="cover-node" style={{ animationDelay: `${i * 0.45}s` }}>{n}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function ProjectDialog({ project, onClose }: { project: Project | null; onClose: () => void }) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [project, onClose]);

  // Move focus into the dialog, keep Tab cycling inside it, and hand focus back to the card on close.
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = panel.current;
    if (!project || !el) return;
    const opener = document.activeElement as HTMLElement | null;
    const focusable = () => Array.from(el.querySelectorAll<HTMLElement>("a[href], button"));
    focusable()[0]?.focus({ preventScroll: true });
    const onTab = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const items = focusable();
      const edge = e.shiftKey ? items[0] : items[items.length - 1];
      if (document.activeElement !== edge && el.contains(document.activeElement)) return;
      e.preventDefault();
      (e.shiftKey ? items[items.length - 1] : items[0])?.focus();
    };
    document.addEventListener("keydown", onTab);
    return () => {
      document.removeEventListener("keydown", onTab);
      opener?.focus({ preventScroll: true });
    };
  }, [project]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-title"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92dvh] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-t-3xl border border-line bg-surface p-6 sm:rounded-3xl sm:p-10"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow">Case file</p>
                <h3 id="project-title" className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{project.title}</h3>
                <p className="mt-2 text-muted">{project.tagline}</p>
              </div>
              <button onClick={onClose} aria-label="Close" className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line hover:bg-white/5">
                <Close />
              </button>
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              <Block label="Problem">{project.problem}</Block>
              <Block label="Solution">{project.solution}</Block>
            </div>

            <div className="mt-8 rounded-2xl border border-line bg-bg/60 p-4">
              <p className="eyebrow mb-2 px-2">Architecture</p>
              <ArchitectureDiagram nodes={project.architecture.nodes} />
              <p className="px-2 pb-1 text-xs text-muted">{project.architecture.caption}</p>
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              <div>
                <p className="eyebrow mb-3">Challenges</p>
                <ul className="space-y-2">
                  {project.challenges.map((c) => (
                    <li key={c} className="flex gap-3 text-sm leading-relaxed text-muted">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-ember" />
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="eyebrow mb-3">Results</p>
                <ul className="space-y-2">
                  {project.impact.map((m) => (
                    <li key={m} className="font-mono text-sm text-fg/90">
                      <span aria-hidden="true" className="text-ember">▲</span> {m}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-8">
              <p className="eyebrow mb-3">Tech stack</p>
              <div className="flex flex-wrap gap-2">
                {project.stack.map((s) => (
                  <span key={s} className="chip">{s}</span>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3 border-t border-line pt-6">
              {project.github && (
                <a href={project.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-fg px-4 py-2.5 text-sm font-medium text-bg">
                  <GitHubIcon /> Source code
                </a>
              )}
              {project.live && (
                <a href={project.live} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-line px-4 py-2.5 text-sm">
                  Live demo <ArrowUpRight />
                </a>
              )}
              {project.sourceNote && <p className="text-xs text-muted">{project.sourceNote}</p>}
              {project.confidential && (
                <p className="text-xs text-muted">Client work — source and live system are private. Happy to walk through the design in an interview.</p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Block({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="eyebrow mb-2">{label}</p>
      <p className="text-sm leading-relaxed text-fg/85">{children}</p>
    </div>
  );
}

