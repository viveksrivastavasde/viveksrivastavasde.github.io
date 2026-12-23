import type { MetadataRoute } from "next";
import { site } from "@/data/profile";
import { getPosts } from "@/lib/blog";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  // The static export serves pages at trailing-slash URLs; list those directly to avoid redirects.
  const slash = process.env.STATIC_EXPORT === "1" ? "/" : "";
  return [
    { url: site.url, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${site.url}/resume${slash}`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${site.url}/blog${slash}`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    ...getPosts().map((p) => ({
      url: `${site.url}/blog/${p.slug}${slash}`,
      lastModified: new Date(p.date),
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
}
