/* English at the root, French under /fr/. Every user-facing string of the chrome is in messages/<locale>.json. */
import en from "@/messages/en.json";
import fr from "@/messages/fr.json";

export type Locale = "en" | "fr";
export const LOCALES: readonly Locale[] = ["en", "fr"];
export type Messages = typeof en;
const dictionaries: Record<Locale, Messages> = { en, fr };
export const getMessages = (locale: Locale): Messages => dictionaries[locale];

/** What the share card says, and its description for who does not see it: the name and the promise of the home, sentence by sentence. */
export function shareWords(locale: Locale) {
  const { site, home } = getMessages(locale);
  return { name: site.name, sentences: home.hero.title, alt: `${site.name}. ${home.hero.title.join(" ")}` };
}

/** The URL path of a page in a language; `path` starts with "/" and the root is "/". */
export function localizedPath(locale: Locale, path: string): string {
  const clean = path === "/" ? "" : path.replace(/\/$/, "");
  return `${locale === "en" ? "" : "/fr"}${clean}/`;
}

/** A day (`2026-12-29`) as a reader of the language writes it. */
export const dayOf = (locale: Locale, iso: string): string =>
  new Intl.DateTimeFormat(locale === "fr" ? "fr-CA" : "en-US", { dateStyle: "long", timeZone: "UTC" }).format(new Date(iso));
