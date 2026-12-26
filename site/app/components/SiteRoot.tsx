import type { ReactNode } from "react";
import { ThemeProvider, ThemeScript } from "@krizaka/ui/theme";
import { SkipLink } from "@krizaka/ui/skip-link";
import { cn } from "@krizaka/ui/cn";
import { getMessages, localizedPath, type Locale } from "@/lib/i18n";
import { PAGES } from "@/lib/pages";
import { contactUrl } from "@/lib/site";
import { textFace, titleFace } from "../fonts";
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
    <html lang={locale} data-surface="product" className={cn(textFace.variable, titleFace.variable)} suppressHydrationWarning>
      <head>
        <ThemeScript defaultMode="system" />
        {GROUNDS.map(({ scheme, colour }) => (
          <meta key={scheme} name="theme-color" media={`(prefers-color-scheme: ${scheme})`} content={colour} />
        ))}
      </head>
      <body>
        <ThemeProvider defaultMode="system">
          <SkipLink href="#content">{t.bar.skip}</SkipLink>
          <SiteBar
            locale={locale}
            words={t.bar}
            homeLinks={[
              { href: "#parcours", label: t.bar.path },
              { href: "#decide", label: t.bar.decide },
              { href: "#console", label: t.bar.console },
              { href: "#limites", label: t.bar.limits },
            ]}
            links={[{ href: contactUrl(locale), label: t.contact.label }]}
            pages={[addressesOf(""), ...PAGES.map((page) => addressesOf(page.slug))]}
          />
          <main id="content">
            <RoutePageTransition>{children}</RoutePageTransition>
          </main>
          <SiteFoot locale={locale} />
        </ThemeProvider>
      </body>
    </html>
  );
}
