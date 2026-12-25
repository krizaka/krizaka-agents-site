"use client";

import { PausableLoop, type LoopLabels } from "@krizaka/ui/pausable-loop";
import { loop, type Loop } from "@/lib/media";
import { useShownTheme } from "../shown-theme";

type ConsoleLoopProps = Readonly<{ name: Loop; heading: string; labels: LoopLabels }>;

/** The moving picture of the console over its still, in the theme of the page alone (gap 16 of Krizaka UI: a loop takes one set of
    files). Gap 18: `StillLoop` is this pair, but it fixes its pause at the bottom end, over the pull request the story is about. */
export default function ConsoleLoop({ name, heading, labels }: ConsoleLoopProps) {
  const { poster, sources } = loop(name, useShownTheme());
  return <PausableLoop key={poster} sources={sources} poster={poster} control="top-end" describedBy={heading} labels={labels} />;
}
