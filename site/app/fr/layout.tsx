import type { ReactNode } from "react";
import { ICONS } from "@/lib/icons";
import SiteRoot from "../components/SiteRoot";

export const metadata = { icons: ICONS };

export default function Layout({ children }: Readonly<{ children: ReactNode }>) {
  return <SiteRoot locale="fr">{children}</SiteRoot>;
}
