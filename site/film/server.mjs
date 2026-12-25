/* The film's own small server, on the loopback and a free port: the console's built page and files, read from a krizaka-agents
   checkout and never changed, answered with an invented world (the film's world.mjs, or the one it is given); and the stage the
   console is filmed on. It reaches no live service: an address it does not know is a 404.
   For the recorders of the media (loops.mjs, stills.mjs), it also opens the console alone in a browser and says where its parts are. */
import { createServer } from "node:http";
import { existsSync, readFileSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Mascot } from "@krizaka/ui/mascots";
import * as filmWorld from "./world.mjs";

const here = new URL(".", import.meta.url).pathname;
const KIT = join(here, "..", "node_modules", "@krizaka");
const CONSOLE = "src/krizaka_agents/console/web";
const appOf = (checkout) => join(checkout, CONSOLE, "static", "app");
const KINDS = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".json": "application/json", ".html": "text/html" };
const NOT_FOUND = { status: 404, kind: "text/plain", body: "not found" };

/** The bird of each step of the story, in its mood: who carries the ticket, builds, refuses, watches, repairs, reads, counts. */
const BIRDS = [
  ["pigeon", "welcome"],
  ["duck", "welcome"],
  ["owl", "error"],
  ["falcon", "error"],
  ["duck", "success"],
  ["owl", "thinking"],
  ["magpie", "success"],
];

/** The console's page as its own server writes it: the manifest of the built app names the script and the style sheets. */
function consolePage(app) {
  const manifest = Object.values(JSON.parse(readFileSync(join(app, "manifest.json"), "utf8")));
  const entry = manifest.find((one) => one.isEntry);
  const styles = (entry.css ?? []).map((name) => `<link rel="stylesheet" href="/static/app/${name}">`).join("");
  return `<!doctype html><html lang="en" data-surface="product"><head><meta charset="utf-8"><title>Krizaka Agents</title>${styles}<script type="module" src="/static/app/${entry.file}"></script></head><body><div id="root"></div></body></html>`;
}

const stagePage = () => {
  const birds = BIRDS.map(([bird, mood], index) => {
    const drawn = renderToStaticMarkup(createElement(Mascot, { bird, mood, size: 200, animated: false }));
    return `<div class="bird" data-bird="${index}">${drawn}</div>`;
  }).join("");
  return readFileSync(join(here, "stage", "stage.html"), "utf8").replace("<!--birds-->", birds);
};

/** A file under a folder, or the 404: a path never leaves its folder. */
function fileIn(folder, name) {
  const path = normalize(join(folder, name));
  if (!path.startsWith(folder) || !existsSync(path)) return NOT_FOUND;
  return { status: 200, kind: KINDS[extname(path)] ?? "application/octet-stream", body: readFileSync(path) };
}

/** Starts the server; `film` is the recorder's clock (`second` of the story, `now` in epoch seconds), read at each request;
    `world` is what the console is answered with: a `worldAt` and a `flowsAt`. */
export async function startServer(checkout, film, version, world = filmWorld) {
  const app = appOf(checkout);
  const json = (value) => ({ status: 200, kind: "application/json", body: JSON.stringify(value) });
  const html = (body) => ({ status: 200, kind: "text/html; charset=utf-8", body });
  const folders = [["/static/app/", app], ["/kit/", KIT], ["/stage/", join(here, "stage")]];
  const answer = (path) => {
    switch (path) {
      case "/":
        return html(consolePage(app));
      case "/stage":
        return html(stagePage());
      case "/world.json":
        return json(world.worldAt(film.second, film.now, version));
      case "/flows.json":
        return json(world.flowsAt(film.second, film.now));
      case "/favicon.svg":
        return fileIn(join(checkout, CONSOLE), "favicon.svg");
      default: {
        const found = folders.find(([prefix]) => path.startsWith(prefix));
        return found ? fileIn(found[1], path.slice(found[0].length)) : NOT_FOUND;
      }
    }
  };
  const server = createServer((request, response) => {
    const { status, kind, body } = answer(request.url.split("?")[0]);
    response.writeHead(status, { "Content-Type": kind, "Cache-Control": "no-store" });
    response.end(body);
  });
  await new Promise((listening) => server.listen(0, "127.0.0.1", listening));
  return { url: `http://127.0.0.1:${server.address().port}`, stop: () => server.close() };
}

/** The checkout a recorder is given by `--from`; without one that holds the built console, the command ends here with 2. */
export function checkoutOf(from) {
  if (from && existsSync(join(appOf(from), "manifest.json"))) return resolve(from);
  console.error(from ? `no built console in ${from}: is it a krizaka-agents checkout?` : "say which krizaka-agents checkout holds the console: --from <path>");
  process.exit(2);
}

/** The day of the media, fixed: two recordings show the same time. */
const DAY = Date.parse("2027-01-12T15:30:00Z");
/** What a read needs to reach the screen, in real milliseconds. */
const SETTLE_MS = 120;
/** How long the console runs before its first picture, on its own clock. */
export const WARM_UP_MS = 8000;
export const settle = () => new Promise((done) => setTimeout(done, SETTLE_MS));

/** The real console alone in a page, answered with `world` at a second of its story, its clock held after the warm-up.
    `film` is the clock its server reads, `start` the epoch milliseconds of the second 0 of the recording. */
export async function openConsole(browser, checkout, world, { second = 0, theme, viewport, reducedMotion }) {
  const start = DAY + second * 1000;
  const film = { second, now: Math.floor(start / 1000) };
  const lock = JSON.parse(readFileSync(join(here, "..", "data", "bundle.lock.json"), "utf8"));
  const server = await startServer(checkout, film, lock.sources[0].release.replace(/^v/, ""), world);
  const context = await browser.newContext({ viewport, deviceScaleFactor: 2, colorScheme: theme, reducedMotion });
  await context.addInitScript((value) => localStorage.setItem("kz-theme", value), theme);
  const page = await context.newPage();
  page.on("pageerror", (error) => console.error(`the console: ${error.message}`));
  await page.clock.install({ time: start });
  await page.goto(`${server.url}/`);
  await page.evaluate((value) => document.documentElement.classList.add(value), theme);
  await page.clock.pauseAt(start + 1000);
  for (let ran = 0; ran < WARM_UP_MS; ran += 500) {
    await page.clock.runFor(500);
    await settle();
  }
  await page.evaluate(() => document.fonts.ready);
  const close = async () => {
    await context.close();
    server.stop();
  };
  return { page, film, start, close };
}

/** The name the console gives the row above its products: nothing above its words is ever in a picture. */
const UPPER_ROW = "Control tower";
/** Where the console's map is in its page, in CSS pixels: the top of a product's name, and the lowest word of the row above the
    products (its figures have a state under their name). A console that scrolls sideways would be cut wrong: it is refused. */
export async function placesOf(page, product) {
  const { sideways, ...places } = await page.evaluate(([name, row]) => {
    const words = [...document.querySelectorAll("svg text")];
    const boxOf = (said) => {
      const found = words.find((node) => node.textContent.trim() === said);
      if (!found) throw new Error(`the console's map does not say « ${said} »`);
      return found.getBoundingClientRect();
    };
    const { bottom } = boxOf(row);
    const upper = words.map((node) => node.getBoundingClientRect()).filter((box) => box.top < bottom + 40 && box.height > 0);
    const { scrollWidth, clientWidth } = document.documentElement;
    return { product: boxOf(name).y + scrollY, upper: Math.max(...upper.map((box) => box.bottom)) + scrollY, sideways: scrollWidth - clientWidth };
  }, [product, UPPER_ROW]);
  if (sideways > 0) throw new Error(`the console scrolls sideways by ${sideways} px`);
  return places;
}

/** The screen of a computer, and the two cuts of the console on it: its three products with their teams and tracks; the story's
    product alone, from its ring to its track. Each is placed from the name of the story's product, so a map that grows or
    shrinks keeps the same cut, and a cut never goes above the words of the upper row. */
export const COMPUTER = { width: 1440, height: 1000 };
const CUTS = { wide: { x: 100, width: 848, above: 147, below: 233 }, column: { x: 371, width: 300, above: 18, below: 201 } };
export function cutOf(cut, { product, upper }) {
  const { x, width, above, below } = CUTS[cut];
  const y = Math.max(Math.round(product - above), Math.ceil(upper) + 4);
  return { x, y, width, height: Math.round(product + below) - y };
}
