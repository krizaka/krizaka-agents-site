import { FamilyFooter } from "@krizaka/ui/site-footer";
import { familyLabels } from "@krizaka/ui/sites";
import { footerFor, org } from "@krizaka/org";
import { getMessages, type Locale } from "@/lib/i18n";
import { contactUrl } from "@/lib/site";

/* The one family footer, drawn from `footerFor("agents")` of @krizaka/org as it is: the family, the four socials, the legal line.
   What this site says of itself, the status and the code, stands above it. */
export default function FamilyFooterBlock({ locale }: Readonly<{ locale: Locale }>) {
  const t = getMessages(locale);
  return (
    <>
      <div className="kz-status">
        <p>{t.footer.status}</p>
        <p>{t.footer.code}</p>
      </div>
      <FamilyFooter
        current="agents"
        footer={footerFor("agents")}
        labels={familyLabels[locale]}
        company={org.company}
        contact={{ fr: contactUrl("fr"), en: contactUrl("en") }}
      />
    </>
  );
}
