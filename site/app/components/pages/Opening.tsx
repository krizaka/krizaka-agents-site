import { Zigzag } from "@krizaka/ui/beta/word-marks";
import { PageHero } from "@krizaka/ui/page-hero";

/** The hero of a page, close to the picture that follows it. */
const SPACE = "[--kz-hero-top:clamp(2rem,5vw,4rem)] [--kz-hero-bottom:0.5rem]";

type OpeningProps = Readonly<{
  /** The title, a sentence per line; the last one ends with the `inked` words. */
  title: readonly string[];
  /** The words the pen underlines. */
  inked: string;
  lead: string;
  /** Who can use it today, in a sentence. */
  state?: string;
}>;

/** The first words of a page: its title, the last words underlined, and what the page gives. */
export default function Opening({ title, inked, lead, state }: OpeningProps) {
  return (
    <PageHero
      className={SPACE}
      backdrop="none"
      asideOn="after"
      title={title.map((sentence) => (
        <span key={sentence} className="block">
          {sentence.endsWith(inked) ? (
            <>
              {sentence.slice(0, -inked.length)}
              <Zigzag>{inked}</Zigzag>
            </>
          ) : (
            `${sentence} `
          )}
        </span>
      ))}
      aside={
        <div className="grid max-w-120 gap-3">
          <p className="m-0 text-body-lg text-fg">{lead}</p>
          {state && <p className="m-0 text-body-sm text-fg-secondary">{state}</p>}
        </div>
      }
    />
  );
}
