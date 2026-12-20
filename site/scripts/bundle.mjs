#!/usr/bin/env node
/* The bundle: what this public site takes from krizaka-agents, which is private. Two generated files, data/bundle/facts.json (the
   figures and closed sets the pages say) and data/bundle/model.json (the public part of its architecture model), and one lock,
   data/bundle.lock.json (the commits they were read at, the sha256 of each file). Only what ELEMENTS and FACTS list can enter.
     node scripts/bundle.mjs check                               the files are the lock's, and public-safe (no network, no token)
     node scripts/bundle.mjs sync --from <krizaka-agents checkout> [--org <krizaka/.github checkout>]
   The sync reads both checkouts at their HEAD (`--org`: by default the folder `.github` beside `--from`; its specification.c4 and
   org.c4 are the base the model is written against). The factory runs it and opens the pull request; nothing here needs a secret.
   Its contract: one JSON line on stdout, { result: "unchanged" | "updated", release, commit, date, files }, `files` relative to the
   repository. « unchanged » is judged on the content and the release, never on the commit, and writes nothing.
   Exit 0 unchanged or updated · 1 refused, nothing written, the reason on stderr · 2 a bad call. */
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { problems } from "./publication-rules.mjs";

export const DATA = fileURLToPath(new URL("../data", import.meta.url));
const SCHEMA = "krizaka.site-bundle/1";
const GIT = "/usr/bin/git"; // an absolute path, not a lookup in PATH: where the CI runner and macOS both keep it

/** The elements of the model the site may show, with their exact public title. Anything else stays private. */
export const ELEMENTS = {
  founder: "Founder",
  github: "GitHub",
  models: "Model providers",
  agents: "Krizaka Agents",
  "agents.cto": "CTO session",
  "agents.tower": "Control tower",
  "agents.builder": "Team runner",
  "agents.sessions": "Agent sessions",
  "agents.hooks": "Hooks",
  "agents.commands": "Commands and gates",
  "agents.reviewGate": "Review gate",
  "agents.watchdog": "Watchdog and alerts",
  "agents.ops": "Operations service",
  "agents.console": "Console",
};
const KINDS = new Set(["person", "system", "external", "container", "app", "library", "datastore"]);
const SHAPES = new Set(["person", "rectangle", "browser", "component", "storage"]);

const json = (source, path) => JSON.parse(source.read(path));
const SETTINGS = "tools/teams.d/_settings.json";
const POLICY = "tools/data/session-policy.json";
const agentFiles = (source) => source.files().filter((f) => /^plugins\/[\w-]+\/agents\/[\w-]+\.md$/.test(f));
/** « Every N minutes » of a schedule; any other rhythm is not the sentence the pages say. */
function everyMinutes(source, id) {
  const [, n] = /^\*\/(\d+) \* \* \* \*$/.exec(json(source, "tools/data/schedules.json").schedules[id]?.cron) ?? [];
  return Number(n);
}
const byText = (a, b) => a.localeCompare(b, "en");
const closedSet = (values) => [...new Set(values)].sort(byText);

/** Every fact the pages may say, and where it is read. */
const FACTS = {
  agentTypes: (s) => agentFiles(s).length,
  agentFamilies: (s) => new Set(agentFiles(s).map((f) => f.split("/")[1])).size,
  teams: (s) => s.files().filter((f) => /^tools\/teams\.d\/[^_/][^/]*\.json$/.test(f)).length,
  hooks: (s) => json(s, POLICY).hooks.length,
  denyRules: (s) => json(s, POLICY).rules.length,
  towerPassMinutes: (s) => everyMinutes(s, "tower-pass"),
  watchdogMinutes: (s) => everyMinutes(s, "health"),
  watchdogGithubMinutes: (s) => json(s, SETTINGS).tower.watchdog_github_minutes,
  ackHours: (s) => json(s, "tools/data/alert-clearing.json").alerts.ack_ttl_hours,
  staleDays: (s) => json(s, "tools/data/alert-clearing.json").alerts.stale_after_days,
  alertRoutes: (s) => closedSet(Object.values(json(s, "tools/alert-routes.json").kinds).map((k) => k.route)),
  founderLabels: (s) => closedSet(json(s, SETTINGS).tower.founder_labels),
};
const SETS = new Set(["alertRoutes", "founderLabels"]);

const isFigure = (v) => Number.isInteger(v) && v > 0;
const isSet = (v) => Array.isArray(v) && v.length > 0 && v.every((w) => typeof w === "string" && /^[a-z]+(-[a-z]+)*$/.test(w));
const isFact = (name, value) => (SETS.has(name) ? isSet(value) : isFigure(value));

export function factsOf(source) {
  return Object.fromEntries(
    Object.entries(FACTS).map(([name, read]) => {
      let value;
      try {
        value = read(source);
      } catch (cause) {
        throw new Error(`fact ${name}: its source in krizaka-agents changed`, { cause });
      }
      if (!isFact(name, value)) throw new Error(`fact ${name}: read ${JSON.stringify(value)}, its source in krizaka-agents changed`);
      return [name, value];
    }),
  );
}

/** The public part of the model, read by LikeC4's own parser: the listed elements and the arrows between them, no other word. */
async function modelOf(agents, org) {
  const { layoutViews } = await import("@krizaka/architecture");
  const { org: family } = await import("@krizaka/org");
  const at = (source, name) => ({ path: name, text: source.read(`docs/architecture/${name}`) });
  const products = family.products.map((p) => `  ${p.id} = system '${p.name}'`).join("\n");
  const pick = `views {\n  view pick {\n    include ${Object.keys(ELEMENTS).join(", ")}\n    exclude * -> * where tag is #planned\n  }\n}\n`;
  const { views } = await layoutViews([at(agents, "krizaka-agents.c4"), { path: "pick.c4", text: pick }], {
    base: [at(org, "specification.c4"), at(org, "org.c4"), { path: "products.c4", text: `model {\n${products}\n}\n` }],
    system: "agents",
    views: ["pick"],
  });
  const [{ nodes, edges }] = views;
  const order = Object.keys(ELEMENTS);
  return {
    elements: nodes.map(({ id, kind, shape, title }) => ({ id, kind, shape, title })).sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id)),
    relations: edges.map((e) => [e.source, e.target]).sort((a, b) => a.join().localeCompare(b.join())),
  };
}

const keysAre = (value, keys) => Object.keys(value).sort(byText).join() === [...keys].sort(byText).join();

function elementProblem(e) {
  if (!Object.hasOwn(ELEMENTS, e.id)) return `model: ${e.id} is not an element the site may show`;
  if (!keysAre(e, ["id", "kind", "shape", "title"])) return `model: ${e.id} carries a field the site may not show`;
  if (e.title !== ELEMENTS[e.id]) return `model: ${e.id} has a title the site does not know`;
  return KINDS.has(e.kind) && SHAPES.has(e.shape) ? null : `model: ${e.id} has a kind or a shape the site does not know`;
}

/** The privacy gate: the exact fields, values and titles listed above, then the rules every published text follows. */
export function privacyProblems({ facts, model }) {
  const found = [];
  if (!keysAre(facts, Object.keys(FACTS))) found.push("facts: not exactly the facts the site may say");
  for (const [name, value] of Object.entries(facts)) if (!isFact(name, value)) found.push(`facts: ${name} is not a figure or a closed set`);
  if (!keysAre(model, ["elements", "relations"])) return [...found, "model: a field the site may not show"];
  found.push(...model.elements.map(elementProblem).filter(Boolean));
  const ids = new Set(model.elements.map((e) => e.id));
  for (const id of Object.keys(ELEMENTS)) if (!ids.has(id)) found.push(`model: ${id} is gone from krizaka-agents`);
  for (const ends of model.relations)
    if (ends.length !== 2 || !ends.every((id) => Object.hasOwn(ELEMENTS, id))) found.push(`model: the arrow ${ends.join(" -> ")} is not one the site may show`);
  return [...found, ...problems(JSON.stringify({ facts, model })).map((rule) => `bundle: refused by the publication rule ${rule}`)];
}

const FILES = { "facts.json": "facts", "model.json": "model" };
const textOf = (value) => `${JSON.stringify(value, null, 2)}\n`;
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const lockPath = (data) => join(data, "bundle.lock.json");

export const lockOf = (bundle, sources) => ({
  schema: SCHEMA,
  sources,
  files: Object.fromEntries(Object.entries(FILES).map(([file, part]) => [file, sha256(textOf(bundle[part]))])),
});
export const readLock = (data = DATA) => JSON.parse(readFileSync(lockPath(data), "utf8"));
export const readBundle = (data = DATA) =>
  Object.fromEntries(Object.entries(FILES).map(([file, part]) => [part, JSON.parse(readFileSync(join(data, "bundle", file), "utf8"))]));

/** What is wrong with the bundle of a data folder; empty when every file is the lock's and public-safe. */
export function bundleProblems(data = DATA) {
  const { files } = readLock(data);
  const found = readdirSync(join(data, "bundle")).filter((f) => !Object.hasOwn(files, f)).map((f) => `${f} is not in the lock`);
  for (const [file, hash] of Object.entries(files)) {
    const path = join(data, "bundle", file);
    if (!existsSync(path)) found.push(`${file} is in the lock and missing`);
    else if (sha256(readFileSync(path)) !== hash) found.push(`${file} is not the file the lock names: run the sync, never edit it by hand`);
  }
  return [...found, ...privacyProblems(readBundle(data))];
}

/** Two locks say the same when the files and the release are the same: a commit that changes nothing public is no news. */
export const saysTheSame = (before, after) =>
  before.sources[0].release === after.sources[0].release && textOf(before.files) === textOf(after.files);

/** A checkout read at its HEAD, never from its working files. */
function sourceAt(checkout) {
  const git = (...args) => execFileSync(GIT, ["-C", checkout, ...args], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  const [commit, date] = git("log", "-1", "--format=%H %cI").trim().split(" ");
  return { commit, date, read: (path) => git("show", `${commit}:${path}`), files: () => git("ls-tree", "-r", "--name-only", commit).split("\n") };
}

async function sync(from, orgCheckout) {
  const agents = sourceAt(from);
  const org = sourceAt(orgCheckout);
  const bundle = { facts: factsOf(agents), model: await modelOf(agents, org) };
  const refused = privacyProblems(bundle);
  if (refused.length) throw new Error(refused.join("\n"));
  const release = `v${json(agents, "package.json").version}`;
  const lock = lockOf(bundle, [
    { repository: "krizaka-agents", release, commit: agents.commit, date: agents.date },
    { repository: ".github", commit: org.commit, date: org.date },
  ]);
  const said = { release, commit: agents.commit, date: agents.date };
  if (existsSync(lockPath(DATA)) && bundleProblems().length === 0 && saysTheSame(readLock(), lock)) return { result: "unchanged", ...said, files: [] };
  mkdirSync(join(DATA, "bundle"), { recursive: true });
  for (const [file, part] of Object.entries(FILES)) writeFileSync(join(DATA, "bundle", file), textOf(bundle[part]));
  writeFileSync(lockPath(DATA), textOf(lock));
  return { result: "updated", ...said, files: ["site/data/bundle.lock.json", ...Object.keys(FILES).map((f) => `site/data/bundle/${f}`)] };
}

function check() {
  const found = bundleProblems();
  if (found.length) throw new Error(found.join("\n"));
  return { result: "ok", files: Object.keys(FILES) };
}

async function main([command, ...args]) {
  const flag = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
  const from = flag("--from");
  if (command === "check") return check();
  if (command === "sync" && from) return sync(from, flag("--org") ?? join(from, "..", ".github"));
  console.error("usage: bundle.mjs check | sync --from <krizaka-agents checkout> [--org <krizaka/.github checkout>]");
  process.exit(2);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  try {
    console.log(JSON.stringify(await main(process.argv.slice(2))));
  } catch (error) {
    const cause = error.cause ? ` (${error.cause.message})` : "";
    console.error(`bundle: ${error.message}${cause}`);
    process.exit(1);
  }
