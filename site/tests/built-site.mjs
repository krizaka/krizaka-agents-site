/* The built site in a real browser: the pages of out/ on the loopback, opened in Playwright's Chromium. Shared by the tests that look
   at a page as a visitor does; each skips itself before a build (published-texts.mjs `built`). */
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { extname, join } from "node:path";
import { chromium } from "playwright";
import { root } from "./published-texts.mjs";

const KINDS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webm": "video/webm", ".mp4": "video/mp4", ".woff2": "font/woff2" };

/** The addresses of the pages, in both languages: the home first. */
export const LOCALES = ["en", "fr"];
export const INNER_SLUGS = ["method", "proofs"];
/** The addresses of the former pages, and the page that answers for each. */
export const MOVED = { flow: "method", rules: "method", alerts: "method", cockpit: "" };
const HOMES = { en: "/", fr: "/fr/" };
export const addressOf = (locale, slug) => (slug ? `${HOMES[locale]}${slug}/` : HOMES[locale]);

const isFile = (path) => existsSync(path) && statSync(path).isFile();

/** The file that answers an address, and its status: like GitHub Pages, an unknown address gets 404.html. */
function answerTo(pathname) {
  const path = join(root, "out", pathname.endsWith("/") ? `${pathname}index.html` : pathname);
  return isFile(path) ? { path, status: 200 } : { path: join(root, "out", "404.html"), status: 404 };
}

/** The built site on the loopback; `asked` lists each address in the order the browser asked for it. */
export async function serveBuilt() {
  const asked = [];
  const server = createServer((request, response) => {
    const { pathname } = new URL(request.url, "http://site");
    asked.push(pathname);
    const { path, status } = answerTo(pathname);
    const body = readFileSync(path);
    const range = /bytes=(\d+)-(\d*)/.exec(request.headers.range ?? "");
    const kind = { "Content-Type": KINDS[extname(path)] ?? "application/octet-stream", "Accept-Ranges": "bytes" };
    if (!range) return response.writeHead(status, kind).end(body);
    const [from, to] = [Number(range[1]), range[2] === "" ? body.length - 1 : Number(range[2])];
    return response.writeHead(206, { ...kind, "Content-Range": `bytes ${from}-${to}/${body.length}` }).end(body.subarray(from, to + 1));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return { asked, url: `http://127.0.0.1:${server.address().port}`, stop: () => server.close() };
}

/** One browser on the built site: `check(open, asked)`, where `open` gives a page in a visitor's own context. `theme` is the choice
    the visitor saved (none when it is left out), `colorScheme` the theme of the system. */
export async function withSite(check) {
  const site = await serveBuilt();
  const browser = await chromium.launch();
  const open = async ({ path = "/", theme, colorScheme = "light", width = 1440, height = 900, reducedMotion = "no-preference", javaScriptEnabled = true }) => {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion, colorScheme, javaScriptEnabled });
    if (theme) await context.addInitScript((value) => localStorage.setItem("kz-theme", value), theme);
    const page = await context.newPage();
    page.setDefaultTimeout(10_000);
    await page.goto(site.url + path, { waitUntil: "load" });
    return page;
  };
  try {
    await check(open, site.asked);
  } finally {
    await browser.close();
    site.stop();
  }
}

/** One page of the built site: `check(page, asked)`. */
export const withPage = (options, check) => withSite(async (open, asked) => check(await open(options), asked));

const AXE = createRequire(import.meta.url).resolve("axe-core/axe.min.js");

/** What axe finds in an open page, one line per rule broken. */
export async function axeFindings(page) {
  await page.addScriptTag({ path: AXE });
  const { violations } = await page.evaluate(() => globalThis.axe.run());
  return violations.map(({ id, nodes }) => `${id} — ${nodes.map((node) => node.target).join(", ")}`);
}
