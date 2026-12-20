#!/usr/bin/env node
/* Records the film of the home page (krizaka-internal#7384): the real console, read from a krizaka-agents checkout and fed with
   invented data (world.mjs), filmed picture by picture on the Cahier stage (stage/), then encoded by ffmpeg into public/film/.
   Usage: npm run film -- --from <krizaka-agents checkout> [--only wide-dark] [--stills <dir>] [--master <dir> [--span 3-5.5]]
   `--stills` writes a few pictures of the story and no film; `--master` keeps the lossless film there, with the files made from it,
   and leaves the site as it is (`--span`: those seconds alone, not encoded). Needs ffmpeg (libx264, libsvtav1) and Playwright's Chromium. */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { once } from "node:events";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { chromium } from "playwright";
import { startServer } from "./server.mjs";
import { beatAt } from "./world.mjs";

const root = new URL("..", import.meta.url).pathname;
const read = (path) => JSON.parse(readFileSync(join(root, path), "utf8"));
const story = read("film/story.json");
const release = read("data/bundle.lock.json").sources[0].release.replace(/^v/, "");

const FRAMINGS = { wide: { width: 1600, height: 1000 }, phone: { width: 780, height: 860 } };
const THEMES = ["dark", "light"];
/** Each picture is drawn twice as large, then reduced: a slow zoom stays steady and the letters keep their edges. */
const OVERSAMPLE = 2;
const WARM_UP_MS = 8000;
/** The film's day, fixed: two recordings of one release show the same time. */
const DAY = Date.parse("2027-01-12T15:30:00Z");
/** What a read needs to reach the screen, in real milliseconds. */
const SETTLE_MS = 120;
const MAX_BYTES = 3 * 1024 * 1024;

/** The places ffmpeg is installed in: it is run by its whole path, never searched for. */
const FFMPEG = ["/opt/homebrew/bin/ffmpeg", "/usr/local/bin/ffmpeg", "/usr/bin/ffmpeg"].find((path) => existsSync(path));

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

async function ffmpeg(args) {
  const child = spawn(FFMPEG, args, { stdio: ["ignore", "ignore", "inherit"], env: { ...process.env, SVT_LOG: "1" } });
  const [code] = await once(child, "close");
  if (code !== 0) throw new Error(`ffmpeg ended with ${code}`);
}

/** One version's stage, warmed up to the second 0 of the story; `shoot(second)` draws a picture and returns it. */
async function openStage(browser, checkout, framing, theme) {
  const film = { second: 0, now: 0 };
  const server = await startServer(checkout, film, release);
  const context = await browser.newContext({ viewport: FRAMINGS[framing], deviceScaleFactor: OVERSAMPLE, colorScheme: theme });
  await context.addInitScript((value) => {
    localStorage.setItem("kz-theme", value);
    document.documentElement?.classList.add(value);
  }, theme);
  const page = await context.newPage();
  page.on("pageerror", (error) => console.error(`the stage: ${error.message}`));
  await page.clock.install({ time: DAY });
  film.now = DAY / 1000;
  await page.goto(`${server.url}/stage?framing=${framing}&steps=${story.steps.map((step) => step.at).join(",")}`);
  await page.evaluate((value) => document.documentElement.classList.add(value), theme);
  await page.clock.pauseAt(DAY + 1000);
  for (let turn = 0; turn < WARM_UP_MS / 500; turn += 1) {
    await page.clock.runFor(500);
    await wait(SETTLE_MS);
  }
  if (!(await page.evaluate(() => stage.ready()))) throw new Error("the console drew no map: is its contract still the one of world.mjs?");
  await page.evaluate(() => document.fonts.ready);
  const devtools = await context.newCDPSession(page);
  let elapsed = 0;
  const shoot = async (second, kept = true) => {
    const ms = Math.round(second * 1000);
    const turned = beatAt(ms / 1000) !== beatAt(elapsed / 1000);
    film.second = ms / 1000;
    film.now = Math.floor((DAY + WARM_UP_MS + ms) / 1000);
    if (ms > elapsed) await page.clock.runFor(ms - elapsed);
    elapsed = ms;
    if (turned) {
      await page.evaluate(() => stage.read());
      await wait(SETTLE_MS);
      await page.clock.runFor(1); // the page draws what it read
      await wait(SETTLE_MS);
    }
    await page.evaluate(([second, at]) => {
      stage.hold(at);
      stage.draw(second);
    }, [ms / 1000, WARM_UP_MS + ms]);
    if (!kept) return null;
    const { data } = await devtools.send("Page.captureScreenshot", { format: "png", optimizeForSpeed: true });
    return Buffer.from(data, "base64");
  };
  const close = async () => {
    await context.close();
    server.stop();
  };
  return { shoot, close };
}

/** Films one version into a lossless file, at its final size: the whole story, or the seconds of `span`. */
async function film(stage, size, target, [from, to]) {
  const scale = `scale=${size.width}:${size.height}:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p`;
  const encoder = spawn(
    FFMPEG,
    ["-y", "-v", "error", "-f", "image2pipe", "-c:v", "png", "-r", String(story.fps), "-i", "-", "-vf", scale, "-c:v", "libx264", "-preset", "veryfast", "-qp", "0", target],
    { stdio: ["pipe", "ignore", "inherit"] },
  );
  const closed = once(encoder, "close");
  for (let frame = 0; frame < story.fps * to; frame += 1) {
    const picture = await stage.shoot(frame / story.fps, frame >= story.fps * from);
    if (picture && !encoder.stdin.write(picture)) await once(encoder.stdin, "drain");
  }
  encoder.stdin.end();
  const [code] = await closed;
  if (code !== 0) throw new Error(`ffmpeg ended with ${code}`);
}

const COLOUR = ["-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709"];
/** A picture as WebP, written by the browser that filmed it: not every ffmpeg has that encoder. */
async function toWebp(browser, png) {
  const page = await browser.newPage();
  const written = await page.evaluate(async (source) => {
    const image = new Image();
    image.src = source;
    await image.decode();
    const canvas = Object.assign(document.createElement("canvas"), { width: image.width, height: image.height });
    canvas.getContext("2d").drawImage(image, 0, 0);
    return canvas.toDataURL("image/webp", 0.9);
  }, `data:image/png;base64,${png.toString("base64")}`);
  await page.close();
  return Buffer.from(written.split(",")[1], "base64");
}

/** H.264 keeps half the pictures: at the limit of size, sharp letters are worth more than a finer motion. FLAT gives its bits to
    the thin lines of a pale page, which it would lose first. */
const MP4_FPS = 30;
const FLAT = "aq-mode=3:aq-strength=1.3:deblock=-1,-1:bframes=8:ref=5";
/** The encoders, each with its qualities, the best first: a film takes the first one that keeps it under the limit. */
const ENCODERS = [
  { kind: "webm", qualities: [34, 37, 40, 42, 44], args: (crf) => ["-c:v", "libsvtav1", "-crf", crf, "-preset", "3", "-g", "600", "-svtav1-params", "tune=0"] },
  { kind: "mp4", qualities: [21, 23, 25, 26, 27], args: (crf) => ["-r", String(MP4_FPS), "-c:v", "libx264", "-crf", crf, "-preset", "veryslow", "-g", "150", "-profile:v", "high", "-x264-params", FLAT, "-movflags", "+faststart"] },
];

/** The published files of one version: AV1 first, H.264 for the others, and the poster. No sound track. */
async function publish(browser, master, name, out) {
  mkdirSync(out, { recursive: true });
  for (const { kind, qualities, args } of ENCODERS) {
    const file = join(out, `${name}.${kind}`);
    for (const quality of qualities) {
      await ffmpeg(["-y", "-v", "error", "-i", master, "-an", ...args(String(quality)), ...COLOUR, file]);
      console.log(`${file}: ${Math.round(statSync(file).size / 1024)} KB at quality ${quality}`);
      if (statSync(file).size <= MAX_BYTES) break;
    }
    if (statSync(file).size > MAX_BYTES) throw new Error(`${file} is over 3 MB`);
  }
  const still = `${master}.png`;
  await ffmpeg(["-y", "-v", "error", "-ss", String(story.poster), "-i", master, "-frames:v", "1", still]);
  writeFileSync(join(out, `${name}.webp`), await toWebp(browser, readFileSync(still)));
}

async function stills(stage, folder, name) {
  mkdirSync(folder, { recursive: true });
  for (let frame = 0; frame < story.fps * story.seconds; frame += 1) {
    const picture = await stage.shoot(frame / story.fps);
    if (frame % (story.fps / 4) < 1) writeFileSync(join(folder, `${name}-${(frame / story.fps).toFixed(2).padStart(5, "0")}.png`), picture);
  }
}

async function main() {
  const { values } = parseArgs({ options: { from: { type: "string" }, only: { type: "string" }, stills: { type: "string" }, master: { type: "string" }, span: { type: "string" } } });
  if (!values.from) throw new Error("say which krizaka-agents checkout holds the console: --from <path>");
  if (!FFMPEG) throw new Error("ffmpeg is not installed (brew install ffmpeg, apt install ffmpeg)");
  const browser = await chromium.launch();
  const work = join(tmpdir(), `krizaka-film-${process.pid}`);
  mkdirSync(work, { recursive: true });
  try {
    const versions = Object.keys(FRAMINGS).flatMap((framing) => THEMES.map((theme) => ({ framing, theme, name: `${framing}-${theme}` })));
    for (const { framing, theme, name } of versions.filter((one) => !values.only || one.name === values.only)) {
      const stage = await openStage(browser, resolve(values.from), framing, theme);
      if (values.stills) await stills(stage, values.stills, name);
      else {
        const master = join(values.master ?? work, `${name}.mkv`);
        const span = (values.span ?? `0-${story.seconds}`).split("-").map(Number);
        await film(stage, FRAMINGS[framing], master, span);
        if (!values.span) await publish(browser, master, name, values.master ?? join(root, "public", "film"));
      }
      await stage.close();
    }
  } finally {
    await browser.close();
    rmSync(work, { recursive: true, force: true });
  }
}

await main();
