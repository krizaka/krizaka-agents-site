/* The film of the home page: the real console, recorded by film/record.mjs with invented data into public/film/. Its times are
   film/story.json, read by the recorder and by the page alike, so a caption changes with its picture. A voice version starts
   from the same times: a sound file per language beside the pictures, and a button that turns it on. */
import story from "../film/story.json" with { type: "json" };

export type FilmTheme = "dark" | "light";
export type FilmFraming = "wide" | "phone";
export type StepId = "launch" | "team" | "refuse" | "review" | "merge";

/** The pictures' sizes, as the recorder makes them; the phone framing is shown up to PHONE. */
export const FILM_SIZES: Record<FilmFraming, { width: number; height: number }> = {
  wide: { width: 1600, height: 1000 },
  phone: { width: 780, height: 860 },
};
export const PHONE = "(max-width: 640px)";

export const FILM_STEPS = story.steps as ReadonlyArray<{ id: StepId; at: number }>;

/** The step of the story at a second of the film. */
export const stepAt = (second: number): StepId => (FILM_STEPS.findLast((step) => step.at <= second) ?? FILM_STEPS[0]).id;

const path = (framing: FilmFraming, theme: FilmTheme, extension: string) => `/film/${framing}-${theme}.${extension}`;
export const posterOf = (framing: FilmFraming, theme: FilmTheme) => path(framing, theme, "webp");
/** The files of one version, the lighter codec first: a browser takes the first one it plays. */
export const sourcesOf = (framing: FilmFraming, theme: FilmTheme) => [
  { src: path(framing, theme, "webm"), type: 'video/webm; codecs="av01.0.08M.08"' },
  { src: path(framing, theme, "mp4"), type: "video/mp4" },
];
