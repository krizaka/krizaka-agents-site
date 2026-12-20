"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "@krizaka/ui/theme";

/** Whether a media query holds, live; `server` is the answer before the page runs in a browser. */
export function useMedia(query: string, server: boolean): boolean {
  const subscribe = (onChange: () => void) => {
    const list = globalThis.matchMedia(query);
    list.addEventListener("change", onChange);
    return () => list.removeEventListener("change", onChange);
  };
  return useSyncExternalStore(subscribe, () => globalThis.matchMedia(query).matches, () => server);
}

/** The theme the visitor sees: the one chosen, or the system's. */
export function useShownTheme(): "dark" | "light" {
  const { mode } = useTheme();
  const systemDark = useMedia("(prefers-color-scheme: dark)", true);
  if (mode !== "system") return mode;
  return systemDark ? "dark" : "light";
}
