import type { ReactNode } from "react";
import { Section, SectionHeading } from "@krizaka/ui/page";

type SplitProps = Readonly<{ id: string; title: string; lead?: string; aside?: ReactNode; children: ReactNode }>;

/** A section with its heading on the left and its content on the right, about 1 : 1.6; one column on a phone. */
export default function Split({ id, title, lead, aside, children }: SplitProps) {
  return (
    <Section aria-labelledby={id}>
      <div className="grid gap-x-16 gap-y-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <div className="min-w-0 self-start">
          <SectionHeading id={id} title={title} lead={lead} />
          {aside}
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </Section>
  );
}
