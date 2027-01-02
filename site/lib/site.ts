import { org } from "@krizaka/org";

/* Where the site is, and where it points. Structure only — the words are in messages/. */
export const SITE_URL = "https://agents.krizaka.com";
/** Whether the site signals its arrivals to the visit counter. On since krizaka.com's privacy page says that this site counts
    them (2027-01-01): the text is published before the signal, or with it, never after. */
export const COUNTS_VISITS: boolean = true;
export const KRIZAKA_URL = "https://www.krizaka.com";

/** The share card (Open Graph): one 1200×630 image per language, drawn at build time by app/(en)/og.png and app/fr/og.png. */
export const SHARE_SIZE = { width: 1200, height: 630 } as const;
export const shareImagePath = (locale: "en" | "fr"): string => `${locale === "fr" ? "/fr" : ""}/og.png`;

/** The company's contact form, from the org data (`@krizaka/org`), never typed: the topic and the source say what the message is about. */
export const CONTACT_QUERY = "topic=other&product=agents&source=agents";
export const contactUrl = (locale: "en" | "fr"): string => `${org.contact.page[locale]}?${CONTACT_QUERY}`;

/** The day the state shown on the proofs page was last checked, line by line. Read it again before you change it. */
export const CHECKED_ON = "2026-12-31";

/** The day the list of checks on the home was last read against what the checks do. Read it again before you change it. */
export const CHECKS_READ_ON = "2026-12-31";
/** The pictures of the two who prepare the work (`public/cast/`). Generated pictures: each card says so with its mark. */
export const CAST_PICTURES = { henri: "/cast/henri-quai.webp", mouloud: "/cast/mouloud-cabine.webp" } as const;
/** The merged pull requests of our agents, as GitHub lists them now. The two repositories are public. */
const merged = (repository: string): string => `https://github.com/krizaka/${repository}/pulls?q=is%3Apr+is%3Amerged+author%3Aapp%2Fkrizaka-agents`;
export const MERGED = { ui: merged("krizaka-ui"), blog: merged("krizaka-blog") } as const;

/** A chapter of our blog: each language under its own prefix. */
export const chapterUrl = (locale: "en" | "fr", slug: string): string => `https://blog.krizaka.com/${locale}/story/${slug}/`;
