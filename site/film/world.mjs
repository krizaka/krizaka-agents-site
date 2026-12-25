/* The invented world of the film (krizaka-internal#7384): what the console reads at each beat of the story. The products have
   their public names; every ticket, team, number and figure is made up for the film, and nothing is read from a live console, a
   database or GitHub. The alert takes the path the factory really has: the watchdog raises `needs-owner` for a red pull request
   and calls the tower, the tower writes to the team, and the row closes by itself once its cause is gone.
   The shape is the console's own contract (schemas/console-world.schema.json of krizaka-agents), written once in demo-world.mjs. */

import { MINUTE, agent, documentOf, flow, reviewer, site, track, wagon } from "./demo-world.mjs";
import { TRACKER } from "./stage/board.mjs";

/** The ticket of the story, its team and its pull request; then the one the watchdog finds broken. */
export const TICKET = { number: 9412, team: "folioviv-1", pr: 2041 };
const BROKEN = { pr: 1960, team: "sovkora-2" };
/** When the alert opens, and when the tower writes to the team that holds it. */
const ALERT_AT = 13.2;
const LETTER_AT = 16.2;
/** The stages of a ticket's workflow, in the console's words. */
const STAGES = ["next", "qualified", "designing", "awaiting-cto", "decided", "planned", "dispatched", "in-review", "in-train", "closed", "parked", "escalated"];
/** The six steps of a team's delivery, in the console's words. */
const PHASES = ["sync-main", "conflicts", "tests", "precheck", "push", "wait-ci"];

/** The journal of the film: what happened, when, on which link of the map, in the words the console writes. The console also runs
    a light for a step, a review and a landing; each would cross words at this size, so the film tells them by their figures. */
const SAID = [
  { at: 6.5, from: "tower", to: TICKET.team, node: TICKET.team, role: "accent", mark: "▶", words: `The tower launched ${TICKET.team}` },
  { at: 14.6, from: "watchers", to: "tower", node: "tower", role: "accent", mark: "◈", words: `The tower woke: watchdog called it for sovkora#${BROKEN.pr}` },
  { at: LETTER_AT, type: "message", from: "tower", to: BROKEN.team, node: BROKEN.team, role: "warn", mark: "✉", words: `tower wrote to ${BROKEN.team}: order, sent` },
];

/** One beat: the film second it starts at, and what is true from then on. `stage` is the ticket's, `chip` its pull request's. */
export const BEATS = [
  { at: 0, tower: "sleeping" },
  { at: 3.6, tower: "sleeping", stage: "next" },
  { at: 5.2, tower: "awake", stage: "planned" },
  { at: 6.5, tower: "awake", stage: "dispatched", phase: "sync-main" },
  { at: 8, tower: "awake", stage: "dispatched", phase: "push", chip: "its turn" },
  { at: 9.6, tower: "awake", stage: "dispatched", phase: "tests", chip: "red", why: "a check refused it" },
  { at: 11.3, tower: "awake", stage: "dispatched", phase: "push", chip: "its turn" },
  { at: ALERT_AT, tower: "awake", stage: "dispatched", phase: "wait-ci", chip: "its turn", alert: "open" },
  { at: 14.6, tower: "awake", stage: "dispatched", phase: "wait-ci", chip: "its turn", alert: "open" },
  { at: LETTER_AT, tower: "awake", stage: "dispatched", phase: "wait-ci", chip: "its turn", alert: "told" },
  { at: 18.7, tower: "awake", stage: "dispatched", phase: "wait-ci", chip: "its turn" },
  { at: 21.6, tower: "awake", stage: "in-review", phase: "wait-ci", chip: "in review", reviewed: true },
  { at: 23.4, tower: "awake", stage: "in-train", phase: "wait-ci", chip: "moving" },
  { at: 26.4, tower: "awake", merged: true },
  { at: 30, tower: "awake", merged: true, counted: true },
];

/** The beat that holds at a second of the film. */
export const beatAt = (second) => BEATS.findLast((beat) => beat.at <= second) ?? BEATS[0];

const LAUNCHER = "the tower";
const ticket = (number) => `${TRACKER}#${number}`;
/** A team of the film, on its ticket. */
const team = (name, number, title, phase, now) => agent({ name, repo: name.split("-")[0], ticket: ticket(number), title, phase, phases: PHASES, launcher: LAUNCHER }, now);

/** The site of the story: its one ticket, from its team to its merge. */
function folioviv(beat, now) {
  const agents = beat.phase ? [team(TICKET.team, TICKET.number, "a closed day is shown before the first free one", beat.phase, now)] : [];
  return site("folioviv", "Folioviv", beat.counted ? 8 : 7, 8, agents);
}

/** The epoch second of a moment of the film. */
const stampOf = (at, second, now) => now - Math.floor(second) + Math.floor(at);

function journal(beat, second, now) {
  const alert = {
    id: `alert:needs-owner/sovkora#${BROKEN.pr}`,
    type: "alert",
    at: stampOf(ALERT_AT, second, now),
    from: "",
    to: "",
    node: "",
    role: "warn",
    mark: "△",
    words: `Warning alert, still open: needs-owner/sovkora#${BROKEN.pr}, held by ${BROKEN.team}`,
    detail: `needs an owner: sovkora#${BROKEN.pr} red, no train`,
    url: "",
  };
  // The newest event alone is on the map: an older light has run, and its ring would stay on a figure the story has left.
  const last = SAID.findLast((one) => one.at <= second);
  const told = last && second - last.at < 2.6 ? [{ type: "event", detail: "", url: "", ...last, id: `event:${last.at}`, at: stampOf(last.at, second, now) }] : [];
  return [...(beat.alert ? [alert] : []), ...told];
}

/** The tower's letter to the team that holds the red pull request: it waits at the team's door until it is read. */
const letter = (second, now) => ({
  id: 1,
  from: "tower",
  to: BROKEN.team,
  from_name: "tower",
  to_name: BROKEN.team,
  kind: "order",
  state: "sent",
  at: stampOf(LETTER_AT, second, now),
  open: true,
  late: false,
  panel: false,
  words: "",
});

/** The wagons of each track. The story's pull request passes before the one that waits beside it. */
function tracksOf(beat) {
  const waiting = beat.phase || beat.merged ? [wagon("folioviv", 2038, beat.merged ? "moving" : "its turn")] : [];
  const own = beat.chip ? [wagon("folioviv", TICKET.pr, beat.chip, beat.why)] : [];
  const broken = beat.alert ? wagon("sovkora", BROKEN.pr, "red", "a check is red") : wagon("sovkora", BROKEN.pr, "its turn");
  return [
    track("verikora", 1, [wagon("verikora", 2121, beat.merged ? "moving" : "in review")]),
    track("folioviv", 1, beat.chip === "moving" ? [...own, ...waiting] : [...waiting, ...own]),
    track("sovkora", 1, beat.merged ? [wagon("sovkora", BROKEN.pr, "moving")] : [wagon("sovkora", 1958, "moving"), broken]),
  ];
}

/** The whole document at a second of the film; `now` is the film's clock in epoch seconds, `version` the release shown in the header. */
export function worldAt(second, now, version) {
  const beat = beatAt(second);
  const tracks = tracksOf(beat);
  const sites = [
    site("verikora", "Verikora", 5, 9, [team("verikora-1", 9388, "the report keeps the order of its photos", "tests", now)]),
    folioviv(beat, now),
    site("sovkora", "Sovkora", 11, 14, [
      team("sovkora-1", 9391, "a clip plays again from its first second", "precheck", now),
      team(BROKEN.team, 9397, "the list keeps its place after a refresh", "wait-ci", now),
    ]),
  ];
  const running = [...(beat.merged ? [] : [reviewer("verikora", 2121, LAUNCHER)]), ...(beat.reviewed ? [reviewer("folioviv", TICKET.pr, LAUNCHER)] : [])];
  const teams = sites.reduce((sum, one) => sum + one.agents.length, 0);
  const landed = beat.merged ? 4 : 3;
  const story = {
    sites,
    tracks,
    running,
    landed,
    warning: beat.alert ? 1 : 0,
    journal: journal(beat, second, now),
    messages: beat.alert === "told" ? [letter(second, now)] : [],
    summaries: [
      { id: "tower", panel: "tower", question: "", text: `tower ${beat.tower}`, needs: "nobody", oldest_at: 0 },
      { id: "trains", panel: "trains", question: "", text: `${landed} landed today`, needs: "nobody", oldest_at: 0 },
      { id: "agents", panel: "map", question: "", text: `${teams} of 6 teams at work`, needs: "nobody", oldest_at: 0 },
    ],
    state: beat.tower,
    calls: [{ source: "watchdog", count: 3 }],
  };
  return documentOf(story, now, version);
}

/** The workflows at a second of the film: one per ticket at work; a merged ticket's is over. */
export function flowsAt(second, now) {
  const beat = beatAt(second);
  const flows = [
    ...(beat.stage ? [flow(ticket(TICKET.number), beat.stage, now)] : []),
    flow(ticket(9388), "in-review", now),
    flow(ticket(9391), "in-train", now),
    flow(ticket(9397), "dispatched", now),
  ];
  return { read: true, note: "", at: now, stages: STAGES, flows };
}
