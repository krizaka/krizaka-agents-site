#!/usr/bin/env node
/* Records the film of the home page (krizaka-internal#7384): the real console, read from a krizaka-agents checkout and fed with
   invented data (world.mjs), filmed picture by picture on the Cahier stage (stage/), then encoded by ffmpeg into public/film/.
   Usage: npm run film -- --from <krizaka-agents checkout> [--only wide-dark] [--stills <dir>]
   `--stills` writes a few pictures of the story and no film. Needs ffmpeg (libx264, libsvtav1) and Playwright's Chromium. */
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

/** One version's stage, warmed up to the second 0 of the story; `shoot(frame)` draws a picture and returns it. */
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
  const shoot = async (frame) => {
    const ms = Math.round((frame * 1000) / story.fps);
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
    const { data } = await devtools.send("Page.captureScreenshot", { format: "png", optimizeForSpeed: true });
    return Buffer.from(data, "base64");
  };
  const close = async () => {
    await context.close();
    server.stop();
  };
  return { shoot, close };
}

/** Films one version into a lossless file, at its final size. */
async function film(stage, size, target) {
  const scale = `scale=${size.width}:${size.height}:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p`;
  const encoder = spawn(
    FFMPEG,
    ["-y", "-v", "error", "-f", "image2pipe", "-c:v", "png", "-r", String(story.fps), "-i", "-", "-vf", scale, "-c:v", "libx264", "-preset", "veryfast", "-qp", "0", target],
    { stdio: ["pipe", "ignore", "inherit"] },
  );
  const closed = once(encoder, "close");
  for (let frame = 0; frame < story.fps * story.seconds; frame += 1)
    if (!encoder.stdin.write(await stage.shoot(frame))) await once(encoder.stdin, "drain");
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

/** The published files of one version: AV1 first, H.264 for the others, and the poster. No sound track. */
async function publish(browser, master, name) {
  const out = join(root, "public", "film");
  mkdirSync(out, { recursive: true });
  const files = { av1: join(out, `${name}.webm`), h264: join(out, `${name}.mp4`), poster: join(out, `${name}.webp`) };
  await ffmpeg(["-y", "-v", "error", "-i", master, "-an", "-c:v", "libsvtav1", "-crf", "30", "-preset", "4", "-g", "150", "-svtav1-params", "tune=0", ...COLOUR, files.av1]);
  await ffmpeg(["-y", "-v", "error", "-i", master, "-an", "-c:v", "libx264", "-crf", "21", "-preset", "veryslow", "-tune", "animation", "-profile:v", "high", ...COLOUR, "-movflags", "+faststart", files.h264]);
  const still = `${master}.png`;
  await ffmpeg(["-y", "-v", "error", "-ss", String(story.poster), "-i", master, "-frames:v", "1", still]);
  writeFileSync(files.poster, await toWebp(browser, readFileSync(still)));
  for (const file of Object.values(files)) {
    const { size } = statSync(file);
    console.log(`${file}: ${Math.round(size / 1024)} KB`);
    if (size > MAX_BYTES) throw new Error(`${file} is over 3 MB`);
  }
}

async function stills(stage, folder, name) {
  mkdirSync(folder, { recursive: true });
  for (let frame = 0; frame < story.fps * story.seconds; frame += 1) {
    const picture = await stage.shoot(frame);
    if (frame % (story.fps / 2) === 0) writeFileSync(join(folder, `${name}-${String(frame / story.fps).padStart(4, "0")}.png`), picture);
  }
}

async function main() {
  const { values } = parseArgs({ options: { from: { type: "string" }, only: { type: "string" }, stills: { type: "string" } } });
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
        const master = join(work, `${name}.mkv`);
        await film(stage, FRAMINGS[framing], master);
        await publish(browser, master, name);
      }
      await stage.close();
    }
  } finally {
    await browser.close();
    rmSync(work, { recursive: true, force: true });
  }
}

await main();
