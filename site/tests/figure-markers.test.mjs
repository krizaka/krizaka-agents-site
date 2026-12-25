import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readPage } from "../lib/pages.ts";
import { built, builtTexts, root, walk } from "./published-texts.mjs";

// A « Fig. N » of a source says where its figure is drawn; a reader never sees the marker (krizaka-internal#8079).
const MARKER = /Fig\.\s*\d/;
const PAGES_WITH_A_FIGURE = new Set(["the-flow.en.md", "the-flow.fr.md"]);

test("a source page has a « Fig. N » marker only if it draws a figure", () => {
  const pages = join(root, "content", "pages");
  for (const file of walk(pages).filter((f) => f.endsWith(".md"))) {
    const name = file.split("/").pop();
    if (!PAGES_WITH_A_FIGURE.has(name)) assert.doesNotMatch(readFileSync(file, "utf8"), MARKER, name);
  }
});

test("the figure keeps its caption, without its marker", () => {
  assert.match(readPage("en", "flow").figure, /^The flow: ticket → plan/);
  assert.match(readPage("fr", "flow").figure, /^Le flux : ticket → plan/);
  assert.equal(readPage("en", "rules").figure, null);
});

test("a built page shows no « Fig. N »", { skip: !built() }, () => {
  for (const [file, text] of builtTexts()) assert.doesNotMatch(text, MARKER, file);
});
