import type { Metadata } from "next";
import { site } from "@/data/profile";

/** Absolute URL of a page. The static export serves pages at trailing-slash URLs, so link those directly to avoid redirects. */
export const pageUrl = (path: string) => `${site.url}${path}${process.env.STATIC_EXPORT === "1" ? "/" : ""}`;

/** Feed autodiscovery. `alternates` is also replaced per route, so blog pages must restate it. */
export const rssAlternate = { "application/rss+xml": "/rss.xml" };

/**
 * Open Graph + Twitter tags for a sub-page. Next.js replaces (not merges) these
 * objects per route, so each page must restate its title, URL and image or link
 * previews fall back to the home page's.
 */
export function socialMeta({ title, description, path }: { title: string; description: string; path: string }) {
  const fullTitle = `${title} — ${site.shortName}`;
  return {
    openGraph: {
      type: "website",
      url: path,
      siteName: site.name,
      title: fullTitle,
      description,
      locale: "en_US",
      images: [{ url: "/og.png", width: 1200, height: 630, alt: `${site.name} — AI Engineer & Full-Stack Engineer` }],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: ["/og.png"] },
  } satisfies Metadata;
}
