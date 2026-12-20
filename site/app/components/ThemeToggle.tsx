"use client";

import { MoonIcon, SunIcon } from "@krizaka/icons";
import { useTheme } from "@krizaka/ui/theme";
import { useShownTheme } from "./shown-theme";

/** Dark ⇄ light, persisted by the @krizaka/ui theme as `kz-theme`. */
export default function ThemeToggle({ toLight, toDark }: Readonly<{ toLight: string; toDark: string }>) {
  const { setMode } = useTheme();
  const theme = useShownTheme();
  return (
    <button
      type="button"
      className="kz-icon-button"
      aria-label={theme === "dark" ? toLight : toDark}
      onClick={() => setMode(theme === "dark" ? "light" : "dark")}
    >
      {theme === "dark" ? <SunIcon size={18} aria-hidden /> : <MoonIcon size={18} aria-hidden />}
    </button>
  );
}
