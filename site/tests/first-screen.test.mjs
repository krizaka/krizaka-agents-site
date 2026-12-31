import { test } from "node:test";
import assert from "node:assert/strict";
import { addressOf, LOCALES, withSite } from "./built-site.mjs";
import { built, catalogue } from "./published-texts.mjs";

// The first screen of the home (krizaka-internal#8080), as a visitor meets it on a phone and on a computer; and the whole home read by axe.
const skip = { skip: !built() };
const THEMES = ["light", "dark"];
const SCREENS = [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
];
const TITLE = { fr: /^Des agents qui livrent\. Une personne qui décide\.$/, en: /^Agents that ship\. A person who decides\.$/ };
const everyCase = (screens) => LOCALES.flatMap((locale) => THEMES.flatMap((colorScheme) => screens.map((screen) => ({ locale, colorScheme, ...screen }))));

/** Where one visible part of the page ends and starts, in the window as it opens. */
async function edgesOf(part, where) {
  assert.equal(await part.count(), 1, where);
  const { y, height } = await part.boundingBox();
  return { top: y, bottom: y + height };
}

test("the first screen holds the promise, the state and the scene", skip, () =>
  withSite(async (open) => {
    for (const { locale, colorScheme, width, height } of everyCase(SCREENS)) {
      const page = await open({ path: addressOf(locale, ""), colorScheme, width, height });
      const { lead, state } = catalogue(locale).home.hero;
      const hero = page.locator("main header");
      const parts = { title: page.getByRole("heading", { level: 1, name: TITLE[locale] }), lead: hero.getByText(lead), state: hero.getByText(state) };
      const where = `${locale} ${colorScheme} ${width}`;
      for (const [name, part] of Object.entries(parts)) {
        const { top, bottom } = await edgesOf(part, `${where}: ${name}`);
        assert.ok(top >= 0 && bottom <= height, `${where}: ${name} ends at ${bottom} px`);
      }
      const media = await edgesOf(page.locator(".kz-journey").first(), `${where}: the scene`);
      assert.ok(media.top < height, `${where}: the scene starts at ${media.top} px`);
      await page.context().close();
    }
  }));
