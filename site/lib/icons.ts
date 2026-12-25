import type { Metadata } from "next";

/* The icons of every page, for the two root layouts and the 404: the small drawing of the mark, in the version of the system's
   theme, and the one an iPhone puts on its home screen (agents-light.svg on the light ground of the pages, 180 × 180, opaque).
   The drawings are the official ones of krizaka-ui (packages/ui/src/marks/official/), copied unchanged: the published package
   does not ship them. They stay out of app/: Next drops an icon file of app/ as soon as `icons` is set. */
const drawing = (theme: "light" | "dark") => ({
  url: `/marks/agents-small-${theme}.svg`,
  type: "image/svg+xml",
  media: `(prefers-color-scheme: ${theme})`,
});

export const ICONS: Metadata["icons"] = {
  icon: [drawing("light"), drawing("dark")],
  apple: { url: "/marks/apple-icon.png", type: "image/png", sizes: "180x180" },
};
