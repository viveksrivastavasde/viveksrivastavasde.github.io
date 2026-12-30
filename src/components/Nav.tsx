"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { openChat } from "./ui";
import { Sparkle } from "./Icons";

const links = [
  { href: "/#work", label: "Work" },
  { href: "/#experience", label: "Experience" },
  { href: "/#ai", label: "AI" },
  { href: "/#github", label: "GitHub" },
  { href: "/blog", label: "Writing" },
  { href: "/resume", label: "Resume" },
  { href: "/#contact", label: "Contact" },
];

const never = () => () => {};
/** The key that opens the palette on this device. The server cannot know, so the page starts with the Windows and Linux one. */
const useModKey = () => useSyncExternalStore(never, () => (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl"), () => "Ctrl");

export function Nav() {
  const modKey = useModKey();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  // Escape or a tap anywhere outside the header dismisses the mobile menu.
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      menuButton.current?.focus();
    };
    const onPointer = (e: PointerEvent) => !header.current?.contains(e.target as Node) && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  // Track which home-page section sits mid-viewport so its nav link can light up.
  const pathname = usePathname();
  const [section, setSection] = useState<string | null>(null);
  useEffect(() => {
    if (pathname !== "/") return setSection(null);
    const ids = links.filter((l) => l.href.startsWith("/#")).map((l) => l.href.slice(2));
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setSection(e.target.id);
          else setSection((s) => (s === e.target.id ? null : s));
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);
  const current = (href: string) =>
    href.startsWith("/#")
      ? section === href.slice(2) ? ("location" as const) : undefined
      : pathname.startsWith(href) ? ("page" as const) : undefined;

  return (
    <header
      ref={header}
      className={`no-print fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled ? "border-b border-line bg-bg/75 backdrop-blur-xl" : "border-b border-transparent"
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6" aria-label="Primary">
        <Link href="/" className="group flex items-center gap-2.5 font-medium tracking-tight">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-fg font-mono text-[13px] font-bold text-bg transition-transform group-hover:rotate-6">
            V
          </span>
          <span className="hidden sm:inline">Vivek Kumar Srivastava</span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={current(l.href)}
                className="nav-link relative rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:text-fg aria-[current]:text-fg"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <button
            onClick={() => window.dispatchEvent(new Event("open-palette"))}
            className="hidden items-center gap-2 rounded-lg border border-line px-2.5 py-1.5 font-mono text-xs text-muted transition-colors hover:border-line-strong hover:text-fg sm:flex"
            aria-label="Open command palette"
            aria-keyshortcuts="Meta+K Control+K"
            title={`Command palette (${modKey} K)`}
          >
            <kbd>{modKey}</kbd>
            <kbd>K</kbd>
          </button>
          <button
            onClick={() => openChat()}
            className="flex items-center gap-1.5 rounded-lg bg-fg px-3 py-1.5 text-sm font-medium text-bg transition-transform hover:scale-[1.03]"
          >
            <Sparkle className="h-3.5 w-3.5" /> Ask my AI
          </button>
          <button
            ref={menuButton}
            className="grid h-9 w-9 place-items-center rounded-lg border border-line md:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            <span className="flex flex-col gap-1">
              <span className={`h-px w-4 bg-fg transition ${open ? "translate-y-[2.5px] rotate-45" : ""}`} />
              <span className={`h-px w-4 bg-fg transition ${open ? "-translate-y-[2.5px] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </nav>
      {open && (
        <ul id="mobile-menu" className="border-t border-line bg-bg/95 px-4 py-3 backdrop-blur-xl md:hidden">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                onClick={() => setOpen(false)}
                aria-current={current(l.href)}
                className="block rounded-lg px-2 py-3 text-muted transition-colors hover:text-fg aria-[current]:text-ember"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
