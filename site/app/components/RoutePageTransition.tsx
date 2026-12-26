"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { PageTransition } from "@krizaka/ui/motion";

/** The page change of the site (@krizaka/ui PageTransition), keyed by the address: only a change of page fades, never a section of the
    same page. Its opacity-only form is in globals.css; the other language is another document, which the browser fades. */
export default function RoutePageTransition({ children }: Readonly<{ children: ReactNode }>) {
  return <PageTransition routeKey={usePathname()}>{children}</PageTransition>;
}
