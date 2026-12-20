/* The seven stations of the flow page (Fig. 1), each with the section of this site that tells it. */
import { localizedPath, type Locale } from "./i18n";

const STATIONS: Record<Locale, readonly string[]> = {
  en: ["Ticket", "Plan", "Session", "Pull request", "Review", "Merge", "Alerts"],
  fr: ["Ticket", "Plan", "Session", "Pull request", "Relecture", "Fusion", "Alertes"],
};
const SECTIONS = ["/flow#s1", "/flow#s2", "/flow#s3", "/rules#s2", "/flow#s4", "/flow#s4", "/alerts#s1"] as const;

export function stations(locale: Locale) {
  return STATIONS[locale].map((name, i) => {
    const [path, anchor] = SECTIONS[i].split("#");
    return { n: i + 1, name, href: `${localizedPath(locale, path)}#${anchor}` };
  });
}
