import { JourneyScene, type JourneySheet } from "@krizaka/ui/beta/journey-scene";
import { Section } from "@krizaka/ui/page";
import type { Messages } from "@/lib/i18n";
import { Caption } from "./Ends";

type SceneWords = Messages["home"]["journey"];

/** The ticket's sheet: each row changes at the step that settles it. */
function sheetOf({ rows, ...sheet }: SceneWords["sheet"]): JourneySheet {
  return {
    ...sheet,
    rows: [
      { ...rows.promise, todo: rows.promise.done },
      { ...rows.change, from: "write" },
      { ...rows.proof, from: "fix" },
      { ...rows.review, doingAt: "review", from: "arrive" },
    ],
  };
}

/** The journey of one change, with its ticket beside it. */
export default function Scene({ words, player }: Readonly<{ words: SceneWords; player: Messages["player"] }>) {
  const { caption, sheet, ...journey } = words;
  return (
    <Section spacing="sm">
      <JourneyScene {...journey} sheet={sheetOf(sheet)} labels={player.scene} />
      <Caption>{caption}</Caption>
    </Section>
  );
}
