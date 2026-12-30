import type { MetadataRoute } from "next";
import { site } from "@/data/profile";
import { getPosts } from "@/lib/blog";
import { pageUrl } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getPosts();
  return [
    // The GitHub figures on the home page really do change with each build.
    { url: site.url, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    // No date: the site is rebuilt every day, and claiming a daily change teaches search engines to ignore the dates.
    { url: pageUrl("/resume"), changeFrequency: "monthly", priority: 0.9 },
    { url: pageUrl("/blog"), lastModified: posts[0] && new Date(posts[0].date), changeFrequency: "weekly", priority: 0.7 },
    ...posts.map((p) => ({
      url: pageUrl(`/blog/${p.slug}`),
      lastModified: new Date(p.date),
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
}
