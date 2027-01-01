import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { built, root, walk } from "./published-texts.mjs";

// The visits of the site are counted by the family's counter, without a cookie. The signal waits for the privacy text: while the
// switch of lib/site.ts is off, no page holds it.
const read = (file) => readFileSync(join(root, file), "utf8");
const counts = /COUNTS_VISITS: boolean = true/.test(read("lib/site.ts"));

test("the arrival is signalled for the site's own address, behind its switch", () => {
  assert.match(read("app/components/ArrivalSignal.tsx"), /signalArrival\(new URL\(SITE_URL\)\.host, new Date\(\)\)/);
  assert.match(read("app/components/SiteRoot.tsx"), /\{COUNTS_VISITS && <ArrivalSignal \/>\}/);
  assert.match(read("lib/site.ts"), /export const COUNTS_VISITS: boolean = (?:true|false);/);
});

test("a built page mounts the signal only when the switch is on (when built)", { skip: !built() }, () => {
  const pages = walk(join(root, "out")).filter((file) => file.endsWith(".html"));
  assert.ok(pages.length > 10);
  const mounting = pages.filter((file) => readFileSync(file, "utf8").includes("ArrivalSignal"));
  assert.equal(mounting.length, counts ? pages.length : 0);
});
