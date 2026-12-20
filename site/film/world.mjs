/* The invented world of the film (krizaka-internal#7384): what the console reads at each beat of the story. Every product,
   repository, team, ticket and figure below is made up for the film; nothing is read from a live console, a database or GitHub.
   The shape is the console's own contract (schemas/console-world.schema.json of krizaka-agents). */

/** The contract of the console this fixture is written for: the console refuses another number, and the recording stops. */
const CONTRACT = 6;
const TICKET = "bakery#12";
const PULL_REQUEST = 34;
const MINUTE = 60;
/** The stages of a ticket's workflow, in the console's words. */
const STAGES = ["next", "qualified", "designing", "awaiting-cto", "decided", "planned", "dispatched", "in-review", "in-train", "closed", "parked", "escalated"];
/** The six steps of a team's delivery, in the console's words. */
const PHASES = ["sync-main", "conflicts", "tests", "precheck", "push", "wait-ci"];
/** The states of a pull request: the mark and the colour the console gives each. */
const CHIPS = {
  moving: ["▶", "ok"],
  "its turn": ["◌", "accent"],
  "in review": ["◐", "accent"],
  red: ["✗", "bad"],
};

/** One beat: the film second it starts at, what is true of the ticket from then on, and the one light that runs. */
export const BEATS = [
  { at: 0, tower: "sleeping" },
  { at: 2, tower: "awake", stage: "planned", light: ["cto", "tower", "accent"] },
  { at: 4, tower: "awake", stage: "dispatched", phase: "sync-main", light: ["tower", "wren", "accent"] },
  { at: 6, tower: "awake", stage: "dispatched", phase: "wait-ci", chip: "its turn", light: ["wren", "bakery", "ok"] },
  { at: 8, tower: "awake", stage: "dispatched", phase: "tests", chip: "red", why: "a check refused it", light: ["bakery", "track:bakery", "accent"] },
  { at: 10, tower: "awake", stage: "in-review", phase: "wait-ci", chip: "in review", reviewed: true, light: ["bakery", "track:bakery", "accent"] },
  { at: 12, tower: "awake", stage: "in-train", phase: "wait-ci", chip: "moving", light: ["wren", "bakery", "ok"] },
  { at: 14, tower: "sleeping", merged: true, light: ["bakery", "track:bakery", "ok"] },
];

/** The beat that holds at a second of the film. */
export const beatAt = (second) => BEATS.findLast((beat) => beat.at <= second) ?? BEATS[0];

const wagon = (repo, pr, state, why = "") => {
  const [mark, role] = CHIPS[state];
  return { id: `${repo}#${pr}`, pr, repo, state, mark, role, why, holder: "", since: 0, url: "" };
};

const track = (repo, site, wagons) => ({
  id: repo,
  repo,
  site,
  url: "",
  stale: false,
  runner_stopped: false,
  read_at: 0,
  landed_today: 1,
  on_track: wagons.filter((one) => one.why === ""),
  siding: wagons.filter((one) => one.why !== ""),
});

const agent = (name, ticket, title, phase, now) => ({
  id: name,
  name,
  ticket,
  title,
  phase,
  step: PHASES.indexOf(phase) + 1,
  steps: PHASES.length,
  repo: ticket.split("#")[0],
  scope: "",
  model: "",
  launched_by: "the tower",
  report: null,
  since: now - 9 * MINUTE,
  url: "",
});

const site = (id, name, done, total, agents) => ({
  id,
  name,
  agents,
  bird: "",
  bar: [],
  counts: [],
  epics: [],
  prs: [],
  done,
  scope_total: total,
  frac: done / total,
  landed_today: 1,
  last_landing: { at: 0, pr: "", repo: "", url: "" },
  live: agents.length,
  more: 0,
  note: "",
  read: true,
});

const reviewer = (repo, pr) => ({ id: `${repo}#${pr}`, repo, pr, head: "", launcher: "the tower", since: 0, stale: false, verdict: "", url: "" });

/** The bakery's site: the one ticket of the story, from its team to its merge. */
function bakery(beat, now) {
  const agents = beat.phase ? [agent("wren", TICKET, "Show the bread of the day", beat.phase, now)] : [];
  return site("bakery", "Bakery", beat.merged ? 8 : 7, 8, agents);
}

function tower(beat, now) {
  const awake = beat.tower === "awake";
  return {
    read: true,
    state: beat.tower,
    role: awake ? "accent" : "muted",
    calls: [{ source: "watchdog", count: 3 }],
    calls_capped: false,
    calls_since: 0,
    decision: { kind: "", text: "" },
    did: "",
    hours: [],
    last_wake_at: now - MINUTE,
    live: 3,
    max_live: 6,
    off_since: 0,
    next: "",
    outcome: "",
    sessions: [],
    wakes: [],
    wakes_today: 3,
    woke_by: "",
    woke_on: "",
    woke_url: "",
    woke_why: "",
    woke_reasons: [],
  };
}

function journal(beat, now) {
  if (!beat.light) return [];
  const [from, to, role] = beat.light;
  return [{ id: `event:${beat.at}`, type: "event", at: now - 1, from, to, node: to, role, mark: "◈", words: "", detail: "", url: "" }];
}

const nothing = { what: "", source: "" };
const ABOUT = Object.fromEntries(["agent", "cto", "lever", "message", "product", "tower", "wagon", "watchers"].map((key) => [key, nothing]));

/** The whole document at a second of the film; `now` is the film's clock in epoch seconds, `version` the release shown in the header. */
export function worldAt(second, now, version) {
  const beat = beatAt(second);
  const tracks = [
    track("garden", "garden", [wagon("garden", 21, "its turn")]),
    track("library", "library", [wagon("library", 58, "moving"), wagon("library", 60, "its turn")]),
    ...(beat.chip ? [track("bakery", "bakery", [wagon("bakery", PULL_REQUEST, beat.chip, beat.why)])] : []),
  ];
  const sites = [
    site("garden", "Garden", 5, 9, [agent("robin", "garden#7", "Sow dates by region", "tests", now)]),
    bakery(beat, now),
    site("library", "Library", 11, 14, [
      agent("finch", "library#31", "Renew a loan in one tap", "precheck", now),
      agent("linnet", "library#33", "Larger type on the shelf page", "tests", now),
    ]),
  ];
  const running = [reviewer("garden", 21), ...(beat.reviewed ? [reviewer("bakery", PULL_REQUEST)] : [])];
  const teams = sites.reduce((sum, one) => sum + one.agents.length, 0);
  const moving = tracks.reduce((sum, one) => sum + one.on_track.length, 0);
  const stopped = tracks.reduce((sum, one) => sum + one.siding.length, 0);
  const landed = beat.merged ? 4 : 3;
  return {
    contract: CONTRACT,
    product: "Krizaka Agents",
    version,
    public: true,
    at: now,
    host: "",
    brake: 0.22,
    board: { freshness: "", read_at: now },
    feed: { error: "", mode: "live" },
    alerts: { read: true, open: 0, critical: 0, warning: 0 },
    summaries: [
      { id: "tower", panel: "tower", question: "", text: `tower ${beat.tower}`, needs: "nobody", oldest_at: 0 },
      { id: "trains", panel: "trains", question: "", text: `${landed} landed today`, needs: "nobody", oldest_at: 0 },
      { id: "agents", panel: "map", question: "", text: `${teams} of 6 teams at work`, needs: "nobody", oldest_at: 0 },
    ],
    chain: {
      about: ABOUT,
      cto: { command: "", here: true, waiting: 0, unshown: 0 },
      levers: [],
      messages: [],
      messages_read: true,
      watchers: { count: 2, lost: 0, more: 0, rows: [] },
    },
    journal: journal(beat, now),
    legend: [{ block: "trains", rows: Object.entries(CHIPS).map(([words, [mark, role]]) => ({ mark, role, words })) }],
    other: [],
    quiet_sites: [],
    sites,
    tower: tower(beat, now),
    trains: {
      read: true,
      holders: [],
      landed_today: landed,
      moving,
      waiting: 0,
      stopped,
      not_queued: 0,
      products: { read: true, note: "", open: ["garden", "bakery", "library"], paused: [] },
      quiet: [],
      switches: [],
      tracks,
    },
    unassigned: "",
    unread: [],
    header: {
      ready: { state: "ready", part: "", error: "" },
      heartbeat: { state: "beating", last_at: now },
      critical: { read: true, count: 0, oldest_at: 0 },
      tower: beat.tower,
      reviewers: running.length,
      service: { state: "up", cause: "", last_answer_at: now },
    },
    machine: { teams, reviewers: running.length, subagents: 0, agents: teams + running.length },
    reviewers: { read: true, note: "", running, ended: [], count: running.length, waiting: [] },
    subagents: { count: 0, items: [] },
    relay: { state: "no alert", cause: "", key: "" },
  };
}

const flow = (ref, stage, now) => {
  const stamp = new Date((now - MINUTE) * 1000).toISOString();
  return { id: `ticket:${ref}`, kind: "ticket", ref, status: "PENDING", state: "running", under: "", stage, waiting: "", pr: "", created: stamp, updated: stamp, queue: "" };
};

/** The workflows at a second of the film: one per ticket at work; a merged ticket's is over. */
export function flowsAt(second, now) {
  const beat = beatAt(second);
  const flows = [
    ...(beat.stage ? [flow(TICKET, beat.stage, now)] : []),
    flow("garden#7", "in-review", now),
    flow("library#31", "in-train", now),
    flow("library#33", "dispatched", now),
  ];
  return { read: true, note: "", at: now, stages: STAGES, flows };
}
