import type { ReactNode } from "react";
import Link from "next/link";
import { Button } from "@krizaka/ui/button";
import { CtaPanel } from "@krizaka/ui/cta-panel";
import { Section } from "@krizaka/ui/page";
import { getMessages, type Locale } from "@/lib/i18n";
import { contactUrl } from "@/lib/site";

/** The one door: krizaka.com's contact form, its topic already chosen. */
export function WriteToUs({ locale }: Readonly<{ locale: Locale }>) {
  return (
    <Button asChild variant="primary" size="lg">
      <a href={contactUrl(locale)}>{getMessages(locale).contact.label}</a>
    </Button>
  );
}

/** The question a page ends with, and the one thing to do. */
export const Closing = ({ title, children }: Readonly<{ title: string; children: ReactNode }>) => (
  <Section spacing="lg">
    <CtaPanel className="kz-closing" title={title}>
      {children}
    </CtaPanel>
  </Section>
);

/** The way from a section to the page that says more. */
export const Onward = ({ href, children }: Readonly<{ href: string; children: string }>) => (
  <p className="mt-8 mb-0">
    <Link className="kz-onward" href={href}>
      {children}
    </Link>
  </p>
);

/** What a picture is, under it. */
export const Caption = ({ children }: Readonly<{ children: ReactNode }>) => <p className="mt-4 mb-0 text-caption text-fg-secondary">{children}</p>;
