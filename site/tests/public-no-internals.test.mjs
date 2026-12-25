/* agents.krizaka.com says what Krizaka Agents does, never how it is built (krizaka-internal#8053): the public words and, once
   built, every page hold no architecture view, no runtime, no word on the package or the files behind it, and no link to a
   repository a visitor cannot open. Model: public-no-amount.test.mjs. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { test } from "node:test";
import { linkedRepositories, PUBLIC_REPOSITORIES } from "../scripts/publication-rules.mjs";
import { built, builtTexts, root, sourceTexts, walk } from "./published-texts.mjs";

const PUBLIC_WORDS = ["content/", "messages/"];
/** Each kind of internal, and how a page shows it. The runtime is spelled in pieces, so no file of the site names it. */
const INTERNALS = {
  "an architecture view": [/<!--view:/, /data-view=/, /\bkz-arch\b/, /\bagents_(?:context|containers)\b/],
  "the runtime library": [new RegExp(`\\b${["db", "os"].join("")}\\b`, "i")],
  "the package and its command": [/one package with one command/i, /un seul paquet/i, /`kg`|<code>kg<\/code>/],
  "the files behind it": [/data in one file/i, /written in a file/i, /des données dans un seul fichier/i, /écrit dans un fichier/i],
  "the chapter of its architecture": [/\/story\/the-architecture-of-krizaka-agents/],
  "products called open": [/open products/i, /produits ouverts/i],
};

/** The repositories a text links to that a visitor may not open. */
const closedRepositories = (text) => linkedRepositories(text).filter((repository) => !PUBLIC_REPOSITORIES.has(repository));

/** The kinds of internals a text shows, whatever its line breaks. */
export function internalKinds(text) {
  const flat = text.replaceAll(/\s+/g, " ");
  const kinds = Object.keys(INTERNALS).filter((kind) => INTERNALS[kind].some((shown) => shown.test(flat)));
  return [...kinds, ...closedRepositories(flat).map((repository) => `a link to ${repository}`)];
}

test("refuses each kind of internal, and leaves what the site does say", () => {
  for (const sample of [
    "<!--view:pr_life-->",
    '<div class="kz-view" data-view="alert_life">',
    `on the open-source library ${["DB", "OS"].join("")}`,
    "It is one package\nwith one command",
    "avec une seule commande, `kg`",
    "Both lists are data in one file",
    "est écrit dans un\nfichier",
    "https://blog.krizaka.com/fr/story/the-architecture-of-krizaka-agents/",
    "one of our open products",
    "https://github.com/krizaka/verikora/pulls?q=is%3Apr",
    "https://github.com/sovkora/sovkora",
    "https://github.com/krizaka/krizaka-agents",
  ])
    assert.equal(internalKinds(sample).length, 1, sample);
  for (const sample of [
    "https://github.com/krizaka",
    "https://github.com/krizaka/krizaka-ui/pulls?q=is%3Apr",
    "The control tower is ordinary code, with no model.",
  ])
    assert.deepEqual(internalKinds(sample), [], sample);
});

test("no architecture view, runtime or private repository comes back", () => {
  const words = sourceTexts().filter(([path]) => PUBLIC_WORDS.some((dir) => path.startsWith(dir)));
  assert.equal(words.length, 12, "five pages and the messages, in two languages");
  const pages = built() ? builtTexts() : [];
  const offenders = [...words, ...pages].flatMap(([path, text]) => internalKinds(text).map((kind) => `${path}: ${kind}`));
  assert.deepEqual(offenders, []);
});

test("no page's source carries the address of a private repository, its data included", { skip: !built() }, () => {
  const pages = walk(join(root, "out")).filter((f) => /\.(html|txt)$/.test(f));
  assert.ok(pages.length >= 24, "the pages and the data the browser loads for them");
  const offenders = pages.flatMap((f) => closedRepositories(readFileSync(f, "utf8")).map((repository) => `${relative(root, f)}: ${repository}`));
  assert.deepEqual(offenders, []);
});
