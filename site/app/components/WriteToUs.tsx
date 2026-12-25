import { getMessages, type Locale } from "@/lib/i18n";
import { contactUrl } from "@/lib/site";

/** The way to write to us: one door, krizaka.com's contact form with the topic already chosen. It ends every page but
    the home: who should write, the link, and no promise but an answer. */
export default function WriteToUs({ locale }: Readonly<{ locale: Locale }>) {
  const t = getMessages(locale).contact;
  return (
    <aside className="kz-contact" data-write-to-us="end">
      <p className="kz-contact-invite">{t.invite}</p>
      <a className="kz-contact-link" href={contactUrl(locale)}>
        {t.label}
      </a>
      <p>{t.promise}</p>
    </aside>
  );
}
