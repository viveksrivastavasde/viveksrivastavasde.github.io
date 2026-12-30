import assert from "node:assert/strict";
import { test } from "node:test";
import { education, experience, person, projects } from "@/data/profile";
import { buildChunks, localAnswer, retrieve, sourceHref } from "@/lib/knowledge";

const ask = (question) => localAnswer(question, retrieve(question, 6));

test("introductions get the overview, however they are phrased", () => {
  for (const q of [
    "Give me a 30-second summary of Vivek for a hiring manager.", // hero button
    "Tell me about this developer in 30 seconds.", // chat starter
    "Who is Vivek?",
    "Why should we hire Vivek?",
    "What are his biggest achievements?",
  ]) {
    const { text, sources } = ask(q);
    assert.ok(text.startsWith(`**${person.name}**`), q);
    assert.deepEqual(sources, ["Summary"], q);
  }
});

test("a greeting is greeted", () => {
  for (const q of ["hello", "Hi there!", "Thanks"]) assert.match(ask(q).text, /^Hello!/, q);
});

test("questions the profile cannot answer are declined, without sources", () => {
  for (const q of ["What are Vivek's salary expectations?", "What is the notice period?", "Why did Vivek leave Concentrix?", "Is Vivek open to contract work?", "Can Vivek work in Canada?", "What is the weather in Paris?"]) {
    const { text, sources } = ask(q);
    assert.match(text, /won't guess/, q);
    assert.deepEqual(sources, [], q);
  }
});

test("a skill is never confirmed by a different one that starts the same", () => {
  assert.match(ask("Does Vivek know Java?").text, /won't guess/); // not JavaScript
  assert.match(ask("Does Vivek know Scala?").text, /won't guess/); // not "scalable"
  assert.match(ask("Does Vivek know JavaScript?").text, /JavaScript/);
  assert.match(ask("Has Vivek built an agent?").text, /agents/);
});

test("questions about one skill are answered about that skill", () => {
  assert.match(ask("Does Vivek have AWS experience?").text, /AWS/);
  assert.match(ask("How good is Vivek with Kubernetes?").text, /Kubernetes/);
  assert.match(ask("How many years of experience does Vivek have?").text, /5\+ years/);
});

test("the things recruiters ask for first get a direct answer", () => {
  const { text } = ask("Which companies has Vivek worked at?");
  for (const e of experience) assert.ok(text.includes(e.company), e.company);
  assert.match(ask("How long has Vivek worked at each company, and in what roles?").text, /Apr 2025 — Jun 2026/);
  assert.ok(ask("Show me his projects").text.includes(projects[0].title));
  assert.ok(ask("Can I see Vivek's resume?").text.includes(person.resumePdf));
  assert.ok(ask("What is Vivek's GitHub?").text.includes(person.socials.github));
  assert.match(ask("Where is Vivek based?").text, /India/);
});

test("a question about one employer is answered with the job held there", () => {
  for (const [q, company] of [
    ["What did Vivek do at BridgeNext?", "BridgeNext"],
    ["Tell me about the T-Mobile project", "Concentrix Catalyst"],
    ["What was Vivek's role at Concentrix?", "Concentrix Catalyst"],
  ]) {
    const job = experience.find((e) => e.company === company);
    assert.ok(ask(q).text.includes(job.summary), q);
    assert.deepEqual(ask(q).sources, [`${job.role} at ${company}`], q);
  }
  assert.match(ask("Did Vivek win an award at BridgeNext?").text, /Award/);
});

test("the production AI question on the home page lists systems, without demos or prototypes", () => {
  for (const q of ["What production AI systems has Vivek built?", "What has Vivek built with RAG and LLM agents?", "Does Vivek have AI experience?"]) {
    const { text } = ask(q);
    for (const slug of ["enterprise-rag", "langgraph-automation"]) assert.ok(text.includes(projects.find((p) => p.slug === slug).title), q);
    assert.ok(text.includes(experience[0].company), q);
    for (const slug of ["matchline", "rag-evaluation"]) assert.ok(!text.includes(projects.find((p) => p.slug === slug).title), q);
  }
});

test("the tech stack and strongest skills are listed by group", () => {
  for (const q of ["What is his tech stack?", "What is Vivek's strongest skill?", "What are his top skills?", "Which technologies does Vivek use?"]) {
    for (const skill of ["RAG pipelines", "Node.js / Express", "React 18/19"]) assert.ok(ask(q).text.includes(skill), `${q} ${skill}`);
  }
  assert.match(ask("Does he have testing experience?").text, /coverage|1,650\+ automated tests/);
});

test("leadership and industry questions are answered from the career history", () => {
  for (const q of ["Has he led a team?", "What is Vivek's leadership experience?"]) {
    assert.match(ask(q).text, /6–10 engineers/, q);
    assert.match(ask(q).text, /6-person team/, q);
  }
  assert.match(ask("What industries has Vivek worked in?").text, /telecom, fintech/);
});

test("a longer question about the same topic still searches the profile", () => {
  assert.doesNotMatch(ask("How does the visa project score a resume?").text, /Download the PDF/);
  assert.doesNotMatch(ask("Does Vivek use GitHub Actions?").text, /code is on GitHub/);
});

test("everyday wording finds the right facts", () => {
  assert.match(ask("Where did Vivek study?").text, new RegExp(education.school));
  assert.match(ask("Where does Vivek work now?").text, new RegExp(experience[0].company));
  assert.match(ask("Does Vivek know k8s?").text, /Kubernetes/);
  assert.match(ask("Does Vivek speak Arabic?").text, /Arabic/);
  assert.ok(ask("What is Vivek's email?").text.includes(person.email));
});

test("relocation and visa questions return the reviewed answer whole", () => {
  for (const q of ["Is Vivek open to relocation? Which countries?", "Does Vivek need a visa?", "Can Vivek work remotely?"]) {
    assert.match(ask(q).text, /visa sponsorship/, q);
  }
});

test("sources link to the part of the page they quote", () => {
  // These are facts for the assistant only; no section of the page shows them as such.
  const unlinked = /^(summary|values|faq-)/;
  for (const { id, title } of buildChunks()) assert.equal(!sourceHref(title), unlinked.test(id), title);
  assert.equal(sourceHref(`Project: ${projects[0].title}`), `/#project-${projects[0].slug}`);
});

test("quoted sources are chunks that were retrieved", () => {
  const q = "How does Vivek keep RAG answers grounded?";
  const titles = retrieve(q, 6).map((c) => c.title);
  const { sources } = ask(q);
  assert.ok(sources.length > 0);
  assert.ok(sources.every((s) => titles.includes(s)));
});
