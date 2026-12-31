import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { built, builtTexts, catalogue, root, sourceTexts } from "./published-texts.mjs";

// The public site holds its words, never an extract of the factory (krizaka-internal#8673): no file read from it, no figure of it.
const FIGURE = /\b\d+\s+(agents?|teams?|équipes?|hooks|rules|règles|minutes|hours|heures|days|jours|sessions?|alerts?|alertes?|tickets?|pull requests?|%)(?![\p{L}\w])/iu;
/** A release of Krizaka Agents, or a marker a figure would fill. */
const FACT = /\b(?:v|version )\d+\.\d+|\{\{/i;

test("a figure of the factory is seen where there is one", () => {
  for (const sample of ["12 agents at work", "3 équipes", "in 45 minutes", "120 alertes", "version 1.2.0", "{{denyRules}} rules"]) assert.ok(FIGURE.test(sample) || FACT.test(sample), sample);
  for (const sample of ["3 items, 3 counted", "3 articles, 3 comptés", "Fin décembre 2026", "Two AIs"]) assert.ok(!FIGURE.test(sample) && !FACT.test(sample), sample);
});

test("the site holds no extract of the factory", () => {
  for (const path of ["data", "scripts/bundle.mjs", "lib/facts.ts"]) assert.ok(!existsSync(join(root, path)), path);
  const read = [...LOCALES_WORDS(), ...(built() ? builtTexts() : [])];
  for (const [file, text] of read) {
    assert.doesNotMatch(text, FACT, file);
    assert.doesNotMatch(text.replaceAll(/<[^>]*>/g, " "), FIGURE, file);
  }
  for (const [file, text] of sourceTexts()) assert.doesNotMatch(text, /facts\.json|bundle\.lock/, file);
});

function LOCALES_WORDS() {
  return ["en", "fr"].map((locale) => [`messages/${locale}.json`, JSON.stringify(catalogue(locale))]);
}
