import assert from "node:assert/strict";
import { test } from "node:test";
import { getPost, getPosts } from "@/lib/blog";

const posts = getPosts();

test("every post has what search results, the feed and link previews need", () => {
  assert.ok(posts.length > 0);
  for (const p of posts) {
    assert.ok(p.title && p.tags.length, p.slug);
    assert.ok(p.description.length >= 50 && p.description.length <= 160, `${p.slug}: description is ${p.description.length} characters`);
    assert.match(p.date, /^\d{4}-\d{2}-\d{2}$/, p.slug);
    assert.ok(!Number.isNaN(Date.parse(p.date)), p.slug);
  }
});

test("posts are listed newest first", () => {
  const dates = posts.map((p) => p.date);
  assert.deepEqual(dates, [...dates].sort().reverse());
});

test("every section heading has its own link", async () => {
  for (const { slug } of posts) {
    const { html } = await getPost(slug);
    const ids = [...html.matchAll(/<h[23] id="([^"]*)"/g)].map((m) => m[1]);
    assert.equal(ids.length, html.match(/<h[23]/g).length, slug);
    assert.ok(ids.every(Boolean), slug);
    assert.equal(new Set(ids).size, ids.length, slug);
  }
});

test("a slug cannot reach files outside the blog folder", async () => {
  assert.equal(await getPost("../../README"), null);
});
