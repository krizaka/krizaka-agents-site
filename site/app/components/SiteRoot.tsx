import type { ReactNode } from "react";
import { ThemeProvider, ThemeScript } from "@krizaka/ui/theme";
import { MotionObserver } from "@krizaka/ui/motion";
import { SkipLink } from "@krizaka/ui/skip-link";
import { cn } from "@krizaka/ui/cn";
import { getMessages, localizedPath, type Locale } from "@/lib/i18n";
import { PAGE_SLUGS } from "@/lib/pages";
import { contactUrl, COUNTS_VISITS } from "@/lib/site";
import { textFace, titleFace } from "../fonts";
import { ArrivalSignal } from "./ArrivalSignal";
import RoutePageTransition from "./RoutePageTransition";
import SiteBar from "./SiteBar";
import SiteFoot from "./SiteFoot";
import "../globals.css";

/** The ground of the product register (`--kz-surface-0`), for the browser's own bar: a meta cannot read a token. */
const GROUNDS = [
  { scheme: "light", colour: "#fbfbfa" },
  { scheme: "dark", colour: "#111318" },
];

const addressesOf = (slug: string) => ({ en: localizedPath("en", `/${slug}`), fr: localizedPath("fr", `/${slug}`) });

/* The root of one language (the two root layouts, app/(en) and app/fr, are this): the document in the product register, the
   theme of the system unless the visitor chose one (`kz-theme`, no flash), the bar and the publisher's footer. No form here,
   no offer: the one door is krizaka.com's contact form. */
export default function SiteRoot({ locale, children }: Readonly<{ locale: Locale; children: ReactNode }>) {
  const t = getMessages(locale);
  return (
    <html lang={locale} data-surface="product" data-reading="site" className={cn(textFace.variable, titleFace.variable)} suppressHydrationWarning>
      <head>
        <ThemeScript defaultMode="system" />
        {GROUNDS.map(({ scheme, colour }) => (
          <meta key={scheme} name="theme-color" media={`(prefers-color-scheme: ${scheme})`} content={colour} />
        ))}
      </head>
      <body>
        {/* Stills what is out of view, and draws the strokes of a word as it is reached. */}
        <MotionObserver />
        <ThemeProvider defaultMode="system">
          <SkipLink href="#content">{t.bar.skip}</SkipLink>
          <SiteBar
            locale={locale}
            words={t.bar}
            links={PAGE_SLUGS.map((slug) => ({ href: localizedPath(locale, `/${slug}`), label: t.bar[slug] }))}
            contact={{ href: contactUrl(locale), label: t.contact.label }}
            pages={[addressesOf(""), ...PAGE_SLUGS.map(addressesOf)]}
          />
          <main id="content">
            <RoutePageTransition>{children}</RoutePageTransition>
          </main>
          <SiteFoot locale={locale} />
        </ThemeProvider>
        {COUNTS_VISITS && <ArrivalSignal />}
      </body>
    </html>
  );
}
