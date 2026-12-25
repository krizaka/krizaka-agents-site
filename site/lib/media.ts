/* The media of the home: the real console of Krizaka Agents, answered with the neutral demo world of film/demo-world.mjs.
   - Stills (film/stills.mjs): each moment of the path in two cuts (the three products with the row of reviewers, for a wide
     screen; the story's product alone, from its ring to its track, for a phone) and two themes.
   - Loops (film/loops.mjs): the same story filmed on a computer and on a phone, in two themes, each as webm and mp4 with a poster.
   The boxes are fixed, in CSS pixels, and each file is twice as large: a medium never moves the page when it loads. */
/** The moments of the path; `track` is one more cut of the refused one (the same pull request, in the list of tracks). */
export const MOMENTS = ["session", "refused", "review", "merged"] as const;
export type Moment = (typeof MOMENTS)[number];
export const THEMES = ["light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

export const BOX = { wide: { width: 848, height: 380 }, column: { width: 300, height: 219 }, track: { width: 344, height: 188 } } as const;
export type Cut = keyof typeof BOX;

export const capture = (moment: Moment, cut: Cut, theme: Theme): string => `/media/console-${moment}-${cut}-${theme}.png`;

/** The loops, by the screen they were filmed on: `web-wide` and its cut `web-column` on a computer, `phone` on a phone. */
export const LOOPS = { "web-wide": { width: 848, height: 380 }, "web-column": { width: 300, height: 219 }, phone: { width: 360, height: 640 } } as const;
export type Loop = keyof typeof LOOPS;

export const loop = (name: Loop, theme: Theme) => {
  const file = `/media/loops/${name}-${theme}`;
  return { poster: `${file}.png`, sources: { webm: `${file}.webm`, mp4: `${file}.mp4` } };
};
