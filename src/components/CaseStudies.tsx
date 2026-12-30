import Link from "next/link";
import { caseStudies } from "@/data/profile";
import { CaseStudyLinks } from "./CaseStudyLinks";
import { Section } from "./Section";
import { RequestTrace } from "./SectionArt";
import { Reveal, SectionHeader } from "./Reveal";
import { ArrowRight } from "./Icons";

export function CaseStudies() {
  return (
    <Section id="case-studies" art={<RequestTrace />}>
      <CaseStudyLinks />
      <SectionHeader
        eyebrow="Engineering thinking"
        title="How I think, not just what I shipped."
        lede="Three decisions from real systems, and the trade-offs behind them."
      />
      <div className="space-y-3">
        {caseStudies.map((c) => (
          <Reveal key={c.slug}>
            <details className="card group overflow-hidden" name="case-study">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-2xl p-5 transition-colors hover:bg-white/[0.02] focus-visible:-outline-offset-2 sm:px-8 sm:py-6 [&::-webkit-details-marker]:hidden">
                <div>
                  <p className="font-mono text-xs text-faint">{c.context}</p>
                  <h3 className="mt-2 text-lg font-semibold tracking-tight sm:text-xl">{c.title}</h3>
                  <p className="mt-1 text-sm italic text-muted">“{c.question}”</p>
                </div>
                <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line text-muted transition-transform group-open:rotate-45">+</span>
              </summary>
              {/* A link to this id opens the case study: browsers expand a closed <details> to reach a target inside it. */}
              <div id={`case-${c.slug}`} className="scroll-mt-52 grid gap-8 border-t border-line p-6 sm:p-8 lg:grid-cols-[1.2fr_1fr]">
                <div>
                  <p className="eyebrow mb-3">Approach</p>
                  <ol className="space-y-3">
                    {c.approach.map((a, j) => (
                      <li key={a} className="flex gap-3 text-sm leading-relaxed text-muted">
                        <span className="font-mono text-xs text-ember">{String(j + 1).padStart(2, "0")}</span>
                        {a}
                      </li>
                    ))}
                  </ol>
                </div>
                <div className="space-y-6">
                  <div>
                    <p className="eyebrow mb-3">Trade-offs</p>
                    <ul className="space-y-3">
                      {c.tradeoffs.map((t) => (
                        <li key={t.choice} className="rounded-xl border border-line bg-bg/50 p-4">
                          <p className="text-sm font-medium">{t.choice}</p>
                          <p className="mt-1 text-sm text-muted">{t.why}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl border border-ember/30 bg-ember-soft p-4">
                    <p className="eyebrow mb-1 text-ember">Result</p>
                    <p className="text-sm">{c.result}</p>
                  </div>
                  {c.post && (
                    <Link href={`/blog/${c.post}`} className="-my-1.5 inline-flex items-center gap-1.5 py-1.5 text-sm text-ember hover:text-fg">
                      Read the full write-up <ArrowRight />
                    </Link>
                  )}
                </div>
              </div>
            </details>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
