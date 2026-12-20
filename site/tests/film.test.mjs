import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import { chromium } from "playwright";
import { FILM_SIZES, FILM_STEPS, posterOf, sourcesOf, stepAt } from "../lib/film.ts";
import { BEATS, TICKET, beatAt, flowsAt, worldAt } from "../film/world.mjs";
import { COLUMNS, PRODUCTS as PRODUCTS_OF_LANES, PULL, STORY, TRACKER } from "../film/stage/board.mjs";
import { problems } from "../scripts/publication-rules.mjs";
import { built, root } from "./published-texts.mjs";

// The film of the home (krizaka-internal#7384): its files, its invented data, its captions, and how the built page plays it.
const MAX_BYTES = 3 * 1024 * 1024;
const VERSIONS = ["wide", "phone"].flatMap((framing) => ["dark", "light"].map((theme) => ({ framing, theme })));
const messages = (locale) => JSON.parse(readFileSync(join(root, "messages", `${locale}.json`), "utf8"));
const story = JSON.parse(readFileSync(join(root, "film", "story.json"), "utf8"));

test("the film lasts 28 to 34 seconds and tells seven steps, each with its caption in both languages", () => {
  assert.ok(story.seconds >= 28 && story.seconds <= 34);
  assert.deepEqual(FILM_STEPS.map((step) => step.id), ["ready", "team", "refuse", "alert", "resolved", "review", "merge"]);
  for (const locale of ["en", "fr"]) assert.deepEqual(Object.keys(messages(locale).film.steps), FILM_STEPS.map((step) => step.id), locale);
  assert.equal(stepAt(0), "ready");
  for (const { id, at } of FILM_STEPS) assert.equal(stepAt(at), id);
  assert.equal(stepAt(story.seconds), "merge");
});

test("each version has its AV1 film, its MP4 and its poster, each at most 3 MB", () => {
  for (const { framing, theme } of VERSIONS) {
    const [first, second] = sourcesOf(framing, theme);
    assert.match(first.type, /av01/);
    assert.equal(second.type, "video/mp4");
    for (const file of [first.src, second.src, posterOf(framing, theme)]) {
      const path = join(root, "public", file);
      assert.ok(existsSync(path), file);
      assert.ok(statSync(path).size <= MAX_BYTES, `${file}: at most 3 MB`);
    }
  }
});

const PRODUCTS = new Set(["verikora", "folioviv", "sovkora"]);
/** The film names the board's own tracker and the bot, as the founder asked; every other rule of a published text holds. */
const withoutNames = (text) => text.replaceAll(/krizaka-(?:internal|agents\[bot\])/g, "");

test("the console's data are invented: public products, numbers no ticket has, no cost, no critical alert, no link", () => {
  for (const { at } of BEATS) {
    const world = worldAt(at, 1_800_000_000, "1.0.0");
    const text = JSON.stringify([world, flowsAt(at, 1_800_000_000)]);
    assert.equal(world.alerts.critical, 0);
    assert.deepEqual(world.sites.map((one) => one.id).filter((id) => !PRODUCTS.has(id)), []);
    assert.deepEqual(world.trains.tracks.map((one) => one.repo).filter((repo) => !PRODUCTS.has(repo)), []);
    assert.deepEqual(problems(withoutNames(text)), []);
    assert.doesNotMatch(withoutNames(text), /https?:|[$€]|\bcost|krizaka-/i);
  }
});

test("the board's cards are named our way, with our columns and chips, and promise nothing", () => {
  assert.deepEqual(COLUMNS.map((one) => one.name), ["Backlog", "Next", "Blocked", "In progress", "In review", "Done"]);
  const cards = [STORY, ...COLUMNS.flatMap((one) => one.cards)];
  assert.equal(new Set(cards.map((one) => one.number)).size, cards.length);
  for (const { number, title, lane, priority } of cards) {
    assert.ok(number > 9300, `#${number}: an invented number, far above the real ones`);
    assert.match(title, /^(?:verikora|folioviv|sovkora|krizaka-ui) · (?:feat|fix|docs|chore|refactor)\([a-z]+\): [a-z]/);
    assert.match(priority, /^P[12]$/);
    assert.ok(Object.hasOwn(PRODUCTS_OF_LANES, lane));
  }
  const said = cards.map((one) => `${one.title} ${one.milestone}`).join("\n");
  assert.deepEqual(problems(withoutNames(said)), []);
  assert.doesNotMatch(said, /secur|legal|law|customer|client|tenant|contract|invoice|\b20\d\d\b/i);
});

test("the board and the console tell one ticket and one pull request", () => {
  assert.equal(STORY.number, TICKET.number);
  assert.equal(PULL.number, TICKET.pr);
  assert.ok(flowsAt(5, 1_800_000_000).flows.some((flow) => flow.ref === `${TRACKER}#${STORY.number}`));
});

test("the data tell the captions: taken, refused once, an alert with its owner, closed, reviewed, merged", () => {
  const from = (id) => FILM_STEPS.find((step) => step.id === id).at;
  const after = (id) => beatAt(from(id) + 0.5);
  const world = (second) => worldAt(second, 1_800_000_000, "1.0.0");
  assert.equal(beatAt(from("team") + 2).stage, "dispatched");
  assert.equal(after("refuse").chip, "red");
  assert.equal(BEATS.filter((beat) => beat.chip === "red").length, 1);
  const [line] = world(from("alert") + 0.5).journal;
  assert.match(line.words, /needs-owner\/sovkora#\d+, held by sovkora-2$/);
  assert.equal(world(from("alert") + 0.5).alerts.warning, 1);
  assert.equal(world(from("resolved") + 0.5).alerts.open, 0);
  assert.equal(after("review").reviewed, true);
  assert.equal(beatAt(from("merge") + 2).merged, true);
  const last = world(story.seconds);
  assert.deepEqual([...new Set(last.trains.tracks.flatMap((one) => one.on_track.map((wagon) => wagon.role)))], ["ok"]);
});

test("the alert runs its real way: the watchdog calls the tower, then the tower writes to the team that holds it", () => {
  const seen = BEATS.filter((beat) => beat.alert).map((beat) => worldAt(beat.at, 1_800_000_000, "1.0.0").journal.find((one) => one.type !== "alert"));
  assert.deepEqual(seen.filter(Boolean).map((one) => [one.from, one.to]), [["watchers", "tower"], ["tower", "sovkora-2"]]);
});

const KINDS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".webm": "video/webm", ".mp4": "video/mp4", ".woff2": "font/woff2" };

/** The built site on the loopback; `asked` lists each address in the order the browser asked for it. */
async function serveBuilt() {
  const asked = [];
  const server = createServer((request, response) => {
    const { pathname } = new URL(request.url, "http://site");
    asked.push(pathname);
    const path = join(root, "out", pathname.endsWith("/") ? `${pathname}index.html` : pathname);
    if (!existsSync(path)) return response.writeHead(404).end();
    const body = readFileSync(path);
    const range = /bytes=(\d+)-(\d*)/.exec(request.headers.range ?? "");
    const kind = { "Content-Type": KINDS[extname(path)] ?? "application/octet-stream", "Accept-Ranges": "bytes" };
    if (!range) return response.writeHead(200, kind).end(body);
    const [from, to] = [Number(range[1]), range[2] === "" ? body.length - 1 : Number(range[2])];
    return response.writeHead(206, { ...kind, "Content-Range": `bytes ${from}-${to}/${body.length}` }).end(body.subarray(from, to + 1));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return { asked, url: `http://127.0.0.1:${server.address().port}`, stop: () => server.close() };
}

async function withHome({ path = "/", theme = "dark", width = 1440, height = 900, reducedMotion = "no-preference" }, check) {
  const site = await serveBuilt();
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion });
    await context.addInitScript((value) => localStorage.setItem("kz-theme", value), theme);
    const page = await context.newPage();
    page.setDefaultTimeout(10_000);
    await page.goto(site.url + path, { waitUntil: "load" });
    await check(page, site.asked);
  } finally {
    await browser.close();
    site.stop();
  }
}
const films = (asked) => asked.filter((path) => /\.(webm|mp4)$/.test(path));
const shownPoster = (page) => page.locator(".kz-film-poster img:visible").evaluate((img) => new URL(img.currentSrc || img.src).pathname);

test("under reduced motion the poster alone shows: no video, no film asked for, nothing moves", { skip: !built() }, () =>
  withHome({ reducedMotion: "reduce" }, async (page, asked) => {
    await page.locator(".kz-film").scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    assert.equal(await page.locator("video").count(), 0);
    assert.equal(await page.locator(".kz-film-button").count(), 0);
    assert.equal(await page.locator(".kz-film-poster img:visible").count(), 1);
    assert.deepEqual(films(asked), []);
    assert.equal(await page.evaluate(() => document.getAnimations().filter((one) => one.playState === "running").length), 0);
  }));

test("the film is lazy: the HTML names no video, and none is asked for before the page has loaded and the film is seen", { skip: !built() }, async () => {
  const html = readFileSync(join(root, "out", "index.html"), "utf8");
  assert.doesNotMatch(html, /<video|rel="preload"[^>]*\/film\//);
  assert.ok([...html.matchAll(/<img [^>]*\/film\/[^>]*>/g)].every(([tag]) => tag.includes('loading="lazy"')));
  await withHome({ height: 320 }, async (page, asked) => {
    await page.waitForTimeout(600);
    assert.deepEqual(films(asked), [], "above the film, nothing is loaded");
    await page.locator(".kz-film-frame").scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector("video")?.currentTime > 0);
    assert.equal(new Set(films(asked)).size, 1, "one version, one file");
  });
});

for (const { framing, theme } of VERSIONS) {
  test(`the home plays the ${framing} film of the ${theme} theme, muted and inline, with no layout shift`, { skip: !built() }, () =>
    withHome({ path: "/fr/", theme, width: framing === "phone" ? 390 : 1440 }, async (page, asked) => {
      const frame = page.locator(".kz-film-frame");
      await frame.scrollIntoViewIfNeeded();
      const before = await frame.boundingBox();
      await page.waitForFunction(() => document.querySelector("video")?.currentTime > 0.3);
      const after = await frame.boundingBox();
      assert.equal(after.height, before.height);
      const { width, height } = FILM_SIZES[framing];
      assert.ok(Math.abs(after.width / after.height - width / height) < 0.01, "the frame has the film's shape");
      assert.ok(films(asked).every((path) => path.startsWith(`/film/${framing}-${theme}.`)));
      assert.equal(await shownPoster(page), posterOf(framing, theme));
      assert.deepEqual(await page.locator("video").evaluate((video) => [video.muted, video.playsInline, video.loop]), [true, true, true]);
    }));
}

test("the caption follows the film, and the visitor can pause it", { skip: !built() }, () =>
  withHome({ path: "/fr/" }, async (page) => {
    const words = messages("fr").film;
    await page.waitForFunction(() => document.querySelector("video")?.currentTime > 0);
    await page.getByRole("button", { name: words.pause }).click();
    for (const { id, at } of FILM_STEPS) {
      await page.locator("video").evaluate((video, second) => { video.currentTime = second; }, at + 0.2);
      await page.waitForFunction((text) => document.querySelector('[aria-current="step"]')?.textContent === text, words.steps[id]);
    }
    const stopped = await page.locator("video").evaluate((video) => video.currentTime);
    await page.waitForTimeout(400);
    assert.equal(await page.locator("video").evaluate((video) => video.currentTime), stopped);
    await page.getByRole("button", { name: words.play }).click();
    await page.waitForFunction((second) => document.querySelector("video").currentTime !== second, stopped);
  }));

test("the home opens with its title, one sentence, the button, then the film, before any other paragraph", { skip: !built() }, () => {
  for (const [file, quote] of [["index.html", "It is what we build our products with."], ["fr/index.html", "C&#39;est avec lui que nous construisons nos produits."]]) {
    const html = readFileSync(join(root, "out", file), "utf8");
    const order = ["<h1", quote, 'data-write-to-us="top"', 'class="kz-film"', 'class="kz-described"', 'id="s1"'].map((mark) => html.indexOf(mark));
    assert.ok(order.every((at) => at > 0), `${file}: ${order}`);
    assert.deepEqual(order, [...order].sort((a, b) => a - b), file);
  }
});

test("the film never shows the name of the private tracker", () => {
  const world = BEATS.flatMap((beat) => [worldAt(beat.at, 1_800_000_000, "1.2.0"), flowsAt(beat.at, 1_800_000_000)]);
  const shown = JSON.stringify([...world, STORY, COLUMNS, PULL, TRACKER]);
  assert.equal(shown.includes("krizaka-internal"), false);
});
