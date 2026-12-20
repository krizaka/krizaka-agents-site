/* The stage of the film: one picture per second asked for, a pure function of the time. The recorder calls `stage.draw(t)` and
   `stage.hold(ms)`; nothing here runs by itself. The console in the frame is the real page: this only moves the camera over it.
   The GitHub board and the pull request's row are paper sheets laid over it (github.mjs). */
import { buildBoard, buildPull } from "./github.mjs";

/** Each framing: the window the console is seen in, the console's own size, the ledge of the birds, the size of the paper cards,
    and the camera's shots. A shot is [second, centre x, centre y, width seen], in the units of the console's map, or in the pixels
    of the console's page with "page"; `null` shows the whole console. */
const FRAMINGS = {
  wide: {
    window: { x: 36, y: 36, width: 1528, height: 800 },
    console: { width: 1440, height: 754 },
    ledge: { y: 966, from: 200, to: 1400, bird: 0.56 },
    board: { column: 362, type: { pad: 22, head: 30, name: 22, text: 21, chips: 17 } },
    pull: { x: 114, y: 618, width: 1300, row: 27 },
    shots: [
      [0, null],
      [4.5, null],
      [5.2, 420, 190, 640],
      [5.8, 420, 190, 640],
      [6.7, 420, 492, 480],
      [8.8, 420, 492, 480],
      [9.5, 430, 534, 500],
      [12.1, 430, 534, 500],
      [12.9, 1165, 520, 540, "page"],
      [14, 1165, 520, 540, "page"],
      [14.7, 470, 290, 700],
      [15.8, 470, 290, 700],
      [16.7, 600, 512, 540],
      [19.2, 600, 512, 540],
      [19.9, 1165, 565, 540, "page"],
      [20.7, 1165, 565, 540, "page"],
      [21.4, 420, 422, 620],
      [23, 420, 422, 620],
      [23.8, 455, 510, 420],
      [25.8, 455, 510, 420],
      [26, null],
      [29.7, null],
      [30.7, 420, 302, 1130],
    ],
  },
  phone: {
    window: { x: 20, y: 20, width: 740, height: 690 },
    console: { width: 1440, height: 900 },
    ledge: { y: 834, from: 60, to: 600, bird: 0.4 },
    board: { column: 344, type: { pad: 18, head: 34, name: 28, text: 27, chips: 20 } },
    pull: { x: 16, y: 462, width: 700, row: 25 },
    shots: [
      [0, 1176, 350, 410, "page"],
      [4.5, 1176, 350, 410, "page"],
      [5.3, 420, 182, 360],
      [5.8, 420, 182, 360],
      [6.7, 420, 488, 300],
      [8.8, 420, 488, 300],
      [9.5, 424, 552, 326],
      [12.1, 424, 552, 326],
      [13, 1176, 560, 410, "page"],
      [14, 1176, 560, 410, "page"],
      [14.7, 364, 190, 360],
      [15.8, 364, 190, 360],
      [16.7, 700, 530, 310],
      [19.2, 700, 530, 310],
      [19.9, 1176, 690, 410, "page"],
      [20.7, 1176, 690, 410, "page"],
      [21.4, 414, 425, 380],
      [23, 414, 425, 380],
      [23.8, 440, 510, 290],
      [25.8, 440, 510, 290],
      [26, 420, 338, 820],
    ],
  },
};
/** When each paper moves: [from, to] in seconds. The board lies over the console, leaves by the left, and comes back by the right. */
const BOARD = { leaves: [3.1, 4.1], merges: [24.7, 25.6], ends: [28.7, 29.6], loops: [31.9, 32.8] };
const TICKET = { chosen: [0.9, 2], lifted: [2.9, 3.4], becomes: [3.7, 4.6], done: [27.2, 28.1] };
const PULL = { refused: [9.3, 9.9], leaves: [12.2, 12.8], merges: [25.3, 25.9], ends: [28.6, 29.2] };
const GREEN_AT = 11.3;
const MERGED = [26.5, 26.8];
const ENDS = [31.9, 32.6];
const REFUSED = 2;

const params = new URLSearchParams(location.search);
const framing = FRAMINGS[params.get("framing")];
const steps = params.get("steps").split(",").map(Number);
const byId = (id) => document.getElementById(id);
const frame = byId("console");
const birds = [...document.querySelectorAll(".bird")];

const clamp = (value) => Math.min(1, Math.max(0, value));
/** Starts and stops with no jerk: the speed and its change are both nothing at each end. */
const ease = (value) => value ** 3 * (value * (value * 6 - 15) + 10);
const between = (t, [from, to]) => ease(clamp((t - from) / (to - from)));
const mix = (a, b, share) => a + (b - a) * share;

/** Where the console's map stands in the console's page, read again when the page has read its data. */
let map = null;
function readMap() {
  const matrix = frame.contentDocument.querySelector("figure svg").getScreenCTM();
  return { scale: matrix.a, x: matrix.e, y: matrix.f };
}

/** A shot as a rectangle of the console's page: its centre and its width, in pixels. */
function shotOf([, x, y, width, unit]) {
  if (x === null) return { x: framing.console.width / 2, y: framing.console.height / 2, width: framing.console.width };
  if (unit === "page") return { x, y, width };
  return { x: map.x + x * map.scale, y: map.y + y * map.scale, width: width * map.scale };
}

function camera(t) {
  const next = framing.shots.findIndex(([at]) => at > t);
  const to = framing.shots.at(next === -1 ? -1 : next);
  const from = framing.shots.at(next === -1 ? -1 : next - 1);
  const share = to === from ? 1 : between(t, [from[0], to[0]]);
  const [a, b] = [shotOf(from), shotOf(to)];
  // The width moves on its logarithm, so a zoom keeps one speed for the eye; the centre follows the zoom.
  const width = a.width * (b.width / a.width) ** share;
  const followed = Math.abs(b.width - a.width) < 1 ? share : (width - a.width) / (b.width - a.width);
  const scale = framing.window.width / width;
  const x = framing.window.width / 2 - mix(a.x, b.x, followed) * scale;
  const y = framing.window.height / 2 - mix(a.y, b.y, followed) * scale;
  frame.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
  return { x: framing.window.x + x, y: framing.window.y + y, scale };
}

const stationX = (index) => mix(framing.ledge.from, framing.ledge.to, index / (steps.length - 1));
const place = (bird, x, y, scale, opacity) => {
  bird.style.transform = `translate(${x - 100}px, ${y - 200}px) scale(${scale})`;
  bird.style.opacity = String(opacity);
};

/** The first bird is there from start to end; each other one lands at its step, hops at the merge, and leaves before the loop. */
function drawBirds(t) {
  const { ledge } = framing;
  for (const [index, bird] of birds.entries()) {
    const here = index === 0 ? 1 : between(t, [steps[index] - 0.15, steps[index] + 0.35]);
    const gone = index === 0 ? 0 : between(t, ENDS);
    const cheer = MERGED[0] + 0.1 + (birds.length - 1 - index) * 0.09;
    const hop = Math.sin(Math.PI * (index === 0 ? 0 : here)) * 26 + Math.sin(Math.PI * clamp((t - cheer) / 0.5)) * 34;
    place(bird, stationX(index), ledge.y - 14 - hop, ledge.bird * mix(0.8, 1, here), here * (1 - gone));
  }
}

/** How far the ink has run: to the step reached, to the end of the story, then back to its start for the loop. */
function inkTo(t, back, arrived, walked) {
  if (back) return mix(framing.ledge.to, framing.ledge.from, between(t, ENDS));
  return arrived ? framing.ledge.to : walked;
}

function drawLedge(t) {
  const { ledge } = framing;
  const back = t >= ENDS[0];
  const reached = back ? 0 : steps.filter((at) => at <= t).length - 1;
  const arrived = reached === steps.length - 1;
  const next = steps[arrived ? reached : reached + 1];
  const walked = between(t, [next - 0.7, next]);
  const line = (id, to) => {
    for (const [key, value] of Object.entries({ x1: ledge.from, y1: ledge.y, x2: to, y2: ledge.y })) byId(id).setAttribute(key, value);
  };
  line("track", ledge.to);
  line("ink", inkTo(t, back, arrived, mix(stationX(reached), stationX(reached + 1), walked)));
  for (const [index, circle] of [...byId("stations").children].entries()) {
    circle.classList.toggle("reached", index <= reached);
    circle.classList.toggle("refused", index === REFUSED && index <= reached);
  }
}

/** The ticket's row in the console's list of workflows, in the pixels of the stage: where the paper card goes. */
function rowOf(view) {
  const rows = [...frame.contentDocument.querySelectorAll('[aria-label="The workflows that run"] li')];
  const row = rows.find((one) => one.textContent.includes("#9412"));
  if (!row) return null;
  const { x, y, width, height } = row.getBoundingClientRect();
  return { x: view.x + x * view.scale, y: view.y + y * view.scale, width: width * view.scale, height: height * view.scale };
}

/** The board over the console, and the ticket: chosen in Backlog, carried to the console, then from In review to Done. */
function drawBoard(t, view) {
  const { window: box } = framing;
  const { slot, draw, furthest, height, places, ticket } = board;
  const away = box.width + box.x + 20;
  const over = t < BOARD.merges[0] || t >= BOARD.loops[0];
  const pan = over ? 0 : furthest;
  let x = -away * between(t, BOARD.leaves);
  if (t >= BOARD.merges[0]) x = away * (1 - between(t, BOARD.merges)) - away * between(t, BOARD.ends);
  if (t >= BOARD.loops[0]) x = away * (1 - between(t, BOARD.loops));
  byId("sheet").style.transform = `translateX(${x}px)`;
  const [from, to] = over ? [places.BACKLOG, places.NEXT] : [places.REVIEW, places.DONE];
  const move = over ? TICKET.chosen : TICKET.done;
  const moved = t >= BOARD.loops[0] ? 0 : between(t, move);
  draw({ [from]: 1 - moved, [to]: moved }, pan);
  const [a, b] = [slot(from), slot(to)];
  const lift = Math.sin(Math.PI * moved);
  let at = { x: box.x + mix(a.x, b.x, moved) - pan + x, y: box.y + mix(a.y, b.y, moved) - lift * 26, scale: 1 + lift * 0.04, turn: lift * 2.5, opacity: 1 };
  if (over && t >= TICKET.lifted[0] && t < BOARD.merges[0]) at = carried(t, view, { x: box.x + b.x, y: box.y + b.y }, height);
  ticket.style.transform = `translate(${at.x}px, ${at.y}px) rotate(${at.turn}deg) scale(${at.scale})`;
  ticket.style.opacity = String(at.opacity);
  ticket.style.height = `${height - (at.cut ?? 0)}px`;
}

/** The card between the board and the console: lifted while the board leaves, then laid on its row in the list of workflows. */
function carried(t, view, from, height) {
  const { window: box } = framing;
  const width = board.ticket.offsetWidth;
  const lifted = between(t, TICKET.lifted);
  const size = 1 + 0.25 * lifted;
  const middle = { x: box.x + (box.width - width * 1.25) / 2, y: box.y + (box.height - height * 1.25) / 2 };
  const held = { x: mix(from.x, middle.x, lifted), y: mix(from.y, middle.y, lifted) };
  const row = rowOf(view);
  const laid = row ? between(t, TICKET.becomes) : 0;
  const end = row ?? { ...held, width, height };
  const scale = mix(size, end.width / width, laid);
  return {
    x: mix(held.x, end.x, laid),
    y: mix(held.y, end.y, laid),
    scale,
    cut: laid * Math.max(0, height - end.height / scale),
    turn: Math.sin(Math.PI * laid) * -2,
    opacity: 1 - clamp((t - TICKET.becomes[1] + 0.1) / 0.1),
  };
}

/** The pull request's row: it slides up when a check refuses it, turns green, and comes back to be merged. */
function drawPull(t) {
  const box = byId("pull");
  const below = framing.window.height - framing.pull.y + 40;
  const up = between(t, PULL.refused) - between(t, PULL.leaves) + between(t, PULL.merges) - between(t, PULL.ends);
  box.style.transform = `translateY(${below * (1 - up)}px)`;
  const sealed = between(t, MERGED);
  const checked = t < GREEN_AT ? "red" : "green";
  setPull(sealed > 0 ? "merged" : checked);
  const seal = box.querySelector(".seal");
  seal.style.opacity = String(clamp(sealed * 2));
  seal.style.transform = `rotate(-3deg) scale(${mix(1.9, 1, sealed)})`;
}

/** The console's own motions (a light that runs, a wagon that slides) at the film's clock, never at the machine's. */
const started = new Map();
function hold(ms) {
  const page = frame.contentDocument;
  for (const svg of page.querySelectorAll("svg")) {
    svg.pauseAnimations();
    svg.setCurrentTime(ms / 1000);
  }
  for (const animation of page.getAnimations()) {
    if (!started.has(animation)) started.set(animation, ms);
    animation.pause();
    const lasted = ms - started.get(animation);
    if (lasted >= Number(animation.effect.getComputedTiming().endTime)) animation.finish();
    else animation.currentTime = lasted;
  }
}

function build() {
  const box = byId("window");
  const { x, y, width, height } = framing.window;
  Object.assign(box.style, { left: `${x}px`, top: `${y}px`, width: `${width}px`, height: `${height}px`, boxShadow: "10px 10px 0 var(--kz-border-strong)" });
  Object.assign(frame.style, { width: `${framing.console.width}px`, height: `${framing.console.height}px` });
  const sheet = byId("sheet");
  Object.assign(sheet.style, { left: `${x}px`, top: `${y}px`, width: `${width}px`, height: `${height}px` });
  for (const [name, size] of Object.entries(framing.board.type)) document.body.style.setProperty(`--${name}`, `${size}px`);
  Object.assign(byId("slip").style, { left: `${x}px`, top: `${y}px`, width: `${width}px`, height: `${height}px` });
  const { pull } = framing;
  Object.assign(byId("pull").style, { left: `${pull.x}px`, top: `${pull.y}px`, width: `${pull.width}px` });
  document.body.style.setProperty("--row", `${pull.row}px`);
  byId("stations").innerHTML = steps.map((_, index) => `<circle cx="${stationX(index)}" cy="${framing.ledge.y}" r="9" />`).join("");
}

build();
// The cards are measured with their own letters: the faces come first.
await Promise.all(['16px "Atkinson Hyperlegible Next"', '600 16px "Atkinson Hyperlegible Next"', '16px "Young Serif"'].map((face) => document.fonts.load(face)));
const board = buildBoard(byId("sheet"), framing.board.column);
const setPull = buildPull(byId("pull"));
globalThis.stage = {
  /** Asks the console to read its data now, as it does when its tab is seen again: every part of the page reads the same beat. */
  read: () => frame.contentWindow.dispatchEvent(new Event("visibilitychange")),
  ready: () => frame.contentDocument?.querySelector("[data-track]") !== null,
  hold,
  draw(t) {
    map = readMap();
    const view = camera(t);
    drawBoard(t, view);
    drawPull(t);
    drawLedge(t);
    drawBirds(t);
  },
};
