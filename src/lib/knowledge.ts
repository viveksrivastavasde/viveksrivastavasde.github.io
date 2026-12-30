import {
  about,
  awards,
  caseStudies,
  certifications,
  codingProfiles,
  education,
  experience,
  faq,
  metrics,
  person,
  projects,
  site,
  skillGroups,
} from "@/data/profile";

export type Chunk = { id: string; title: string; text: string };

/** Flattens the profile into retrievable chunks — the assistant's knowledge base. */
export function buildChunks(): Chunk[] {
  const chunks: Chunk[] = [];
  chunks.push({
    id: "summary",
    title: "Summary",
    text: `${person.name} is an ${person.role}. ${person.positioning} ${person.availability}. Location: ${person.location}. Languages: ${person.languages.join(", ")}. Contact: ${person.email}. Key metrics: ${metrics.map((m) => `${m.value} ${m.label}`).join("; ")}.`,
  });
  chunks.push({ id: "story", title: "Story & mission", text: `${about.story.join(" ")} Mission: ${about.mission}` });
  chunks.push({
    id: "values",
    title: "Values & leadership",
    text: about.values.map((v) => `${v.title}: ${v.body}`).join(" "),
  });
  for (const e of experience) {
    chunks.push({
      id: `exp-${e.company}`,
      title: `${e.role} at ${e.company}`,
      text: `${e.role} at ${e.company}${e.client ? ` (client: ${e.client})` : ""}, ${e.period}, ${e.location}. ${e.summary} ${e.highlights.join(" ")} Stack: ${e.stack.join(", ")}.${e.award ? ` Award: ${e.award}.` : ""}`,
    });
  }
  for (const p of projects) {
    chunks.push({
      id: `proj-${p.slug}`,
      title: `Project: ${p.title}`,
      text: `${p.title} — ${p.tagline} Problem: ${p.problem} Solution: ${p.solution} Challenges: ${p.challenges.join(" ")} Stack: ${p.stack.join(", ")}. Impact: ${p.impact.join("; ")}.${p.live ? ` Live: ${p.live}` : ""}${p.github ? ` GitHub: ${p.github}` : ""}${p.confidential ? " (Client work; code is confidential.)" : ""}`,
    });
  }
  for (const c of caseStudies) {
    chunks.push({
      id: `case-${c.slug}`,
      title: `Case study: ${c.title}`,
      text: `${c.title} (${c.context}). ${c.question} Approach: ${c.approach.join(" ")} Trade-offs: ${c.tradeoffs.map((t) => `${t.choice} — ${t.why}`).join(" ")} Result: ${c.result}`,
    });
  }
  for (const g of skillGroups) {
    chunks.push({ id: `skills-${g.name}`, title: `Skills: ${g.name}`, text: `${g.name}: ${g.skills.map((s) => s.name).join(", ")}.` });
  }
  chunks.push({
    id: "education",
    title: "Education, certifications & awards",
    text: `Education: ${education.degree}, ${education.school}, ${education.period}, ${education.grade}. Certifications: ${certifications.map((c) => `${c.name} (${c.issuer}${c.year ? ` ${c.year}` : ""})`).join("; ")}. Awards: ${awards.map((a) => `${a.name} ${a.year} at ${a.org}`).join("; ")}. Competitive programming: ${codingProfiles.map((p) => `${p.name} ${p.stat} — ${p.detail}`).join("; ")}.`,
  });
  for (const f of faq) chunks.push({ id: `faq-${f.q}`, title: f.q, text: `${f.q} ${f.a}` });
  return chunks;
}

/** The part of the home page that shows what an answer quotes, or undefined when nothing does. */
export function sourceHref(title: string): string | undefined {
  const project = projects.find((p) => title === `Project: ${p.title}`);
  if (project) return `/#project-${project.slug}`;
  const study = caseStudies.find((c) => title === `Case study: ${c.title}`);
  if (study) return `/#case-${study.slug}`;
  if (title === "Projects") return "/#work";
  if (title === "Experience" || experience.some((e) => title === `${e.role} at ${e.company}`)) return "/#experience";
  if (title.startsWith("Skills: ")) return "/#skills";
  if (title === "Story & mission") return "/#about";
  if (title.startsWith("Education")) return "/#credentials";
  return undefined;
}

const STOP = new Set(
  "a an and are as at be by do does for from has have he him his how i in is it its me my of on or tell that the this to was what when where which who why with you your about can did vivek kumar srivastava build built building know knows make made use used done any some there".split(" "),
);

function tokenize(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s]/g, " ")
    .split(/\s+/)
    .map((t) => t.replace(/\.$/, ""))
    .filter((t) => t.length > 1 && !STOP.has(t));
}

/** Everyday words mapped to the ones the profile uses. */
const SYNONYMS: Record<string, string> = {
  study: "education", studied: "education", college: "education", university: "education", degree: "education", school: "education",
  certs: "certifications", certified: "certifications", certificates: "certifications", prizes: "awards", recognition: "awards",
  k8s: "kubernetes", js: "javascript", ts: "typescript", postgres: "postgresql", llms: "llm", genai: "generative",
  remotely: "remote", testing: "test", tests: "test", tested: "test",
};
/** Words that frame a question. Like FILLER below, they only count when nothing more specific was asked: "AWS experience" is about AWS. */
const FRAMING = new Set("experience experienced expertise skill skills skilled worked familiar knowledge proficient strong good much many years".split(" "));

function queryTerms(question: string): string[] {
  const terms = tokenize(question).map((t) => SYNONYMS[t] ?? t);
  const topic = terms.filter((t) => !FRAMING.has(t) && !FILLER.has(t));
  return topic.length ? topic : terms;
}

/** Endings that keep a word's meaning: "agent" finds "agents" and "node" finds "node.js", but "java" does not find "javascript". */
const ENDING = /^(s|es|d|ed|er|ers|ing|ment|ments|ation|ations|al|ly|\.?js|ql)$/;
const matches = (term: string, word: string) =>
  word === term || (term.length > 3 && word.startsWith(term) && ENDING.test(word.slice(term.length)));

/** Small BM25 retriever. The corpus is tiny, so this beats a vector DB on cost and latency. */
export function retrieve(query: string, k = 5): Chunk[] {
  const chunks = buildChunks();
  const docs = chunks.map((c) => tokenize(`${c.title} ${c.text}`));
  const avg = docs.reduce((n, d) => n + d.length, 0) / docs.length;
  const q = queryTerms(query);
  const df = new Map<string, number>();
  for (const d of docs) for (const t of new Set(d)) df.set(t, (df.get(t) ?? 0) + 1);
  const k1 = 1.4;
  const b = 0.5;
  const scored = docs.map((d, i) => {
    let score = 0;
    for (const t of q) {
      const f = d.filter((x) => matches(t, x)).length;
      if (!f) continue;
      const idf = Math.log(1 + (docs.length - (df.get(t) ?? 0) + 0.5) / ((df.get(t) ?? 0) + 0.5));
      score += idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * d.length) / avg)));
    }
    return { chunk: chunks[i], score };
  });
  const ranked = scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score);
  // Drop weak matches so a broad corpus doesn't pad the context with noise.
  const floor = (ranked[0]?.score ?? 0) * 0.4;
  const top = ranked.filter((s) => s.score >= floor).slice(0, k).map((s) => s.chunk);
  // Always keep the summary in context so broad questions get a sensible answer.
  if (!top.some((c) => c.id === "summary")) top.unshift(chunks[0]);
  return top.slice(0, k);
}

/** Words that ask for an introduction without naming a topic. */
const GENERIC = new Set(
  "30 60 second seconds minute give short quick brief summary summarise summarize overview introduce introduction intro background pitch profile hiring manager recruiter developer engineer candidate person guy should we our us hire strengths strength achievement achievements accomplishments biggest greatest proud stand out special".split(" "),
);

type Answer = { text: string; sources: string[] };

/** Words that may surround a topic without changing what is being asked for. */
const FILLER = new Set(
  "show see list view share send get give link url download pdf copy please want like all best top main key notable previous past far work working long each one they".split(" "),
);

/** Requests with one obvious answer. Used only when the question asks for nothing beyond the topic. */
const DIRECT: { topic: Set<string>; /** Words that narrow the topic but do not name it. */ also?: Set<string>; answer: () => Answer }[] = [
  {
    // Only what real users have: demos and research prototypes are left out.
    topic: new Set(["ai", "llm", "generative", "agent", "agents", "agentic"]),
    also: new Set(["production", "rag", "system", "systems", "product", "products", "application", "applications", "app", "apps", "feature", "features", "project", "projects"]),
    answer: () => ({
      text: [
        `• **${experience[0].company}** (current role): ${experience[0].summary}`,
        ...projects.filter((p) => p.category === "ai" && p.featured && (p.confidential || p.live)).map((p) => `• **${p.title}**: ${p.tagline}${p.live ? "" : ` ${p.impact[0]}.`}`),
      ].join("\n"),
      sources: ["Experience", "Projects"],
    }),
  },
  {
    topic: new Set(["project", "projects", "portfolio"]),
    answer: () => ({
      text: projects.filter((p) => p.featured).slice(0, 5).map((p) => `• **${p.title}**: ${p.tagline}`).join("\n"),
      sources: ["Projects"],
    }),
  },
  {
    topic: new Set(["stack", "tech", "technology", "technologies", "tools", "strongest", "skill", "skills"]),
    answer: () => ({
      text: skillGroups.map((g) => `• **${g.name}**: ${[...g.skills].sort((a, b) => b.level - a.level).slice(0, 4).map((s) => s.name).join(", ")}`).join("\n"),
      sources: skillGroups.slice(0, 3).map((g) => `Skills: ${g.name}`),
    }),
  },
  {
    topic: new Set(["company", "companies", "employer", "employers", "job", "jobs", "roles", "career", "history"]),
    answer: () => ({
      text: experience.map((e) => `• **${e.company}**, ${e.period}: ${e.role}`).join("\n"),
      sources: ["Experience"],
    }),
  },
  {
    topic: new Set(["leadership", "lead", "leads", "led", "leading", "leader", "team", "teams", "manage", "managed", "mentor", "mentored", "mentoring"]),
    answer: () => {
      const led = experience.flatMap((e) => {
        const line = [e.summary, ...e.highlights].find((s) => /\b(leading|lead engineer|mentored)\b/i.test(s));
        return line ? [`• **${e.company}**: ${line}`] : [];
      });
      return { text: led.join("\n"), sources: ["Experience"] };
    },
  },
  {
    topic: new Set(["industry", "industries", "sector", "sectors", "domain", "domains"]),
    answer: () => ({ text: faq.find((f) => f.q.startsWith("How much experience"))!.a, sources: ["Experience"] }),
  },
  {
    topic: new Set(["resume", "cv"]),
    answer: () => ({ text: `Download the PDF: ${site.url}${person.resumePdf}\n\nOr read it online: ${site.url}/resume/`, sources: [] }),
  },
  {
    topic: new Set(["github", "repo", "repos", "repositories"]),
    answer: () => ({ text: `Vivek's code is on GitHub: ${person.socials.github}`, sources: [] }),
  },
  {
    topic: new Set(["based", "located", "location", "live", "lives", "city", "country"]),
    answer: () => ({ text: `Vivek is based in **${person.location}**. ${person.availability}.`, sources: ["Summary"] }),
  },
];

/** A role in brief: what it was, and the two results listed first in the profile. */
const roleAnswer = (e: (typeof experience)[number]): Answer => ({
  text: `**${e.role}** at ${e.company}${e.client ? ` (client: ${e.client})` : ""}, ${e.period}.\n\n${e.summary}\n\n${e.highlights.slice(0, 2).map((h) => `• ${h}`).join("\n")}`,
  sources: [`${e.role} at ${e.company}`],
});

const spaced = (s: string) => ` ${s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()} `;

/** "What did Vivek do at BridgeNext?" is about the job there. A question that also names a topic ("RAG at Concentrix") still searches. */
function companyAnswer(question: string, terms: Set<string>): Answer | undefined {
  const job = experience.find((e) =>
    [e.company, e.company.replace(/ (AI|Catalyst)$/, ""), e.client?.replace(/ \(.*/, "")].some((name) => name && spaced(question).includes(spaced(name))),
  );
  if (!job) return;
  const known = new Set([...tokenize(`${job.company} ${job.client ?? ""}`), "project", "projects", "role", "job", "company"]);
  return [...terms].every((t) => known.has(t) || FILLER.has(t) || FRAMING.has(t)) ? roleAnswer(job) : undefined;
}

function directAnswer(terms: Set<string>): Answer | undefined {
  return DIRECT.find(({ topic, also }) => {
    const rest = [...terms].filter((t) => !topic.has(t));
    return rest.length < terms.size && rest.every((t) => also?.has(t) || FILLER.has(t) || FRAMING.has(t) || GENERIC.has(t));
  })?.answer();
}

const GREETING = /^\W*(hi|hello|hey|good (morning|afternoon|evening)|thanks|thank you)( there| so much| a lot)?\W*$/i;

/** Things recruiters ask that the profile deliberately leaves out. */
const UNSTATED = /\b(salary|compensation|ctc|pay expectations?|day rate|notice period|start date|how soon|freelanc\w*|part[- ]time|contract (work|role|position|basis))\b|\bwhy\b.*\b(leave|left|leaving|quit)\b/i;
const CURRENT_JOB = /\b(current|currently|present|latest|now)\b.*\b(job|role|work|working|company|employer|position|doing)\b|\b(job|role|work|working|company|employer|position|doing)\b.*\b(currently|now|today)\b/i;
const CONTACT = /\b(e-?mail|contact|reach|phone|linkedin)\b/i;

/**
 * Extractive answer with no LLM: picks the sentences that best match the
 * question from the retrieved chunks. Used on the static (GitHub Pages) build
 * and as a fallback on the server. It can only quote the profile, so it never
 * invents anything. `sources` lists only the chunks the answer quotes.
 */
export function localAnswer(question: string, chunks: Chunk[]): Answer {
  const q = new Set(queryTerms(question));
  const relevant = chunks.filter((c) => c.id !== "summary");

  if (GREETING.test(question)) {
    return { text: "Hello! Ask me about Vivek's experience, projects, skills or availability. For example: “What has Vivek built with RAG?”", sources: [] };
  }

  // Questions that name no topic ("a 30-second summary for a hiring manager") get a crafted overview.
  if ([...q].every((t) => GENERIC.has(t))) {
    const text = [
      `**${person.name}** — ${person.role}.`,
      person.positioning,
      `Highlights: ${metrics.slice(0, 4).map((m) => `**${m.value}** ${m.label}`).join(" · ")}.`,
      `Most recently ${experience[0].role} at ${experience[0].company}; before that Concentrix Catalyst (T-Mobile IAM platform) and BridgeNext.`,
      `${person.availability}.`,
    ].join("\n\n");
    return { text, sources: [chunks.find((c) => c.id === "summary")?.title ?? "Summary"] };
  }

  const unknown = {
    text: `That isn't in Vivek's profile, so I won't guess. The quickest way to find out is to ask: ${person.email}.`,
    sources: [],
  };
  if (UNSTATED.test(question)) return unknown;
  if (CONTACT.test(question)) {
    return { text: `Email **${person.email}** or message Vivek on LinkedIn: ${person.socials.linkedin}`, sources: [] };
  }

  if (CURRENT_JOB.test(question)) {
    return roleAnswer(experience[0]);
  }

  const direct = companyAnswer(question, q) ?? directAnswer(q);
  if (direct) return direct;

  // FAQ matches already hold a complete, reviewed answer: return it whole.
  const faqHit = relevant[0]?.id.startsWith("faq-") ? faq.find((f) => relevant[0].title === f.q) : undefined;
  const signOff = `Anything else? Email ${person.email}.`;
  if (faqHit) return { text: `${faqHit.a}\n\n${signOff}`, sources: [faqHit.q] };

  type S = { text: string; title: string; score: number; hits: number; order: number };
  const sentences: S[] = [];
  // The summary is only quoted when nothing more specific matched, e.g. for spoken languages.
  const pool = relevant.length ? relevant : chunks;
  pool.forEach((c, ci) => {
    c.text
      .split(/(?<=[.!?])\s+(?=[A-Z])/)
      .filter((t) => t.length > 25 && !t.trim().endsWith("?"))
      .forEach((text, si) => {
        const toks = tokenize(text);
        const hits = toks.filter((t) => [...q].some((w) => matches(w, t))).length;
        // Earlier chunks are better matches; small boost keeps their sentences first.
        sentences.push({ text, title: c.title, score: hits + (pool.length - ci) * 0.15, hits, order: ci * 100 + si });
      });
  });
  const best = sentences
    .filter((s) => s.hits >= 1)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .sort((a, b) => a.order - b.order);
  if (!best.length) return unknown;

  return {
    text: [...best.map((s) => `• ${s.text}`), `\n${signOff}`].join("\n"),
    sources: [...new Set(best.map((s) => s.title))],
  };
}
