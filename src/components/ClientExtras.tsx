"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { Sparkle } from "./Icons";
import { Spotlight } from "./Spotlight";

const pill =
  "no-print fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full border border-line-strong bg-surface/90 py-2.5 pl-3 pr-4 text-sm shadow-2xl shadow-black/60 backdrop-blur-xl";
const pillIcon = (
  <span className="grid h-7 w-7 place-items-center rounded-full bg-ember text-black"><Sparkle className="h-3.5 w-3.5" /></span>
);

const loadChat = () => import("./ChatWidget").then((m) => m.ChatWidget);
const ChatWidget = dynamic(loadChat, { ssr: false, loading: () => <div role="status" className={pill}>{pillIcon} Opening…</div> });
const CommandPalette = dynamic(() => import("./CommandPalette").then((m) => m.CommandPalette), { ssr: false });

/** Each request to open the chat is a new object, so asking the same question twice still counts. */
export type ChatRequest = { question?: string };

/**
 * The chat and the ⌘K palette (and the animation library behind them) download
 * the first time a visitor opens them. The listeners live here so that a click
 * made before then is never lost.
 */
export function ClientExtras() {
  return (
    <>
      <Spotlight />
      <Chat />
      <Palette />
    </>
  );
}

function Chat() {
  const [open, setOpen] = useState(false);
  const [request, setRequest] = useState<ChatRequest | null>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  const show = useCallback((question?: string) => {
    opener.current = document.activeElement as HTMLElement | null;
    setRequest({ question });
    setOpen(true);
  }, []);

  useEffect(() => {
    const onOpen = (e: Event) => show((e as CustomEvent<{ question?: string }>).detail?.question);
    window.addEventListener("open-chat", onOpen);
    return () => window.removeEventListener("open-chat", onOpen);
  }, [show]);

  // Hand focus back on close so keyboard users keep their place. The launcher is
  // unmounted while the chat is open, so it is looked up again afterwards.
  const close = useCallback(() => {
    setOpen(false);
    setTimeout(() => {
      const from = opener.current;
      const target = from?.isConnected && from !== document.body ? from : launcher.current;
      target?.focus({ preventScroll: true });
    }, 0);
  }, []);

  return (
    <>
      {!open && (
        <button
          ref={launcher}
          onClick={() => show()}
          onPointerEnter={loadChat}
          onFocus={loadChat}
          style={{ animationDelay: request ? "0s" : "1.2s" }}
          // The header has the same button and stays on screen. This one shows only where the page margin has room for it.
          className={`${pill} enter-fade max-2xl:hidden transition-colors hover:border-ember/50`}
          aria-label="Ask about Vivek — open AI assistant"
        >
          {pillIcon} Ask about Vivek
        </button>
      )}
      {request && <ChatWidget open={open} request={request} onClose={close} />}
    </>
  );
}

function Palette() {
  const [wanted, setWanted] = useState(false);
  // Once loaded, the palette handles its own shortcut and event.
  useEffect(() => {
    if (wanted) return;
    const onOpen = () => setWanted(true);
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "k") return;
      e.preventDefault();
      setWanted(true);
    };
    window.addEventListener("open-palette", onOpen);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("open-palette", onOpen);
      window.removeEventListener("keydown", onKey);
    };
  }, [wanted]);
  return wanted ? <CommandPalette /> : null;
}
