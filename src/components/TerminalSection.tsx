"use client";

import { useEffect, useRef, useState } from "react";
import { awards, certifications, education, experience, person, projects, skillGroups } from "@/data/profile";
import { Section } from "./Section";
import { Linked } from "./Linked";
import { openChat } from "./ui";
import { Reveal, SectionHeader } from "./Reveal";
import { track } from "./PostHog";

type Line = { kind: "in" | "out" | "err"; text: string };

const HELP = `Available commands:
  whoami        who is Vivek, in one line
  experience    roles and impact
  projects      featured projects
  skills [ai|backend|frontend]
  awards        awards & certifications
  education     degree and university
  stack         tools I use daily
  resume        download the PDF resume
  contact       how to reach me
  ask <question>  ask the AI assistant
  open <github|linkedin|leetcode>
  clear         clear the screen

Tip: Tab completes a command, ↑/↓ browse history.`;

const COMPLETIONS = [
  "help", "whoami", "experience", "projects", "skills ai", "skills backend", "skills frontend", "awards", "education", "stack",
  "resume", "contact", "ask ", "open github", "open linkedin", "open leetcode", "clear",
];

/** What to try after an unknown command: the one it nearly was, or the assistant when it reads like a question. */
function hint(raw: string): string {
  const words = raw.trim().split(/\s+/);
  const near = COMPLETIONS.find((c) => c.trim().length > 2 && !c.trim().includes(" ") && (c.startsWith(words[0].toLowerCase()) || words[0].toLowerCase().startsWith(c.trim())));
  if (near) return `did you mean '${near.trim()}'?`;
  return words.length > 2 ? `to ask that as a question, type: ask ${raw.trim()}` : "try 'help'";
}

/** Longest unambiguous completion for what's typed, or null when there is nothing to add. */
function complete(typed: string): string | null {
  const matches = typed ? COMPLETIONS.filter((c) => c.startsWith(typed.toLowerCase())) : [];
  if (!matches.length) return null;
  let prefix = matches[0];
  for (const m of matches) while (!m.startsWith(prefix)) prefix = prefix.slice(0, -1);
  return prefix.length > typed.length ? prefix : null;
}

function run(raw: string): string | null {
  const [cmd, ...rest] = raw.trim().split(/\s+/);
  const arg = rest.join(" ");
  switch ((cmd ?? "").toLowerCase()) {
    case "":
      return "";
    case "help":
    case "?":
      return HELP;
    case "whoami":
      return `${person.name} — ${person.role}. ${person.positioning}`;
    case "experience":
    case "exp":
      return experience.map((e) => `▸ ${e.period.padEnd(22)} ${e.role} @ ${e.company}\n  ${e.highlights[0]}`).join("\n");
    case "projects":
    case "ls":
      return projects.filter((p) => p.featured).map((p) => `▸ ${p.title}\n  ${p.impact.join(" · ")}`).join("\n");
    case "skills": {
      const groups = arg ? skillGroups.filter((g) => g.key.startsWith(arg.toLowerCase()) || g.name.toLowerCase().includes(arg.toLowerCase())) : skillGroups;
      if (!groups.length) return `No skill group matches "${arg}". Try: ai, backend, frontend.`;
      return groups.map((g) => `${g.name}\n  ${g.skills.map((s) => s.name).join(" · ")}`).join("\n");
    }
    case "awards":
      return [...awards.map((a) => `★ ${a.name} ${a.year} — ${a.org}`), ...certifications.map((c) => `✓ ${c.name} — ${c.issuer}`)].join("\n");
    case "education":
      return `${education.degree}\n  ${education.school}\n  ${education.period} · ${education.grade}`;
    case "stack":
      return "TypeScript · React · Next.js · Angular · Node.js · Python/FastAPI · LangChain · LangGraph · PGVector · PostgreSQL · Redis · RabbitMQ · AWS · Docker";
    case "resume":
      window.open(person.resumePdf, "_blank");
      track("resume_download", { from: "terminal" });
      return "Opening resume PDF…";
    case "contact":
      return `email    ${person.email}\nlinkedin ${person.socials.linkedin}\ngithub   ${person.socials.github}`;
    case "open": {
      const url = person.socials[arg.toLowerCase() as keyof typeof person.socials];
      if (!url) return "Usage: open <github|linkedin|leetcode>";
      window.open(url, "_blank", "noopener");
      return `Opening ${url}`;
    }
    case "ask":
      if (!arg) return "Usage: ask <question>   e.g. ask what did Vivek build with LangGraph?";
      openChat(arg);
      return "Handing off to the AI assistant →";
    case "sudo":
      return "Nice try. Permission granted only after an interview. 😉";
    case "hire":
    case "hire-me":
      return `Great choice. Email ${person.email} — or run 'contact'.`;
    default:
      return null;
  }
}

export function TerminalSection() {
  const [lines, setLines] = useState<Line[]>([
    { kind: "out", text: "vivek-os v2026.10 — type 'help' to get started." },
  ]);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [h, setH] = useState(-1);
  const body = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    body.current?.scrollTo({ top: body.current.scrollHeight });
  }, [lines]);

  // Clicking anywhere focuses the prompt, unless the visitor is selecting output to copy.
  const focusPrompt = () => {
    if (window.getSelection()?.isCollapsed !== false) input.current?.focus();
  };

  const submit = (cmd: string) => {
    track("terminal_command", { cmd: cmd.split(" ")[0] });
    if (cmd.trim().toLowerCase() === "clear") {
      setLines([]);
    } else {
      const out = run(cmd);
      setLines((l) => [
        ...l,
        { kind: "in", text: cmd },
        ...(out === null ? [{ kind: "err" as const, text: `command not found: ${cmd.trim().split(/\s+/)[0]} — ${hint(cmd)}` }] : out ? [{ kind: "out" as const, text: out }] : []),
      ]);
    }
    if (cmd.trim()) setHistory((x) => [cmd, ...x].slice(0, 50));
    setH(-1);
    setValue("");
  };

  return (
    <Section id="terminal" className="no-print hidden gap-x-12 sm:grid lg:grid-cols-[1fr_1.7fr] lg:items-center">
      <SectionHeader
        eyebrow="Command center"
        title="Prefer a terminal? Same."
        lede="A tiny shell over my profile. Try whoami, projects, skills ai, or ask followed by any question."
      />
      <Reveal>
        <div className="overflow-hidden rounded-2xl border border-line transition-colors has-[input:focus-visible]:border-ember/60 bg-[#0b0b0e] shadow-2xl shadow-black/50" onClick={focusPrompt}>
          <div className="flex items-center gap-2 border-b border-line px-4 py-3">
            <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
            <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
            <span className="h-3 w-3 rounded-full bg-[#28c840]" />
            <span className="ml-3 font-mono text-xs text-faint">vivek@portfolio: ~</span>
          </div>
          <div ref={body} className="h-64 overflow-y-auto p-4 font-mono text-[13px] leading-relaxed sm:p-5" aria-live="polite">
            {lines.map((l, i) => (
              <pre key={i} className={`whitespace-pre-wrap break-words ${l.kind === "in" ? "text-fg" : l.kind === "err" ? "text-red-400" : "text-muted"}`}>
                {l.kind === "in" ? <><span className="text-lime">➜</span> <span className="text-cyan">~</span> {l.text}</> : <Linked text={l.text} />}
              </pre>
            ))}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submit(value);
              }}
              className="flex items-center gap-2"
            >
              <span className="text-lime">➜</span> <span className="text-cyan">~</span>
              <input
                ref={input}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowUp") {
                    e.preventDefault();
                    const n = Math.min(h + 1, history.length - 1);
                    if (history[n]) { setH(n); setValue(history[n]); }
                  } else if (e.key === "ArrowDown") {
                    e.preventDefault();
                    const n = h - 1;
                    setH(Math.max(n, -1));
                    setValue(n >= 0 ? history[n] : "");
                  } else if (e.key === "Tab" && !e.shiftKey) {
                    // Only intercept Tab when it completes something, so it still moves focus otherwise.
                    const next = complete(value);
                    if (next) { e.preventDefault(); setValue(next); }
                  }
                }}
                className="flex-1 bg-transparent text-fg caret-ember outline-none"
                aria-label="Terminal input"
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
              />
            </form>
          </div>
          <div className="flex flex-wrap gap-2 border-t border-line px-4 py-3">
            {["help", "whoami", "projects", "skills ai", "awards", "contact"].map((c) => (
              <button key={c} onClick={() => submit(c)} className="rounded-md border border-line px-2.5 py-1 font-mono text-xs text-muted hover:border-ember/50 hover:text-fg">
                {c}
              </button>
            ))}
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
