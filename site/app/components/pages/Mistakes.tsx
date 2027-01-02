import { CheckTable } from "@krizaka/ui/beta/check-table";
import { GateLane, LaneLandscape, LaneTrain } from "@krizaka/ui/beta/gate-lane";
import { Mascot, type MascotBird, type MascotMood } from "@krizaka/ui/mascots";
import { Section } from "@krizaka/ui/page";
import { dayOf, type Locale, type Messages } from "@/lib/i18n";
import { CHECKS_READ_ON } from "@/lib/site";
import { Caption } from "./Ends";

type HomeWords = Messages["home"];

const Bird = ({ bird, mood = "welcome", size = 52 }: Readonly<{ bird: MascotBird; mood?: MascotMood; size?: number }>) => <Mascot bird={bird} mood={mood} tone="own" size={size} animated={false} />;

const GATES = ["step", "handIn", "sending", "github", "review"] as const;
/** Who keeps each gate: the falcon checks, the owl reviews; GitHub has no bird of ours. */
const KEEPERS: Partial<Record<(typeof GATES)[number], MascotBird>> = { step: "falcon", handIn: "falcon", sending: "falcon", review: "owl" };
/** Where each mistake stops, and the line of the table that stops it. The money matter waits for a person. */
const STOPS = {
  secret: { gate: "step", column: "step", line: 1 },
  proof: { gate: "handIn", column: "handIn", line: 1 },
  untidy: { gate: "sending", column: "sending", line: 1 },
  test: { gate: "github", column: "github", line: 0 },
  beside: { gate: "review", column: "review", line: 0 },
  money: { gate: "step", column: "person", line: 0 },
} as const;
type Mistake = keyof typeof STOPS;
const MISTAKES = Object.keys(STOPS) as Mistake[];
const COLUMNS = [...GATES, "person"] as const;

/** The one who says no beside the verdict: the keeper of the gate; nobody for GitHub, nobody for the person. */
const asideOf = (id: Mistake) => {
  const keeper = id === "money" ? undefined : KEEPERS[STOPS[id].gate];
  return keeper && <Bird bird={keeper} mood="error" size={84} />;
};

/** A mistake to try, where it stops and who stops it. */
export function Mistakes({ words, player }: Readonly<{ words: HomeWords["mistakes"]; player: Messages["player"] }>) {
  const gates = GATES.map((id) => ({ id, label: words.gates[id], keeper: KEEPERS[id] && <Bird bird={KEEPERS[id]} /> }));
  const cases = MISTAKES.map((id) => ({ id, ...words.cases[id], gate: STOPS[id].gate, outcome: id === "money" ? ("pending" as const) : ("refused" as const), aside: asideOf(id) }));
  return (
    <Section id="mistakes" title={words.title} lead={words.lead}>
      <GateLane autoplay label={words.label} labels={player.mistakes} gates={gates} cases={cases} marker={<LaneTrain />} backdrop={<LaneLandscape />} />
    </Section>
  );
}

/** What each check reads: the line that stops the mistake picked above lights up. */
export function Checks({ locale, words }: Readonly<{ locale: Locale; words: HomeWords["checks"] }>) {
  const columns = COLUMNS.map((id) => ({ id, ...words.columns[id], person: id === "person", media: id === "person" ? undefined : KEEPERS[id] && <Bird bird={KEEPERS[id]} /> }));
  const hits = Object.fromEntries(MISTAKES.map((id) => [id, { column: STOPS[id].column, line: STOPS[id].line }]));
  const [before, after] = words.note.split("{day}");
  return (
    <Section id="checks" title={words.title} lead={words.lead}>
      <CheckTable label={words.label} columns={columns} hits={hits} />
      <Caption>
        {before}
        <time dateTime={CHECKS_READ_ON}>{dayOf(locale, CHECKS_READ_ON)}</time>
        {after}
      </Caption>
    </Section>
  );
}
