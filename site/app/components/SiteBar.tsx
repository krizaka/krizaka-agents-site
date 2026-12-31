"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ProductLogo } from "@krizaka/ui";
import { Button } from "@krizaka/ui/button";
import { languageNames } from "@krizaka/ui/language-switch";
import { NavBar } from "@krizaka/ui/nav-bar";
import { Page } from "@krizaka/ui/page";
import { ThemeToggle } from "@krizaka/ui/theme";
import type { Locale, Messages } from "@/lib/i18n";

/** The address of one page in each language. */
type Addresses = Readonly<Record<Locale, string>>;

type BarLink = Readonly<{ href: string; label: string }>;

type SiteBarProps = Readonly<{
  locale: Locale;
  words: Messages["bar"];
  /** The pages after the home. */
  links: readonly BarLink[];
  /** The way to write to us. */
  contact: BarLink;
  /** The pages of the site, the home first, so the switch leads to the same page in the other language. */
  pages: readonly [Addresses, ...Addresses[]];
}>;

/** The page being read; none for an address the site does not know. */
function usePage(locale: Locale, pages: SiteBarProps["pages"]): Addresses | undefined {
  const pathname = usePathname();
  const address = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return pages.find((page) => page[locale] === address);
}

/** The floating bar of the validated boards: the mark and the name, the links, the theme and the language; on a phone, one menu. */
export default function SiteBar({ locale, words, links, contact, pages }: SiteBarProps) {
  const [home] = pages;
  const page = usePage(locale, pages);
  const here = page?.[locale];
  const languages = Object.entries(page ?? home).map(([code, href]) => ({ code, name: languageNames[code] ?? code, href }));
  const theme = <ThemeToggle variant="ghost" label={words.theme} className="size-11" />;
  const language = <NavBar.Language label={words.language} current={locale} languages={languages} linkAs={Link} />;
  return (
    <Page className="sticky top-3 z-40 pt-3 [view-transition-name:site-bar]">
      <NavBar.Root label={words.label} compactAfter={false} className="max-w-none">
        <NavBar.Brand asChild className="min-h-11">
          <Link href={home[locale]} aria-label={words.home}>
            <ProductLogo id="agents" size={24} animated={false} />
            Krizaka Agents
          </Link>
        </NavBar.Brand>
        <NavBar.Items>
          {links.map((link) => (
            <NavBar.Link key={link.href} asChild active={link.href === here} className="h-11">
              <Link href={link.href}>{link.label}</Link>
            </NavBar.Link>
          ))}
        </NavBar.Items>
        <NavBar.Actions>
          <span className="hidden items-center gap-1 md:inline-flex">
            {theme}
            {language}
            <Button asChild variant="primary" className="ms-1 h-11">
              <a href={contact.href}>{contact.label}</a>
            </Button>
          </span>
          <NavBar.Mobile openLabel={words.open} closeLabel={words.close}>
            {links.map((link) => (
              <NavBar.MobileLink key={link.href} asChild active={link.href === here}>
                <Link href={link.href}>{link.label}</Link>
              </NavBar.MobileLink>
            ))}
            <NavBar.MobileLink href={contact.href}>{contact.label}</NavBar.MobileLink>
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
