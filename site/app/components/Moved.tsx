import { Section } from "@krizaka/ui/page";
import { getMessages, type Locale } from "@/lib/i18n";
import { movedTo } from "@/lib/pages";

/** An address that left: a static host answers no redirect, so the page itself sends the reader on, at once, and says where. */
export default function Moved({ locale, moved }: Readonly<{ locale: Locale; moved: string }>) {
  const { title, link } = getMessages(locale).moved;
  const to = `${process.env.SITE_BASE_PATH ?? ""}${movedTo(locale, moved)}`;
  return (
    <Section spacing="lg">
      <meta httpEquiv="refresh" content={`0; url=${to}`} />
      <h1 className="m-0 text-3xl font-semibold text-title">{title}</h1>
      <p>
        <a className="kz-onward" href={to}>
          {link}
        </a>
      </p>
    </Section>
  );
}
