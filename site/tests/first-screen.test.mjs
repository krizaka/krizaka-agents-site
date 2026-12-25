import { test } from "node:test";
import assert from "node:assert/strict";
import { addressOf, axeFindings, LOCALES, withSite } from "./built-site.mjs";
import { built } from "./published-texts.mjs";

// The first screen of the home (krizaka-internal#8080), as a visitor meets it on a phone and on a computer; and the whole home read by axe.
const skip = { skip: !built() };
const THEMES = ["light", "dark"];
const SCREENS = [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
];
const SAID = {
  fr: {
    title: /^Des agents qui livrent\. Une personne qui décide\.$/,
    lead: "Pour l’équipe qui laisse déjà un agent de code proposer des changements. Ce qui ne se défait pas attend une personne.",
    state: ["En développement, utilisé chez nous.", "Accès sur invitation : écrivez-nous."],
    button: "Nous contacter",
  },
  en: {
    title: /^Agents that ship\. A person who decides\.$/,
    lead: "For the team that already lets a coding agent propose changes. What cannot be undone waits for a person.",
    state: ["In development, used in-house.", "Access is by invitation: write to us."],
    button: "Contact us",
  },
};
const everyCase = (screens) => LOCALES.flatMap((locale) => THEMES.flatMap((colorScheme) => screens.map((screen) => ({ locale, colorScheme, ...screen }))));

/** Where one visible part of the page ends and starts, in the window as it opens. */
async function edgesOf(part, where) {
  assert.equal(await part.count(), 1, where);
  const { y, height } = await part.boundingBox();
  return { top: y, bottom: y + height };
}

test("the first screen holds the promise, the state, the button and the console", skip, () =>
  withSite(async (open) => {
    for (const { locale, colorScheme, width, height } of everyCase(SCREENS)) {
      const page = await open({ path: addressOf(locale, ""), colorScheme, width, height });
      const { title, lead, state, button } = SAID[locale];
      const hero = page.locator("main header");
      const parts = {
        title: page.getByRole("heading", { level: 1, name: title }),
        lead: hero.getByText(lead),
        "the first sentence of the state": hero.getByText(state[0]),
        "the second sentence of the state": hero.getByText(state[1]),
        button: hero.getByRole("link", { name: button }),
      };
      const where = `${locale} ${colorScheme} ${width}`;
      for (const [name, part] of Object.entries(parts)) {
        const { top, bottom } = await edgesOf(part, `${where}: ${name}`);
        assert.ok(top >= 0 && bottom <= height, `${where}: ${name} ends at ${bottom} px`);
      }
      const media = await edgesOf(page.locator("[data-media=parcours] [role=tabpanel] img:visible"), `${where}: the console`);
      assert.ok(media.top < height, `${where}: the console starts at ${media.top} px`);
      await page.context().close();
    }
  }));

test("the home passes axe in both themes", skip, () =>
  withSite(async (open) => {
    const found = [];
    for (const { locale, colorScheme, width } of everyCase([{ width: 360 }, { width: 768 }, { width: 1440 }])) {
      const page = await open({ path: addressOf(locale, ""), colorScheme, width });
      await page.locator("main video").first().waitFor({ state: "attached" });
      await page.waitForFunction(() => document.getAnimations().every((one) => one.playState === "finished"));
      found.push(...(await axeFindings(page)).map((finding) => `${locale} ${colorScheme} ${width}: ${finding}`));
      await page.context().close();
    }
    assert.deepEqual(found, []);
  }));
