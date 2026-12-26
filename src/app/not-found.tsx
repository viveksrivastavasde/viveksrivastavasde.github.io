import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
  // Without this the page inherits the home page as its canonical address.
  alternates: {},
};

export default function NotFound() {
  return (
    <main id="main" className="grid min-h-screen place-items-center px-4 text-center">
      <div>
        <p className="font-mono text-sm text-ember">404</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">This route didn&apos;t survive production.</h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted">
          The page may have moved or never existed. Try one of these instead:
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link href="/" className="rounded-xl bg-fg px-5 py-3 text-sm font-medium text-bg transition hover:bg-white">Back home</Link>
          <Link href="/resume" className="rounded-xl border border-line px-5 py-3 text-sm text-muted transition hover:border-line-strong hover:text-fg">Resume</Link>
          <Link href="/blog" className="rounded-xl border border-line px-5 py-3 text-sm text-muted transition hover:border-line-strong hover:text-fg">Writing</Link>
        </div>
      </div>
    </main>
  );
}
