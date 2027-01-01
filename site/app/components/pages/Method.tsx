import Link from "next/link";
import { DecisionCard } from "@krizaka/ui/beta/decision-card";
import { ExchangeLine } from "@krizaka/ui/beta/exchange-line";
import { PlaceMap } from "@krizaka/ui/beta/plain-figures";
import { Button } from "@krizaka/ui/button";
import { Columns } from "@krizaka/ui/columns";
import { Mascot, type MascotBird, type MascotMood } from "@krizaka/ui/mascots";
import { Section, SectionHeading } from "@krizaka/ui/page";
import { getMessages, localizedPath, type Locale } from "@/lib/i18n";
import { Caption, Closing } from "./Ends";
import Opening from "./Opening";

/** The places where a rule waits, in the order a change meets them, and who answers there. GitHub has no bird of ours. */
const PLACES = [
  { id: "step", bird: "falcon", mood: "error" },
  { id: "handIn", bird: "falcon", mood: "thinking" },
  { id: "sending", bird: "falcon", mood: "welcome" },
  { id: "github" },
  { id: "review", bird: "owl", mood: "thinking" },
  { id: "arrival", bird: "owl", mood: "success" },
] as const satisfies readonly { id: string; bird?: MascotBird; mood?: MascotMood }[];

/** The method: where a change can be refused, one exchange for each place; then what waits for a person. */
export default function Method({ locale }: Readonly<{ locale: Locale }>) {
  const { hero, reading, person, place, closing, link } = getMessages(locale).method;
  const [before, middle, after] = place.places;
  const exchanges = PLACES.map((where) => {
    const { claim, who, answer, ...words } = reading.checks[where.id];
    return {
      ...words,
      agent: { who: reading.agent, line: claim },
      answer: { who, line: answer },
      passed: where.id === "arrival",
      media: "bird" in where ? <Mascot bird={where.bird} mood={where.mood} tone="own" size={74} animated={false} /> : undefined,
    };
  });
  return (
    <>
      <Opening {...hero} />
      <Section spacing="sm">
        {/* The line shows its own words: its title is for a reader who moves from heading to heading. */}
        <h2 className="sr-only">{reading.label}</h2>
        <ExchangeLine exchanges={exchanges} />
        <Caption>{reading.caption}</Caption>
      </Section>
      <Section aria-labelledby="person">
        <Columns gap="xl" className="items-center">
          <SectionHeading id="person" title={person.title} lead={person.lead} />
          <DecisionCard subject={person.subject} words={person.words} actions={person.actions} />
        </Columns>
      </Section>
      <Section id="place" title={place.title}>
        <PlaceMap places={[before, middle, after]} helpers={place.helpers} />
      </Section>
      <Closing title={closing}>
        <Button asChild variant="primary" size="lg">
          <Link href={localizedPath(locale, "/proofs")}>{link}</Link>
        </Button>
      </Closing>
    </>
  );
}
