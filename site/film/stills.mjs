#!/usr/bin/env node
/* The still media of the home (krizaka-internal#8078): the real console, read from a krizaka-agents checkout, at four moments of
   one demo ticket's life (demo-world.mjs), in light and in dark, cut to the part of its map that tells the story. Written into
   public/media/, at the addresses of lib/media.ts. Look at the pictures before you commit them.
   Usage: node film/stills.mjs --from <krizaka-agents checkout>. Needs Playwright's Chromium. */
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { chromium } from "playwright";
import { THEMES, capture } from "../lib/media.ts";
import * as demoWorld from "./demo-world.mjs";
import { COMPUTER, checkoutOf, cutOf, openConsole, placesOf } from "./server.mjs";

const PUBLIC = new URL("../public", import.meta.url).pathname;
const { STORY } = demoWorld;
/** The moments, in seconds of the demo story (its BEATS). */
const SECONDS = { session: 3, refused: 9, review: 15, merged: 22.5 };
/** A narrower console lays its panels out in the page, where one product's block of the list of tracks can be cut whole. */
const NARROW = { width: 780, height: 1000 };
/** The width kept of that block, and the margin of the panel around it. */
const BLOCK = { width: 320, margin: 12 };

/** One moment of the map, in its two cuts. */
async function shootMap({ page }, moment, theme) {
  const places = await placesOf(page, STORY.product);
  for (const cut of ["wide", "column"]) await page.screenshot({ path: join(PUBLIC, capture(moment, cut, theme)), clip: cutOf(cut, places) });
}

/** The refused pull request in the words of the console's list of tracks. */
async function shootTrack({ page }, theme) {
  const block = page.locator(`[data-repo="${STORY.repo}"]`).filter({ visible: true }).first();
  await block.scrollIntoViewIfNeeded();
  const { x, y, height } = await block.boundingBox();
  const { width, margin } = BLOCK;
  const clip = { x: Math.round(x) - margin, y: Math.round(y) - margin, width: width + 2 * margin, height: Math.round(height) + 2 * margin };
  await page.screenshot({ path: join(PUBLIC, capture("refused", "track", theme)), clip });
}

async function main() {
  const { values } = parseArgs({ options: { from: { type: "string" } } });
  const checkout = checkoutOf(values.from);
  mkdirSync(join(PUBLIC, "media"), { recursive: true });
  const browser = await chromium.launch();
  const at = async (second, theme, viewport, shoot) => {
    const opened = await openConsole(browser, checkout, demoWorld, { second, theme, viewport, reducedMotion: "reduce" });
    await shoot(opened);
    await opened.close();
  };
  try {
    for (const theme of THEMES) {
      for (const [moment, second] of Object.entries(SECONDS)) await at(second, theme, COMPUTER, (opened) => shootMap(opened, moment, theme));
      await at(SECONDS.refused, theme, NARROW, (opened) => shootTrack(opened, theme));
      console.log(`${theme}: done`);
    }
  } finally {
    await browser.close();
  }
}

await main();
