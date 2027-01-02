import { AnswerBoard, type AnswerStamp } from "@krizaka/ui/beta/answer-board";
import { DatedLine } from "@krizaka/ui/beta/reading-line";
import { StruckClaims } from "@krizaka/ui/beta/word-marks";
import { LinkCard } from "@krizaka/ui/link-card";
import { Section } from "@krizaka/ui/page";
import { dayOf, getMessages, type Locale } from "@/lib/i18n";
import { CHECKED_ON, chapterUrl, MERGED } from "@/lib/site";
import { Caption, Closing, WriteToUs } from "./Ends";
import Opening from "./Opening";

/** How sure each answer is. A line moves to `seen` only once we saw it. */
const STAMPS = { help: "seen", teams: "seen", cut: "seen", night: "open", machine: "open", time: "unknown" } as const satisfies Record<string, AnswerStamp>;
type Question = keyof typeof STAMPS;

/** The chapters of our blog, the latest first. */
const CHAPTERS = [
  { id: "move", slug: "we-moved-the-factory-in-three-days", day: "2026-12-29" },
  { id: "files", slug: "two-agent-teams-on-the-same-files", day: "2026-11-20" },
  { id: "talk", slug: "how-our-agent-teams-talk", day: "2026-11-13" },
  { id: "world", slug: "every-agent-starts-in-the-same-world", day: "2026-11-11" },
  { id: "rules", slug: "working-with-agents-rules-that-refuse", day: "2026-10-31" },
] as const;

/** What anyone can open, what we saw, and what we do not say. */
export default function Proofs({ locale }: Readonly<{ locale: Locale }>) {
  const { proofs, player } = getMessages(locale);
  const { hero, board, open, chapters, struck, closing } = proofs;
  const [beforeDay, afterDay] = board.asOf.split("{day}");
  return (
    <>
      <Opening {...hero} />
      <Section spacing="sm">
        <AnswerBoard
          label={board.label}
          labels={player.answers}
          stamps={board.stamps}
          questions={(Object.keys(STAMPS) as Question[]).map((id) => ({ id, ...board.questions[id], stamp: STAMPS[id] }))}
        />
        <Caption>
          {beforeDay}
          <time dateTime={CHECKED_ON}>{dayOf(locale, CHECKED_ON)}</time>
          {afterDay}
        </Caption>
      </Section>
      <Section id="open" title={open.title} lead={open.lead}>
        <div className="grid gap-3">
          <LinkCard href={MERGED.ui} title={open.ui.title} description={open.ui.text} />
          <LinkCard href={MERGED.blog} title={open.blog.title} description={open.blog.text} />
        </div>
        <Caption>{open.note}</Caption>
      </Section>
      <Section id="chapters" title={chapters.title} lead={chapters.lead}>
        <DatedLine entries={CHAPTERS.map(({ id, slug, day }) => ({ href: chapterUrl(locale, slug), date: dayOf(locale, day), dateTime: day, ...chapters.rows[id] }))} />
      </Section>
      <Section id="not-said" title={struck.title}>
        <StruckClaims claims={struck.claims} struckLabel={struck.label} />
      </Section>
      <Closing title={closing}>
        <WriteToUs locale={locale} />
      </Closing>
    </>
  );
}
