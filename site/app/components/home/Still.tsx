import { cn } from "@krizaka/ui/cn";
import { BOX, capture, THEMES, type Cut, type Moment, type Theme } from "@/lib/media";

/** The two themes of a picture are in the page from its first byte: the styles show the visitor's, and a hidden lazy one is never fetched. */
const SHOWN_IN: Record<Theme, string> = { light: "hidden light:block", dark: "hidden dark:block" };

type StillProps = Readonly<{
  /** The address of the picture in a theme. */
  source: (theme: Theme) => string;
  alt: string;
  box: Readonly<{ width: number; height: number }>;
  className: string;
}>;

/** One picture of the console, in the theme of the page. Gap 11 of Krizaka UI: no component holds a light and a dark shot in one box. */
export function Still({ source, alt, box, className }: StillProps) {
  return THEMES.map((theme) => (
    <img key={theme} src={source(theme)} alt={alt} width={box.width} height={box.height} loading="lazy" decoding="async" className={cn(className, SHOWN_IN[theme])} />
  ));
}

/** A capture of the console at one moment, in a box that has its size before the picture comes. */
export function Capture({ moment, cut, alt, className }: Readonly<{ moment: Moment; cut: Cut; alt: string; className?: string }>) {
  const box = BOX[cut];
  return (
    <div className={cn("overflow-hidden rounded-lg border border-border-default bg-surface-1", className)} style={{ aspectRatio: `${box.width} / ${box.height}` }}>
      <Still source={(theme) => capture(moment, cut, theme)} alt={alt} box={box} className="h-full w-full object-contain object-bottom" />
    </div>
  );
}
