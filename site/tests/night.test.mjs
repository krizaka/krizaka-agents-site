import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { addressOf, LOCALES, withSite } from "./built-site.mjs";
import { built, catalogue, root } from "./published-texts.mjs";

// The pages in the blue hour (krizaka-internal#8809): what the night design promises beyond the blocks' own tests.
const skip = { skip: !built() };
const html = (locale) => readFileSync(join(root, "out", addressOf(locale, ""), "index.html"), "utf8");

test("Henri and Mouloud carry the mark of an AI beside their name, and the footer says they are AIs", skip, () => {
  for (const locale of LOCALES) {
    const { footer, home } = catalogue(locale);
    const { mark, markLabel, henri, mouloud } = home.roles.cast;
    const cards = html(locale).match(/<figure class="kz-cast">.*?<\/figure>/gs) ?? [];
    assert.deepEqual(cards.map((card) => /<b>([^<]+)<\/b>/.exec(card)?.[1]), [henri.name, mouloud.name], locale);
    for (const card of cards) assert.ok(card.includes(`<abbr title="${markLabel}">${mark}</abbr>`), `${locale}: the mark, spelled out`);
    const foot = html(locale).slice(html(locale).indexOf("<footer"));
    assert.ok(foot.includes(footer.cast), `${locale}: ${footer.cast}`);
  }
});

test("while the scene is paused, the departures board stands still too", skip, () =>
  withSite(async (open) => {
    const player = catalogue("en").player.scene;
    const page = await open({ path: "/", height: 2400 });
    const scene = page.locator(".kz-journey").first();
    const board = page.locator(".kz-board").first();
    const first = await board.innerText();
    await page.waitForFunction(([node, was]) => node.innerText !== was, [await board.elementHandle(), first]);
    await scene.getByRole("button", { name: player.pause }).click();
    await scene.getByRole("button", { name: player.play }).waitFor();
    await page.waitForTimeout(800);
    const held = await board.innerText();
    await page.waitForTimeout(6000);
    assert.equal(await board.innerText(), held, "the board does not move while the scene is paused");
  }));

test("on a phone nothing overflows, the ticket sheet is under the scene and the bubble is a line of text", skip, () =>
  withSite(async (open) => {
    for (const locale of LOCALES) {
      for (const width of [360, 390]) {
        const page = await open({ path: addressOf(locale, ""), width, height: 800 });
        await page.waitForLoadState("networkidle");
        const seen = await page.evaluate(() => {
          const box = (selector) => document.querySelector(selector).getBoundingClientRect();
          return {
            wide: document.documentElement.scrollWidth - document.documentElement.clientWidth,
            stage: box(".kz-journey-stage").bottom,
            sheet: box(".kz-journey .kz-ticket").top,
            bubble: getComputedStyle(document.querySelector(".kz-journey-says")).position,
          };
        });
        assert.equal(seen.wide, 0, `${locale} ${width}: the page is as wide as the screen`);
        assert.ok(seen.sheet >= seen.stage, `${locale} ${width}: the sheet starts under the picture`);
        assert.equal(seen.bubble, "static", `${locale} ${width}: what is said is a line of text`);
      }
    }
  }));
