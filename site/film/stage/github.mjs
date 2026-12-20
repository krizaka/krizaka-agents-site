/* The two GitHub moments of the film, drawn on paper (board.mjs holds their words): the board, where the ticket moves by itself,
   and the pull request's row. Each is a pure function of the time, as the rest of the stage. */
import { COLUMNS, PRODUCTS, PULL, STORY, TRACKER } from "./board.mjs";

const byId = (id) => document.getElementById(id);
const element = (kind, name, text = "") => Object.assign(document.createElement(kind), { className: name, textContent: text });
const icon = (name) => {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 16 16");
  svg.setAttribute("class", `icon ${name}`);
  svg.innerHTML = ICONS[name];
  return svg;
};
const ICONS = {
  ring: '<circle cx="8" cy="8" r="6.2" /><circle class="dot" cx="8" cy="8" r="1.6" />',
  sign: '<path d="M8 1.5v13M3 4h8.5l2 2-2 2H3z" />',
  lock: '<path d="M3.5 7.5h9v6h-9zM5.5 7.5V5a2.5 2.5 0 0 1 5 0v2.5" />',
  pull: '<circle cx="4" cy="3.5" r="1.8" /><circle cx="4" cy="12.5" r="1.8" /><circle cx="12" cy="12.5" r="1.8" /><path d="M4 5.3v5.4M12 10.7V6a2 2 0 0 0-2-2H7.5M9.5 1.8 7.3 4l2.2 2.2" />',
  merged: '<circle cx="4" cy="3.5" r="1.8" /><circle cx="4" cy="12.5" r="1.8" /><circle cx="12" cy="8.5" r="1.8" /><path d="M4 5.3v5.4M4 5.3c.4 2.2 2.6 3.2 6.2 3.2" />',
  done: '<circle cx="8" cy="8" r="6.2" /><path d="m5.3 8.2 1.9 1.9 3.6-3.9" />',
  cross: '<path d="m4 4 8 8M12 4l-8 8" />',
  tick: '<path d="m3 8.5 3.3 3.3L13 4.8" />',
};

function chip(text, hue, mark = "") {
  const one = element("span", `chip ${hue}`);
  if (mark) one.append(icon(mark));
  one.append(text);
  return one;
}

const HUES = { verikora: "blue", folioviv: "yellow", sovkora: "orange", platform: "grey", P1: "orange", P2: "grey", S: "green", M: "yellow" };

function cardOf(data) {
  const box = element("div", "card");
  const about = element("p", "about");
  about.append(icon("ring"), `${TRACKER} #${data.number}`);
  const chips = element("div", "chips");
  for (const text of [data.lane, PRODUCTS[data.lane], data.priority, data.size].filter(Boolean)) chips.append(chip(text, HUES[text] ?? HUES[data.lane]));
  if (data.milestone) chips.append(chip(data.milestone, "grey", "sign"));
  chips.append(chip(`krizaka/${TRACKER}`, "grey", "lock"));
  box.append(about, element("p", "title", data.title), chips);
  return box;
}

const GAP = 12;
/** Where the story's card stands, in column numbers. */
const [BACKLOG, NEXT, REVIEW, DONE] = [0, 1, 4, 5];

/** Builds the board in its sheet and the story's card over it; `at(shares)` then places every card. */
export function buildBoard(sheet, width) {
  const strip = element("div", "strip");
  sheet.append(strip);
  const columns = COLUMNS.map((column, index) => {
    const box = element("section", "column");
    box.style.width = `${width}px`;
    box.style.left = `${index * (width + GAP)}px`;
    const head = element("header", "");
    const count = element("span", "count", String(column.count));
    const ring = icon("ring");
    ring.classList.add(column.hue);
    head.append(ring, element("b", "", column.name), count);
    const list = element("div", "list");
    const cards = column.cards.map((data) => cardOf(data));
    list.append(...cards);
    box.append(head, list);
    strip.append(box);
    return { box, count, list, cards, heights: [], total: column.count };
  });
  const ticket = cardOf(STORY);
  ticket.id = "ticket";
  document.body.insertBefore(ticket, byId("slip"));
  ticket.style.width = getComputedStyle(columns[0].cards[0]).width;
  for (const column of columns) column.heights = column.cards.map((one) => one.offsetHeight);
  const own = ticket.offsetHeight;
  const top = columns[0].box.offsetTop + columns[0].list.offsetTop;
  const inset = columns[0].list.offsetLeft;

  /** The place of the story's card in a column, from the corner of the sheet when the strip is not moved. */
  const slot = (index) => ({ x: strip.offsetLeft + index * (width + GAP) + inset, y: strip.offsetTop + top });
  /** `held[i]`: how much of the story's card stands in the column i, from 0 to 1; `pan`: how far the strip is moved. */
  const draw = (held, pan) => {
    strip.style.transform = `translateX(${-pan}px)`;
    for (const [index, column] of columns.entries()) {
      const share = held[index] ?? 0;
      let y = share * (own + GAP);
      for (const [row, one] of column.cards.entries()) {
        one.style.transform = `translateY(${y}px)`;
        y += column.heights[row] + GAP;
      }
      column.count.textContent = String(column.total + Math.round(share));
    }
  };
  const furthest = strip.offsetLeft * 2 + COLUMNS.length * (width + GAP) - GAP - sheet.clientWidth;
  return { ticket, slot, draw, furthest, height: own, places: { BACKLOG, NEXT, REVIEW, DONE } };
}

/** The pull request's row: its checks say 10/11 in red, 11/11 in green, then it is merged. */
export function buildPull(box) {
  const title = element("p", "title");
  title.append(PULL.title, " ", ...PULL.chips.map((text) => chip(text, "grey")));
  const about = element("p", "about");
  const checks = element("b", "checks");
  about.append(`#${PULL.number} · `, element("u", "", PULL.author), " opened 5 minutes ago ", chip("Bot", "grey"), " · ", icon("done"), " 4 tasks done · ", checks);
  const mark = element("span", "mark");
  const words = element("div", "words");
  words.append(title, about);
  const seal = element("strong", "seal", "Merged");
  seal.prepend(icon("merged"));
  box.append(element("span", "github", "GitHub · pull request"), mark, words, seal);
  let shown = "";
  return (state) => {
    if (state === shown) return;
    shown = state;
    const red = state === "red";
    checks.className = red ? "checks red" : "checks green";
    checks.replaceChildren(icon(red ? "cross" : "tick"), red ? "10/11" : "11/11");
    mark.className = state === "merged" ? "mark purple" : "mark green";
    mark.replaceChildren(icon(state === "merged" ? "merged" : "pull"));
  };
}
