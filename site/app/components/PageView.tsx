import { notFound } from "next/navigation";
import { getMessages, localizedPath, shareWords, type Locale } from "@/lib/i18n";
import Link from "next/link";
import { Page } from "@krizaka/ui/page";
import { NAV_LABELS, PAGES, neighbours, readPage, type PageSlug } from "@/lib/pages";
import { SITE_URL, SHARE_SIZE, shareImagePath } from "@/lib/site";
import { stations } from "@/lib/flow";
import { described } from "@/lib/facts";
import WriteToUs from "./WriteToUs";
import MarginNav from "./MarginNav";

export const staticSlugs = () => PAGES.map(({ slug }) => ({ slug }));

function entry(slug: string): PageSlug {
  const found = PAGES.find((p) => p.slug === slug);
  if (!found) notFound();
  return found.slug;
}

/** What a browser's tab, a search engine and a shared link say of a page; the home's slug is empty. */
export function shareMetadata(locale: Locale, page: Readonly<{ slug: PageSlug | ""; title: string; description: string }>) {
  const alt = (l: Locale) => localizedPath(l, "/" + page.slug);
  const path = alt(locale);
  return {
    title: page.title,
    description: page.description,
    metadataBase: new URL(SITE_URL),
    alternates: { canonical: path, languages: { en: alt("en"), fr: alt("fr") } },
    openGraph: {
      title: page.title,
      description: page.description,
      url: path,
      type: "website" as const,
      siteName: "Krizaka Agents",
      images: [{ url: shareImagePath(locale), width: SHARE_SIZE.width, height: SHARE_SIZE.height, alt: shareWords(locale).alt }],
    },
    twitter: { card: "summary_large_image" as const, title: page.title, description: page.description, images: [shareImagePath(locale)] },
  };
}

export const metadataOf = (locale: Locale, slug: string) => shareMetadata(locale, readPage(locale, entry(slug)));

function Flow({ locale, caption }: Readonly<{ locale: Locale; caption: string }>) {
  const t = getMessages(locale);
  return (
    <figure className="kz-figure">
      <ol aria-label={t.figure.flow} className="kz-flow">
        {stations(locale).map((s) => (
          <li key={s.n}>
            <span className="kz-fig-n" aria-hidden>
              {s.n}
            </span>
            <a href={s.href}>{s.name}</a>
          </li>
        ))}
      </ol>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

/** A stretch of the page: its paragraphs. */
const Prose = ({ html }: Readonly<{ html: string }>) => <div className="kz-prose" dangerouslySetInnerHTML={{ __html: html }} />;

/** The page before and the page after, at the foot of each page. */
function PageFoot({ locale, slug }: Readonly<{ locale: Locale; slug: PageSlug }>) {
  const t = getMessages(locale).pageFoot;
  const { previous, next } = neighbours(slug);
  const links = [
    { rel: "prev", target: previous, label: t.previous },
    { rel: "next", target: next, label: t.next },
  ];
  return (
    <nav aria-label={t.label} className="kz-page-foot">
      {links.map(({ rel, target, label }) =>
        target === null ? null : (
          <Link key={rel} href={localizedPath(locale, `/${target}`)} rel={rel}>
            <span>{label}</span>
            {NAV_LABELS[locale][target]}
          </Link>
        ),
      )}
    </nav>
  );
}

/** Which state of Krizaka Agents the page describes: the day its facts were read, and its last release. */
function Described({ locale }: Readonly<{ locale: Locale }>) {
  const { day, iso, release } = described(locale);
  const [before, after] = getMessages(locale).described.as.replace("{release}", release).split("{day}");
  return (
    <p className="kz-described">
      {before}
      <time dateTime={iso}>{day}</time>
      {after}
    </p>
  );
}

export default function PageView({ locale, slug }: Readonly<{ locale: Locale; slug: string }>) {
  const t = getMessages(locale);
  const page = readPage(locale, entry(slug));
  const [before, after] = page.figure ? page.html.split("<!--figure-->") : [page.html, ""];
  return (
    <Page className="kz-doc">
      <MarginNav
        label={t.bar.pages}
        contents={t.bar.contents}
        pages={PAGES.map((p) => ({ href: localizedPath(locale, `/${p.slug}`), label: NAV_LABELS[locale][p.slug], current: p.slug === page.slug }))}
        sections={page.sections}
      />
      <article className="kz-article">
        <h1>{page.title}</h1>
        <Described locale={locale} />
        <Prose html={before} />
        {page.figure && <Flow locale={locale} caption={page.figure} />}
        {page.figure && <Prose html={after} />}
        <WriteToUs locale={locale} />
        <PageFoot locale={locale} slug={page.slug} />
      </article>
    </Page>
  );
}
