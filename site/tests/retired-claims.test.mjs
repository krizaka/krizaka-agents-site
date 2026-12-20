import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { built, builtTexts, root, sourceTexts } from "./published-texts.mjs";

// What Krizaka Agents no longer does (krizaka-internal#5597, #6914): none of these sentences comes back on a page. The retired
// tools are spelled in pieces, so no file of the site names them.
const name = (...parts) => parts.join("");
const RETIRED = [
  /five open pull requests|cinq pull requests ouvertes/i,
  /one session at a time per lane|une session à la fois par voie/i,
  /never writes to GitHub|n'écrit jamais sur\s+GitHub/i,
  /not on the clock|pas sur l'horloge/i,
  /accepted or refused by a person|accepté ou refusé par une personne/i,
  /a person accepts or refuses|une personne les accepte ou les refuse/i,
  /coordinator|coordinateur/i,
  /acceptance (check|session)|recette/i,
  /(38 things are waiting|38 choses vous attendent)/i,
  /\b(the|a) trains?\b|\b(le|un|les) trains?\b/i,
  /9[0-9] (merged )?pull requests (merged|fusionnées)|190[ ,\u202f]000/i,
  new RegExp(name("kz", "-run")),
  new RegExp(name("anti", "gravity"), "i"),
  new RegExp(`\\b${name("a", "gy")}\\b`),
];
/** Words and markup on one line each, as a reader meets them. */
const flat = (text) => text.replaceAll(/\s+/g, " ").replaceAll("&#x27;", "'").replaceAll("&#39;", "'");
const offenders = (entries) => entries.flatMap(([file, text]) => RETIRED.filter((re) => re.test(flat(text))).map((re) => `${file}: ${re}`));

test("the list catches the sentences it retires", () => {
  for (const sentence of ["a repository already at five open pull requests", "It never writes to GitHub.", "Il n'écrit jamais sur\nGitHub.", "puis la met dans le train du dépôt", "Un coordinateur sans modèle"])
    assert.notDeepEqual(offenders([["sample", sentence]]), [], sentence);
  assert.deepEqual(offenders([["sample", "A pull request is a wagon on the track that leads to main."]]), []);
});

test("no page and no word of the site says what is retired", () => {
  const published = sourceTexts().filter(([f]) => /^(content|messages|views|data)\//.test(f));
  assert.ok(published.length >= 16);
  assert.deepEqual(offenders(published), []);
});

test("no figure of Krizaka Agents is typed in a page: it comes from the bundle, as {{name}}", () => {
  const typed = /\b\d+\s+(agents?|teams?|équipes|hooks|rules|règles|minutes|hours|heures|days|jours|sessions|alerts|alertes|pull requests)\b/i;
  for (const [file, text] of sourceTexts().filter(([f]) => f.startsWith("content/"))) assert.doesNotMatch(text, typed, file);
});

test("every built page says which state of Krizaka Agents it describes", { skip: !built() }, () => {
  const { sources } = JSON.parse(readFileSync(join(root, "data", "bundle.lock.json"), "utf8"));
  const pages = builtTexts().filter(([f]) => f.endsWith("index.html") && !f.includes("404") && !f.includes("_not-found"));
  assert.equal(pages.length, 12);
  for (const [file, html] of pages) {
    assert.ok(html.includes(`dateTime="${sources[0].date}"`), `${file}: the date`);
    assert.ok(flat(html).includes(sources[0].release), `${file}: the release`);
    assert.doesNotMatch(html, /\{\{|\}\}/, `${file}: every figure is filled`);
  }
});

test("no built page says what is retired", { skip: !built() }, () => assert.deepEqual(offenders(builtTexts()), []));
