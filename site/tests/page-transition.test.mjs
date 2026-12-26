import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

// From page to page and from one language to the other without a blank flash (krizaka-internal#8359). The motion is @krizaka/ui's; the
// site says where it applies and keeps it to opacity: on a public page nothing moves.
const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
const css = read("app/globals.css");
const library = readFileSync(new URL(import.meta.resolve("@krizaka/ui/motion.css")), "utf8");

/** What stands between the braces opened by `head`, on one line. */
function blockOf(sheet, head) {
  assert.ok(sheet.includes(head), `${head} is in the stylesheet`);
  const from = sheet.indexOf("{", sheet.indexOf(head));
  let depth = 0;
  for (let at = from; at < sheet.length; at++) {
    if (sheet[at] === "{") depth++;
    if (sheet[at] === "}" && --depth === 0) return sheet.slice(from + 1, at).replace(/\s+/g, " ").trim();
  }
  return assert.fail(`${head} never closes`);
}

test("an inside link changes the page through one transition, around the content and nothing else", () => {
  const root = read("app/components/SiteRoot.tsx");
  assert.equal(root.match(/<RoutePageTransition>/g)?.length, 1);
  assert.match(root, /<main id="content">\s*<RoutePageTransition>\{children\}<\/RoutePageTransition>\s*<\/main>/);
  // Keyed by the address: a section of the same page (#limites) never fades the page.
  const wrapper = read("app/components/RoutePageTransition.tsx");
  assert.match(wrapper, /import \{ PageTransition \} from "@krizaka\/ui\/motion"/);
  assert.match(wrapper, /<PageTransition routeKey=\{usePathname\(\)\}>/);
});

test("the page changes in opacity, nothing rises, and a click during the change goes through the pictures to what has none", () => {
  assert.equal(blockOf(css, "html::view-transition-new(.kz-page)"), "animation-name: page-in;");
  assert.equal(blockOf(css, "@keyframes page-in"), "from { opacity: 0; }");
  assert.equal(blockOf(css, "\n::view-transition {"), "pointer-events: none;");
});

test("a page left while scrolled fades under the bar, never over it, and the bar keeps its place", () => {
  assert.ok(read("app/components/SiteBar.tsx").includes("[view-transition-name:site-bar]"));
  assert.equal(blockOf(css, "::view-transition-group(site-bar)"), "animation-name: none;");
});

test("French to English is another document: the two cross-fade, only when motion is allowed", () => {
  // Two root layouts, each with its own <html>, and none above them: under one, the router would change language with no cross-fade.
  for (const [layout, locale] of [["(en)", "en"], ["fr", "fr"]]) assert.match(read(`app/${layout}/layout.tsx`), new RegExp(`<SiteRoot locale="${locale}">`));
  assert.match(read("app/components/SiteRoot.tsx"), /<html\b/);
  assert.equal(existsSync(new URL("../app/layout.tsx", import.meta.url)), false);
  assert.equal(css.match(/@view-transition\b/g)?.length, 1);
  const allowed = css.slice(0, css.indexOf("@view-transition")).lastIndexOf("@media");
  assert.equal(blockOf(css.slice(allowed), "@media (prefers-reduced-motion: no-preference)"), "@view-transition { navigation: auto; }");
  // Reduced motion: the library cuts every view transition of the document.
  assert.match(library, /prefers-reduced-motion: reduce\)[^}]*::view-transition-new\(\*\) \{ animation: none !important/);
});
