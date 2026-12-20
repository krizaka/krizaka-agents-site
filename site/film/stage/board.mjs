/* The GitHub cards of the film, in the words and the shape of our own board: the columns, the way a ticket is named, its chips.
   Every title, number, count and milestone is invented. The film draws them itself: no GitHub logo, no avatar, no screenshot. */

/** Where the tickets live, under a neutral name: the film never shows the name of the private tracker. */
export const TRACKER = "krizaka/board";

/** The ticket of the story, as its card says it. */
export const STORY = {
  number: 9412,
  title: "folioviv · feat(calendar): a closed day is shown before the first free one",
  lane: "folioviv",
  priority: "P1",
  size: "S",
  milestone: "B31 A calendar at a glance",
};

const card = (number, title, lane, priority, size = "", milestone = "") => ({ number, title, lane, priority, size, milestone });

/** The columns in the board's order: the colour of the ring, the count before the story, the cards seen. */
export const COLUMNS = [
  {
    name: "Backlog",
    hue: "grey",
    count: 24,
    cards: [
      card(9403, "krizaka-ui · docs(badge): each tone is shown beside the word it goes with", "platform", "P2"),
      card(9377, "sovkora · feat(player): a clip remembers the sound level of the last one", "sovkora", "P2", "M"),
      card(9365, "verikora · chore(stories): the empty page has its own story", "verikora", "P2", "S"),
    ],
  },
  {
    name: "Next",
    hue: "blue",
    count: 5,
    cards: [
      card(9408, "verikora · feat(photos): the new photo opens beside the previous one", "verikora", "P1", "M", "B29 Photos side by side"),
      card(9399, "krizaka-ui · feat(list): a long list says how many rows it holds", "platform", "P2", "S"),
    ],
  },
  {
    name: "Blocked",
    hue: "red",
    count: 1,
    cards: [card(9340, "folioviv · refactor(gallery): one grid for the gallery and the album", "folioviv", "P2", "M")],
  },
  {
    name: "In progress",
    hue: "amber",
    count: 3,
    cards: [
      card(9397, "sovkora · fix(list): the list keeps its place after a refresh", "sovkora", "P2", "S"),
      card(9391, "sovkora · fix(player): a clip plays again from its first second", "sovkora", "P1", "S"),
      card(9388, "verikora · feat(report): the report keeps the order of its photos", "verikora", "P2", "M"),
    ],
  },
  {
    name: "In review",
    hue: "purple",
    count: 2,
    cards: [
      card(9383, "verikora · fix(search): a search with no result says what was searched", "verikora", "P2", "S"),
      card(9371, "krizaka-ui · fix(tabs): the open tab stays in view on a phone", "platform", "P2", "S"),
    ],
  },
  {
    name: "Done",
    hue: "green",
    count: 18,
    cards: [
      card(9380, "folioviv · feat(album): the cover is the first photo of the album", "folioviv", "P2", "S"),
      card(9362, "sovkora · docs(player): the shortcuts are listed on one page", "sovkora", "P2", "S"),
    ],
  },
];

/** The product a lane's chip stands beside, as the board names both. */
export const PRODUCTS = { verikora: "Verikora", folioviv: "Folioviv", sovkora: "Sovkora", platform: "Krizaka" };

/** The story's pull request, as its row says it. */
export const PULL = { number: 2041, title: STORY.title.replace("folioviv · ", ""), chips: ["lane:folioviv", "type:feat"], author: "krizaka-agents[bot]" };
