import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { built, root, walk } from "./published-texts.mjs";

// The share card (Open Graph) of every page, the icons of its tab, and the way to write to us: the button of the home, the
// invitation of the other pages.
const SLUGS = ["", "flow", "rules", "alerts", "cockpit", "proofs"];
const SITE = "https://agents.krizaka.com";
const pageFile = (locale, slug) => join(root, "out", locale === "fr" ? "fr" : "", slug, "index.html");
const meta = (html, key) => new RegExp(`<meta (?:property|name)="${key}" content="([^"]*)"`).exec(html)?.[1];

test("every page has an absolute og:image that answers in the build, with its alt and the large Twitter card", { skip: !built() }, () => {
  for (const locale of ["en", "fr"]) {
    for (const slug of SLUGS) {
      const html = readFileSync(pageFile(locale, slug), "utf8");
      const where = `${locale}/${slug}`;
      const image = meta(html, "og:image");
      assert.ok(image?.startsWith(`${SITE}/`), `${where}: absolute og:image (${image})`);
      const file = join(root, "out", image.slice(SITE.length));
      assert.ok(existsSync(file), `${where}: ${image} answers in out/`);
      const png = readFileSync(file);
      assert.equal(png.subarray(1, 4).toString(), "PNG", `${where}: a PNG`);
      assert.equal(png.readUInt32BE(16), 1200, `${where}: 1200 px wide`);
      assert.equal(png.readUInt32BE(20), 630, `${where}: 630 px high`);
      assert.ok(statSync(file).size < 300 * 1024, `${where}: under 300 KB`);
      assert.ok((meta(html, "og:image:alt") ?? "").length > 20, `${where}: og:image:alt`);
      assert.equal(meta(html, "twitter:card"), "summary_large_image", `${where}: twitter:card`);
      assert.equal(meta(html, "twitter:image"), image, `${where}: twitter:image`);
    }
  }
});

test("the card of each language is its own image", { skip: !built() }, () => {
  const en = readFileSync(join(root, "out", "og.png"));
  const fr = readFileSync(join(root, "out", "fr", "og.png"));
  assert.notDeepEqual(en, fr);
});

/** The hero's two sentences, as they are read. */
const PROMISE = {
  en: ["Agents that ship.", "A person who decides."],
  fr: ["Des agents qui livrent.", "Une personne qui décide."],
};
const catalogue = (locale) => JSON.parse(readFileSync(join(root, "messages", `${locale}.json`), "utf8"));
const source = (path) => readFileSync(join(root, path), "utf8");

test("the share title is the promise of the home", () => {
  for (const [locale, promise] of Object.entries(PROMISE)) {
    assert.deepEqual(catalogue(locale).home.hero.title, promise, `${locale}: the hero's sentences`);
  }
  assert.match(source("lib/i18n.ts"), /sentences: home\.hero\.title/);
  assert.match(source("app/components/share-card.tsx"), /sentences\.map\(/);
});

test("the share card wears the new mark and faces", () => {
  const card = source("app/components/share-card.tsx");
  for (const worn of ["marks/agents-light.svg", "PlusJakartaSans-Bold.ttf", "AtkinsonHyperlegibleNext-Regular.ttf"]) assert.ok(card.includes(worn), worn);
  assert.doesNotMatch(card, /station|strip|margin-ink|paper-rule|#a53127|young|courier|cahier/i);
});

test("the share words say what the image shows", { skip: !built() }, () => {
  for (const [locale, promise] of Object.entries(PROMISE)) {
    assert.ok(!Object.hasOwn(catalogue(locale), "share"), `${locale}: no word of the seven stations, and the promise written once`);
    for (const slug of SLUGS) {
      const said = meta(readFileSync(pageFile(locale, slug), "utf8"), "og:image:alt");
      assert.equal(said, `Krizaka Agents. ${promise.join(" ")}`, `${locale}/${slug}`);
    }
  }
});

/** The icons a page names: its `<link>` elements whose `rel` says icon, each as its attributes. */
const iconsOf = (html) =>
  [...html.matchAll(/<link ([^>]*)>/g)]
    .map(([, said]) => Object.fromEntries([...said.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, name, value]) => [name, value])))
    .filter(({ rel }) => /icon/.test(rel));

test("the tab icon follows the theme", { skip: !built() }, () => {
  const out = join(root, "out");
  const pages = walk(out).filter((file) => file.endsWith(".html"));
  assert.ok(pages.length >= 13, "six pages in two languages, and the page of an unknown address");
  for (const page of pages) {
    const named = iconsOf(readFileSync(page, "utf8"));
    assert.deepEqual(
      named.map(({ rel, media, href }) => [rel, media, href]),
      [
        ["icon", "(prefers-color-scheme: light)", "/marks/agents-small-light.svg"],
        ["icon", "(prefers-color-scheme: dark)", "/marks/agents-small-dark.svg"],
        ["apple-touch-icon", undefined, "/marks/apple-icon.png"],
      ],
      relative(out, page),
    );
    for (const { href } of named) assert.ok(existsSync(join(out, href)), `${relative(out, page)}: ${href} answers in out/`);
  }
});

/** The official drawings of krizaka-ui (packages/ui/src/marks/official/), by the sha256 of each file. */
const OFFICIAL = {
  "agents-light.svg": "97c9c881c4c957b6150b1101ec6dc08d6741705c121ababf117ff104f807d99f",
  "agents-small-dark.svg": "2e3c25fe2abfcdbb06df48440f858c81d4156e7d93c1ea5d711bf2a0e9734dec",
  "agents-small-light.svg": "5acbe5111dcc6f51fa1ecd57dff53c33130ee4bac1fe380b0b658521e6b14225",
};
/** The colour type of a png without transparency (red, green, blue): iOS puts black behind a transparent one. */
const OPAQUE = 2;

test("the icons are the official drawings", () => {
  const marks = join(root, "public", "marks");
  assert.deepEqual(readdirSync(marks).sort(), [...Object.keys(OFFICIAL), "apple-icon.png"]);
  for (const [name, sha256] of Object.entries(OFFICIAL)) assert.equal(createHash("sha256").update(readFileSync(join(marks, name))).digest("hex"), sha256, name);
  const apple = readFileSync(join(marks, "apple-icon.png"));
  assert.deepEqual([apple.readUInt32BE(16), apple.readUInt32BE(20), apple[25]], [180, 180, OPAQUE], "the size and the ground iOS asks for");
  assert.deepEqual(readdirSync(join(root, "app")).filter((name) => /icon/.test(name)), [], "none of the former icons is left");
});

test("the home has the « Contact us » button above its first section, and every other page ends with the invitation", { skip: !built() }, () => {
  for (const [locale, label] of [["en", "Contact us"], ["fr", "Nous contacter"]]) {
    const home = readFileSync(pageFile(locale, ""), "utf8");
    const main = home.indexOf("<main");
    const button = home.indexOf(`/${locale}/contact?`, main);
    const heading = home.indexOf("<h2", main);
    assert.ok(main > 0 && button > main && button < heading, `${locale}: the button comes before the first section`);
    assert.ok(home.slice(button, heading).includes(label), `${locale}: the button says ${label}`);
    assert.ok(!home.includes("data-write-to-us"), `${locale}: the home closes with its own question`);
    for (const slug of SLUGS.filter((one) => one !== "")) {
      assert.ok(readFileSync(pageFile(locale, slug), "utf8").includes('data-write-to-us="end"'), `${locale}/${slug}: the invitation at the end`);
    }
  }
});

test("the Proofs table's first column never breaks inside a word", () => {
  const css = readFileSync(join(root, "app", "globals.css"), "utf8");
  assert.match(css, /\.kz-table td:first-child\s*\{[^}]*overflow-wrap:\s*normal;[^}]*word-break:\s*normal/);
});
