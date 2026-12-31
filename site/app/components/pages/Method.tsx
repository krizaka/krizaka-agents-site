import Link from "next/link";
import { DecisionCard } from "@krizaka/ui/beta/decision-card";
import { JourneyReading } from "@krizaka/ui/beta/journey-scene";
import { FadingNotices, PlaceMap } from "@krizaka/ui/beta/plain-figures";
import { PersonFace } from "@krizaka/ui/beta/reading-line";
import { Button } from "@krizaka/ui/button";
import { Columns } from "@krizaka/ui/columns";
import { Section, SectionHeading } from "@krizaka/ui/page";
import { Stepper } from "@krizaka/ui/stepper";
import { getMessages, localizedPath, type Locale, type Messages } from "@/lib/i18n";
import { Caption, Closing } from "./Ends";
import Opening from "./Opening";

const CHECKS = ["step", "handIn", "sending", "github", "review", "arrival"] as const;
const NOTICES = ["test", "team", "check", "column"] as const;
const HISTORY = ["ticket", "written", "refused", "fixed", "reviewed", "merged"] as const;

type Kept = Messages["method"]["kept"];

/** What fades and what stays, then the story of one change. */
function KeptThings({ words }: Readonly<{ words: Kept }>) {
  const notices = NOTICES.map((id) => ({ id, text: words.notices[id], kept: id === "check" ? words.taken : undefined }));
  const steps = HISTORY.map((id) => ({ title: words.steps[id], status: id === "refused" ? ("error" as const) : ("done" as const) }));
  return (
    <Section id="kept" title={words.title}>
      <Columns gap="xl">
        <div className="grid content-start gap-6">
          <p className="m-0 text-body-lg text-fg">{words.alerts}</p>
          <FadingNotices notices={notices} />
        </div>
        <div className="grid content-start gap-6">
          <p className="m-0 text-body-lg text-fg">{words.history}</p>
          <Stepper aria-label={words.historyLabel} steps={steps} current={steps.length} labels={words.states} />
        </div>
      </Columns>
    </Section>
  );
}

/** The method: where a change can be refused, told as it is read; then what waits for a person. */
export default function Method({ locale }: Readonly<{ locale: Locale }>) {
  const { hero, reading, person, kept, place, closing, link } = getMessages(locale).method;
  const [before, middle, after] = place.places;
  return (
    <>
      <Opening {...hero} />
      <Section spacing="sm">
        {/* The scene shows its own words: its title is for a reader who moves from heading to heading. */}
        <h2 className="sr-only">{reading.label}</h2>
        <JourneyReading label={reading.label} agent={reading.agent} checks={CHECKS.map((id) => ({ id, ...reading.checks[id] }))} />
        <Caption>{reading.caption}</Caption>
      </Section>
      <Section aria-labelledby="person">
        <Columns gap="xl" className="items-center">
          <SectionHeading id="person" title={person.title} lead={person.lead} />
          <DecisionCard subject={person.subject} words={person.words} actions={person.actions} face={<PersonFace />} />
        </Columns>
      </Section>
      <KeptThings words={kept} />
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
