import type { MetadataRoute } from "next";
import { site } from "@/data/profile";
import { getPosts } from "@/lib/blog";
import { pageUrl } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: site.url, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: pageUrl("/resume"), lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: pageUrl("/blog"), lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    ...getPosts().map((p) => ({
      url: pageUrl(`/blog/${p.slug}`),
      lastModified: new Date(p.date),
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
}
