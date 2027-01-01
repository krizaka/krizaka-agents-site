import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { linkedRepositories } from "../scripts/publication-rules.mjs";
import { addressOf, axeFindings, INNER_SLUGS, LOCALES, withSite } from "./built-site.mjs";
import { built, catalogue, root, sourceTexts, withoutScripts } from "./published-texts.mjs";

// The three pages of the approved mock-up (krizaka-internal#8673): their sections, their words, what a visitor can press.
const skip = { skip: !built() };
const html = (locale, slug) => readFileSync(join(root, "out", addressOf(locale, slug), "index.html"), "utf8");
const plain = (text) => text.replaceAll(/\s+/g, " ").trim();

const TITLES = {
  fr: {
    "": ["Des agents qui livrent. Une personne qui décide.", "Les wagons en route.", "Qui fait quoi.", "Essayez de faire passer une erreur.", "Ce que chaque contrôle regarde.", "Où nous en sommes.", "On a déménagé l’usine en trois jours. Il manquait quelqu’un sur le quai.", "Jusqu’où laissez-vous aller vos agents ?"],
    method: ["Une règle s’oublie. Un refus, non.", "Les endroits où un changement peut être refusé", "Ici, c’est vous.", "Il ne remplace personne. Il met de l’ordre.", "Et ça marche vraiment ?"],
    proofs: ["Ne nous croyez pas. Vérifiez.", "Ouvrez.", "On raconte aussi quand ça rate.", "Ce que vous ne lirez pas ici.", "Il manque une question ?"],
  },
  en: {
    "": ["Agents that ship. A person who decides.", "Wagons on the way.", "Who does what.", "Try to get a mistake through.", "What each check looks at.", "Where we are.", "We moved the factory in three days. Someone was missing on the platform.", "How far do you let your agents go?"],
    method: ["A rule is forgotten. A refusal is not.", "Where a change can be refused", "Here, it’s you.", "It replaces no one. It brings order.", "Does it really work?"],
    proofs: ["Don’t believe us. Check.", "Open it.", "We also tell when it fails.", "What you will not read here.", "Is a question missing?"],
  },
};

test("each page says its sections in the order of the mock-up", skip, () =>
  withSite(async (open) => {
    for (const locale of LOCALES) {
      for (const slug of ["", ...INNER_SLUGS]) {
        const page = await open({ path: addressOf(locale, slug) });
        const titles = await page.locator("main h1, main h2").allTextContents();
        assert.deepEqual(titles.map(plain), TITLES[locale][slug], `${locale}/${slug}`);
        await page.context().close();
      }
    }
  }));

test("a heading never skips a level, and the title comes first", skip, () => {
  for (const locale of LOCALES) {
    for (const slug of ["", ...INNER_SLUGS]) {
      const levels = [...html(locale, slug).matchAll(/<h([1-6])[ >]/g)].map(([, level]) => Number(level));
      assert.equal(levels.filter((level) => level === 1).length, 1, `${locale}/${slug}: one title`);
      assert.equal(levels[0], 1, `${locale}/${slug}: the title first`);
      levels.slice(1).forEach((level, i) => assert.ok(level <= levels[i] + 1, `${locale}/${slug}: an h${levels[i]} is followed by an h${level}`));
    }
  }
});

/** Every address of a word in a catalogue, with the word. */
const wordsIn = (value, at = "") => (typeof value === "string" ? [[at, value]] : Object.entries(value).flatMap(([key, inner]) => wordsIn(inner, `${at}.${key}`)));

test("the pages have the same words in both languages", () => {
  const [en, fr] = LOCALES.map((locale) => wordsIn(catalogue(locale)));
  assert.ok(en.length > 200, "the words of the three pages");
  assert.deepEqual(fr.map(([at]) => at), en.map(([at]) => at));
  for (const [at, words] of [...en, ...fr]) assert.notEqual(words.trim(), "", at);
});

test("French keeps its punctuation on the line of its word", () => {
  for (const [at, words] of wordsIn(catalogue("fr"))) assert.doesNotMatch(words, / [?:;!»]|« /, at);
});

test("a mistake picked by hand stops at its gate, and says why", skip, () =>
  withSite(async (open) => {
    for (const reducedMotion of ["reduce", "no-preference"]) {
      const page = await open({ reducedMotion });
      const { cases } = catalogue("en").home.mistakes;
      const section = page.locator(".kz-lane");
      for (const { label, title, text } of Object.values(cases)) {
        await section.getByText(label, { exact: true }).click();
        await section.getByText(title, { exact: true }).first().waitFor();
        await section.getByText(text, { exact: true }).first().waitFor();
      }
      await page.context().close();
    }
  }));

test("a person says yes or no, and can take it back", skip, () =>
  withSite(async (open) => {
    const page = await open({ path: "/method/" });
    const { words, actions } = catalogue("en").method.person;
    await page.getByText(words.waiting.title, { exact: true }).waitFor();
    for (const answer of ["yes", "no"]) {
      await page.getByRole("button", { name: actions[answer], exact: true }).click();
      await page.getByRole("status").filter({ hasText: words[answer].text }).waitFor();
      await page.getByRole("button", { name: actions.back, exact: true }).click();
      await page.getByRole("status").filter({ hasText: words.waiting.text }).waitFor();
    }
  }));

test("a question gives its answer and how sure we are", skip, () =>
  withSite(async (open) => {
    const page = await open({ path: "/proofs/", reducedMotion: "reduce" });
    const { questions } = catalogue("en").proofs.board;
    for (const { label, answer, text } of Object.values(questions)) {
      await page.getByText(label, { exact: true }).click();
      await page.getByText(answer, { exact: true }).first().waitFor();
      await page.getByText(text, { exact: true }).first().waitFor();
    }
  }));

test("without a script, a page still says everything it has to say", skip, () => {
  for (const locale of LOCALES) {
    const said = (slug) => plain(withoutScripts(html(locale, slug)).replaceAll(/<[^>]+>/g, " ").replaceAll("&#x27;", "'").replaceAll("&gt;", ">"));
    const { home, method, proofs } = catalogue(locale);
    for (const { headline, says } of Object.values(home.journey.steps)) assert.ok(said("").includes(plain(headline)) && said("").includes(plain(says)), headline);
    for (const { verdict, answer } of Object.values(method.reading.checks)) assert.ok(said("method").includes(plain(verdict)) && said("method").includes(plain(answer)), verdict);
    for (const { answer } of Object.values(proofs.board.questions)) assert.ok(said("proofs").includes(plain(answer)), answer);
  }
});

test("only the page of the proofs opens a repository", skip, () => {
  for (const locale of LOCALES) {
    for (const slug of ["", "method"]) assert.deepEqual(linkedRepositories(html(locale, slug)), [], `${locale}/${slug}`);
    assert.deepEqual(linkedRepositories(html(locale, "proofs")).sort(), ["krizaka/krizaka-blog", "krizaka/krizaka-ui"], locale);
  }
});

test("the state on the proofs page carries the day we checked it", skip, () => {
  const [, day] = /CHECKED_ON = "(\d{4}-\d{2}-\d{2})"/.exec(readFileSync(join(root, "lib", "site.ts"), "utf8"));
  for (const locale of LOCALES) assert.match(html(locale, "proofs"), new RegExp(`<time dateTime="${day}">`), locale);
});

/** Changes the language in the bar as a visitor does: the globe on a computer, the menu on a phone. */
async function changeLanguage(page, to) {
  await page.locator("header button[aria-expanded]:visible").click();
  await page.locator(`header a[hreflang="${to}"]:visible`).click();
  await page.waitForFunction((language) => document.documentElement.lang === language, to);
  return new URL(page.url()).pathname;
}

test("the language switch keeps the page", skip, () =>
  withSite(async (open) => {
    for (const width of [1440, 390]) {
      for (const slug of ["proofs", ""]) {
        const page = await open({ path: addressOf("en", slug), width });
        assert.equal(await changeLanguage(page, "fr"), addressOf("fr", slug), `${width}: to French`);
        assert.equal(await changeLanguage(page, "en"), addressOf("en", slug), `${width}: and back`);
      }
    }
    const lost = await open({ path: "/no-such-page/" });
    assert.equal(await changeLanguage(lost, "fr"), "/fr/", "an unknown address leads to the home");
  }));

test("the bar leads to the two pages, marks the one being read, and to the contact form", skip, () =>
  withSite(async (open) => {
    for (const width of [1440, 390]) {
      for (const locale of LOCALES) {
        const page = await open({ path: addressOf(locale, "method"), width });
        if (width === 390) await page.locator("header button[aria-expanded]:visible").click();
        const { bar, contact } = catalogue(locale);
        for (const slug of INNER_SLUGS) {
          const link = page.locator("header").getByRole("link", { name: bar[slug], exact: true });
          assert.equal(await link.getAttribute("href"), addressOf(locale, slug), `${width} ${locale}: ${slug}`);
          assert.equal(await link.getAttribute("aria-current"), slug === "method" ? "page" : null, `${width} ${locale}: ${slug}`);
        }
        assert.match(await page.locator("header").getByRole("link", { name: contact.label }).getAttribute("href"), new RegExp(`/${locale}/contact\\?`));
        await page.context().close();
      }
    }
  }));

for (const locale of LOCALES) {
  test(`${locale}: the footer names the publisher, how to write to it and its privacy page, and nothing else`, skip, () => {
    const { footer, contact } = catalogue(locale);
    const page = html(locale, "method");
    const shown = page.slice(page.indexOf("<footer"), page.indexOf("</footer>"));
    assert.ok(shown.includes(`>${footer.publisher}</p>`));
    const links = [...shown.matchAll(/<a href="([^"]+)"[^>]*>([^<]*)/g)].map(([, href, words]) => [words, new URL(href).pathname]);
    assert.deepEqual(links, [
      [contact.label, `/${locale}/contact`],
      ["Krizaka", `/${locale}`],
      ["", "/"], // the mark, named « Krizaka »
      [locale === "fr" ? "Confidentialité" : "Privacy", `/${locale}/privacy`],
    ]);
  });
}

test("every page passes axe on a phone and on a computer, in both themes", skip, () =>
  withSite(async (open) => {
    const found = [];
    for (const colorScheme of ["light", "dark"]) {
      for (const width of [390, 1440]) {
        const visits = LOCALES.flatMap((locale) => ["", ...INNER_SLUGS].map((slug) => addressOf(locale, slug)));
        await Promise.all(visits.map(async (path) => {
          const page = await open({ path, colorScheme, width, reducedMotion: "reduce" });
          found.push(...(await axeFindings(page)).map((finding) => `${path} ${colorScheme} ${width}: ${finding}`));
          await page.context().close();
        }));
      }
    }
    assert.deepEqual(found, []);
  }));

test("nothing of the former pages is left", () => {
  const gone = ["content", "data", "scripts/bundle.mjs", "public/media", "lib/facts.ts", "lib/flow.ts", "lib/media.ts", "app/components/home", "app/components/PageView.tsx", "app/components/MarginNav.tsx"];
  assert.deepEqual(gone.filter((path) => existsSync(join(root, path))), []);
  const documents = ["README.md", "AGENTS.md"].map((name) => [name, readFileSync(join(root, "..", name), "utf8")]);
  for (const [file, text] of [...sourceTexts(), ...documents]) assert.doesNotMatch(text, /kz-(?:prose|margin|flow|table|film)\b|facts\.json|bundle\.(?:lock|mjs)/, file);
});

test("a link to a chapter of our blog carries its language, and passes by no moved page", skip, () => {
  for (const locale of LOCALES) {
    const links = ["", ...INNER_SLUGS].flatMap((slug) => [...html(locale, slug).matchAll(/href="(https:\/\/blog\.krizaka\.com\/[^"]*story\/[^"]+)"/g)].map(([, href]) => href));
    assert.ok(links.length >= 6, locale);
    assert.deepEqual(links.filter((href) => !href.startsWith(`https://blog.krizaka.com/${locale}/story/`)), []);
  }
});
