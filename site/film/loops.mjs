#!/usr/bin/env node
/* The loops of the home (krizaka-internal#8078): the real console, read from a krizaka-agents checkout and never changed, answered
   with demo-world.mjs and filmed picture by picture at the story's clock. Two screens tell the same change:
     web    the console on a computer, cut to its three products (web-wide), then to the story's product alone (web-column);
     phone  the same page on a phone, scrolled to the same products.
   Each in light and in dark, encoded by ffmpeg into public/media/loops/ at the addresses of lib/media.ts: AV1, H.264 and a poster,
   no sound. No camera move, no drawn overlay, no caption burnt in. The lossless master goes to the system's temporary folder.
   Usage: node film/loops.mjs --from <krizaka-agents checkout> [--only web-light] [--stills <dir>] [--ffmpeg <path>]
   `--stills` writes a few pictures of the story and no film. Needs Playwright's Chromium, and ffmpeg (libx264, libsvtav1) for a film: the installed one,
   or the one at `--ffmpeg`. */
import { spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync, mkdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { pipeline } from "node:stream/promises";
import { parseArgs } from "node:util";
import { chromium } from "playwright";
import { LOOPS, THEMES, loop } from "../lib/media.ts";
import * as demoWorld from "./demo-world.mjs";
import { COMPUTER, WARM_UP_MS, checkoutOf, cutOf, openConsole, placesOf, settle } from "./server.mjs";

const PUBLIC = new URL("../public", import.meta.url).pathname;
const { SECONDS, STORY, beatAt } = demoWorld;
const FPS = 20;
/** The second of the poster: a check has refused the change. */
const POSTER_AT = 9;
/** The first product of the demo world: the phone's screen starts at it, with room above for the camera of a phone's frame. */
const FIRST_PRODUCT = "Shop";
const CAMERA_ROOM = 46;

/** The places ffmpeg is installed in: it is run by its whole path, never searched for. */
const INSTALLED = ["/opt/homebrew/bin/ffmpeg", "/usr/local/bin/ffmpeg", "/usr/bin/ffmpeg"].find((path) => existsSync(path));

/** Each screen: its size, the part of it that is filmed, and the loops made from the film, each with its cut of the picture. */
const SCREENS = {
  web: {
    viewport: COMPUTER,
    async frame(page) {
      const places = await placesOf(page, STORY.product);
      const [wide, column] = [cutOf("wide", places), cutOf("column", places)];
      const crop = [2 * column.width, 2 * column.height, 2 * (column.x - wide.x), 2 * (column.y - wide.y)].join(":");
      return { scroll: 0, clip: wide, loops: { "web-wide": "", "web-column": `crop=${crop},` } };
    },
  },
  phone: {
    viewport: LOOPS.phone,
    async frame(page) {
      const { product } = await placesOf(page, FIRST_PRODUCT);
      return { scroll: Math.round(product) - CAMERA_ROOM, clip: { x: 0, y: 0, ...LOOPS.phone }, loops: { phone: "" } };
    },
  },
};

/** Gives the page `holdAt(ms)`: the console's own motions (a light that runs, a wagon that slides) at the story's clock, never
    at the machine's. */
function holdMotions() {
  const started = new Map();
  const hold = (animation, ms) => {
    if (!started.has(animation)) started.set(animation, ms);
    animation.pause();
    const lasted = ms - started.get(animation);
    if (lasted >= Number(animation.effect.getComputedTiming().endTime)) animation.finish();
    else animation.currentTime = lasted;
  };
  globalThis.holdAt = (ms) => {
    for (const svg of document.querySelectorAll("svg")) {
      svg.pauseAnimations();
      svg.setCurrentTime(ms / 1000);
    }
    for (const animation of document.getAnimations()) hold(animation, ms);
  };
}

/** One screen's console at the second 0 of the story; `shoot(second)` draws a picture and returns it. */
async function openScreen(browser, checkout, screen, theme) {
  const { viewport, frame } = SCREENS[screen];
  const { page, film, start, close } = await openConsole(browser, checkout, demoWorld, { theme, viewport, reducedMotion: "no-preference" });
  const { scroll, clip, loops } = await frame(page);
  await page.evaluate((y) => scrollTo(0, y), scroll);
  await page.evaluate(holdMotions);
  let elapsed = 0;
  const shoot = async (second) => {
    const ms = Math.round(second * 1000);
    const turned = beatAt(second) !== beatAt(elapsed / 1000);
    film.second = second;
    film.now = Math.floor((start + WARM_UP_MS + ms) / 1000);
    if (ms > elapsed) await page.clock.runFor(ms - elapsed);
    elapsed = ms;
    if (turned) {
      /* Asks the console to read its data now, as it does when its tab is seen again: every part reads the same beat. */
      await page.evaluate(() => globalThis.dispatchEvent(new Event("visibilitychange")));
      await settle();
      await page.clock.runFor(1); // the page draws what it read
      await settle();
    }
    await page.evaluate((at) => globalThis.holdAt(at), WARM_UP_MS + ms);
    return page.screenshot({ clip, type: "png" });
  };
  return { shoot, close, loops };
}

/** Starts ffmpeg; `ended` settles with it. */
function ffmpeg(command, args, stdin = "ignore") {
  const child = spawn(command, ["-y", "-v", "error", ...args], { stdio: [stdin, "ignore", "inherit"], env: { ...process.env, SVT_LOG: "1" } });
  const ended = once(child, "close").then(([code, signal]) => {
    if (code !== 0) throw new Error(`ffmpeg ended with ${signal ?? code}`);
  });
  return { stdin: child.stdin, ended };
}

/** The pictures of the whole story, one after the other. */
async function* pictures({ shoot }) {
  for (let frame = 0; frame < FPS * SECONDS; frame += 1) yield { frame, picture: await shoot(frame / FPS) };
}

/** Films the whole story into a lossless file. An ffmpeg that dies in the middle of the take ends it, by its end or by its input. */
async function film(opened, master, command) {
  const encoder = ffmpeg(command, ["-f", "image2pipe", "-c:v", "png", "-r", String(FPS), "-i", "-", "-c:v", "libx264rgb", "-preset", "veryfast", "-qp", "0", master], "pipe");
  const take = async function* () {
    for await (const { picture } of pictures(opened)) yield picture;
  };
  const fed = pipeline(take, encoder.stdin).catch(async (error) => {
    await encoder.ended; // a dead ffmpeg says why itself, better than its broken input
    throw error;
  });
  await Promise.all([encoder.ended, fed]);
}

const COLOUR = ["-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709"];
/** FLAT gives H.264's bits to the thin lines of a pale page, which it would lose first. */
const FLAT = "aq-mode=3:aq-strength=1.3:deblock=-1,-1";
const ENCODERS = {
  mp4: ["-c:v", "libx264", "-crf", "20", "-preset", "veryslow", "-g", "100", "-profile:v", "high", "-x264-params", FLAT, "-movflags", "+faststart"],
  webm: ["-c:v", "libsvtav1", "-crf", "34", "-preset", "4", "-g", "400", "-svtav1-params", "tune=0"],
};

/** The published files of one loop, from the master of its screen: AV1, H.264 and the poster, no sound track. */
async function publish(master, name, theme, crop, command) {
  const { poster, sources } = loop(name, theme);
  mkdirSync(join(PUBLIC, dirname(poster)), { recursive: true });
  for (const [kind, address] of Object.entries(sources)) {
    const file = join(PUBLIC, address);
    await ffmpeg(command, ["-i", master, "-an", "-vf", `${crop}scale=out_color_matrix=bt709:out_range=tv,format=yuv420p`, ...ENCODERS[kind], ...COLOUR, file]).ended;
    console.log(`${address}: ${Math.round(statSync(file).size / 1024)} KB`);
  }
  await ffmpeg(command, ["-ss", String(POSTER_AT), "-i", master, "-frames:v", "1", "-vf", `${crop}null`, join(PUBLIC, poster)]).ended;
}

/** A picture every second and a half of the story, to look at. */
async function stills(opened, folder, name) {
  mkdirSync(folder, { recursive: true });
  for await (const { frame, picture } of pictures(opened)) {
    if (frame % (FPS * 1.5) === FPS) writeFileSync(join(folder, `${name}-${(frame / FPS).toFixed(1).padStart(4, "0")}.png`), picture);
  }
}

async function main() {
  const { values } = parseArgs({ options: { from: { type: "string" }, only: { type: "string" }, stills: { type: "string" }, ffmpeg: { type: "string", default: INSTALLED } } });
  const checkout = checkoutOf(values.from);
  if (!values.ffmpeg && !values.stills) throw new Error("ffmpeg is not installed (brew install ffmpeg, apt install ffmpeg)");
  const films = Object.keys(SCREENS).flatMap((screen) => THEMES.map((theme) => ({ screen, theme, name: `${screen}-${theme}` })));
  const chosen = films.filter((one) => !values.only || one.name === values.only);
  if (chosen.length === 0) throw new Error(`--only takes one of ${films.map((one) => one.name).join(", ")}`);
  const work = join(tmpdir(), `krizaka-loops-${process.pid}`);
  mkdirSync(work, { recursive: true });
  const browser = await chromium.launch();
  try {
    for (const { screen, theme, name } of chosen) {
      const opened = await openScreen(browser, checkout, screen, theme);
      if (values.stills) await stills(opened, values.stills, name);
      else {
        const master = join(work, `${name}.mkv`);
        await film(opened, master, values.ffmpeg);
        for (const [made, crop] of Object.entries(opened.loops)) await publish(master, made, theme, crop, values.ffmpeg);
      }
      await opened.close();
    }
  } finally {
    await browser.close();
    rmSync(work, { recursive: true, force: true });
  }
}

await main();
