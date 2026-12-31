import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { addressOf, LOCALES, MOVED, withSite } from "./built-site.mjs";
import { built, root } from "./published-texts.mjs";

// The addresses of the former pages, kept by a bookmark, a search engine or a chapter of our blog (krizaka-internal#8673).
const skip = { skip: !built() };
const everyMove = LOCALES.flatMap((locale) => Object.entries(MOVED).map(([from, to]) => ({ from: addressOf(locale, from), to: addressOf(locale, to), locale })));

test("an old address leads to its new page, in its language", skip, () =>
  withSite(async (open) => {
    assert.equal(everyMove.length, 8);
    for (const { from, to, locale } of everyMove) {
      const page = await open({ path: from });
      await page.waitForURL((url) => url.pathname === to);
      assert.equal(await page.evaluate(() => document.documentElement.lang), locale, from);
      await page.context().close();
    }
  }));

test("an old address sends the reader on without a script, and no search engine keeps it", skip, () => {
  const sitemap = readFileSync(join(root, "out", "sitemap.xml"), "utf8");
  for (const { from, to } of everyMove) {
    const html = readFileSync(join(root, "out", from, "index.html"), "utf8");
    assert.match(html, new RegExp(`<meta http-equiv="refresh" content="0; url=${to}"`, "i"), from);
    assert.match(html, new RegExp(`<link rel="canonical" href="https://agents\\.krizaka\\.com${to}"`), from);
    assert.match(html, /<meta name="robots" content="noindex/, from);
    assert.match(html, new RegExp(`<main[\\s\\S]*<a [^>]*href="${to}"`), `${from}: a link to press`);
    assert.ok(!sitemap.includes(`agents.krizaka.com${from}<`), `${from} is not in the sitemap`);
  }
});
