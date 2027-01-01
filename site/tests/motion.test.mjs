import { test } from "node:test";
import assert from "node:assert/strict";
import { addressOf, INNER_SLUGS, LOCALES, withSite } from "./built-site.mjs";
import { built, catalogue } from "./published-texts.mjs";

// The pages move, and stop when they are asked to (krizaka-internal#8673). The blocks do it; the site proves it on its own pages.
const skip = { skip: !built() };
const WHOLE_PAGE = 9000;
/** What a visitor sees of the page: its words and every running movement. */
const seen = (page) =>
  page.evaluate(() => ({
    drawn: document.querySelector("main").innerHTML,
    moving: document.getAnimations().filter((one) => one.playState === "running").map((one) => one.animationName ?? one.transitionProperty),
  }));

test("under reduced motion nothing moves", skip, () =>
  withSite(async (open) => {
    const visits = LOCALES.flatMap((locale) => ["", ...INNER_SLUGS].map((slug) => addressOf(locale, slug)));
    await Promise.all(visits.map(async (path) => {
      const page = await open({ path, height: WHOLE_PAGE, reducedMotion: "reduce" });
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(500);
      const before = await seen(page);
      await page.waitForTimeout(6000);
      const after = await seen(page);
      assert.deepEqual([before.moving, after.moving], [[], []], path);
      assert.equal(after.drawn, before.drawn, `${path}: the same picture six seconds later`);
    }));
  }));

test("the journey plays by itself, and the pause holds it", skip, () =>
  withSite(async (open) => {
    const player = catalogue("en").player.scene;
    const page = await open({ path: "/" });
    const scene = page.locator(".kz-journey").first();
    const words = () => scene.innerText();
    const first = await words();
    await page.waitForFunction(([node, was]) => node.innerText !== was, [await scene.elementHandle(), first]);
    await scene.getByRole("button", { name: player.pause }).click();
    await scene.getByRole("button", { name: player.play }).waitFor();
    await page.waitForTimeout(800);
    const held = await words();
    await page.waitForTimeout(6000);
    assert.equal(await words(), held, "nothing changes while it is paused");
  }));

test("what is far out of view stands still", skip, () =>
  withSite(async (open) => {
    for (const locale of LOCALES) {
      for (const slug of ["", ...INNER_SLUGS]) {
        const path = addressOf(locale, slug);
        const page = await open({ path });
        await page.waitForFunction(() => document.documentElement.dataset.motion === "ready");
        const far = await page.evaluate(() =>
          document.getAnimations().filter((one) => one.animationName && one.playState === "running" && one.effect.target.getBoundingClientRect().top > innerHeight + 200).map((one) => `${one.animationName} on ${one.effect.target.className || one.effect.target.tagName}`),
        );
        assert.deepEqual(far, [], path);
      }
    }
  }));

test("what travels between the places waits to be reached, then goes once", skip, () =>
  withSite(async (open) => {
    const page = await open({ path: "/method/" });
    const map = page.locator(".kz-place-map");
    const states = () => map.evaluate((figure) => document.getAnimations().filter((one) => figure.contains(one.effect.target)).map((one) => one.playState));
    await page.waitForFunction(() => document.documentElement.dataset.motion === "ready");
    assert.deepEqual([...new Set(await states())], ["paused"]);
    await map.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);
    assert.ok((await states()).includes("running"));
    await page.waitForTimeout(5000);
    assert.deepEqual(await states(), [], "it rests in under five seconds");
  }));
