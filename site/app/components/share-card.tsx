/* The share card (Open Graph) of one language, drawn at build time: the mark and the name of Krizaka Agents, the promise of the
   home and the address, on one left edge. The ttf files are those of @krizaka/fonts (SIL OFL 1.1), the families of the pages. The
   colours are the light theme's tokens of the product register (@krizaka/ui/blocks.css): an image cannot read a token. */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { shareWords, type Locale } from "@/lib/i18n";
import { SHARE_SIZE, SITE_URL } from "@/lib/site";

const GROUND = "#fbfbfa"; // --kz-surface-0, light
const TITLE = "#222a3a"; // --kz-text-title, light
const SECONDARY = "#576275"; // --kz-text-secondary, light
const FONTS = join(process.cwd(), "node_modules", "@krizaka", "fonts", "files", "native");
const face = (file: string) => readFileSync(join(FONTS, file));
const MARK = `data:image/svg+xml;base64,${readFileSync(join(process.cwd(), "public/marks/agents-light.svg")).toString("base64")}`;
/** The side of the mark, and the empty edge its drawing keeps on the left: without it, the mark starts where the words do. */
const MARK_SIDE = 148;
const MARK_EDGE = 12;

export function shareCard(locale: Locale): ImageResponse {
  const { name, sentences } = shareWords(locale);
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: "64px 80px 72px",
          background: GROUND,
          color: TITLE,
          fontFamily: "Plus Jakarta Sans",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", fontSize: 48 }}>
          <img src={MARK} width={MARK_SIDE} height={MARK_SIDE} alt="" style={{ marginLeft: -MARK_EDGE, marginRight: 16 }} />
          {name}
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 84, lineHeight: 1.14, letterSpacing: "-0.012em" }}>
          {sentences.map((sentence) => (
            <div key={sentence}>{sentence}</div>
          ))}
        </div>
        <div style={{ display: "flex", fontFamily: "Atkinson Hyperlegible Next", fontSize: 38, color: SECONDARY }}>{new URL(SITE_URL).host}</div>
      </div>
    ),
    {
      ...SHARE_SIZE,
      fonts: [
        { name: "Plus Jakarta Sans", data: face("PlusJakartaSans-Bold.ttf"), weight: 700, style: "normal" },
        { name: "Atkinson Hyperlegible Next", data: face("AtkinsonHyperlegibleNext-Regular.ttf"), weight: 400, style: "normal" },
      ],
    },
  );
}
