"use client";

import { useEffect, useRef, useState } from "react";
import { caseStudies, projects, type Project } from "@/data/profile";
import Image from "next/image";
import { ArchitectureDiagram } from "./ArchitectureDiagram";
import { Section } from "./Section";
import { Blueprint } from "./SectionArt";
import { useLens } from "./ui";
import { SectionHeader } from "./Reveal";
import { ArrowUpRight, Close, GitHubIcon } from "./Icons";
import { track } from "./PostHog";

const filters = [
  { key: "all", label: "All", shows: () => true },
  { key: "ai", label: "AI / LLM", shows: (p: Project) => p.category === "ai" },
  { key: "platform", label: "Platforms", shows: (p: Project) => p.category === "platform" },
  // Most products with real frontend work are filed under AI, so this one goes by role instead of category.
  { key: "frontend", label: "Frontend", shows: (p: Project) => p.lens.includes("frontend") },
] as const;

const projectHash = (slug: string) => `#project-${slug}`;

/** How many cards the "All" view shows before the visitor asks for more. */
const PREVIEW = 7;

export function Projects() {
  const { lens } = useLens();
  const [filter, setFilter] = useState<(typeof filters)[number]["key"]>("all");
  const [open, setOpen] = useState<Project | null>(null);
  const cameFromPage = useRef(false);
  const [showAll, setShowAll] = useState(false);
  const grid = useRef<HTMLDivElement>(null);

  // The address decides which project is open, so each one can be shared and the Back button closes it.
  useEffect(() => {
    const fromAddress = () => projects.find((p) => projectHash(p.slug) === location.hash) ?? null;
    const sync = () => {
      const p = fromAddress();
      cameFromPage.current = !!p;
      setOpen(p);
      if (p) track("project_open", { slug: p.slug });
    };
    if (fromAddress()) {
      document.getElementById("work")?.scrollIntoView({ behavior: "instant" });
      sync();
      cameFromPage.current = false; // Arrived on a shared link: there is no earlier entry to go back to.
    }
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  function close() {
    setOpen(null);
    if (!location.hash.startsWith(projectHash(""))) return; // Closed with the Back button.
    if (cameFromPage.current) history.back();
    else history.replaceState(history.state, "", location.pathname + location.search);
  }

  // The button disappears once used, so move focus on to the first card it revealed.
  function revealAll() {
    setShowAll(true);
    requestAnimationFrame(() => grid.current?.children[PREVIEW]?.querySelector("a")?.focus({ preventScroll: true }));
  }

  // Work filed under the chosen filter leads. Then fit for the role and flagship status count equally; ties keep the order in profile.ts.
  const score = (p: Project) => 3 * Number(p.category === filter) + Number(p.lens.includes(lens)) + Number(!!p.featured);
  const matching = projects
    .filter(filters.find((f) => f.key === filter)!.shows)
    .sort((a, b) => score(b) - score(a));
  const list = filter === "all" && !showAll ? matching.slice(0, PREVIEW) : matching;
  const hidden = matching.length - list.length;

  const next = open ? matching[(matching.indexOf(open) + 1) % matching.length] : null;

  // Replaces the address instead of adding to it, so closing or going Back still leaves the dialog in one step.
  function showNext() {
    if (!next) return;
    history.replaceState(history.state, "", projectHash(next.slug));
    setOpen(next);
    track("project_open", { slug: next.slug });
  }

  return (
    <Section id="work" art={<Blueprint />}>
      <SectionHeader
        eyebrow="Selected work"
        title="Problems worth solving, with receipts."
        lede="Open any card for the problem, the architecture and what was hard about it."
      />
      <div className="no-print mb-8 flex flex-wrap gap-1.5 sm:gap-2" role="group" aria-label="Filter projects">
        {filters.map((f) => (
          <button
            key={f.key}
            aria-pressed={filter === f.key}
            onClick={() => setFilter(f.key)}
            className={`rounded-full px-3 py-1.5 text-sm sm:px-4 transition-colors ${
              filter === f.key ? "bg-fg text-bg" : "border border-line text-muted hover:text-fg"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div key={filter} ref={grid} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((p, i) => (
          <article
            key={p.slug}
            style={{ animationDelay: `${(i % PREVIEW) * 0.03}s` }}
            className={`enter-fade card card-hover group flex flex-col overflow-hidden has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-ember ${i === 0 && filter === "all" ? "sm:col-span-2 lg:col-span-3 lg:grid lg:grid-cols-[1.25fr_1fr]" : ""}`}
          >
            <Cover project={p} large={i === 0 && filter === "all"} />
            <div className="flex flex-1 flex-col p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-faint">
                  {p.live ? <span className="text-lime">● Live</span> : p.confidential ? "Client work" : p.github ? "Open source" : "Research"}
                </p>
                <h3 className={`font-semibold tracking-tight ${i === 0 && filter === "all" ? "text-xl sm:text-2xl" : "text-base"}`}>
                  {/* The link covers the whole card; the card draws its focus ring. */}
                  <a href={projectHash(p.slug)} className="outline-none after:absolute after:inset-0">{p.title}</a>
                </h3>
                <p className="mt-1.5 text-sm text-muted">{p.tagline}</p>
              </div>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-muted transition group-hover:rotate-45 group-hover:border-ember/50 group-hover:text-ember">
                <ArrowUpRight />
              </span>
            </div>
            <ul className="mt-4 flex flex-1 flex-wrap content-start gap-x-5 gap-y-1.5 font-mono text-xs text-fg/80">
              {p.impact.slice(0, i === 0 && filter === "all" ? 3 : 2).map((m) => <Result key={m}>{m}</Result>)}
            </ul>
            {/* One line high: a name that does not fit wraps out of sight whole instead of being cut in half. */}
            <div className="mt-4 border-t border-line pt-3">
              <ul className="flex h-4 flex-wrap overflow-hidden text-xs text-muted">
                {p.stack.slice(0, 5).map((s, n) => <li key={s} className="whitespace-pre">{n > 0 && " · "}{s}</li>)}
              </ul>
            </div>
            </div>
          </article>
        ))}
      </div>

      {hidden > 0 && (
        <button
          type="button"
          onClick={revealAll}
          className="no-print mx-auto mt-6 block rounded-full border border-line-strong px-5 py-2.5 text-sm text-muted transition-colors hover:border-ember/50 hover:text-fg"
        >
          Show {hidden} more projects
        </button>
      )}

      <ProjectDialog project={open} next={next} onNext={showNext} onClose={close} />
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

/** A native modal <dialog>: the browser traps focus, closes on Escape and returns focus to the card. */
function ProjectDialog({
  project: current,
  next,
  onNext,
  onClose,
}: {
  project: Project | null;
  next: Project | null;
  onNext: () => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  // Keep the last project on screen while the dialog fades out.
  const [project, setProject] = useState(current);
  if (current && current !== project) setProject(current);
  const study = caseStudies.find((c) => c.project === project?.slug);

  useEffect(() => {
    if (current) {
      // Already open means "next project" was used: start reading at the new title.
      if (ref.current?.open) title.current?.focus({ preventScroll: true });
      else ref.current?.showModal();
      ref.current?.scrollTo({ top: 0, behavior: "instant" });
    } else ref.current?.close();
  }, [current]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="project-title"
      onClose={onClose}
      // The panel fills the dialog, so a click that lands on the dialog itself is on the backdrop.
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      // The command palette would open underneath a modal dialog, so make way for it.
      onKeyDown={(e) => (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && e.currentTarget.close()}
      className="project-dialog"
    >
      {project && (
        <div className="p-6 sm:p-10">
          {/* Stays in reach while the details scroll: on phones they run to several screens. */}
          <button onClick={() => ref.current?.close()} aria-label="Close" className="sticky top-4 z-10 float-right ml-4 grid h-9 w-9 place-items-center rounded-full border border-line bg-surface hover:bg-raised sm:top-6">
            <Close />
          </button>
          <p className="eyebrow">Case file</p>
          <h3 ref={title} tabIndex={-1} id="project-title" className="mt-2 outline-none text-2xl font-semibold tracking-tight sm:text-3xl">{project.title}</h3>
          <p className="mt-2 text-muted">{project.tagline}</p>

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
              <ul className="space-y-2 font-mono text-sm text-fg/90">
                {project.impact.map((m) => <Result key={m}>{m}</Result>)}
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

          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-line pt-6">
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
            {study && (
              <a href={`#case-${study.slug}`} onClick={() => ref.current?.close()} className="inline-flex items-center gap-2 rounded-xl border border-line px-4 py-2.5 text-sm transition-colors hover:border-line-strong hover:bg-white/5">
                Approach and trade-offs <span aria-hidden="true">↓</span>
              </a>
            )}
            {project.sourceNote && <p className="text-xs text-muted">{project.sourceNote}</p>}
            {project.confidential && (
              <p className="text-xs text-muted">Client work — source and live system are private. Happy to walk through the design in an interview.</p>
            )}
            {next && next !== project && (
              <button type="button" onClick={onNext} className="group ml-auto max-w-full py-2.5 text-left text-sm text-muted transition-colors hover:text-fg">
                Next: <span className="text-fg group-hover:text-ember">{next.title}</span> <span aria-hidden="true">→</span>
              </button>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}

/** The marker is neutral on purpose: an up arrow next to "−40% latency" reads as a contradiction. */
function Result({ children }: { children: string }) {
  return (
    <li className="flex gap-2">
      <span aria-hidden="true" className="text-ember">▸</span>
      <span>{children}</span>
    </li>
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

