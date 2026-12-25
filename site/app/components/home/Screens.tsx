import type { ReactNode } from "react";
import { cn } from "@krizaka/ui/cn";
import { Section, SectionHeading } from "@krizaka/ui/page";
import { PhoneSwitch } from "@krizaka/ui/pausable-loop";
import { DeviceFrame } from "@krizaka/ui/step-showcase";
import type { Messages } from "@/lib/i18n";
import { LOOPS, loop, type Loop } from "@/lib/media";
import ConsoleLoop from "./ConsoleLoop";
import { Still } from "./Still";

/** The still of a recording, with its alternative text: what stands alone before the recording plays, or under reduced motion. */
function Poster({ name, alt }: Readonly<{ name: Loop; alt: string }>) {
  return <Still source={(theme) => loop(name, theme).poster} alt={alt} box={LOOPS[name]} className="absolute inset-0 h-full w-full object-cover" />;
}

/** The box of a recording of the web page, at its size before anything is fetched.
    Gap 19 of Krizaka UI: `DeviceFrame` has no plain frame, without an address or a window. */
function WebFrame({ name, alt, className, children }: Readonly<{ name: Loop; alt: string; className: string; children: ReactNode }>) {
  return (
    <div className={cn("relative overflow-hidden rounded-lg border border-border-default bg-surface-1", className)} style={{ aspectRatio: `${LOOPS[name].width} / ${LOOPS[name].height}` }}>
      <Poster name={name} alt={alt} />
      {children}
    </div>
  );
}

/** The label of a screen, over the sentence that says what its recording shows. */
function ScreenLabel({ id, children }: Readonly<{ id: string; children: string }>) {
  return (
    <h3 id={id} className="mt-5 mb-0 font-display text-title-md text-fg">
      {children}
    </h3>
  );
}
/** Never through `cn`: it takes a text size and a text colour for two values of one thing, and drops the first. */
const LINE = "mt-1.5 mb-0 max-w-[52ch] text-body-md text-fg-secondary";
/** From 64rem, a screen spans the two lines both screens share. */
const SCREEN = "min-w-0 lg:row-span-2 lg:grid lg:grid-rows-subgrid";

/** The console at work on the screens it has: one web page, filmed on a computer and at the size of a phone screen.
    From 64rem the two screens stand side by side on two shared lines: the recordings end on the first, their words start on the
    second (a subgrid), whatever the length of a sentence. The heading sits above the wide recording, beside the phone. */
export default function Screens({ words }: Readonly<{ words: Messages["home"]["screens"] }>) {
  const { web, phone } = words;
  const labels = { pause: words.pause, play: words.play };
  return (
    <Section aria-labelledby="console-titre">
      {/* The bar's link lands on the whole block, not on its heading: from 64rem the phone starts above the heading. */}
      <div id="console" className="grid scroll-mt-(--kz-anchor-offset) gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)] lg:grid-rows-[auto_auto] lg:gap-y-0">
        <div className={SCREEN} data-media="web">
          <div className="min-w-0 lg:self-end">
            <SectionHeading id="console-titre" title={words.title} lead={words.lead} />
            {/* Under 48rem the wide recording would be read at a third of its size: the page shows its cut to the story's product.
                Both stills are in the page and the styles show one; the recording alone is chosen in the browser, for the box that shows. */}
            <WebFrame name="web-column" alt={web.altColumn} className="mt-8 max-w-120 md:hidden">
              <PhoneSwitch phone={<ConsoleLoop name="web-column" heading="ecran-web" labels={labels} />}>{null}</PhoneSwitch>
            </WebFrame>
            <WebFrame name="web-wide" alt={web.alt} className="mt-10 max-md:hidden">
              <PhoneSwitch phone={null}>
                <ConsoleLoop name="web-wide" heading="ecran-web" labels={labels} />
              </PhoneSwitch>
            </WebFrame>
          </div>
          <div className="min-w-0">
            <ScreenLabel id="ecran-web">{web.label}</ScreenLabel>
            <p className={`${LINE} md:hidden`}>{web.lineColumn}</p>
            <p className={`${LINE} max-md:hidden`}>{web.line}</p>
          </div>
        </div>
        {/* Between 48 and 64rem the phone has the page's whole width: its words sit beside it, on its last line. */}
        <div className={cn(SCREEN, "md:max-lg:grid md:max-lg:grid-cols-[20rem_minmax(0,1fr)] md:max-lg:items-end md:max-lg:gap-x-10")} data-media="telephone">
          {/* Gap 17 of Krizaka UI: DeviceFrame carries a large soft shadow and centres itself; the register is matt and the page has one
              left edge, so both are undone by class. Its screen takes the ratio of the recording. */}
          <div className="min-w-0 lg:self-end">
            <DeviceFrame kind="phone" ratio={LOOPS.phone.width / LOOPS.phone.height} className="mx-0 max-w-80 shadow-none">
              <Poster name="phone" alt={phone.alt} />
              <ConsoleLoop name="phone" heading="ecran-telephone" labels={labels} />
            </DeviceFrame>
          </div>
          <div className="min-w-0">
            <ScreenLabel id="ecran-telephone">{phone.label}</ScreenLabel>
            <p className={LINE}>{phone.line}</p>
          </div>
        </div>
      </div>
      <p className="mt-10 mb-0 max-w-[70ch] text-caption text-fg-secondary">{words.caption}</p>
    </Section>
  );
}
