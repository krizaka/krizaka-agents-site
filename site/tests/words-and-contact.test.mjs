import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { built, root, sourceTexts, builtTexts } from "./published-texts.mjs";

// The decided words (no « harness » anywhere), the publisher's footer and the way to write to us, on every page, in both languages.
const SLUGS = ["", "flow", "rules", "alerts", "cockpit", "proofs"];
const CONTACT = {
  en: "https://www.krizaka.com/en/contact?topic=other&amp;product=agents&amp;source=agents",
  fr: "https://www.krizaka.com/fr/contact?topic=other&amp;product=agents&amp;source=agents",
};
const pageFile = (locale, slug) => join(root, "out", locale === "fr" ? "fr" : "", slug, "index.html");
/** The origins a page really links to, each address parsed: a name inside another address is not a link to it. */
const origins = (html) => new Set([...html.matchAll(/<a [^>]*href="(https:[^"]+)"/g)].map(([, href]) => new URL(href).origin));
const readBuilt = (locale, slug) => readFileSync(pageFile(locale, slug), "utf8");

test("no « harness » in the sources of the site", () => {
  for (const [path, text] of sourceTexts()) assert.doesNotMatch(text, /harness/i, path);
  assert.doesNotMatch(readFileSync(join(root, "..", "README.md"), "utf8"), /harness/i, "README.md");
});

test("the title and the meta description of the home page are the decided ones (when built)", { skip: !built() }, () => {
  const en = readBuilt("en", "");
  const fr = readBuilt("fr", "");
  assert.match(en, /<title>Krizaka Agents: agents that ship, a person who decides<\/title>/);
  assert.match(fr, /<title>Krizaka Agents\s: des agents qui livrent, une personne qui décide<\/title>/);
  assert.ok(en.includes('<meta name="description" content="For the team that already lets a coding agent propose changes. What cannot be undone waits for a person."'));
  assert.ok(fr.includes('<meta name="description" content="Pour l’équipe qui laisse déjà un agent de code proposer des changements. Ce qui ne se défait pas attend une personne."'));
});

test("every built page: no « harness », the publisher's footer, « Contact us » to the contact form, no e-mail address", { skip: !built() }, () => {
  for (const [path, text] of builtTexts()) assert.doesNotMatch(text, /harness/i, path);
  for (const locale of ["en", "fr"]) {
    for (const slug of SLUGS) {
      const html = readBuilt(locale, slug);
      const where = `${locale}/${slug}`;
      assert.ok(html.includes(`href="${CONTACT[locale]}"`), `${where}: the contact link`);
      assert.ok((html.match(new RegExp(`href="${CONTACT[locale].replaceAll("?", "\\?")}"`, "g")) ?? []).length >= 3, `${where}: the bar or the first screen, the page end and the footer`);
      assert.ok(html.includes(`https://www.krizaka.com/${locale}/privacy`), `${where}: the legal line of the footer`);
      assert.ok(origins(html).has("https://www.krizaka.com"), `${where}: the publisher`);
      assert.ok(html.includes(locale === "fr" ? "Nous contacter" : "Contact us"), `${where}: the words`);
      if (slug) assert.ok(html.includes(locale === "fr" ? "Parlez-nous de votre projet : nous répondons." : "Tell us about your project: we answer."), `${where}: the promise`);
      assert.doesNotMatch(html, /mailto:|[\w.+-]+@[\w-]+\.[a-z]{2,}/i, `${where}: no e-mail address`);
    }
  }
});
