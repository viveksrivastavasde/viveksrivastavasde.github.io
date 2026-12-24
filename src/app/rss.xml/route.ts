import { person, site } from "@/data/profile";
import { getPosts } from "@/lib/blog";
import { pageUrl } from "@/lib/seo";

export const dynamic = "force-static";

const esc = (s: string) => s.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]!);

export function GET() {
  // <guid> keeps its original slash-less form: changing it would make feed readers show old posts as new.
  const items = getPosts()
    .map((p) => `<item><title>${esc(p.title)}</title><link>${pageUrl(`/blog/${p.slug}`)}</link><guid>${site.url}/blog/${p.slug}</guid><pubDate>${new Date(p.date).toUTCString()}</pubDate><description>${esc(p.description)}</description></item>`)
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${esc(person.name)} — Writing</title><link>${pageUrl("/blog")}</link><atom:link href="${site.url}/rss.xml" rel="self" type="application/rss+xml"/><language>en</language><description>${esc(site.description)}</description>${items}</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
