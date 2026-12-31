/* The three pages, and the addresses that left. The words are in messages/<locale>.json, one key per page. */
import { getMessages, localizedPath, type Locale } from "./i18n";

/** The pages after the home, in the order of the bar. */
export const PAGE_SLUGS = ["method", "proofs"] as const;
export type PageSlug = "" | (typeof PAGE_SLUGS)[number];

/** Where each former page went: what it said is now on this one. */
export const MOVED = { flow: "method", rules: "method", alerts: "method", cockpit: "" } as const satisfies Record<string, PageSlug>;
export type MovedSlug = keyof typeof MOVED;
export const movedSlugs = () => Object.keys(MOVED).map((moved) => ({ moved }));
export const movedTo = (locale: Locale, moved: string) => localizedPath(locale, `/${MOVED[moved as MovedSlug]}`);

/** What a browser's tab, a search engine and a shared link say of a page. */
export function pageWords(locale: Locale, slug: PageSlug) {
  const { meta, hero } = getMessages(locale)[slug || "home"];
  return { title: meta.title, description: hero.lead };
}
