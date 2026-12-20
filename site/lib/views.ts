/* The architecture views a page draws: the public part of krizaka-agents' model (data/bundle/model.json) and the site's own views
   (views/views.c4, views/fr.json), laid out at build by scripts/views.mjs. A page places one with `<!--view:<id>-->`. */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ArchView } from "@krizaka/ui/architecture-diagram";
import type { Locale } from "./i18n";

export const VIEW_IDS = ["agents_context", "agents_containers", "pr_life", "alert_life"] as const;
export type ViewId = (typeof VIEW_IDS)[number];

type Layout = { views: ArchView[]; translations: Record<Exclude<Locale, "en">, { views: ArchView[] }> };

let layout: Layout | null = null;
const read = (): Layout =>
  (layout ??= JSON.parse(readFileSync(join(process.cwd(), ".generated", "architecture.json"), "utf8")) as Layout);

export function viewOf(id: ViewId, locale: Locale): ArchView {
  const views = locale === "en" ? read().views : read().translations[locale].views;
  const view = views.find((v) => v.id === id);
  if (!view) throw new Error(`the laid-out views have no ${id} in ${locale}: run node scripts/views.mjs`);
  return view;
}

const isViewId = (id: string): id is ViewId => (VIEW_IDS as readonly string[]).includes(id);
const MARK = /<!--view:([a-z0-9_-]+)-->/g;

/** A stretch of a page's HTML, or a view drawn there. */
export type Piece = { html: string } | { view: ViewId };

/** The page's HTML cut at each `<!--view:<id>-->`; an id the site does not show stops the build. */
export function piecesOf(html: string): Piece[] {
  const parts = html.split(MARK);
  const pieces: Piece[] = [];
  for (let i = 0; i < parts.length; i += 2) {
    if (parts[i].trim()) pieces.push({ html: parts[i] });
    const id = parts[i + 1];
    if (id === undefined) continue;
    if (!isViewId(id)) throw new Error(`no view ${id} on this site (${VIEW_IDS.join(", ")})`);
    pieces.push({ view: id });
  }
  return pieces;
}
