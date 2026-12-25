import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

// Every page after the home ends with a link to the next one in the nav order; the footer says who publishes the site, as on the validated boards.
const built = existsSync(new URL("../out/flow/index.html", import.meta.url));
const out = (f) => new URL(`../out/${f}`, import.meta.url);
const html = (f) => readFileSync(out(f), "utf8");
const pagesSource = readFileSync(new URL("../lib/pages.ts", import.meta.url), "utf8");
const slugs = [...pagesSource.slice(pagesSource.indexOf("PAGES = ["), pagesSource.indexOf("] as const")).matchAll(/slug: "([a-z]*)"/g)].map((m) => m[1]);
const path = (locale, slug) => `${locale === "fr" ? "fr/" : ""}${slug}/index.html`;
const url = (locale, slug) => `${locale === "fr" ? "/fr" : ""}/${slug}/`;
const foot = (page) => /<nav[^>]*kz-page-foot[\s\S]*?<\/nav>/.exec(page)?.[0] ?? "";

test("the nav order has five pages, the flow first", () => assert.deepEqual(slugs, ["flow", "rules", "alerts", "cockpit", "proofs"]));

for (const locale of ["en", "fr"]) {
  slugs.forEach((slug, i) => {
    test(`${locale}/${slug}: ends with the link to the next page, and the previous one`, { skip: !built }, () => {
      const nav = foot(html(path(locale, slug)));
      assert.match(nav, /^<nav[^>]*aria-label="[^"]+"/, "a named nav");
      const next = slugs[i + 1];
      const prev = slugs[i - 1];
      if (next === undefined) assert.doesNotMatch(nav, /rel="next"/, "the last page has no next");
      else assert.match(nav, new RegExp(`href="${url(locale, next)}"[^>]*rel="next"|rel="next"[^>]*href="${url(locale, next)}"`));
      if (prev === undefined) assert.doesNotMatch(nav, /rel="prev"/, "the first page has no previous");
      else assert.match(nav, new RegExp(`href="${url(locale, prev)}"[^>]*rel="prev"|rel="prev"[^>]*href="${url(locale, prev)}"`));
    });
  });
}

for (const [locale, publisher, contact, privacy] of [
  ["en", "Publisher", "Contact us", "Privacy"],
  ["fr", "Éditeur", "Nous contacter", "Confidentialité"],
]) {
  test(`${locale}: the footer names the publisher, how to write to it and its privacy page, and nothing else`, { skip: !built }, () => {
    const page = html(path(locale, "flow"));
    const footer = page.slice(page.indexOf("<footer"), page.indexOf("</footer>"));
    assert.ok(footer.includes(`>${publisher}</p>`));
    const links = [...footer.matchAll(/<a href="([^"]+)"[^>]*>([^<]*)/g)].map(([, href, words]) => [words, new URL(href).pathname]);
    assert.deepEqual(links, [
      [contact, `/${locale}/contact`],
      ["Krizaka", `/${locale}`],
      ["", "/"], // the mark, named « Krizaka »
      [privacy, `/${locale}/privacy`],
    ]);
  });
}

test("the words of the previous and next links come from the site's messages", () => {
  for (const l of ["en", "fr"]) {
    const m = JSON.parse(readFileSync(new URL(`../messages/${l}.json`, import.meta.url), "utf8"));
    assert.ok(m.pageFoot.previous && m.pageFoot.next && m.pageFoot.label);
  }
});
