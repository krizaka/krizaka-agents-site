#!/usr/bin/env node
/* Lays the site's architecture views out at build: the public part of the model (data/bundle/model.json), the views and their
   English words (views/views.c4), their French words (views/fr.json), by @krizaka/architecture (LikeC4's parser and Graphviz),
   into .generated/architecture.json, never committed. Run by `npm run dev`, `test` and `build`. */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { layoutViews } from "@krizaka/architecture";
import { DATA, readBundle } from "./bundle.mjs";

const SITE = fileURLToPath(new URL("..", import.meta.url));
const INSIDE = "agents.";
const line = (e, id = e.id) => `${id} = ${e.kind} '${e.title}'`;

/** The model as LikeC4 text: the kinds with their shape, the elements, the arrows. */
export function modelText({ elements, relations }) {
  const kinds = new Map(elements.map((e) => [e.kind, e.shape]));
  const inside = elements.filter((e) => e.id.startsWith(INSIDE)).map((e) => `    ${line(e, e.id.slice(INSIDE.length))}`);
  const outside = elements.filter((e) => !e.id.includes(".")).map((e) => (`${e.id}.` === INSIDE ? `  ${line(e)} {\n${inside.join("\n")}\n  }` : `  ${line(e)}`));
  return [
    "specification {",
    ...[...kinds].map(([kind, shape]) => `  element ${kind} {\n    style {\n      shape ${shape}\n    }\n  }`),
    "}",
    "model {",
    ...outside,
    ...relations.map(([from, to]) => `  ${from} -> ${to}`),
    "}",
    "",
  ].join("\n");
}

const own = (name) => ({ path: name, text: readFileSync(join(SITE, "views", name), "utf8") });

export const layoutSite = (data = DATA) =>
  layoutViews([own("views.c4")], { base: [{ path: "krizaka-agents.c4", text: modelText(readBundle(data).model) }], translations: { fr: own("fr.json") } });

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const layout = await layoutSite();
  mkdirSync(join(SITE, ".generated"), { recursive: true });
  writeFileSync(join(SITE, ".generated", "architecture.json"), JSON.stringify(layout));
  console.log(`views: ${layout.views.map((v) => v.id).join(", ")}`);
}
