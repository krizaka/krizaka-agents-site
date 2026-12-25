import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { bundleProblems, factsOf, privacyProblems, readBundle, readLock, saysTheSame } from "../scripts/bundle.mjs";
import { fillFacts } from "../lib/facts.ts";
import { root } from "./published-texts.mjs";

// The bundle: the few facts taken from krizaka-agents, held by one lock (krizaka-internal#4946).
const copyOfTheBundle = () => {
  const dir = mkdtempSync(join(tmpdir(), "bundle-"));
  cpSync(join(root, "data"), dir, { recursive: true });
  return dir;
};
const edit = (file, change) => {
  const value = JSON.parse(readFileSync(file, "utf8"));
  change(value);
  writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
};
const clone = (value) => structuredClone(value);

test("the committed bundle is the one its lock names, and it is public-safe", () => {
  assert.deepEqual(bundleProblems(join(root, "data")), []);
});

test("the bundle holds the facts alone", () => {
  const { files, sources } = readLock(join(root, "data"));
  assert.deepEqual(readdirSync(join(root, "data", "bundle")), ["facts.json"]);
  assert.deepEqual(Object.keys(files), ["facts.json"], "the lock names no model");
  assert.deepEqual(sources.map((s) => s.repository), ["krizaka-agents"], "one source: the model's base is no longer read");
  assert.deepEqual(Object.keys(readBundle(join(root, "data"))), ["facts"]);
  const withModel = copyOfTheBundle();
  writeFileSync(join(withModel, "bundle", "model.json"), "{}\n");
  assert.match(bundleProblems(withModel).join("\n"), /model\.json is not in the lock/);
});

test("a file changed by hand, missing or added beside the lock is refused, with no network", () => {
  const changed = copyOfTheBundle();
  edit(join(changed, "bundle", "facts.json"), (f) => { f.teams += 1; });
  assert.match(bundleProblems(changed).join("\n"), /facts\.json is not the file the lock names/);
  const added = copyOfTheBundle();
  writeFileSync(join(added, "bundle", "extra.json"), "{}\n");
  assert.match(bundleProblems(added).join("\n"), /extra\.json is not in the lock/);
  const renamed = copyOfTheBundle();
  edit(join(renamed, "bundle.lock.json"), (l) => { l.files["gone.json"] = "0".repeat(64); });
  assert.match(bundleProblems(renamed).join("\n"), /gone\.json is in the lock and missing/);
});

test("the privacy gate refuses everything outside the allowlist", () => {
  const good = readBundle(join(root, "data"));
  assert.deepEqual(privacyProblems(good), []);
  const refused = (name, change) => {
    const bad = clone(good);
    change(bad);
    assert.notDeepEqual(privacyProblems(bad), [], name);
  };
  refused("a fact that is not listed", (b) => { b.facts.budget = 30; });
  refused("a missing fact", (b) => { delete b.facts.teams; });
  refused("a figure that is a text", (b) => { b.facts.teams = "nineteen"; });
  refused("a zero", (b) => { b.facts.teams = 0; });
  refused("a machine path", (b) => { b.facts.founderLabels.push(["", "Users", "someone", "x"].join("/")); });
  refused("an e-mail", (b) => { b.facts.founderLabels.push("jane.doe@example.com"); });
  refused("an internal ticket", (b) => { b.facts.founderLabels.push("krizaka-internal#1"); });
  refused("a token", (b) => { b.facts.founderLabels.push(`${["gh", "p_"].join("")}${"a".repeat(30)}`); });
  refused("a personal name as a label", (b) => { b.facts.founderLabels.push("Jane Doe"); });
  refused("a part beside the facts", (b) => { b.model = { elements: [] }; });
});

/** A checkout as the extractor reads it: the text of a path, the list of the files. */
const checkout = (over = {}) => {
  const files = {
    "plugins/a/agents/one.md": "",
    "plugins/a/agents/two.md": "",
    "plugins/b/agents/three.md": "",
    "tools/teams.d/x.json": "{}",
    "tools/teams.d/_settings.json": JSON.stringify({ tower: { watchdog_github_minutes: 50, founder_labels: ["money", "legal"] } }),
    "tools/data/session-policy.json": JSON.stringify({ hooks: [{}, {}], rules: [{}, {}, {}] }),
    "tools/data/schedules.json": JSON.stringify({ schedules: { "tower-pass": { cron: "*/15 * * * *" }, health: { cron: "*/10 * * * *" } } }),
    "tools/data/alert-clearing.json": JSON.stringify({ alerts: { ack_ttl_hours: 24, stale_after_days: 3 } }),
    "tools/alert-routes.json": JSON.stringify({ kinds: { a: { route: "tower" }, b: { route: "digest" }, c: { route: "tower" } } }),
    ...over,
  };
  return { files: () => Object.keys(files), read: (path) => files[path] ?? assert.fail(`no ${path}`) };
};

test("the figures are read from the data files of krizaka-agents, never typed", () => {
  assert.deepEqual(factsOf(checkout()), {
    agentTypes: 3, agentFamilies: 2, teams: 1, hooks: 2, denyRules: 3, towerPassMinutes: 15, watchdogMinutes: 10,
    watchdogGithubMinutes: 50, ackHours: 24, staleDays: 3, alertRoutes: ["digest", "tower"], founderLabels: ["legal", "money"],
  });
});

test("a fact whose source moved stops the sync and names it", () => {
  const moved = checkout({ "tools/data/schedules.json": JSON.stringify({ schedules: { "tower-pass": { cron: "0 4 * * *" }, health: {} } }) });
  assert.throws(() => factsOf(moved), /towerPassMinutes/);
});

test("a commit that changes nothing public says the same; a file or the release that changed does not", () => {
  const lock = { sources: [{ repository: "krizaka-agents", commit: "a", release: "v1", date: "2026-12-01T00:00:00Z" }], files: { "facts.json": "1" } };
  const later = (source, files = lock.files) => ({ files, sources: [{ ...lock.sources[0], commit: "b", date: "2027-01-01T00:00:00Z", ...source }] });
  assert.equal(saysTheSame(lock, later({})), true);
  assert.equal(saysTheSame(lock, later({ release: "v2" })), false);
  assert.equal(saysTheSame(lock, later({}, { "facts.json": "2" })), false);
});

/** The command as the factory runs it, on this site copied to a scratch folder: its exit code and its one line. */
const REPOS = process.env.BUNDLE_TEST_FROM; // a krizaka-agents checkout: private, so CI has none and this one runs by hand
test("the sync, run twice on one checkout: unchanged, exit 0, nothing written; a bad call exits 2", { skip: !REPOS }, () => {
  const run = (...args) => spawnSync(process.execPath, [join(root, "scripts", "bundle.mjs"), ...args], { encoding: "utf8" });
  const before = readFileSync(join(root, "data", "bundle.lock.json"), "utf8");
  const again = run("sync", "--from", REPOS);
  assert.equal(again.status, 0, again.stderr);
  assert.equal(JSON.parse(again.stdout).result, "unchanged");
  assert.equal(readFileSync(join(root, "data", "bundle.lock.json"), "utf8"), before);
  assert.equal(run("sync").status, 2);
  assert.equal(run("sync", "--from", tmpdir()).status, 1);
});

test("a page's figures come from the bundle; an unknown one stops the build", () => {
  const { facts } = readBundle(join(root, "data"));
  assert.equal(fillFacts("{{teams}} teams"), `${facts.teams} teams`);
  assert.throws(() => fillFacts("{{budget}}"), /budget/);
});

test("the closed sets the pages name are the ones of the bundle", () => {
  const { facts } = readBundle(join(root, "data"));
  // Alerts § 3 names these three places; rules § 5 names these five subjects. A change here is a change of words there.
  assert.deepEqual(facts.alertRoutes, ["cto-now", "digest", "tower"]);
  assert.deepEqual(facts.founderLabels, ["founder-action", "founder-decision", "irreversible", "legal", "money"]);
});
