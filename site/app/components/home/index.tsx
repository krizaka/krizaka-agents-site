import type { CSSProperties } from "react";
import { DescriptionList } from "@krizaka/ui/description-list";
import { Section } from "@krizaka/ui/page";
import { PageHero } from "@krizaka/ui/page-hero";
import { getMessages, type Locale, type Messages } from "@/lib/i18n";
import { shareMetadata } from "../PageView";
import { AccessState, ContactButton } from "./Access";
import PathOfAChange from "./PathOfAChange";
import Screens from "./Screens";
import Sentences from "./Sentences";
import Split from "./Split";
import { Capture } from "./Still";

export function homeMetadata(locale: Locale) {
  const { meta, hero } = getMessages(locale).home;
  return shareMetadata(locale, { slug: "", title: meta.title, description: hero.lead });
}

const HERO_SPACE = { "--kz-hero-top": "clamp(2.5rem, 7vw, 5rem)", "--kz-hero-bottom": "0.5rem" } as CSSProperties;

/** The first screen: the promise, who it is for, who can use it today, and the one action. */
function Hero({ locale }: Readonly<{ locale: Locale }>) {
  const { hero, state } = getMessages(locale).home;
  return (
    <PageHero
      className="kz-home-hero"
      backdrop="none"
      style={HERO_SPACE}
      title={hero.title.map((sentence) => (
        <span key={sentence} className="block">
          {`${sentence} `}
        </span>
      ))}
      aside={
        <div className="grid max-w-120 gap-4">
          <p className="m-0 text-body-lg text-fg-secondary">{hero.lead}</p>
          <AccessState sentences={state} />
          <ContactButton locale={locale} />
        </div>
      }
    />
  );
}

/** The five places where a change can be refused, beside the same refusal in the console's list of tracks. */
function Refusals({ words }: Readonly<{ words: Messages["home"]["refuse"] }>) {
  const refusal = (
    <figure className="m-0 mb-8 max-w-86" data-media="refus">
      <Capture moment="refused" cut="track" alt={words.alt} />
      <figcaption className="mt-3 text-caption text-fg-secondary">{words.caption}</figcaption>
    </figure>
  );
  return (
    <Split id="refus" title={words.title} lead={words.lead} aside={refusal}>
      {/* Gap 13 of Krizaka UI: DescriptionList has one size, made for a details panel. The classes below give its pairs the page's
          reading sizes and the hairlines of the other rows. */}
      <DescriptionList
        aria-label={words.label}
        className="gap-0 divide-y divide-border-default border-y border-border-default [&>div]:py-4 [&_dd]:mt-1.5 [&_dd]:max-w-[58ch] [&_dd]:text-body-lg [&_dt]:text-body-sm"
        items={words.pairs.map(([term, details]) => ({ term, details }))}
      />
      <p className="mt-5 mb-0 text-body-md text-fg-secondary">{words.note}</p>
    </Split>
  );
}

/** The home of the validated boards, section for section. Only its picker and its recordings run in the browser. */
export default function Home({ locale }: Readonly<{ locale: Locale }>) {
  const { path, decide, screens, refuse, work, limits, closing, state } = getMessages(locale).home;
  return (
    <>
      <Hero locale={locale} />
      <PathOfAChange words={path} />
      <Split id="decide" title={decide.title} lead={decide.lead}>
        <Sentences rows={decide.rows} label={decide.title} />
      </Split>
      <Screens words={screens} />
      <Refusals words={refuse} />
      <Split id="travail" title={work.title}>
        <Sentences rows={work.rows} label={work.title} />
      </Split>
      <Split id="limites" title={limits.title}>
        <Sentences rows={limits.rows} label={limits.title} />
      </Split>
      <Section id="contact" title={closing.title} lead={closing.lead}>
        <ContactButton locale={locale} />
        <div className="mt-5">
          <AccessState sentences={state} />
        </div>
      </Section>
    </>
  );
}
