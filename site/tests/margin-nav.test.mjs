import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { addressOf, withSite } from "./built-site.mjs";

// The docs layout: the five pages after the home and the current page's sections in the left margin; the bar keeps the page when the language changes.
const built = existsSync(new URL("../out/flow/index.html", import.meta.url));
const html = (f) => readFileSync(new URL(`../out/${f}`, import.meta.url), "utf8");
const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");

test("the bar has no second row of page links", { skip: !built }, () => {
  const bar = /<header[\s\S]*?<\/header>/.exec(html("flow/index.html"))?.[0] ?? "";
  assert.notEqual(bar, "", "a bar");
  assert.doesNotMatch(bar, /href="\/(?:rules|alerts|cockpit|proofs)\//);
});

test("the margin shows from 1024 px", () => {
  assert.match(css, /@media \(min-width: 1024px\)[\s\S]*\.kz-margin-nav[\s\S]*position: sticky/);
});

for (const [locale, prefix, current, sections] of [
  ["en", "flow/index.html", "The flow", 5],
  ["fr", "fr/proofs/index.html", "Preuves", 4],
]) {
  test(`${locale}: the nav lists the five pages, marks the current one and lists its sections`, { skip: !built }, () => {
    const page = html(prefix);
    const nav = /<nav[^>]*kz-margin-nav[\s\S]*?<\/nav>/.exec(page)?.[0] ?? "";
    assert.equal((nav.match(/<a [^>]*href="[^"#]*"/g) ?? []).length, 5, "five pages");
    assert.match(nav, new RegExp(`aria-current="page"[^>]*>${current}<`));
    assert.equal((nav.match(/href="#s\d+"/g) ?? []).length, sections, "its sections");
    assert.match(nav, /<button[^>]*aria-expanded/);
  });
}

/** Changes the language in the bar as a visitor does: the globe on a computer, the menu on a phone. */
async function changeLanguage(page, to) {
  await page.locator("header button[aria-expanded]:visible").click();
  await page.locator(`header a[hreflang="${to}"]:visible`).click();
  await page.waitForFunction((language) => document.documentElement.lang === language, to);
  return new URL(page.url()).pathname;
}

test("the language switch keeps the page", { skip: !built }, () =>
  withSite(async (open) => {
    for (const width of [1440, 390]) {
      for (const slug of ["cockpit", ""]) {
        const page = await open({ path: addressOf("en", slug), width });
        assert.equal(await changeLanguage(page, "fr"), addressOf("fr", slug), `${width}: to French`);
        assert.equal(await changeLanguage(page, "en"), addressOf("en", slug), `${width}: and back`);
      }
    }
    const lost = await open({ path: "/no-such-page/" });
    assert.equal(await changeLanguage(lost, "fr"), "/fr/", "an unknown address leads to the home");
  }));
