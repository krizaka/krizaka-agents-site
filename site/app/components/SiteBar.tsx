"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ProductLogo } from "@krizaka/ui";
import { languageNames } from "@krizaka/ui/language-switch";
import { NavBar } from "@krizaka/ui/nav-bar";
import { Page } from "@krizaka/ui/page";
import { ThemeToggle } from "@krizaka/ui/theme";
import type { Locale, Messages } from "@/lib/i18n";

/** The address of one page in each language. */
type Addresses = Readonly<Record<Locale, string>>;

type SiteBarProps = Readonly<{
  locale: Locale;
  words: Messages["bar"];
  /** The bar's links: the way to write to us. */
  links: readonly Readonly<{ href: string; label: string }>[];
  /** The pages of the site, the home first, so the switch leads to the same page in the other language. */
  pages: readonly [Addresses, ...Addresses[]];
}>;

/** The page being read; an address the site does not know counts as the home. */
function usePage(locale: Locale, pages: SiteBarProps["pages"]): Addresses {
  const pathname = usePathname();
  const address = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return pages.find((page) => page[locale] === address) ?? pages[0];
}

/** The floating bar of the validated boards: the mark and the name, the links, the theme and the language; on a phone, one menu. */
export default function SiteBar({ locale, words, links, pages }: SiteBarProps) {
  const page = usePage(locale, pages);
  const languages = Object.entries(page).map(([code, href]) => ({ code, name: languageNames[code] ?? code, href }));
  const theme = <ThemeToggle variant="ghost" label={words.theme} className="size-11" />;
  const language = <NavBar.Language label={words.language} current={locale} languages={languages} linkAs={Link} />;
  return (
    <Page className="sticky top-3 z-40 pt-3">
      <NavBar.Root label={words.label} compactAfter={false} className="max-w-none">
        <NavBar.Brand asChild className="min-h-11">
          <Link href={pages[0][locale]} aria-label={words.home}>
            <ProductLogo id="agents" size={24} animated={false} />
            Krizaka Agents
          </Link>
        </NavBar.Brand>
        <NavBar.Items>
          {links.map((link) => (
            <NavBar.Link key={link.href} href={link.href} className="h-11">
              {link.label}
            </NavBar.Link>
          ))}
        </NavBar.Items>
        <NavBar.Actions>
          <span className="hidden items-center gap-1 md:inline-flex">
            {theme}
            {language}
          </span>
          <NavBar.Mobile openLabel={words.open} closeLabel={words.close}>
            {links.map((link) => (
              <NavBar.MobileLink key={link.href} href={link.href}>
                {link.label}
              </NavBar.MobileLink>
            ))}
            <NavBar.MobilePreferences label={words.preferences}>
              {theme}
              {language}
            </NavBar.MobilePreferences>
          </NavBar.Mobile>
        </NavBar.Actions>
      </NavBar.Root>
    </Page>
  );
}
