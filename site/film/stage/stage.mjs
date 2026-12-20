/* The stage of the film: one picture per second asked for, a pure function of the time. The recorder calls `stage.draw(t)` and
   `stage.hold(ms)`; nothing here runs by itself. The console in the frame is the real page: this only moves the camera over it. */

/** Each framing: the window the console is seen in, the console's own size, the ledge of the birds, and the camera's shots.
    A shot is [second, centre x, centre y, width seen] in the units of the console's map; `null` shows the whole console. */
const FRAMINGS = {
  wide: {
    window: { x: 36, y: 36, width: 1528, height: 800 },
    console: { width: 1440, height: 754 },
    ledge: { y: 966, from: 260, to: 1340, bird: 0.58, hero: 2.1 },
    centre: { x: 800, y: 640 },
    shots: [
      [0, null],
      [1.9, null],
      [2.7, 420, 190, 640],
      [4.0, 420, 190, 640],
      [5.2, 420, 492, 480],
      [7.9, 420, 492, 480],
      [8.7, 430, 515, 420],
      [10.0, 430, 515, 420],
      [10.9, 420, 470, 880],
      [12.0, 420, 470, 880],
      [12.8, 420, 492, 480],
      [14.9, 420, 492, 480],
      [16.0, null],
      [18, null],
    ],
  },
  phone: {
    window: { x: 20, y: 20, width: 740, height: 690 },
    console: { width: 1440, height: 900 },
    ledge: { y: 834, from: 80, to: 590, bird: 0.52, hero: 1.9 },
    centre: { x: 390, y: 540 },
    shots: [
      [0, 420, 345, 840],
      [1.7, 420, 345, 840],
      [2.6, 420, 182, 360],
      [4.0, 420, 182, 360],
      [5.2, 420, 488, 300],
      [7.9, 420, 488, 300],
      [8.7, 426, 520, 285],
      [10.0, 426, 520, 285],
      [10.9, 414, 450, 410],
      [12.0, 414, 450, 410],
      [12.8, 420, 488, 300],
      [14.9, 420, 488, 300],
      [16.0, 420, 345, 840],
      [18, 420, 345, 840],
    ],
  },
};
/** The opening uncovers the console, the close covers it again: [from, to] in seconds. */
const OPENS = [0.55, 1.35];
const CLOSES = [16.7, 17.5];
const REFUSED = 2;

const params = new URLSearchParams(location.search);
const framing = FRAMINGS[params.get("framing")];
const steps = params.get("steps").split(",").map(Number);
const byId = (id) => document.getElementById(id);
const frame = byId("console");
const birds = [...document.querySelectorAll(".bird")];

const clamp = (value) => Math.min(1, Math.max(0, value));
const ease = (value) => (value < 0.5 ? 4 * value ** 3 : 1 - (-2 * value + 2) ** 3 / 2);
const between = (t, [from, to]) => ease(clamp((t - from) / (to - from)));
const mix = (a, b, share) => a + (b - a) * share;

/** Where the console's map stands in the console's page, read once: the film keeps the map's size from start to end. */
let map = null;
function readMap() {
  const matrix = frame.contentDocument.querySelector("figure svg").getScreenCTM();
  return { scale: matrix.a, x: matrix.e, y: matrix.f };
}

/** A shot as a rectangle of the console's page: its centre and its width, in pixels. */
function shotOf([, x, y, width]) {
  if (x === null) return { x: framing.console.width / 2, y: framing.console.height / 2, width: framing.console.width };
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
}

const stationX = (index) => mix(framing.ledge.from, framing.ledge.to, index / (steps.length - 1));
const place = (bird, x, y, scale, opacity) => {
  bird.style.transform = `translate(${x - 100}px, ${y - 200}px) scale(${scale})`;
  bird.style.opacity = String(opacity);
};

/** The first bird opens the film in the middle of the page, flies to its place, and comes back for the loop. */
function drawBirds(t) {
  const { ledge, centre } = framing;
  const away = between(t, [0.5, 1.5]) - between(t, [17, 18]);
  const arc = Math.sin(Math.PI * away) * 60;
  place(birds[0], mix(centre.x, stationX(0), away), mix(centre.y, ledge.y - 14, away) - arc, mix(ledge.hero, ledge.bird, away), 1);
  for (const [index, bird] of birds.entries()) {
    if (index === 0) continue;
    const here = between(t, [steps[index] - 0.15, steps[index] + 0.35]);
    const gone = between(t, [16.8, 17.4]);
    const hop = Math.sin(Math.PI * here) * 26;
    place(bird, stationX(index), ledge.y - 14 - hop, ledge.bird * mix(0.8, 1, here), here * (1 - gone));
  }
}

function drawLedge(t) {
  const { ledge } = framing;
  const shown = between(t, [0.7, 1.4]) * (1 - between(t, [16.9, 17.5]));
  byId("ledge").style.opacity = String(shown);
  const reached = steps.filter((at) => at <= t).length - 1;
  const arrived = reached === steps.length - 1;
  const next = steps[arrived ? reached : reached + 1];
  const walked = between(t, [next - 0.7, next]);
  const line = (id, to) => {
    for (const [key, value] of Object.entries({ x1: ledge.from, y1: ledge.y, x2: to, y2: ledge.y })) byId(id).setAttribute(key, value);
  };
  line("track", ledge.to);
  line("ink", arrived ? ledge.to : mix(stationX(reached), stationX(reached + 1), walked));
  for (const [index, circle] of [...byId("stations").children].entries()) {
    circle.classList.toggle("reached", index <= reached);
    circle.classList.toggle("refused", index === REFUSED && index <= reached);
  }
}

function drawWindow(t) {
  const { x, y, width, height } = framing.window;
  const [opened, closed] = [between(t, OPENS), between(t, CLOSES)];
  const box = byId("window");
  const bleed = 14; // the solid shadow and the outline are uncovered with the window
  box.style.clipPath = `inset(-4px ${mix(width + bleed, -bleed, opened)}px -${bleed}px ${mix(-4, width + bleed, closed)}px)`;
  const pen = byId("pen");
  const moving = (opened > 0 && opened < 1) || (closed > 0 && closed < 1);
  pen.style.opacity = moving ? "1" : "0";
  pen.style.transform = `translate(${x + width * (closed > 0 ? closed : opened)}px, ${y - 12}px)`;
  pen.style.height = `${height + 24}px`;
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
  byId("stations").innerHTML = steps.map((_, index) => `<circle cx="${stationX(index)}" cy="${framing.ledge.y}" r="9" />`).join("");
}

build();
globalThis.stage = {
  /** Asks the console to read its data now, as it does when its tab is seen again: every part of the page reads the same beat. */
  read: () => frame.contentWindow.dispatchEvent(new Event("visibilitychange")),
  ready: () => frame.contentDocument?.querySelector("[data-track]") !== null,
  hold,
  draw(t) {
    map ??= readMap();
    camera(t);
    drawWindow(t);
    drawLedge(t);
    drawBirds(t);
  },
};
