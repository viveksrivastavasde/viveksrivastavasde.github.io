import Link from "next/link";
import { getPosts } from "@/lib/blog";
import { Section } from "./Section";
import { Reveal, SectionHeader } from "./Reveal";
import { ArrowRight, ArrowUpRight } from "./Icons";

export function BlogPreview() {
  const posts = getPosts().slice(0, 3);
  if (!posts.length) return null;
  return (
    <Section id="writing">
      <SectionHeader eyebrow="Writing" title="Notes from production." />
      <div className={`grid gap-4 ${posts.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
        {posts.map((p) => (
          <Reveal key={p.slug}>
            <Link href={`/blog/${p.slug}`} className="card card-hover group flex h-full flex-col p-6">
              <p className="flex items-center font-mono text-xs text-faint">
                <time dateTime={p.date}>{new Date(p.date).toLocaleDateString("en-GB", { month: "short", year: "numeric" })}</time><span className="whitespace-pre"> · {p.readingMinutes} min</span>
                <ArrowUpRight className="ml-auto h-4 w-4 transition-colors group-hover:text-ember" />
              </p>
              <h3 className="mt-3 flex-1 font-medium leading-snug group-hover:text-ember">{p.title}</h3>
              <p className="mt-2 text-sm text-muted">{p.description}</p>
            </Link>
          </Reveal>
        ))}
      </div>
      <Link href="/blog" className="mt-6 inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        All posts <ArrowRight />
      </Link>
    </Section>
  );
}
