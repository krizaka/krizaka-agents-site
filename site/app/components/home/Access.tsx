import { Button } from "@krizaka/ui/button";
import { cn } from "@krizaka/ui/cn";
import { getMessages, type Locale } from "@/lib/i18n";
import { contactUrl } from "@/lib/site";

/** The one action of the home, the same in the first screen and at the end: a `Button` that is a link.
    Gap 4 of Krizaka UI: `ActionBar` would be the block for it, but the mark of its primary action disappears on the accent in light. */
export function ContactButton({ locale }: Readonly<{ locale: Locale }>) {
  return (
    <Button asChild variant="primary" size="lg" className="justify-self-start">
      <a href={contactUrl(locale)}>{getMessages(locale).contact.label}</a>
    </Button>
  );
}

/** Who can use it today, in the page's own type. Its sentences break between them, never inside one.
    Gap 8 of Krizaka UI: no notice of a closed access that a public page can show. */
export function AccessState({ sentences, className }: Readonly<{ sentences: readonly string[]; className?: string }>) {
  return (
    <p className={cn("m-0 text-body-sm text-fg-secondary", className)}>
      {sentences.map((sentence, index) => (
        <span key={sentence}>
          {index > 0 && " "}
          <span className="inline-block">{sentence}</span>
        </span>
      ))}
    </p>
  );
}
