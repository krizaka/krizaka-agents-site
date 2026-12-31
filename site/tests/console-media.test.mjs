import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CODE_NAMES, org } from "@krizaka/org";
import * as demoWorld from "../film/demo-world.mjs";
import { startServer } from "../film/server.mjs";
import { problems } from "../scripts/publication-rules.mjs";
import { built, root } from "./published-texts.mjs";

// The recorders of the console's stills and loops (krizaka-internal#8078): the demo data they show, and how they end. No page shows a
// recording any more; the tools leave this repository with their own ticket. They are run by hand: the CI has no krizaka-agents checkout.
const NOW = 1_800_000_000;

/** What names something of ours: the company (so each `krizaka-…` repository and tracker), a product, a retired code name. */
const OURS = ["krizaka", ...org.products.flatMap(({ id, name }) => [id, name]), ...Object.keys(CODE_NAMES)].map((name) => name.toLowerCase());
/** The stages of a ticket and the steps of a delivery that only our own factory says: a plain word like « planned » is anyone's. */
const FACTORY_WORDS = ["qualified", "awaiting-cto", "dispatched", "in-review", "in-train", "escalated", "sync-main", "precheck", "wait-ci"];
const oursIn = (said) => [...new Set([...OURS, ...FACTORY_WORDS])].filter((name) => JSON.stringify(said).toLowerCase().includes(name));

test("the demo world names nothing of ours", () => {
  assert.deepEqual(oursIn([{ name: "Verikora" }, { stage: "in-train", phase: "wait-ci" }]), ["verikora", "in-train", "wait-ci"], "the check sees a word of ours where there is one");
  for (const { at } of demoWorld.BEATS) {
    // Its own name is the console's header, outside every picture.
    const { product, ...world } = demoWorld.worldAt(at, NOW, "1.0.0");
    const flows = demoWorld.flowsAt(at, NOW);
    assert.equal(product, "Krizaka Agents");
    assert.deepEqual(oursIn([world, flows]), [], `second ${at}`);
    assert.deepEqual(world.sites.map((one) => one.name), ["Shop", "Booking", "Docs"]);
    assert.deepEqual(world.trains.tracks.map((one) => one.repo), ["shop", "booking", "docs"]);
    const tickets = [...world.sites.flatMap((one) => one.agents.map((agent) => agent.ticket)), ...flows.flows.map((flow) => flow.ref)];
    for (const ticket of tickets) assert.match(ticket, /^demo#\d+$/);
    assert.deepEqual(problems(JSON.stringify([world, flows])), []);
  }
});

test("a recorder without a checkout refuses", () => {
  for (const recorder of ["loops.mjs", "stills.mjs"]) {
    const run = (...args) => spawnSync(process.execPath, [join(root, "film", recorder), ...args], { encoding: "utf8" });
    const without = run();
    assert.equal(without.status, 2, `${recorder}: ${without.stderr}`);
    assert.match(without.stderr, /krizaka-agents checkout.*--from/);
    const elsewhere = run("--from", join(root, "tests"));
    assert.equal(elsewhere.status, 2, `${recorder}: ${elsewhere.stderr}`);
    assert.match(elsewhere.stderr, /no built console/);
  }
});

test("each recorder takes the options « npm run film » hands to both", () => {
  for (const recorder of ["loops.mjs", "stills.mjs"]) {
    const run = (...args) => spawnSync(process.execPath, [join(root, "film", recorder), ...args], { encoding: "utf8" });
    const known = run("--only", "web-light", "--stills", "pictures", "--ffmpeg", "ffmpeg");
    assert.equal(known.status, 2, `${recorder}: only the checkout is missing: ${known.stderr}`);
    const unknown = run("--onyl", "web-light");
    assert.equal(unknown.status, 1, recorder);
    assert.match(unknown.stderr, /Unknown option '--onyl'/, `${recorder}: a mistyped option is still refused`);
  }
});

test("the server answers with the world it is given", async () => {
  const film = { second: 9, now: NOW };
  const answers = async (world) => {
    const server = await startServer(root, film, "1.0.0", world);
    try {
      return await Promise.all(["world", "flows"].map(async (name) => (await fetch(`${server.url}/${name}.json`)).json()));
    } finally {
      server.stop();
    }
  };
  const told = [demoWorld.worldAt(9, NOW, "1.0.0"), demoWorld.flowsAt(9, NOW)];
  assert.deepEqual(await answers(demoWorld), JSON.parse(JSON.stringify(told)));
});

/** A checkout whose console draws only the words the recorder places its pictures by. */
function drawnConsole(folder) {
  const app = join(folder, "src/krizaka_agents/console/web/static/app");
  mkdirSync(app, { recursive: true });
  writeFileSync(join(app, "manifest.json"), JSON.stringify({ console: { isEntry: true, file: "console.js" } }));
  const words = [["Control tower", 100], ["Shop", 400], ["Booking", 400]].map(([word, y], index) => `<text x="${400 * index + 20}" y="${y}">${word}</text>`).join("");
  writeFileSync(join(app, "console.js"), `document.getElementById("root").innerHTML = '<svg width="1300" height="900">${words}</svg>';`);
  return folder;
}

/** An ffmpeg that reads a little of the first picture, then dies; it leaves the path of the film it was making in `$MADE`. */
const DYING = `#!/bin/sh
for film; do :; done
printf half > "$film"
printf %s "$film" > "$MADE"
head -c 512 > /dev/null
exit 7
`;

test("a dead encoder leaves no temp folder", { skip: !built() }, () => {
  const folder = mkdtempSync(join(tmpdir(), "dead-encoder-"));
  try {
    const [encoder, made, temp] = ["ffmpeg", "made", "tmp"].map((name) => join(folder, name));
    writeFileSync(encoder, DYING);
    chmodSync(encoder, 0o700);
    mkdirSync(temp);
    const args = [join(root, "film", "loops.mjs"), "--from", drawnConsole(folder), "--only", "web-light", "--ffmpeg", encoder];
    const run = spawnSync(process.execPath, args, { encoding: "utf8", timeout: 60_000, env: { ...process.env, TMPDIR: temp, MADE: made } });
    assert.ok(existsSync(made), `the take began: ${run.stderr}`);
    const film = readFileSync(made, "utf8");
    assert.ok(film.startsWith(temp), film);
    assert.equal(run.status, 1, `${run.signal}: ${run.stderr}`);
    assert.match(run.stderr, /ffmpeg ended with 7/);
    assert.ok(!existsSync(film), "the film it had begun is gone");
    assert.deepEqual(readdirSync(temp).filter((name) => name.startsWith("krizaka-loops")), []);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});
