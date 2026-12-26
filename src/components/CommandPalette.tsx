"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { person, projects } from "@/data/profile";
import { openChat } from "./ui";

/** `keywords` are extra search terms that are not shown, e.g. "projects" for "Selected work". `done` is shown before the palette closes. */
type Item = { label: string; hint: string; keywords?: string; run: () => unknown; done?: string };

/** ⌘K / Ctrl+K palette for jumping around the site and firing actions. ClientExtras mounts it on first use, so it starts open. */
export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(true);
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);
  const [finished, setFinished] = useState<Item | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const items: Item[] = useMemo(() => {
    const go = (hash: string) => () => router.push(`/${hash}`);
    const ext = (url: string) => () => window.open(url, "_blank", "noopener");
    return [
      { label: "Ask the AI assistant", keywords: "chat question bot", hint: "AI", run: () => openChat() },
      { label: "Selected work", keywords: "projects portfolio", hint: "Section", run: go("#work") },
      { label: "Experience timeline", keywords: "jobs career roles companies", hint: "Section", run: go("#experience") },
      { label: "AI engineering", keywords: "rag llm agents", hint: "Section", run: go("#ai") },
      { label: "Skill map", keywords: "skills tech stack", hint: "Section", run: go("#skills") },
      { label: "Case studies & system design", keywords: "architecture trade-offs", hint: "Section", run: go("#case-studies") },
      { label: "GitHub dashboard", keywords: "repositories open source contributions", hint: "Section", run: go("#github") },
      { label: "Terminal", keywords: "shell command line", hint: "Section", run: go("#terminal") },
      // A plain address change, so Projects.tsx sees the new hash and opens the card.
      ...projects.map((p) => ({ label: p.title, keywords: p.stack.join(" "), hint: "Project", run: () => location.assign(`/#project-${p.slug}`) })),
      { label: "Contact", keywords: "email hire message", hint: "Section", run: go("#contact") },
      { label: "Interactive resume", keywords: "cv", hint: "Page", run: () => router.push("/resume") },
      { label: "Writing", keywords: "blog posts articles", hint: "Page", run: () => router.push("/blog") },
      { label: "Download resume (PDF)", keywords: "cv", hint: "File", run: ext(person.resumePdf) },
      { label: "Copy email address", hint: "Action", done: "✓ Copied", run: () => navigator.clipboard.writeText(person.email) },
      { label: "GitHub profile", hint: "Link", run: ext(person.socials.github) },
      { label: "LinkedIn profile", hint: "Link", run: ext(person.socials.linkedin) },
      { label: "LeetCode profile", keywords: "dsa algorithms coding", hint: "Link", run: ext(person.socials.leetcode) },
    ];
  }, [router]);

  // Every typed word has to match somewhere, in any order.
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const filtered = items.filter((it) => {
    const text = `${it.label} ${it.hint} ${it.keywords ?? ""}`.toLowerCase();
    return words.every((w) => text.includes(w));
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === "Escape") setOpen(false);
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-palette", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("open-palette", onOpen);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    setQ("");
    setI(0);
    setFinished(null);
    const t = setTimeout(() => inputRef.current?.focus(), 30);
    // Hand focus back on close so keyboard users keep their place on the page.
    return () => {
      clearTimeout(t);
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, [open]);

  // Keep the highlighted option visible when arrowing through a long list.
  useEffect(() => {
    if (open) document.getElementById(`cmd-opt-${i}`)?.scrollIntoView({ block: "nearest" });
  }, [i, open]);

  const choose = async (it?: Item) => {
    if (!it) return;
    if (!it.done) {
      setOpen(false);
      it.run();
      return;
    }
    // Actions with no visible effect confirm themselves before the palette closes.
    try {
      await it.run();
      setFinished(it);
      setTimeout(() => setOpen(false), 900);
    } catch {
      setOpen(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-start justify-center bg-black/60 px-4 pt-[15vh] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setOpen(false)}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={{ scale: 0.97, y: -8 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.97, y: -8 }}
            transition={{ duration: 0.15 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-line-strong bg-surface shadow-2xl"
          >
            <input
              ref={inputRef}
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setI(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") { e.preventDefault(); setI((x) => Math.min(x + 1, filtered.length - 1)); }
                if (e.key === "ArrowUp") { e.preventDefault(); setI((x) => Math.max(x - 1, 0)); }
                // The input is the dialog's only Tab stop; options are reached with the arrow keys.
                if (e.key === "Tab") e.preventDefault();
                if (e.key === "Enter") choose(filtered[i]);
              }}
              placeholder="Type a command or search…"
              className="w-full border-b border-line bg-transparent px-5 py-4 text-sm outline-none placeholder:text-faint"
              aria-label="Search commands"
              role="combobox"
              aria-expanded="true"
              aria-controls="cmd-list"
              aria-activedescendant={filtered[i] ? `cmd-opt-${i}` : undefined}
            />
            <ul id="cmd-list" className="max-h-80 overflow-y-auto overscroll-contain p-2" role="listbox" aria-label="Commands">
              {filtered.map((it, idx) => (
                <li
                  key={it.label}
                  id={`cmd-opt-${idx}`}
                  role="option"
                  aria-selected={idx === i}
                  onMouseEnter={() => setI(idx)}
                  onClick={() => choose(it)}
                  className={`flex cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 text-sm ${idx === i ? "bg-white/[0.06] text-fg" : "text-muted"}`}
                >
                  {it.label}
                  {finished === it ? (
                    <span className="font-mono text-xs text-lime">{it.done}</span>
                  ) : (
                    <span className="font-mono text-[10px] uppercase tracking-wider text-faint">{it.hint}</span>
                  )}
                </li>
              ))}
              {!filtered.length && <li className="px-3 py-6 text-center text-sm text-muted">No results</li>}
            </ul>
            <p role="status" className="sr-only">{finished?.done}</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
