import { type DepartureRow, type DepartureState, DeparturesBoard } from "@krizaka/ui/beta/departures-board";
import { Section } from "@krizaka/ui/page";
import type { Messages } from "@/lib/i18n";

type TrainWords = Messages["home"]["trains"];
type StateId = keyof TrainWords["board"]["states"];

/** Where each state stands on the track, and its lamp. */
const PLACES = {
  write: { at: 0.12, tone: "go" },
  check: { at: 0.33, tone: "go" },
  no: { at: 0.33, tone: "no" },
  fix: { at: 0.12, tone: "go" },
  review: { at: 0.66, tone: "go" },
  done: { at: 1, tone: "done" },
  wait: { at: 0, tone: "wait" },
} as const satisfies Record<StateId, Pick<DepartureState, "at" | "tone">>;

/** The road of each example ticket. The first one follows the scene, step by step; the last one waits for a person. */
const ROADS = {
  email: ["write", "write", "no", "fix", "review", "done"],
  quick: ["write", "check", "review", "done"],
  sentBack: ["write", "check", "no", "fix", "check", "review", "done"],
  plain: ["write", "check", "review", "done"],
  held: ["wait"],
} as const satisfies Record<keyof TrainWords["board"]["tickets"], readonly StateId[]>;
const STARTS: Partial<Record<keyof typeof ROADS, number>> = { quick: 2, sentBack: 2 };

/** Example tickets as trains: the board moves with the scene above it. */
export default function Trains({ words }: Readonly<{ words: TrainWords }>) {
  const { states, tickets, note, ...board } = words.board;
  const rows: DepartureRow[] = (Object.keys(ROADS) as (keyof typeof ROADS)[]).map((id) => ({
    titles: tickets[id],
    states: ROADS[id].map((state) => ({ ...states[state], ...PLACES[state] })),
    from: STARTS[id],
    ...(id === "email" ? { followsJourney: true, note } : {}),
  }));
  return (
    <Section id="trains" title={words.title} lead={words.lead}>
      <DeparturesBoard {...board} rows={rows} />
    </Section>
  );
}
