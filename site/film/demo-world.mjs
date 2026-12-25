/* The demo world of the console's media (krizaka-internal#8078): what the real console reads at each beat of one change's life,
   in the stills (stills.mjs) and the loops (loops.mjs). Every word here is a neutral demo word: three example products, their
   teams, their tickets, the labels of a ticket's stages and every number. Nothing names a product, a repository, a tracker or a
   role of ours, and nothing is read from a live console, a database or GitHub. The story has no alert and no message: one change,
   refused once, then merged. The shapes of the console's own contract are exported: world.mjs fills them with the film's story. */

/** The contract of the console this fixture is written for: the console refuses another number. */
const CONTRACT = 6;
/** Where the demo tickets live. */
const TRACKER = "demo";
/** The change of the story: its ticket, its team, its pull request; and the one that waits on the same track. */
export const STORY = { product: "Booking", repo: "booking", team: "booking-1", ticket: 112, pr: 41, waiting: 38 };
export const MINUTE = 60;
/** The stages of a ticket, as demo labels: as many as the console's own list, so a team's row of stations has its real length. */
const STAGES = ["new", "sorted", "designing", "to decide", "decided", "planned", "at work", "in review", "merging", "closed", "parked", "raised"];
const [PLANNED, AT_WORK, IN_REVIEW, MERGING] = ["planned", "at work", "in review", "merging"];
/** The steps of a team's delivery (the console counts them; their names are not in the pictures). */
const PHASES = ["sync", "conflicts", "tests", "checks", "push", "wait"];
/** The states of a pull request: the mark and the colour the console gives each. */
const CHIPS = {
  moving: ["▶", "ok"],
  "its turn": ["◌", "accent"],
  "in review": ["◐", "accent"],
  red: ["✗", "bad"],
};

/** One beat: the second it starts at, and what is true from then on. `stage` is the ticket's, `chip` its pull request's. */
export const BEATS = [
  { at: 0, stage: PLANNED },
  { at: 2, stage: AT_WORK, phase: "sync" },
  { at: 4.5, stage: AT_WORK, phase: "push", chip: "its turn" },
  { at: 7, stage: AT_WORK, phase: "tests", chip: "red", why: "a check refused it" },
  { at: 11, stage: AT_WORK, phase: "wait", chip: "its turn" },
  { at: 13.5, stage: IN_REVIEW, phase: "wait", chip: "in review", reviewed: true },
  { at: 17, stage: MERGING, phase: "wait", chip: "moving" },
  { at: 20, merged: true },
  { at: 21.5, merged: true, counted: true },
];
/** The length of the story, in seconds: the loop starts again after it. */
export const SECONDS = 24;

/** The beat that holds at a second of the story. */
export const beatAt = (second) => BEATS.findLast((beat) => beat.at <= second) ?? BEATS[0];

/** A pull request on a track; `why` says what stopped it. */
export const wagon = (repo, pr, state, why = "") => {
  const [mark, role] = CHIPS[state];
  return { id: `${repo}#${pr}`, pr, repo, state, mark, role, why, holder: "", since: 0, url: "" };
};

/** The track of a repository: its pull requests on the way to main, and those a check has stopped. */
export const track = (repo, landed, wagons) => ({
  id: repo,
  repo,
  site: repo,
  url: "",
  stale: false,
  runner_stopped: false,
  read_at: 0,
  landed_today: landed,
  on_track: wagons.filter((one) => one.why === ""),
  siding: wagons.filter((one) => one.why !== ""),
});

/** A team at work: its ticket, and its step among the `phases` of a delivery. */
export const agent = ({ name, repo, ticket, title, phase, phases, launcher = "" }, now) => ({
  id: name,
  name,
  ticket,
  title,
  phase,
  step: phases.indexOf(phase) + 1,
  steps: phases.length,
  repo,
  scope: "",
  model: "",
  launched_by: launcher,
  report: null,
  since: now - 9 * MINUTE,
  url: "",
});

/** A product: its teams, and how much of its scope is done. */
export const site = (id, name, done, total, agents) => ({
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

export const reviewer = (repo, pr, launcher = "") => ({ id: `${repo}#${pr}`, repo, pr, head: "", launcher, since: 0, stale: false, verdict: "", url: "" });

const tower = (state, calls, now) => ({
  read: true,
  state,
  role: state === "awake" ? "accent" : "muted",
  calls,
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
});

const nothing = { what: "", source: "" };
const ABOUT = Object.fromEntries(["agent", "cto", "lever", "message", "product", "tower", "wagon", "watchers"].map((key) => [key, nothing]));

/** The whole document the console reads. The first argument is what a story tells: its products, tracks, reviewers and count of
    landings; and, when it has them, its alerts, journal, messages, summaries and the state of its tower. */
export function documentOf({ sites, tracks, running, landed, warning = 0, journal = [], messages = [], summaries = [], state = "awake", calls = [] }, now, version) {
  const teams = sites.reduce((sum, one) => sum + one.agents.length, 0);
  return {
    contract: CONTRACT,
    product: "Krizaka Agents",
    version,
    public: false,
    at: now,
    host: "",
    brake: 0.22,
    board: { freshness: "", read_at: now },
    feed: { error: "", mode: "live" },
    alerts: { read: true, open: warning, critical: 0, warning },
    summaries,
    chain: {
      about: ABOUT,
      cto: { command: "", here: true, waiting: 0, unshown: 0 },
      levers: [],
      messages,
      messages_read: true,
      watchers: { count: 2, lost: 0, more: 0, rows: [] },
    },
    journal,
    legend: [{ block: "trains", rows: Object.entries(CHIPS).map(([words, [mark, role]]) => ({ mark, role, words })) }],
    other: [],
    quiet_sites: [],
    sites,
    tower: tower(state, calls, now),
    trains: {
      read: true,
      holders: [],
      landed_today: landed,
      moving: tracks.reduce((sum, one) => sum + one.on_track.length, 0),
      waiting: 0,
      stopped: tracks.reduce((sum, one) => sum + one.siding.length, 0),
      not_queued: 0,
      products: { read: true, note: "", open: tracks.map((one) => one.repo), paused: [] },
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
      tower: state,
      reviewers: running.length,
      service: { state: "up", cause: "", last_answer_at: now },
    },
    machine: { teams, reviewers: running.length, subagents: 0, agents: teams + running.length },
    reviewers: { read: true, note: "", running, ended: [], count: running.length, waiting: [] },
    subagents: { count: 0, items: [] },
    relay: { state: "no alert", cause: "", key: "" },
  };
}

/** The workflow of a ticket at a stage. */
export const flow = (ref, stage, now) => {
  const stamp = new Date((now - MINUTE) * 1000).toISOString();
  return { id: `ticket:${ref}`, kind: "ticket", ref, status: "PENDING", state: "running", under: "", stage, waiting: "", pr: "", created: stamp, updated: stamp, queue: "" };
};

const ticket = (number) => `${TRACKER}#${number}`;
/** A team of the demo world, on its ticket. */
const team = (name, repo, number, title, phase, now) => agent({ name, repo, ticket: ticket(number), title, phase, phases: PHASES }, now);

/** The product of the story: its one ticket, from its team to its merge. */
function storySite(beat, now) {
  const agents = beat.phase ? [team(STORY.team, STORY.repo, STORY.ticket, "a closed day is shown before the first free one", beat.phase, now)] : [];
  return site(STORY.repo, STORY.product, beat.counted ? 8 : 7, 8, agents);
}

/** The wagons of each track. The story's pull request passes before the one that waits beside it. */
function tracksOf(beat) {
  const waiting = [wagon(STORY.repo, STORY.waiting, beat.merged ? "moving" : "its turn")];
  const own = beat.chip ? [wagon(STORY.repo, STORY.pr, beat.chip, beat.why)] : [];
  return [
    track("shop", 1, [wagon("shop", 27, "in review")]),
    track(STORY.repo, beat.merged ? 2 : 1, beat.chip === "moving" ? [...own, ...waiting] : [...waiting, ...own]),
    track("docs", 1, [wagon("docs", 19, "moving"), wagon("docs", 22, "its turn")]),
  ];
}

/** The whole document at a second of the story; `now` is the story's clock in epoch seconds, `version` the release in the header. */
export function worldAt(second, now, version) {
  const beat = beatAt(second);
  const tracks = tracksOf(beat);
  const sites = [
    site("shop", "Shop", 5, 9, [team("shop-1", "shop", 104, "the basket keeps its lines after a refresh", "tests", now)]),
    storySite(beat, now),
    site("docs", "Docs", 11, 14, [
      team("docs-1", "docs", 97, "a page opens on its first heading", "checks", now),
      team("docs-2", "docs", 109, "the search keeps its place after a refresh", "wait", now),
    ]),
  ];
  /* Another product's review runs through the whole story: the row of reviewers never empties, so the map keeps its height. */
  const running = [reviewer("shop", 27), ...(beat.reviewed ? [reviewer(STORY.repo, STORY.pr)] : [])];
  return documentOf({ sites, tracks, running, landed: beat.merged ? 4 : 3 }, now, version);
}

/** The workflows at a second of the story: one per ticket at work; a merged ticket's is over. */
export function flowsAt(second, now) {
  const beat = beatAt(second);
  const flows = [...(beat.stage ? [flow(ticket(STORY.ticket), beat.stage, now)] : []), flow(ticket(104), IN_REVIEW, now), flow(ticket(97), MERGING, now), flow(ticket(109), AT_WORK, now)];
  return { read: true, note: "", at: now, stages: STAGES, flows };
}
