import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { caseStudies, person, projects, site } from "@/data/profile";
import { getPost, getPosts } from "@/lib/blog";
import { pageUrl, rssAlternate, socialMeta } from "@/lib/seo";

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  const social = socialMeta({ title: post.meta.title, description: post.meta.description, path: `/blog/${slug}` });
  return {
    title: post.meta.title,
    description: post.meta.description,
    alternates: { canonical: `/blog/${slug}`, types: rssAlternate },
    ...social,
    openGraph: { ...social.openGraph, type: "article", publishedTime: post.meta.date, authors: [person.name] },
  };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();
  // Posts are sorted newest first, so the next index is the older post.
  const posts = getPosts();
  const at = posts.findIndex((p) => p.slug === slug);
  const newer = posts[at - 1];
  const older = at >= 0 ? posts[at + 1] : undefined;
  const study = caseStudies.find((c) => c.post === slug);
  const project = projects.find((p) => p.slug === study?.project);
  const breadcrumbs = {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: site.url },
      { "@type": "ListItem", position: 2, name: "Writing", item: pageUrl("/blog") },
      { "@type": "ListItem", position: 3, name: post.meta.title },
    ],
  };
  const article = {
    "@type": "BlogPosting",
    headline: post.meta.title,
    description: post.meta.description,
    datePublished: post.meta.date,
    url: pageUrl(`/blog/${slug}`),
    image: `${site.url}/og.png`,
    inLanguage: "en",
    // Same @id as the site-wide Person node in JsonLd.tsx, so search engines link the two.
    author: { "@type": "Person", "@id": `${site.url}/#person`, name: person.name, url: site.url },
    mainEntityOfPage: pageUrl(`/blog/${slug}`),
    keywords: post.meta.tags.join(", "),
  };
  const ld = { "@context": "https://schema.org", "@graph": [article, breadcrumbs] };
  return (
    <>
      <div className="reading-progress no-print" aria-hidden="true" />
      <Nav />
      <main id="main" className="mx-auto max-w-2xl px-4 pb-24 pt-32 sm:px-6">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
        <Link href="/blog" className="no-print text-sm text-muted hover:text-fg">← All writing</Link>
        <p className="mt-8 font-mono text-xs text-faint">
          <time dateTime={post.meta.date}>
            {new Date(post.meta.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
          </time>{" "}
          · {post.meta.readingMinutes} min read
        </p>
        <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.03em] sm:text-4xl">{post.meta.title}</h1>
        <div className="mt-4 flex flex-wrap gap-2">
          {post.meta.tags.map((t) => <span key={t} className="chip">{t}</span>)}
        </div>
        <article className="prose-blog mt-10" dangerouslySetInnerHTML={{ __html: post.html }} />
        {project && (
          // A plain link: a full page load lets the home page open the project from its address.
          <a href={`/#project-${project.slug}`} className="no-print card card-hover group mt-12 block p-5">
            <span className="block font-mono text-xs text-ember">The project behind this post</span>
            <span className="mt-2 block font-medium leading-snug transition-colors group-hover:text-ember">{project.title}</span>
            <span className="mt-1 block text-sm text-muted">{project.tagline}</span>
          </a>
        )}
        {(newer || older) && (
          <nav aria-label="More posts" className="no-print mt-4 grid gap-4 sm:grid-cols-2">
            {[{ label: "Newer post", p: newer }, { label: "Older post", p: older }].map(({ label, p }) =>
              p ? (
                <Link key={label} href={`/blog/${p.slug}`} className="card card-hover group p-5 only:sm:col-span-2">
                  <span className="block font-mono text-xs text-faint">{label}</span>
                  <span className="mt-2 block text-sm font-medium leading-snug transition-colors group-hover:text-ember">{p.title}</span>
                </Link>
              ) : null,
            )}
          </nav>
        )}
        <div className="no-print mt-10 flex items-center justify-between border-t border-line pt-6 text-sm text-muted">
          <Link href="/blog" className="hover:text-fg">← All writing</Link>
          <a href="#top" className="hover:text-fg">Back to top ↑</a>
        </div>
      </main>
      <Footer />
    </>
  );
}
