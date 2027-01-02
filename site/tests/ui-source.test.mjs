import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { root, sourceTexts } from "./published-texts.mjs";

// @krizaka/ui is the source of every block and every animation of our sites (krizaka-internal#8673): the site brings words and an order.
const sources = () => sourceTexts().filter(([file]) => file.startsWith("app/"));
/** The one keyframe of the site: the page change, which is the library's, kept to opacity (tests/page-transition.test.mjs). */
const PAGE_CHANGE = "page-in";

test("no animation is written in the site", () => {
  const components = sources().filter(([file]) => file.endsWith(".tsx"));
  assert.ok(components.length > 10);
  for (const [file, text] of components) {
    assert.doesNotMatch(text, /<(?:video|canvas|animate\w*|animateTransform)\b|requestAnimationFrame|setInterval|setTimeout|\banimate-|(?<!view-)\btransition-|@keyframes|\bstyle=\{\{[^}]*(?:animation|transition)/, file);
    assert.doesNotMatch(text, /from "(?:motion|framer-motion|gsap|three|lottie)/, file);
  }
  const css = readFileSync(join(root, "app", "globals.css"), "utf8");
  assert.deepEqual([...css.matchAll(/@keyframes ([\w-]+)/g)].map(([, name]) => name), [PAGE_CHANGE]);
  assert.deepEqual([...css.matchAll(/^\s*(?:animation|transition)(?:-name)?:\s*([^;]+);/gm)].map(([, value]) => value), [PAGE_CHANGE, "none"]);
});

test("the pages are made of the library's blocks", () => {
  const imported = sources().flatMap(([, text]) => [...text.matchAll(/from "(@krizaka\/ui\/beta\/[\w-]+)"/g)].map(([, from]) => from));
  const expected = ["answer-board", "cast-card", "check-table", "decision-card", "departures-board", "exchange-line", "gate-lane", "journey-scene", "plain-figures", "reading-line", "word-marks"];
  assert.deepEqual([...new Set(imported)].sort(), expected.map((name) => `@krizaka/ui/beta/${name}`));
  assert.ok(!existsSync(join(root, "public", "media")), "no recording and no still of ours");
});
