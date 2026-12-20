/* What the bundle says (data/bundle, its lock data/bundle.lock.json): the figures a page shows as `{{name}}`, and which state of
   Krizaka Agents the pages describe. No figure about Krizaka Agents is typed in a page. */
import facts from "../data/bundle/facts.json" with { type: "json" };
import lock from "../data/bundle.lock.json" with { type: "json" };
import type { Locale } from "./i18n";

export function fillFacts(text: string): string {
  return text.replace(/\{\{(\w+)\}\}/g, (_all, name: string) => {
    const value = (facts as Record<string, unknown>)[name];
    if (typeof value !== "number") throw new Error(`no figure ${name} in data/bundle/facts.json`);
    return String(value);
  });
}

/** The state the pages describe: the day of the commit read (Montréal time) and the last release. */
export function described(locale: Locale): { day: string; iso: string; release: string } {
  const [{ date, release }] = lock.sources;
  const day = new Intl.DateTimeFormat(locale === "fr" ? "fr-CA" : "en-GB", { dateStyle: "long", timeZone: "America/Montreal" }).format(new Date(date));
  return { day, iso: date, release: String(release) };
}
