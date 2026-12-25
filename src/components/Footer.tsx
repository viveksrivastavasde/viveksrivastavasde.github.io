import Link from "next/link";
import { person } from "@/data/profile";
import { GitHubIcon, LinkedInIcon, Mail } from "./Icons";

export function Footer() {
  return (
    <footer className="no-print border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="text-sm font-medium">{person.name}</p>
          <p className="mt-1 text-xs text-muted">{person.role} · Built with Next.js, TypeScript & Claude</p>
        </div>
        <nav className="-mx-2 flex flex-wrap items-center gap-x-1 text-sm text-muted" aria-label="Footer">
          <Link href="/resume" className="p-2 hover:text-fg">Resume</Link>
          <Link href="/blog" className="p-2 hover:text-fg">Writing</Link>
          <a href="/rss.xml" className="p-2 hover:text-fg">RSS</a>
          <a href={person.socials.github} target="_blank" rel="me noopener noreferrer" aria-label="GitHub" className="p-2 hover:text-fg"><GitHubIcon /></a>
          <a href={person.socials.linkedin} target="_blank" rel="me noopener noreferrer" aria-label="LinkedIn" className="p-2 hover:text-fg"><LinkedInIcon /></a>
          <a href={`mailto:${person.email}`} aria-label="Email" className="p-2 hover:text-fg"><Mail /></a>
        </nav>
      </div>
      {/* Extra room on phones keeps the floating chat button off this line. */}
      <p className="px-4 pb-20 text-center font-mono text-[11px] text-faint sm:pb-8">
        © {new Date().getFullYear()} · Last updated{" "}
        {/* Rendered at build time, so it reflects the latest deploy. */}
        <time dateTime={new Date().toISOString().slice(0, 10)}>
          {new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
        </time>{" "}
        <span className="hidden sm:inline">
          · Press <kbd className="rounded border border-line px-1">⌘K</kbd> /{" "}
          <kbd className="rounded border border-line px-1">Ctrl K</kbd> anywhere{" "}
        </span>
        ·{" "}
        <a href="#top" className="inline-block py-1.5 hover:text-fg">Back to top ↑</a>
      </p>
    </footer>
  );
}
