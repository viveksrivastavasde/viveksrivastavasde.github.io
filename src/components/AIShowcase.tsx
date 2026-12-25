"use client";

import { useState } from "react";
import { systemDesigns } from "@/data/profile";
import { ArchitectureDiagram } from "./ArchitectureDiagram";
import { Section } from "./Section";
import { EmbeddingSpace } from "./SectionArt";
import { openChat } from "./ui";
import { Reveal, SectionHeader } from "./Reveal";
import { Sparkle } from "./Icons";

const capabilities = [
  {
    title: "Retrieval-Augmented Generation",
    tag: "RAG",
    proof: "+35% retrieval quality on a 1M-user platform",
  },
  {
    title: "Agentic workflows",
    tag: "LangGraph",
    proof: "−40% manual processing effort",
  },
  {
    title: "LLM product engineering",
    tag: "OpenAI · Claude",
    proof: "Plan generation: days → under 3 s",
  },
  {
    title: "MCP & tool use",
    tag: "MCP",
    proof: "Tool selection in production LangGraph agents",
  },
  {
    title: "Prompt engineering & evals",
    tag: "Quality",
    proof: "DeepLearning.AI certified (2024)",
  },
  {
    title: "Secure, observable AI",
    tag: "Production",
    proof: "Shipped inside a regulated IAM platform",
  },
];

const prompts = [
  "What production AI systems has Vivek built?",
  "How does Vivek keep RAG answers grounded?",
  "Is Vivek open to relocating to Germany or Switzerland?",
];

export function AIShowcase() {
  const [pattern, setPattern] = useState(0);
  return (
    <Section id="ai" art={<EmbeddingSpace />}>
      <SectionHeader
        eyebrow="AI engineering"
        title={
          <>
            GenAI that ships — <span className="text-ember">not just demos.</span>
          </>
        }
        lede="LLM features in production since 2023: search relevance first, then RAG and agents on a telecom identity platform, now code generation for payroll migration."
      />

      <Reveal className="card mb-6 overflow-hidden p-4 sm:p-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="eyebrow">Architectures I reach for</p>
          <div role="group" aria-label="Choose an architecture" className="flex flex-wrap gap-1.5">
            {systemDesigns.map((s, i) => (
              <button
                key={s.title}
                type="button"
                aria-pressed={i === pattern}
                onClick={() => setPattern(i)}
                className={`rounded-full px-3 py-1.5 text-xs transition-colors ${i === pattern ? "bg-fg text-bg" : "border border-line text-muted hover:text-fg"}`}
              >
                {s.title}
              </button>
            ))}
          </div>
        </div>
        <div className="mx-auto max-w-4xl">
          <ArchitectureDiagram key={pattern} nodes={systemDesigns[pattern].nodes} accent={pattern % 2 ? "#7dd3fc" : "#ff7a45"} />
        </div>
      </Reveal>

      <div className="swipe gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-3" tabIndex={0} role="group" aria-label="AI capabilities">
        {capabilities.map((c, i) => (
          <Reveal key={c.title} delay={i * 0.05}>
            <article className="card card-hover flex h-full flex-col p-5">
              <p className="font-mono text-[11px] text-ember">{c.tag}</p>
              <h3 className="mt-2 font-medium">{c.title}</h3>
              <p className="mt-1.5 text-sm text-muted">{c.proof}</p>
            </article>
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-6">
        <div className="card relative overflow-hidden p-6 sm:p-8">
          <div className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-ember/15 blur-3xl" />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-lg">
              <p className="eyebrow">Try it</p>
              <h3 className="mt-2 text-xl font-semibold tracking-tight">This site has an assistant grounded in my career.</h3>
              <p className="mt-2 text-sm text-muted">
                {process.env.NEXT_PUBLIC_STATIC_EXPORT === "1"
                  ? "BM25 retrieval over my profile, running in your browser. It quotes the lines that answer you, names their source and says so when it doesn't know."
                  : "BM25 retrieval over my profile, grounded generation with Claude, streamed to your screen. It refuses to invent experience."}
              </p>
            </div>
            <div className="flex flex-col gap-2">
              {prompts.map((p) => (
                <button
                  key={p}
                  onClick={() => openChat(p)}
                  className="group flex items-center gap-2 rounded-xl border border-line px-4 py-2.5 text-left text-sm text-muted transition-colors hover:border-ember/50 hover:text-fg"
                >
                  <Sparkle className="h-3.5 w-3.5 text-ember" /> {p}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
