import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { anchorSections, PAGES, readPage } from "../lib/pages.ts";
import { addressOf, INNER_SLUGS, LOCALES } from "./built-site.mjs";
import { built, root } from "./published-texts.mjs";

// The margin nav gets plain text: React escapes it once, so an entity already in the title would show as « c&#39;est ».
test("a section title is plain text: entities decoded, inline tags dropped, the words of the heading untouched", () => {
  const html = "<h3>§ 1 — Ce que c&#39;est &amp; &quot;ça&quot; &lt;b&gt;</h3><h3>Le <code>flux</code> <em>vu</em></h3>";
  const { html: out, sections } = anchorSections(html);
  assert.deepEqual(sections, [
    { id: "s1", title: 'Ce que c\'est & "ça" <b>' },
    { id: "s-le-flux-vu", title: "Le flux vu" },
  ]);
  assert.equal(out, '<h2 id="s1">Ce que c&#39;est &amp; &quot;ça&quot; &lt;b&gt;</h2><h2 id="s-le-flux-vu">Le <code>flux</code> <em>vu</em></h2>');
});

test("no section title of a real page holds an entity", () => {
  for (const locale of ["fr", "en"])
    for (const s of PAGES.flatMap(({ slug }) => readPage(locale, slug).sections)) assert.doesNotMatch(s.title, /&(#\d+|[a-z]+);/i, s.title);
});

/** The anchors of each page: those of the home are the ones its bar leads to; the others are older than their `h2`, and an address
    someone kept still leads to its section. */
const ANCHORS = {
  "": ["parcours", "decide", "console-titre", "refus", "travail", "limites", "contact"],
  flow: ["s1", "s2", "s3", "s4", "s5"],
  rules: ["s1", "s2", "s3", "s4", "s5", "s6"],
  alerts: ["s1", "s2", "s3", "s4", "s5"],
  cockpit: ["s1", "s2", "s3", "s4", "s5"],
  proofs: ["s1", "s2", "s3", "s4"],
};

test("every section is an h2 with its anchor", { skip: !built() }, () => {
  for (const locale of LOCALES) {
    for (const slug of ["", ...INNER_SLUGS]) {
      const path = addressOf(locale, slug);
      const html = readFileSync(join(root, "out", path, "index.html"), "utf8");
      const headings = [...html.matchAll(/<h([1-6])([^>]*)>/g)].map(([, level, attributes]) => ({ level: Number(level), id: /\bid="([^"]+)"/.exec(attributes)?.[1] }));
      const levels = headings.map((one) => one.level);
      assert.equal(levels[0], 1, `${path}: the title first`);
      levels.slice(1).forEach((level, i) => assert.ok(level > 1 && level <= levels[i] + 1, `${path}: an h${levels[i]} is followed by an h${level}`));
      assert.deepEqual(headings.filter((one) => one.level === 2).map((one) => one.id), ANCHORS[slug], path);
    }
  }
});
