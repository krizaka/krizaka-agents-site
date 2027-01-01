import { org } from "@krizaka/org";
import { SiteFooter } from "@krizaka/ui/site-footer";
import { getMessages, type Locale } from "@/lib/i18n";
import { contactUrl, KRIZAKA_URL } from "@/lib/site";

/** The footer of the validated boards: who publishes the site, how to write to it, and the legal line. The company's facts are those
    of @krizaka/org; no address of a repository is handed to it, so none reaches a page's source. */
export default function SiteFoot({ locale }: Readonly<{ locale: Locale }>) {
  const t = getMessages(locale);
  const { legalName, city } = org.company;
  const privacy = org.footer.legal.filter((link) => link.id === "privacy");
  return (
    <SiteFooter
      current="agents"
      config={{
        label: t.footer.label,
        columns: [
          {
            id: "publisher",
            title: t.footer.publisher,
            links: [
              { label: t.contact.label, href: contactUrl(locale), external: true },
              { label: org.company.tradeName, href: `${KRIZAKA_URL}/${locale}`, external: true },
            ],
          },
        ],
        legal: {
          legalName,
          // The mock-up's last line: the two faces of the cast are named for what they are, on every page.
          city: `${city} · ${t.footer.cast}`,
          showVersion: false,
          links: privacy.map((link) => ({ label: link.label[locale], href: link.url[locale], external: true })),
        },
      }}
    />
  );
}
