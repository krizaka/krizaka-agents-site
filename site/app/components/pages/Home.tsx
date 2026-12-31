import { GateLane, LaneLandscape, LaneTrain } from "@krizaka/ui/beta/gate-lane";
import { JourneyScene } from "@krizaka/ui/beta/journey-scene";
import { PersonFace, RoleLine } from "@krizaka/ui/beta/reading-line";
import { Columns } from "@krizaka/ui/columns";
import { Mascot, type MascotBird, type MascotMood } from "@krizaka/ui/mascots";
import { Section, SectionHeading } from "@krizaka/ui/page";
import { getMessages, localizedPath, type Locale, type Messages } from "@/lib/i18n";
import { chapterUrl } from "@/lib/site";
import { Caption, Closing, Onward, WriteToUs } from "./Ends";
import Opening from "./Opening";
import Seen from "./Seen";

type HomeWords = Messages["home"];

const Bird = ({ bird, mood, size = 84 }: Readonly<{ bird: MascotBird; mood: MascotMood; size?: number }>) => <Mascot bird={bird} mood={mood} tone="own" size={size} />;

function Roles({ locale }: Readonly<{ locale: Locale }>) {
  const { title, link, rows } = getMessages(locale).home.roles;
  const faces = {
    decides: <PersonFace />,
    prepares: (
      <>
        <Bird bird="crane" mood="thinking" />
        <Bird bird="flamingo" mood="welcome" />
      </>
    ),
    writes: <Bird bird="duck" mood="welcome" />,
    refuses: (
      <>
        <Bird bird="falcon" mood="error" />
        <Bird bird="owl" mood="thinking" />
      </>
    ),
  };
  const roles = (["decides", "prepares", "writes", "refuses"] as const).map((id) => ({ id, ...rows[id], faces: faces[id], refuses: id === "refuses" }));
  return (
    <Section id="roles" title={title}>
      <RoleLine roles={roles} />
      <Onward href={localizedPath(locale, "/method")}>{link}</Onward>
    </Section>
  );
}

/** Where each mistake stops. The money matter waits at the first gate: nothing refused it, someone has to answer. */
const STOPS = { secret: "step", proof: "handIn", untidy: "sending", test: "github", beside: "review", money: "step" } as const;
const GATES = ["step", "handIn", "sending", "github", "review"] as const;

function Mistakes({ words, player }: Readonly<{ words: HomeWords["mistakes"]; player: Messages["player"] }>) {
  const cases = (Object.keys(STOPS) as (keyof typeof STOPS)[]).map((id) => {
    const waits = id === "money";
    return { id, ...words.cases[id], gate: STOPS[id], outcome: waits ? ("pending" as const) : ("refused" as const), aside: waits ? <PersonFace size={104} /> : <Bird bird="falcon" mood="error" size={104} /> };
  });
  return (
    <Section id="mistakes" title={words.title} lead={words.lead}>
      <GateLane autoplay label={words.label} labels={player} gates={GATES.map((id) => ({ id, label: words.gates[id] }))} cases={cases} marker={<LaneTrain />} backdrop={<LaneLandscape />} />
    </Section>
  );
}

const STORY = "we-moved-the-factory-in-three-days";
/** The picture of the chapter, as our blog publishes it: each address holds the sum of its file. */
const picture = (width: number, sum: string) => `https://krizaka-assets.b-cdn.net/sites/blog/posts/series/series-41-${STORY}-${width}.${sum}`;
const SIZES = "(min-width: 48rem) 40rem, 100vw";

function Story({ locale, words }: Readonly<{ locale: Locale; words: HomeWords["story"] }>) {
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

/** The home: the journey of one change, who does what, a mistake to try, and where things stand. */
export default function Home({ locale }: Readonly<{ locale: Locale }>) {
  const { home, player } = getMessages(locale);
  const { caption, ...journey } = home.journey;
  return (
    <>
      <Opening {...home.hero} />
      <Section spacing="sm">
        <JourneyScene {...journey} labels={player} />
        <Caption>{caption}</Caption>
      </Section>
      <Roles locale={locale} />
      <Mistakes words={home.mistakes} player={player} />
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
