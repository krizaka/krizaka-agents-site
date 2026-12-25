import { getMessages, LOCALES, localizedPath } from "@/lib/i18n";
import { ICONS } from "@/lib/icons";
import SiteRoot from "./components/SiteRoot";

export const metadata = { title: "404 · Krizaka Agents", icons: ICONS };

/* One 404 for both languages (they are two root layouts), so it carries its own document: the frame of the site, its words in both. */
export default function GlobalNotFound() {
  return (
    <SiteRoot locale="en">
      <div className="kz-404">
        <h1>404</h1>
        {LOCALES.map((locale) => {
          const t = getMessages(locale).notFound;
          return (
            <p key={locale} lang={locale}>
              {t.title}. <a href={localizedPath(locale, "/")}>{t.back}</a>
            </p>
          );
        })}
      </div>
    </SiteRoot>
  );
}
