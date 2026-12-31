import type { Metadata } from "next";
import { LOCALES, localizedPath, shareWords, type Locale } from "./i18n";
import { movedTo, pageWords, type PageSlug } from "./pages";
import { SHARE_SIZE, SITE_URL, shareImagePath } from "./site";

export function pageMetadata(locale: Locale, slug: PageSlug): Metadata {
  const { title, description } = pageWords(locale, slug);
  const [en, fr] = LOCALES.map((one) => localizedPath(one, `/${slug}`));
  const path = localizedPath(locale, `/${slug}`);
  return {
    title,
    description,
    metadataBase: new URL(SITE_URL),
    alternates: { canonical: path, languages: { en, fr } },
    openGraph: {
      title,
      description,
      url: path,
      type: "website",
      siteName: "Krizaka Agents",
      images: [{ url: shareImagePath(locale), ...SHARE_SIZE, alt: shareWords(locale).alt }],
    },
    twitter: { card: "summary_large_image", title, description, images: [shareImagePath(locale)] },
  };
}

/** An address that left: no search engine keeps it, and it names the page that answers now. */
export const movedMetadata = (locale: Locale, moved: string): Metadata => ({
  metadataBase: new URL(SITE_URL),
  robots: { index: false, follow: true },
  alternates: { canonical: movedTo(locale, moved) },
});
