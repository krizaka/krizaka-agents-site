import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// A patched floor per package: a locked version below it carries a published advisory (krizaka-internal#7959). None today: the one
// floored package, fast-xml-parser, left the lock with the library that drew the views (krizaka-internal#8053).
const FLOORS = {};

const lock = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "package-lock.json"), "utf8"));
const parts = (version) => version.split(".").map(Number);
const atLeast = (version, floor) => {
  const [a, b] = [parts(version), parts(floor)];
  const at = a.findIndex((n, i) => n !== b[i]);
  return at === -1 || a[at] > b[at];
};

test("no locked package is below its patched floor", () => {
  const below = Object.entries(lock.packages)
    .map(([path, entry]) => [path.split("node_modules/").pop(), entry.version])
    .filter(([name, version]) => name in FLOORS && !atLeast(version, FLOORS[name]));
  assert.deepEqual(below, []);
});

test("the floor is held by the lock, not by chance: the floored packages are locked", () => {
  const locked = new Set(Object.keys(lock.packages).map((path) => path.split("node_modules/").pop()));
  for (const name of Object.keys(FLOORS)) assert.ok(locked.has(name), `${name} is no longer locked: drop its floor`);
});
