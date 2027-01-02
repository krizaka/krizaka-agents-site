"use client";

import { signalArrival } from "@krizaka/visits/arrival";
import { useEffect } from "react";
import { SITE_URL } from "@/lib/site";

/** Signals the arrival of a person on agents.krizaka.com to the family's visit counter, once; any other address (a preview, a local
    build) sends nothing. No cookie, no identifier: the browser keeps the date of its last visit. */
export function ArrivalSignal() {
  useEffect(() => signalArrival(new URL(SITE_URL).host, new Date()), []);
  return null;
}
