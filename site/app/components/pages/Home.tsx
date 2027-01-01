import { Columns } from "@krizaka/ui/columns";
import { Section, SectionHeading } from "@krizaka/ui/page";
import { getMessages, localizedPath, type Locale, type Messages } from "@/lib/i18n";
import { chapterUrl } from "@/lib/site";
import { Closing, Onward, WriteToUs } from "./Ends";
import { Checks, Mistakes } from "./Mistakes";
import Opening from "./Opening";
import Roles from "./Roles";
import Scene from "./Scene";
import Seen from "./Seen";
import Trains from "./Trains";

const STORY = "we-moved-the-factory-in-three-days";
/** The picture of the chapter, as our blog publishes it: each address holds the sum of its file. */
const picture = (width: number, sum: string) => `https://krizaka-assets.b-cdn.net/sites/blog/posts/series/series-41-${STORY}-${width}.${sum}`;
const SIZES = "(min-width: 48rem) 40rem, 100vw";

function Story({ locale, words }: Readonly<{ locale: Locale; words: Messages["home"]["story"] }>) {
  return (
    <Section aria-label={words.eyebrow}>
      <Columns weights={[3, 2]} gap="xl" className="items-center">
        <picture>
          <source type="image/avif" srcSet={`${picture(480, "dbf96e0a29.avif")} 480w, ${picture(768, "04fc329519.avif")} 768w, ${picture(1280, "9b1fea44c0.avif")} 1280w`} sizes={SIZES} />
          <img className="block h-auto w-full rounded-xl" src={picture(768, "247ea6d71b.webp")} width={1280} height={720} loading="lazy" decoding="async" alt={words.alt} />
        </picture>
        <div>
          <SectionHeading eyebrow={words.eyebrow} title={words.title} />
          <a className="kz-onward" href={chapterUrl(locale, STORY)}>
            {words.link}
          </a>
        </div>
      </Columns>
    </Section>
  );
}

/** The home: the journey of one change, the wagons on the road, who does what, a mistake to try, and where things stand. */
export default function Home({ locale }: Readonly<{ locale: Locale }>) {
  const { home, player } = getMessages(locale);
  return (
    <>
      <Opening {...home.hero} />
      <Scene words={home.journey} player={player} />
      <Trains words={home.trains} />
      <Roles locale={locale} />
      <Mistakes words={home.mistakes} player={player} />
      <Checks locale={locale} words={home.checks} />
      <Section id="today" title={home.today.title} lead={home.today.lead}>
        <Columns gap="xl">
          <Seen {...home.today.seen} seen />
          <Seen {...home.today.open} />
        </Columns>
        <Onward href={localizedPath(locale, "/proofs")}>{home.today.link}</Onward>
      </Section>
      <Story locale={locale} words={home.story} />
      <Closing title={home.closing}>
        <WriteToUs locale={locale} />
      </Closing>
    </>
  );
}
