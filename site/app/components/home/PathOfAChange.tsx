"use client";

import { useState } from "react";
import { Section } from "@krizaka/ui/page";
import { Tabs } from "@krizaka/ui/tabs";
import type { Messages } from "@/lib/i18n";
import { MOMENTS, type Moment } from "@/lib/media";
import { Capture } from "./Still";

/** The path of one change: four moments to pick, the console at that moment beside them. */
export default function PathOfAChange({ words }: Readonly<{ words: Messages["home"]["path"] }>) {
  const [moment, setMoment] = useState<Moment>("refused");
  return (
    /* The bar's first link lands here. `Section` gives its `id` to its own heading only, and this section's heading is its picker:
       the id is on the heading read by a screen reader (the library offsets a heading with an id under the bar). */
    <Section aria-labelledby="parcours" spacing="sm">
      <h2 id="parcours" className="sr-only">
        {words.title}
      </h2>
      <Tabs.Root
        orientation="vertical"
        value={moment}
        onValueChange={(value) => setMoment(value as Moment)}
        className="gap-x-10 gap-y-6 max-lg:data-[orientation=vertical]:flex-col"
        data-media="parcours"
      >
        {/* Gap 1 of Krizaka UI: a Tabs trigger is one line that never wraps. A step of a path is a title and a line: the classes
            below make the trigger a block of two lines, of at least 44 px. */}
        <Tabs.List aria-label={words.label} className="max-lg:order-last lg:w-84 lg:shrink-0">
          {MOMENTS.map((id) => (
            <Tabs.Trigger key={id} value={id} className="h-auto min-h-11 flex-col items-start gap-1 whitespace-normal -ml-3 w-[calc(100%+0.75rem)] py-3 pr-5 text-left">
              <span className="text-title-md font-display">{words.steps[id].title}</span>
              <span className="text-body-sm font-normal text-fg-secondary">{words.steps[id].line}</span>
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        {MOMENTS.map((id) => (
          <Tabs.Content key={id} value={id}>
            <figure className="m-0">
              {/* Both cuts are in the page, so a phone never sees the wide one first. The phone's shows the story's product alone, in
                  its own words, at the width it was shot for. */}
              <Capture moment={id} cut="column" alt={words.steps[id].altPhone} className="max-w-120 md:hidden" />
              <Capture moment={id} cut="wide" alt={words.steps[id].alt} className="max-md:hidden" />
              <figcaption className="mt-3 max-w-[70ch] text-caption text-fg-secondary">{words.caption}</figcaption>
            </figure>
          </Tabs.Content>
        ))}
      </Tabs.Root>
    </Section>
  );
}
