"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { lenses, type Lens } from "@/data/profile";

/* ── Role lens: lets a recruiter say what they're hiring for; sections re-rank. ── */
const LensCtx = createContext<{ lens: Lens; setLens: (l: Lens) => void }>({ lens: "ai", setLens: () => {} });
export const useLens = () => useContext(LensCtx);
export function LensProvider({ children }: { children: React.ReactNode }) {
  const [lens, setState] = useState<Lens>("ai");
  // /?role=backend opens the page ready for that role, so it can be shared with the person hiring for it.
  useEffect(() => {
    const wanted = lenses.find((l) => l.key === new URLSearchParams(location.search).get("role"));
    if (wanted) setState(wanted.key);
  }, []);
  const setLens = useCallback((l: Lens) => {
    setState(l);
    const url = new URL(location.href);
    url.searchParams.set("role", l);
    history.replaceState(history.state, "", url);
  }, []);
  return <LensCtx.Provider value={{ lens, setLens }}>{children}</LensCtx.Provider>;
}

/* ── Global open-chat event so any button (hero, terminal, ⌘K) can open the assistant. ── */
export function openChat(question?: string) {
  window.dispatchEvent(new CustomEvent("open-chat", { detail: { question } }));
}
