"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { PauseIcon, PlayIcon } from "@krizaka/icons";
import { FILM_SIZES, FILM_STEPS, PHONE, posterOf, sourcesOf, stepAt, type StepId } from "@/lib/film";
import { useMedia, useShownTheme } from "./shown-theme";

export type FilmWords = Readonly<{ label: string; about: string; play: string; pause: string; steps: Record<StepId, string> }>;

const THEMES = ["dark", "light"] as const;

/** The still picture of each theme, in the page from the first byte: the styles show the one of the theme, at the film's size. */
function Posters({ label }: Readonly<{ label: string }>) {
  return THEMES.map((theme) => (
    <picture key={theme} className="kz-film-poster" data-theme={theme}>
      <source media={PHONE} srcSet={posterOf("phone", theme)} {...FILM_SIZES.phone} />
      <img src={posterOf("wide", theme)} {...FILM_SIZES.wide} alt={label} loading="lazy" decoding="async" />
    </picture>
  ));
}

/** True while the frame is on the screen, and never before the page itself has loaded: the film waits for the text. */
function useOnScreen(frame: RefObject<HTMLDivElement | null>): boolean {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setShown(entry.isIntersecting), { threshold: 0.15 });
    const watch = () => frame.current && observer.observe(frame.current);
    if (document.readyState === "complete") watch();
    else window.addEventListener("load", watch, { once: true });
    return () => {
      window.removeEventListener("load", watch);
      observer.disconnect();
    };
  }, [frame]);
  return shown;
}

type MovingProps = Readonly<{ words: FilmWords; onScreen: boolean; onStep: (step: StepId) => void }>;

/** The film itself, over its poster: it plays while it is seen, until the visitor pauses it. */
function Moving({ words, onScreen, onStep }: MovingProps) {
  const theme = useShownTheme();
  const framing = useMedia(PHONE, false) ? "phone" : "wide";
  const video = useRef<HTMLVideoElement>(null);
  const reached = useRef(0);
  const [wanted, setWanted] = useState(true);
  const [drawn, setDrawn] = useState<string | null>(null);
  const name = `${framing}-${theme}`;
  useEffect(() => {
    const player = video.current;
    if (!player) return;
    if (wanted && onScreen) player.play().catch(() => setWanted(false)); // a browser that refuses to start it leaves the button
    else player.pause();
  }, [wanted, onScreen, name]);
  const Icon = wanted ? PauseIcon : PlayIcon;
  return (
    <>
      <video
        key={name}
        ref={video}
        className="kz-film-video"
        data-drawn={drawn === name}
        aria-label={words.label}
        muted
        loop
        playsInline
        preload="auto"
        onLoadedMetadata={(event) => {
          event.currentTarget.currentTime = reached.current; // another theme or framing goes on from the same picture
        }}
        onPlaying={() => setDrawn(name)}
        onTimeUpdate={(event) => {
          reached.current = event.currentTarget.currentTime;
          onStep(stepAt(reached.current));
        }}
      >
        {sourcesOf(framing, theme).map((source) => (
          <source key={source.src} {...source} />
        ))}
      </video>
      <button type="button" className="kz-icon-button kz-film-button" aria-label={wanted ? words.pause : words.play} onClick={() => setWanted(!wanted)}>
        <Icon size={18} aria-hidden />
      </button>
    </>
  );
}

/** The film of the console: its poster, then the moving picture once the page is there and the visitor sees it, never under
    reduced motion. The story is text under it, in the page's language: the step shown is marked as the film goes. */
export default function Film({ words }: Readonly<{ words: FilmWords }>) {
  const frame = useRef<HTMLDivElement>(null);
  const still = useMedia("(prefers-reduced-motion: reduce)", true);
  const onScreen = useOnScreen(frame);
  const [seen, setSeen] = useState(false);
  const [step, setStep] = useState<StepId | null>(null);
  if (onScreen && !seen) setSeen(true);
  const moves = seen && !still;
  return (
    <figure className="kz-film">
      <div ref={frame} className="kz-film-frame">
        <Posters label={words.label} />
        {moves && <Moving words={words} onScreen={onScreen} onStep={setStep} />}
      </div>
      <ol className="kz-film-steps">
        {FILM_STEPS.map(({ id }) => (
          <li key={id} aria-current={moves && step === id ? "step" : undefined}>
            {words.steps[id]}
          </li>
        ))}
      </ol>
      <figcaption>{words.about}</figcaption>
    </figure>
  );
}
