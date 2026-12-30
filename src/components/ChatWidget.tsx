"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Close, Sparkle } from "./Icons";
import { Linked } from "./Linked";
import { localAnswer, retrieve, sourceHref } from "@/lib/knowledge";
import { track } from "./PostHog";
import type { ChatRequest } from "./ClientExtras";

type Msg = { role: "user" | "assistant"; content: string; sources?: string[] };

const starters = [
  "Tell me about this developer in 30 seconds.",
  "What has Vivek built with RAG and LLM agents?",
  "Is Vivek a fit for a Senior Full-Stack role?",
  "Is Vivek open to relocation? Which countries?",
];

/** Renders **bold**, links and line breaks without pulling in a markdown library. */
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split("\n").map((line, i) => (
        <span key={i} className="block min-h-[0.5em]">
          {line.split(/(\*\*[^*]+\*\*)/g).map((part, j) =>
            part.startsWith("**") && part.endsWith("**") ? <strong key={j} className="font-semibold text-fg"><Linked text={part.slice(2, -2)} /></strong> : <Linked key={j} text={part} />,
          )}
        </span>
      ))}
    </>
  );
}

/** The chat panel. Opening, closing and the launcher button are handled by ClientExtras. */
export function ChatWidget({ open, request, onClose }: { open: boolean; request: ChatRequest; onClose: () => void }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const handled = useRef<ChatRequest | null>(null);
  const msgsRef = useRef<Msg[]>([]);
  msgsRef.current = msgs;

  const ask = useCallback(async (question: string) => {
    const q = question.trim();
    if (!q || busy) return;
    track("ai_question", { length: q.length });
    const history = [...msgsRef.current, { role: "user" as const, content: q }];
    setMsgs([...history, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    // Answers in the browser from the profile — used on the static GitHub Pages
    // build and whenever the server API is unreachable. Typed out for a chat feel.
    const answerLocally = async () => {

      const chunks = retrieve(q, 6);
      const { text: full, sources } = localAnswer(q, chunks);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setMsgs((m) => [...m.slice(0, -1), { role: "assistant", content: full, sources }]);
        return;
      }
      const words = full.split(/(\s+)/);
      for (let i = 0; i <= words.length; i += 6) {
        setMsgs((m) => [...m.slice(0, -1), { role: "assistant", content: words.slice(0, i).join(""), sources }]);
        await new Promise((r) => setTimeout(r, 18));
      }
      setMsgs((m) => [...m.slice(0, -1), { role: "assistant", content: full, sources }]);
    };

    try {
      if (process.env.NEXT_PUBLIC_STATIC_EXPORT === "1") {
        await answerLocally();
        return;
      }
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-8).map(({ role, content }) => ({ role, content })) }),
      });
      if (res.status === 404 || res.status === 405) {
        await answerLocally();
        return;
      }
      if (!res.ok || !res.body) {
        const err = await res.json().catch(() => ({ error: "The assistant is unavailable right now." }));
        throw new Error(err.error);
      }
      const sources = JSON.parse(decodeURIComponent(res.headers.get("x-sources") ?? "%5B%5D")) as string[];
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        setMsgs((m) => [...m.slice(0, -1), { role: "assistant", content: acc, sources }]);
      }
    } catch (e) {
      setMsgs((m) => [...m.slice(0, -1), { role: "assistant", content: (e as Error).message || "Something went wrong — please try again." }]);
    } finally {
      setBusy(false);
    }
  }, [busy]);

  // Ask the question the panel was opened with, once per request.
  useEffect(() => {
    if (!request.question || handled.current === request) return;
    const t = setTimeout(() => {
      handled.current = request;
      ask(request.question!);
    }, 150);
    return () => clearTimeout(t);
  }, [request, ask]);

  // Two starter questions that have not been asked yet keep the conversation going after an answer.
  const followUps = starters.filter((s) => !msgs.some((m) => m.content === s)).slice(-2);

  useEffect(() => {
    // An explicit "smooth" ignores the reduced-motion rule in globals.css, so ask here.
    const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior });
  }, [msgs, busy]);

  useEffect(() => {
    if (!open) return;
    // On touch screens focus the panel itself: the on-screen keyboard would hide the starter questions.
    const touch = window.matchMedia("(pointer: coarse)").matches;
    (touch ? panelRef : inputRef).current?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div
      ref={panelRef}
      hidden={!open}
      tabIndex={-1}
      role="dialog"
      aria-label="AI recruiter assistant"
      className="pop pop-panel no-print outline-none fixed inset-x-3 bottom-3 z-[70] flex h-[min(640px,calc(100dvh-1.5rem))] flex-col overflow-hidden rounded-2xl border border-line-strong bg-surface/95 shadow-2xl shadow-black/70 backdrop-blur-2xl sm:inset-x-auto sm:right-5 sm:bottom-5 sm:w-[420px]"
    >
      <header className="flex items-center justify-between border-b border-line px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-ember text-black"><Sparkle className="h-4 w-4" /></span>
          <div>
            <p className="text-sm font-medium">Vivek&apos;s AI assistant</p>
            <p className="text-[11px] text-muted">Grounded in Vivek&apos;s resume & projects</p>
          </div>
        </div>
        <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/5" aria-label="Close assistant">
          <Close />
        </button>
      </header>

      <div ref={scroller} className="flex-1 space-y-4 overflow-y-auto overscroll-contain p-4" role="log" aria-label="Conversation" aria-busy={busy}>
        {msgs.length === 0 && (
          <div className="space-y-3">
            <p className="text-sm leading-relaxed text-muted">
              Hi! I answer questions about Vivek&apos;s experience, projects, skills and availability. I only use facts from that profile.
            </p>
            <div className="space-y-2">
              {starters.map((s) => (
                <button key={s} onClick={() => ask(s)} className="block w-full rounded-xl border border-line px-3 py-2.5 text-left text-sm text-muted transition hover:border-ember/50 hover:text-fg">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {msgs.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : ""}>
            <div className={`max-w-[88%] text-sm leading-relaxed ${m.role === "user" ? "rounded-2xl rounded-br-md bg-fg px-3.5 py-2 text-bg" : "text-fg/85"}`}>
              {m.content ? <Rich text={m.content} /> : <span className="inline-flex gap-1 py-1"><Dot /><Dot d={0.15} /><Dot d={0.3} /></span>}
              {m.sources && m.sources.length > 0 && m.content && !busy && (
                <p className="mt-2 flex flex-wrap gap-1">
                  {m.sources.slice(0, 3).map((s) => <Source key={s} title={s} onFollow={onClose} />)}
                </p>
              )}
            </div>
          </div>
        ))}
        {msgs.length > 0 && !busy && followUps.length > 0 && (
          <div role="group" aria-label="Suggested questions" className="flex flex-wrap gap-2">
            {followUps.map((s) => (
              <button key={s} onClick={() => ask(s)} className="rounded-xl border border-line px-3 py-1.5 text-left text-xs text-muted transition-colors hover:border-ember/50 hover:text-fg">
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
        className="border-t border-line p-3"
      >
        <div className="flex items-end gap-2 rounded-xl border border-line bg-bg/60 p-2 focus-within:border-ember/50">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                ask(input);
              }
            }}
            rows={1}
            maxLength={500}
            placeholder="Ask anything about Vivek…"
            className="field-sizing-content max-h-28 min-w-0 flex-1 resize-none bg-transparent px-2 py-1.5 text-sm outline-none placeholder:text-faint"
            aria-label="Your question"
          />
          <button disabled={busy || !input.trim()} className="grid h-8 w-8 place-items-center rounded-lg bg-ember text-black disabled:opacity-40" aria-label="Send">
            <ArrowRight />
          </button>
        </div>
        <p className="mt-2 text-center text-[10px] text-faint">
          {process.env.NEXT_PUBLIC_STATIC_EXPORT === "1"
            ? "Answers come straight from Vivek's profile, not a language model."
            : "AI can make mistakes — verify key facts with Vivek."}
        </p>
      </form>
    </div>
  );
}

/** Where an answer comes from, linked to that part of the site. On phones the panel covers the page, so it steps aside. */
function Source({ title, onFollow }: { title: string; onFollow: () => void }) {
  const href = sourceHref(title);
  if (!href) return <span className="chip text-[10px]">{title}</span>;
  return (
    <a
      href={href}
      onClick={() => matchMedia("(max-width: 639px)").matches && onFollow()}
      className="chip text-[10px] transition-colors hover:border-ember/50 hover:text-fg"
    >
      {title}
    </a>
  );
}

function Dot({ d = 0 }: { d?: number }) {
  return <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-muted" style={{ animationDelay: `${d}s` }} />;
}
