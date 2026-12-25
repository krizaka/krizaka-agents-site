import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { capture, loop, MOMENTS } from "../lib/media.ts";
import { linkedRepositories } from "../scripts/publication-rules.mjs";
import { STORY } from "../film/demo-world.mjs";
import { addressOf, LOCALES, withSite } from "./built-site.mjs";
import { built, root, sourceTexts, withoutScripts } from "./published-texts.mjs";

// The home of the validated boards (krizaka-internal#8080): its sections, its words, the console it shows and how its recordings play.
const skip = { skip: !built() };
const THEMES = ["light", "dark"];
const PHONE = { width: 390, height: 844 };
const COMPUTER = { width: 1440, height: 900 };
/** A window as tall as the page: every picture and every recording is on the screen as soon as it opens. */
const WHOLE_PAGE = 9000;
const catalogue = (locale) => JSON.parse(readFileSync(join(root, "messages", `${locale}.json`), "utf8"));
const homeHtml = (locale) => readFileSync(join(root, "out", addressOf(locale, ""), "index.html"), "utf8");
/** The words as a person reads them: any space is a space, any hyphen a hyphen. */
const plain = (text) => text.replaceAll(/\s+/g, " ").replaceAll("\u2011", "-").trim();
const closing = async (page, check) => {
  await check(page);
  await page.context().close();
};

const SECTIONS = {
  fr: [
    "Des agents qui livrent. Une personne qui décide.",
    "Le parcours d’un changement.",
    "Ce qui reste à une personne.",
    "La console, en mouvement.",
    "Où un changement peut être refusé.",
    "Déjà au travail.",
    "Ce qui n’est ni prouvé ni offert.",
    "Jusqu’où laissez-vous aller vos agents ?",
  ],
  en: [
    "Agents that ship. A person who decides.",
    "The path of one change.",
    "What stays with a person.",
    "The console, in motion.",
    "Where a change can be refused.",
    "Already at work.",
    "What is neither proven nor offered.",
    "How far do you let your agents go?",
  ],
};

test("the sections come in the order of the boards", skip, () =>
  withSite(async (open) => {
    for (const locale of LOCALES) {
      const page = await open({ path: addressOf(locale, "") });
      const titles = await page.locator("main h1, main h2").allTextContents();
      assert.deepEqual(titles.map(plain), SECTIONS[locale], locale);
    }
  }));

/** Every address of a word in a catalogue, with the word. */
const wordsIn = (value, at = "home") =>
  typeof value === "string" ? [[at, value]] : Object.entries(value).flatMap(([key, inner]) => wordsIn(inner, `${at}.${key}`));

test("the home has the same words in both languages", () => {
  const [en, fr] = ["en", "fr"].map((locale) => wordsIn(catalogue(locale).home));
  assert.ok(en.length > 60, "the home's words");
  assert.deepEqual(fr.map(([at]) => at), en.map(([at]) => at));
  for (const [at, words] of [...en, ...fr]) assert.notEqual(words.trim(), "", at);
});

/** The pictures a visitor sees in one block of the home, once they are there. */
async function picturesIn(page, block) {
  const seen = page.locator(`[data-media=${block}] img:visible`);
  await seen.first().scrollIntoViewIfNeeded();
  return seen.evaluateAll((list) =>
    Promise.all(list.map(async (one) => {
      await one.decode();
      return { source: new URL(one.currentSrc).pathname, alt: one.alt };
    })),
  );
}

test("each moment shows its console", skip, () =>
  withSite(async (open) => {
    const { steps } = catalogue("fr").home.path;
    const showsOnly = async (page, moment, how) => {
      const source = capture(moment, "wide", "dark");
      await page.locator(`[data-media=parcours] img[src="${source}"]:visible`).waitFor();
      assert.deepEqual(await picturesIn(page, "parcours"), [{ source, alt: steps[moment].alt }], `${moment} ${how}`);
    };
    const page = await open({ path: "/fr/", colorScheme: "dark" });
    await showsOnly(page, "refused", "as the page opens");
    for (const moment of MOMENTS) {
      await page.getByRole("tab", { name: steps[moment].title }).click();
      await showsOnly(page, moment, "picked by mouse");
    }
    for (const moment of MOMENTS.toReversed().slice(1)) {
      await page.keyboard.press("ArrowUp");
      await showsOnly(page, moment, "picked by arrow key");
    }
  }));

test("a phone gets the narrow cuts", skip, () =>
  withSite(async (open) => {
    const { path, screens } = catalogue("en").home;
    const cuts = [
      { width: PHONE.width, cut: "column", alt: "altPhone", web: "web-column", webAlt: screens.web.altColumn, line: screens.web.lineColumn },
      { width: 767, cut: "column", alt: "altPhone", web: "web-column", webAlt: screens.web.altColumn, line: screens.web.lineColumn },
      { width: 768, cut: "wide", alt: "alt", web: "web-wide", webAlt: screens.web.alt, line: screens.web.line },
    ];
    for (const { width, cut, alt, web, webAlt, line } of cuts) {
      await closing(await open({ width, height: WHOLE_PAGE }), async (page) => {
        assert.deepEqual(await picturesIn(page, "parcours"), [{ source: capture("refused", cut, "light"), alt: path.steps.refused[alt] }], `${width}`);
        assert.deepEqual(await picturesIn(page, "web"), [{ source: loop(web, "light").poster, alt: webAlt }], `${width}`);
        assert.deepEqual(await page.locator("[data-media=web] h3 ~ p:visible").allTextContents(), [line], `${width}`);
        const films = page.locator("[data-media=web] video");
        await films.first().waitFor();
        assert.deepEqual(await films.evaluateAll((list) => list.map((one) => new URL(one.poster).pathname)), [loop(web, "light").poster], `${width}`);
      });
    }
  }));

const FILM = /\.(?:webm|mp4)$/;
const nameOf = (address) => address.replace(FILM, "");
/** Waits until both recordings of the home play. */
const bothPlay = (page) =>
  page.waitForFunction(() => {
    const films = [...document.querySelectorAll("main video")];
    return films.length === 2 && films.every((one) => !one.paused && one.currentTime > 0);
  });

test("only the recordings of the theme are fetched", skip, () =>
  withSite(async (open, asked) => {
    const visits = THEMES.flatMap((shown) => {
      const other = shown === "light" ? "dark" : "light";
      return [PHONE, COMPUTER].flatMap(({ width }) => [
        { shown, width, colorScheme: shown },
        { shown, width, colorScheme: other, theme: shown },
      ]);
    });
    for (const { shown, width, ...system } of visits) {
      const before = asked.length;
      await closing(await open({ ...system, width, height: WHOLE_PAGE }), async (page) => {
        await bothPlay(page);
        const films = await page.locator("main video").evaluateAll((list) => list.map((one) => [one.muted, one.playsInline, one.loop, one.controls]));
        assert.deepEqual(films, [[true, true, true, false], [true, true, true, false]]);
      });
      const fetched = new Set(asked.slice(before).filter((address) => FILM.test(address)).map(nameOf));
      const web = width === PHONE.width ? "web-column" : "web-wide";
      const expected = [web, "phone"].map((name) => nameOf(loop(name, shown).sources.webm));
      assert.deepEqual([...fetched].sort(), expected.sort(), `${shown} at ${width}, a ${system.colorScheme} system`);
    }
  }));

test("a recording can be paused by keyboard", skip, () =>
  withSite(async (open) => {
    const { pause, play } = catalogue("en").home.screens;
    for (const { width } of [PHONE, COMPUTER]) {
      const page = await open({ width, height: WHOLE_PAGE });
      await bothPlay(page);
      const names = new Set();
      for (const block of ["web", "telephone"]) {
        const film = page.locator(`[data-media=${block}] video`);
        const button = page.locator(`[data-media=${block}] button`);
        const { width: across, height } = await button.boundingBox();
        assert.ok(across >= 44 && height >= 44, `${block} at ${width}: ${across}×${height}px`);
        const reached = async () => button.evaluate((one) => one === document.activeElement);
        for (let stops = 0; stops < 40 && !(await reached()); stops += 1) await page.keyboard.press("Tab");
        assert.ok(await reached(), `${block} at ${width}: the Tab key reaches the pause`);
        assert.equal(await button.getAttribute("aria-label"), pause);
        names.add(await button.evaluate((one) => document.getElementById(one.getAttribute("aria-describedby")).textContent));
        await page.keyboard.press("Enter");
        await page.waitForFunction((one) => one.paused, await film.elementHandle());
        assert.equal(await button.getAttribute("aria-label"), play);
        await page.keyboard.press("Space");
        await page.waitForFunction((one) => !one.paused, await film.elementHandle());
      }
      assert.deepEqual([...names], ["Web", "Phone"], "each pause says which recording it stops");
    }
  }));

test("under reduced motion the posters stand alone", skip, () =>
  withSite(async (open, asked) => {
    for (const { width, web } of [{ ...PHONE, web: "web-column" }, { ...COMPUTER, web: "web-wide" }]) {
      const page = await open({ width, height: WHOLE_PAGE, reducedMotion: "reduce" });
      assert.deepEqual((await picturesIn(page, "web")).map((one) => one.source), [loop(web, "light").poster]);
      assert.deepEqual((await picturesIn(page, "telephone")).map((one) => one.source), [loop("phone", "light").poster]);
      await page.waitForLoadState("networkidle");
      assert.equal(await page.locator("main video").count(), 0, `${width}: no recording`);
      assert.equal(await page.locator("[data-media=web] button, [data-media=telephone] button").count(), 0, `${width}: nothing to pause`);
    }
    assert.deepEqual(asked.filter((address) => FILM.test(address)), []);
  }));

/** Every shift of the layout since the first paint, each with what moved. */
const shiftsOf = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve) => {
        const read = (list) => list.getEntries().map((one) => ({ value: one.value, moved: one.sources.map(({ node }) => node?.outerHTML?.slice(0, 120) ?? node?.nodeName) }));
        new PerformanceObserver((list) => resolve(read(list))).observe({ type: "layout-shift", buffered: true });
        setTimeout(() => resolve([]), 500);
      }),
  );
/** Where every box of a picture or a recording stands in the page. */
const placesOf = (page) =>
  page.locator("[data-media] img:visible").evaluateAll((list) => list.map((one) => {
    const { x, y, width, height } = one.getBoundingClientRect();
    return [x, y + scrollY, width, height].map(Math.round).join(" ");
  }));

test("the media never move the page", skip, () =>
  withSite(async (open) => {
    for (const { width, height } of [PHONE, COMPUTER, { ...PHONE, height: WHOLE_PAGE }, { ...COMPUTER, height: WHOLE_PAGE }]) {
      for (const colorScheme of THEMES) {
        const where = `${width}×${height} ${colorScheme}`;
        // The page as it was built, before any script: what a visitor sees at the first paint.
        const still = await open({ width, height, colorScheme, javaScriptEnabled: false });
        const first = await placesOf(still);
        assert.equal(first.length, 4, `${where}: the path, the two screens and the refusal`);
        await still.context().close();
        const page = await open({ width, height, colorScheme });
        await page.locator("main video").first().waitFor({ state: "attached" });
        await page.waitForLoadState("networkidle");
        assert.deepEqual(await shiftsOf(page), [], where);
        // Without its script the page is in the dark theme, whose pictures have the same boxes.
        assert.deepEqual(await placesOf(page), first, `${where}: every picture is where the first paint put it`);
        await page.context().close();
      }
    }
  }));

test("the review is claimed only where it runs", skip, () => {
  const claims = {
    fr: ["Sur Verikora et Sovkora, un agent qui n’a pas écrit le changement répond accepté ou à reprendre.", /sur nos produits/i],
    en: ["On Verikora and Sovkora, an agent that did not write the change answers accepted or to redo.", /on our products/i],
  };
  for (const [locale, [claim, former]] of Object.entries(claims)) {
    const page = plain(withoutScripts(homeHtml(locale)));
    assert.ok(page.includes(claim), locale);
    assert.doesNotMatch(page, former, locale);
  }
});

/** What stands first under each anchor of the bar. */
const ANCHORS = { "#parcours": "[data-media=parcours]", "#decide": "#decide", "#console": "[data-media=telephone] [data-device]", "#limites": "#limites" };

test("each anchor lands under the bar", skip, () =>
  withSite(async (open) => {
    for (const { width, height } of [PHONE, COMPUTER]) {
      for (const [anchor, first] of Object.entries(ANCHORS)) {
        const page = await open({ path: "/fr/", width, height, reducedMotion: "reduce" });
        const bar = page.locator("header[data-floating=true]");
        const links = bar.locator(`a[href="${anchor}"]:visible`);
        if (width === PHONE.width) await bar.locator("button[aria-expanded]:visible").click();
        assert.equal(await links.count(), 1, `${width}: ${anchor} is in the bar`);
        await links.click();
        await page.waitForFunction((hash) => location.hash === hash && scrollY > 0, anchor);
        if (width === PHONE.width) await page.locator("header[data-floating=true] button[aria-expanded=false]:visible").waitFor();
        const edge = await bar.evaluate((one) => one.getBoundingClientRect().bottom);
        const tops = await page.locator(anchor === "#console" ? `#console-titre, ${first}` : first).evaluateAll((list) => list.map((one) => one.getBoundingClientRect().top));
        const top = Math.min(...tops);
        assert.ok(top >= edge && top < height / 2, `${width}: ${anchor} starts at ${top} px, the bar ends at ${edge} px`);
        await page.context().close();
      }
    }
  }));

/** The numbers the home may say: those of the demo change. */
const DEMO_NUMBERS = new Set([STORY.pr, STORY.waiting, STORY.ticket, STORY.team.split("-")[1]].map(String));

test("the home shows no internals", skip, async () => {
  const lock = JSON.parse(readFileSync(join(root, "data", "bundle.lock.json"), "utf8"));
  for (const locale of LOCALES) {
    const html = homeHtml(locale);
    assert.deepEqual(linkedRepositories(html), [], `${locale}: a link to a repository`);
    for (const { release, date } of lock.sources) assert.ok(!html.includes(release) && !html.includes(date), `${locale}: a release or its date`);
    assert.doesNotMatch(html, /\{\{|<time\b/, locale);
  }
  await withSite(async (open) => {
    for (const locale of LOCALES) {
      const page = await open({ path: addressOf(locale, "") });
      assert.equal(await page.locator("form, input, textarea, select").count(), 0, `${locale}: a form`);
      const said = await page.locator("main").evaluate((main) => [main.textContent, ...[...main.querySelectorAll("img")].map((one) => one.alt)].join(" "));
      const figures = (said.match(/\d+(?:[.,]\d+)*/g) ?? []).filter((figure) => !DEMO_NUMBERS.has(figure));
      assert.deepEqual(figures, [], `${locale}: a figure that is not the demo's`);
    }
  });
});

test("nothing of the old film is left", () => {
  const gone = [
    "content/pages/what-it-is.en.md",
    "content/pages/what-it-is.fr.md",
    "app/components/Film.tsx",
    "lib/film.ts",
    "public/film",
    "film/record.mjs",
    "film/world.mjs",
    "film/story.json",
    "film/stage",
  ];
  assert.deepEqual(gone.filter((path) => existsSync(join(root, path))), []);
  assert.deepEqual(readdirSync(join(root, "film")).sort(), ["demo-world.mjs", "loops.mjs", "server.mjs", "stills.mjs"]);
  const { scripts } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  assert.match(scripts.film, /film\/loops\.mjs.*film\/stills\.mjs/);
  for (const locale of LOCALES) assert.ok(!Object.hasOwn(catalogue(locale), "film"), locale);
  const documents = ["README.md", "AGENTS.md"].map((name) => [name, readFileSync(join(root, "..", name), "utf8")]);
  const recorders = readdirSync(join(root, "film")).map((name) => [name, readFileSync(join(root, "film", name), "utf8")]);
  for (const [file, text] of [...sourceTexts(), ...documents, ...recorders])
    assert.doesNotMatch(text, /kz-film|public\/film|story\.json|film\/stage|\/stage\b|world\.mjs(?<!demo-world\.mjs)|<!--(?:write|film|described)-->|Mascot/, file);
});

test("the home never scrolls sideways", skip, () =>
  withSite(async (open) => {
    for (const width of [360, 390, 768, 1024, 1440]) {
      for (const [path, colorScheme] of LOCALES.flatMap((locale) => THEMES.map((theme) => [addressOf(locale, ""), theme]))) {
        await closing(await open({ path, width, colorScheme }), async (page) => {
          const beyond = await page.evaluate(() => {
            scrollTo(500, 0);
            const { scrollWidth, clientWidth } = document.documentElement;
            return { scrolled: scrollX, beyond: scrollWidth - clientWidth };
          });
          assert.deepEqual(beyond, { scrolled: 0, beyond: 0 }, `${path} at ${width} in ${colorScheme}`);
        });
      }
    }
  }));
