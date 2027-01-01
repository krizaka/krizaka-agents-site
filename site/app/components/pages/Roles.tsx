import { CastCard, type CastRole, Lantern, RoleCards } from "@krizaka/ui/beta/cast-card";
import { Mascot } from "@krizaka/ui/mascots";
import { Section } from "@krizaka/ui/page";
import { getMessages, localizedPath, type Locale } from "@/lib/i18n";
import { CAST_PICTURES } from "@/lib/site";
import { Onward } from "./Ends";

/** Where each picture keeps its subject when the frame crops it. */
const FOCUS = { henri: "object-[38%_50%]", mouloud: "object-[62%_50%]" } as const;

/** Who does what: a person decides, two AIs prepare, a team writes, checks and another agent refuse. */
export default function Roles({ locale }: Readonly<{ locale: Locale }>) {
  const { title, link, rows, cast } = getMessages(locale).home.roles;
  const card = (id: keyof typeof FOCUS) => {
    const { alt, ...words } = cast[id];
    return <CastCard picture={<img className={FOCUS[id]} src={CAST_PICTURES[id]} width={600} height={750} loading="lazy" decoding="async" alt={alt} />} mark={cast.mark} markLabel={cast.markLabel} {...words} />;
  };
  const roles: CastRole[] = [
    { id: "decides", ...rows.decides, media: <Lantern size={110} />, look: "night" },
    {
      id: "prepares",
      ...rows.prepares,
      cast: (
        <>
          {card("henri")}
          {card("mouloud")}
        </>
      ),
    },
    { id: "writes", ...rows.writes, media: <Mascot bird="duck" mood="welcome" tone="own" size={84} animated={false} /> },
    {
      id: "refuses",
      ...rows.refuses,
      look: "wide",
      media: (
        <>
          <Mascot bird="falcon" mood="thinking" tone="own" size={84} animated={false} />
          <Mascot bird="owl" mood="thinking" tone="own" size={84} animated={false} />
        </>
      ),
    },
  ];
  return (
    <Section id="roles" title={title}>
      <RoleCards roles={roles} />
      <Onward href={localizedPath(locale, "/method")}>{link}</Onward>
    </Section>
  );
}
