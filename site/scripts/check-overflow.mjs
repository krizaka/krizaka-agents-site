#!/usr/bin/env node
/* No horizontal overflow, measured in a real browser (Playwright) on the built site, from a 360 px phone to a 1440 px
   desktop, in both languages and both themes: the document must not be wider than the window, and nothing visible may stick
   out of it unless it sits in a scroller made for that (the table).
   Usage: node scripts/check-overflow.mjs --base http://localhost:3100 [--shots <dir>] */
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";

const WIDTHS = [360, 390, 768, 1024, 1440];
const HOMES = ["/", "/fr/"];
const PATHS = [...HOMES, ...["flow", "rules", "alerts", "cockpit", "proofs"].flatMap((slug) => HOMES.map((home) => `${home}${slug}/`))];
/** The one menu of the bar on a phone: its button shows under 768 px. */
const BAR_MENU = "header button[aria-expanded]:visible";

function measure() {
  const width = document.documentElement.clientWidth;
  const out = [];
  if (document.documentElement.scrollWidth > width + 1) out.push(`the document is ${document.documentElement.scrollWidth}px wide in a ${width}px window`);
  const scrolls = (el) => {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const o = getComputedStyle(p).overflowX;
      if (o === "auto" || o === "scroll" || o === "hidden" || o === "clip") return true;
    }
    return false;
  };
  for (const el of document.body.querySelectorAll("*")) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || (r.right <= width + 1 && r.left >= -1)) continue;
    const style = getComputedStyle(el);
    if (style.visibility === "hidden" || style.display === "none" || style.position === "fixed" || scrolls(el)) continue;
    out.push(`<${el.tagName.toLowerCase()}> spans ${Math.round(r.left)}→${Math.round(r.right)} in a ${width}px window`);
    if (out.length > 6) break;
  }
  return out;
}

/** What is wrong with the margin of an inner page: where its list of pages sits, and what it pushes out once opened on a phone. */
async function marginProblems(page, width) {
  const list = page.locator(".kz-margin-nav .kz-margin-list");
  if ((await list.count()) === 0) return [": the margin nav is missing"];
  const shown = await list.isVisible();
  if (width >= 1024) return shown ? [] : [": the page list is not in the left margin"];
  await page.click(".kz-margin-toggle");
  const opened = (await page.evaluate(measure)).map((issue) => ` (contents open): ${issue}`);
  return shown ? [": the list should sit behind « Contents »", ...opened] : opened;
}

const args = process.argv.slice(2);
const flag = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const base = flag("--base", "http://localhost:3100").replace(/\/$/, "");
const shots = flag("--shots", null);
if (shots) mkdirSync(shots, { recursive: true });
const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch();
const problems = [];
for (const theme of ["dark", "light"]) {
  for (const width of WIDTHS) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce", colorScheme: theme });
    await context.addInitScript((t) => localStorage.setItem("kz-theme", t), theme);
    const page = await context.newPage();
    for (const path of PATHS) {
      await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      if (!HOMES.includes(path)) problems.push(...(await marginProblems(page, width)).map((issue) => `${path} @${width} ${theme}${issue}`));
      for (const issue of await page.evaluate(measure)) problems.push(`${path} @${width} ${theme}: ${issue}`);
      if (width < 768) {
        await page.click(BAR_MENU);
        for (const issue of await page.evaluate(measure)) problems.push(`${path} @${width} ${theme} (menu open): ${issue}`);
        await page.click(BAR_MENU);
      }
      if (shots && (width === 390 || width === 1440))
        await page.screenshot({ path: `${shots}/${path.replaceAll("/", "") || "home"}-${width}-${theme}.png`, fullPage: true });
    }
    await context.close();
  }
}
await browser.close();
if (problems.length) {
  console.error(problems.map((p) => `check-overflow: ${p}`).join("\n"));
  process.exit(1);
}
console.log(`check-overflow: ${PATHS.length} pages × ${WIDTHS.length} widths × 2 themes, no horizontal overflow`);
