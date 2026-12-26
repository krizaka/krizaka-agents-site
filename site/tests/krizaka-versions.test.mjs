import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// The site is built with the current majors of our libraries (krizaka-internal#8481). A floor only goes up.
const lock = JSON.parse(readFileSync(new URL("../package-lock.json", import.meta.url), "utf8"));
const locked = (name) => lock.packages[`node_modules/@krizaka/${name}`].version;
const isAtLeast = (version, floor) => version.localeCompare(floor, "en", { numeric: true }) >= 0;

test("the site takes org 2 and one version of Krizaka UI, 5.14 or later", () => {
  assert.ok(isAtLeast(locked("org"), "2.0.0"), `org ${locked("org")}`);
  assert.ok(isAtLeast(locked("ui"), "5.14.0"), `ui ${locked("ui")}`);
  assert.deepEqual([locked("tokens"), locked("tailwind")], [locked("ui"), locked("ui")]);
});
