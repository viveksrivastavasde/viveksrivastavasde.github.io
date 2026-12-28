import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { about, caseStudies, experience, person, projects, site, systemDesigns } from "@/data/profile";

const inPublic = (path) => existsSync(new URL(`../public${path}`, import.meta.url));

test("files the profile points at exist", () => {
  for (const path of [person.photo, person.resumePdf, ...projects.flatMap((p) => p.cover ?? [])]) {
    assert.ok(inPublic(path), path);
  }
});

test("the site description fits in a search result, so its ending is not cut off", () => {
  assert.ok(site.description.length <= 160, `${site.description.length} characters`);
});

test("project and case study slugs are unique and safe to use in a link", () => {
  for (const list of [projects, caseStudies]) {
    const slugs = list.map((x) => x.slug);
    assert.equal(new Set(slugs).size, slugs.length);
    for (const slug of slugs) assert.match(slug, /^[a-z0-9-]+$/);
  }
});

test("case studies link to projects and blog posts that exist", () => {
  for (const { slug, project, post } of caseStudies) {
    assert.ok(projects.some((p) => p.slug === project), slug);
    if (post) assert.ok(existsSync(new URL(`../content/blog/${post}.md`, import.meta.url)), post);
  }
});

test("confidential client work never links to source code or a live system", () => {
  for (const p of projects.filter((p) => p.confidential)) {
    assert.equal(p.github, undefined, p.slug);
    assert.equal(p.live, undefined, p.slug);
  }
});

test("architecture diagrams have 4 to 8 distinct steps, the range the layout is drawn for", () => {
  for (const nodes of [...projects.map((p) => p.architecture.nodes), ...systemDesigns.map((s) => s.nodes)]) {
    assert.ok(nodes.length >= 4 && nodes.length <= 8, nodes.join(", "));
    assert.equal(new Set(nodes).size, nodes.length, nodes.join(", "));
  }
});

test("experience runs newest first, and only the current role is open-ended", () => {
  const starts = experience.map((e) => e.start);
  assert.deepEqual(starts, [...starts].sort().reverse());
  assert.deepEqual(experience.map((e) => !e.end), experience.map((_, i) => i === 0));
  assert.equal(about.story.length, experience.length);
});
