import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { parse } from "parse5";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { KrizakaLogo, ProductLogo } from "@krizaka/ui";
import { addressOf, LOCALES, withSite } from "./built-site.mjs";
import { built, root, walk } from "./published-texts.mjs";

// The product register (krizaka-internal#8079): every page wears the bar, the footer, the faces and the theme of the validated
// boards, drawn by @krizaka/ui, and nothing of the former paper look is left.
const skip = { skip: !built() };
const BOTH = ["light", "dark"];
const pages = () => walk(join(root, "out")).filter((f) => f.endsWith(".html")).map((f) => [relative(root, f), readFileSync(f, "utf8")]);

const all = (node) => [node, ...(node.childNodes ?? []).flatMap(all)];
const attribute = (node, name) => node.attrs?.find((one) => one.name === name)?.value;
const elements = (html) => all(parse(html)).filter((node) => node.tagName);
const inside = (html, tag) => elements(html).filter((node) => node.tagName === tag).flatMap(all);

test("every page wears the product register", skip, () => {
  const read = pages();
  assert.ok(read.length >= 7, "three pages in two languages, and the page of an unknown address");
  for (const [file, html] of read) {
    const nodes = elements(html);
    const document = nodes.find((node) => node.tagName === "html");
    assert.equal(attribute(document, "data-surface"), "product", file);
    assert.doesNotMatch(attribute(document, "class") ?? "", /\b(?:dark|brand-\w+)\b/, `${file}: the theme is the visitor's, the brand Krizaka's`);
    const bars = nodes.filter((node) => node.tagName === "header" && attribute(node, "data-floating") === "true");
    assert.equal(bars.length, 1, `${file}: the library's floating bar`);
    const words = inside(html, "footer").filter((node) => node.nodeName === "#text").map((node) => node.value).join(" ");
    assert.match(words, /Technologies Krizaka Inc\. · Montréal/, `${file}: the library's legal line, without the company's number`);
    assert.doesNotMatch(html, /kz-bar/, file);
  }
});

const shownTheme = (page) =>
  page.evaluate(() => ({
    light: document.documentElement.classList.contains("light"),
    paper: getComputedStyle(document.body).backgroundColor,
    // The colour of the browser's own bar, for the theme of the system.
    around: [...document.querySelectorAll('meta[name="theme-color"]')].filter((one) => matchMedia(one.media).matches).map((one) => {
      const probe = document.createElement("i");
      probe.style.color = one.content;
      return document.body.appendChild(probe) && getComputedStyle(probe).color;
    }),
  }));

test("the theme follows the system", skip, () =>
  withSite(async (open) => {
    for (const colorScheme of BOTH) {
      for (const path of ["/", "/fr/method/"]) {
        const { light, paper, around } = await shownTheme(await open({ path, colorScheme }));
        assert.equal(light, colorScheme === "light", `${path} in a ${colorScheme} system`);
        assert.deepEqual(around, [paper], `${path}: one theme-color, the page's own ground in ${colorScheme}`);
      }
      const chosen = colorScheme === "light" ? "dark" : "light";
      assert.equal((await shownTheme(await open({ theme: chosen, colorScheme }))).light, chosen === "light", "a saved choice wins");
    }
    const page = await open({ colorScheme: "light" });
    await page.emulateMedia({ colorScheme: "dark" });
    await page.waitForFunction(() => !document.documentElement.classList.contains("light"));
  }));

/** The faces the browser really drew an element with, not the ones the styles ask for. */
async function facesOf(page, selector) {
  const session = await page.context().newCDPSession(page);
  await session.send("DOM.enable");
  await session.send("CSS.enable");
  const { root: document } = await session.send("DOM.getDocument");
  const { nodeId } = await session.send("DOM.querySelector", { nodeId: document.nodeId, selector });
  const { fonts } = await session.send("CSS.getPlatformFontsForNode", { nodeId });
  return [...new Set(fonts.map((font) => font.familyName))];
}

test("the two faces are the ones of the register", skip, () =>
  withSite(async (open) => {
    for (const [path, titles, texts] of [
      ["/fr/method/", ["h1", "main h2:not(.sr-only)", "header a"], ["main p", "main li p", "footer li a"]],
      ["/no-such-page/", ["h1", "header a"], ["main p", "footer li a"]],
    ]) {
      const page = await open({ path });
      await page.evaluate(() => document.fonts.ready);
      for (const title of titles) assert.deepEqual(await facesOf(page, title), ["Plus Jakarta Sans"], `${path} ${title}`);
      for (const text of texts) assert.deepEqual(await facesOf(page, text), ["Atkinson Hyperlegible Next"], `${path} ${text}`);
    }
  }));

/** What drew the former look, in the styles of the site. */
const CAHIER_STYLES = [/paper-rule/, /linear-gradient/, /box-shadow:\s*\d+px \d+px 0/, /attr\(data-n\)/, /--kz-font-(?:mono|display):/, /young|courier/i];

test("nothing of the Cahier is drawn", skip, () => {
  const styles = walk(join(root, "app")).filter((f) => f.endsWith(".css") || f.endsWith("fonts.ts"));
  assert.equal(styles.length, 2);
  for (const file of styles) {
    const css = readFileSync(file, "utf8").replaceAll(/\/\*[\s\S]*?\*\//g, "");
    for (const drawn of CAHIER_STYLES) assert.doesNotMatch(css, drawn, relative(root, file));
  }
  for (const [file, html] of pages()) assert.doesNotMatch(html, /§\s*\d|Fig\.\s*\d|data-paper="|kz-chapter/, file);
});

/** The strokes of a drawing: its paths and circles, without the identifiers a render gives them. */
const strokes = (nodes) =>
  nodes.filter((node) => ["path", "circle"].includes(node.tagName)).map((node) => attribute(node, "d") ?? ["cx", "cy", "r"].map((name) => attribute(node, name)).join(" "));
const drawnBy = (mark, props) => strokes(elements(renderToStaticMarkup(createElement(mark, { animated: false, ...props }))));

test("the bar and the footer carry the new marks", skip, () => {
  const agents = drawnBy(ProductLogo, { id: "agents", size: 24 });
  const krizaka = drawnBy(KrizakaLogo, { size: 18 });
  assert.ok(agents.length > 0 && krizaka.length > 0);
  for (const [file, html] of pages()) {
    const brand = inside(html, "header").find((node) => node.tagName === "a");
    assert.deepEqual(strokes(all(brand)), agents, `${file}: the mark of Krizaka Agents`);
    const signature = inside(html, "footer").find((node) => attribute(node, "aria-label") === "Krizaka");
    assert.deepEqual(strokes(all(signature)), krizaka, `${file}: the mark of Krizaka`);
  }
});

/** The visible links and buttons of the bar, with their height and width. */
const targetsOf = (page) =>
  page.locator("header a:visible, header button:visible").evaluateAll((list) =>
    list.map((one) => {
      const { width, height } = one.getBoundingClientRect();
      return { name: one.getAttribute("aria-label") ?? one.textContent, link: one.matches("a:not([hreflang])"), theme: one.hasAttribute("data-mode"), width, height };
    }),
  );

// The approved mock-up of 2026-12-30: the largest words of a page are light. Since the night dress of 2027-01-01 the stamp of an
// answer is a small rubber stamp in the mono face, so it is no longer one of them.
test("the titles, the verdicts, the verbs and the struck claims are in the title face, at its light weight", skip, () =>
  withSite(async (open) => {
    const LARGE = 'main h1, main h2:not(.sr-only), .kz-reading-verdict, .kz-answer-title, .kz-lane-title, .kz-struck-claim, .kz-trail[data-kind="roles"] h3, .kz-cta-title';
    for (const path of ["/fr/", "/fr/method/", "/fr/proofs/"]) {
      const page = await open({ path });
      const looks = await page.locator(LARGE).evaluateAll((all) => all.map((one) => { const { fontFamily, fontWeight } = getComputedStyle(one); return `${fontFamily.split(",")[0]} ${fontWeight}`; }));
      assert.ok(looks.length > 3, path);
      assert.deepEqual([...new Set(looks)], ["titleFace 530"], path);
    }
  }));

test("the targets of the bar are large enough", skip, () =>
  withSite(async (open) => {
    for (const locale of LOCALES) {
      for (const width of [360, 1440]) {
        const page = await open({ path: addressOf(locale, "method"), width, reducedMotion: "reduce" });
        const menu = page.locator("header button[aria-expanded][aria-controls]").last();
        if (width === 360) await menu.click();
        await page.waitForFunction(() => document.getAnimations().every((one) => one.playState === "finished"));
        const targets = await targetsOf(page);
        const large = targets.filter((one) => one.link || one.theme);
        assert.equal(large.filter((one) => one.theme).length, 1, `${width}: the theme button`);
        assert.equal(large.filter((one) => one.link).length, 4, `${width}: the brand, the two pages and « Write to us »`);
        for (const { name, height } of large) assert.ok(height >= 44, `${width}: « ${name} » is ${height}px high`);
        for (const { name, width: across, height } of targets) assert.ok(Math.min(across, height) >= 24, `${width}: « ${name} » is ${across}×${height}px`);
      }
    }
  }));
