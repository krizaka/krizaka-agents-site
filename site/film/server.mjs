/* The film's own small server, on the loopback and a free port: the console's built page and files, read from a krizaka-agents
   checkout and never changed, answered with the invented world (world.mjs); and the stage the console is filmed on. It reaches
   no live service: an address it does not know is a 404. */
import { createServer } from "node:http";
import { existsSync, readFileSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Mascot } from "@krizaka/ui/mascots";
import { flowsAt, worldAt } from "./world.mjs";

const here = new URL(".", import.meta.url).pathname;
const KIT = join(here, "..", "node_modules", "@krizaka");
const CONSOLE = "src/krizaka_agents/console/web";
const KINDS = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".json": "application/json", ".html": "text/html" };
const NOT_FOUND = { status: 404, kind: "text/plain", body: "not found" };

/** The bird of each step of the story, in its mood: who carries the ticket, builds, refuses, watches, repairs, reads, counts. */
const BIRDS = [
  ["pigeon", "welcome"],
  ["duck", "welcome"],
  ["owl", "error"],
  ["falcon", "error"],
  ["duck", "success"],
  ["owl", "thinking"],
  ["magpie", "success"],
];

/** The console's page as its own server writes it: the manifest of the built app names the script and the style sheets. */
function consolePage(app) {
  const manifest = Object.values(JSON.parse(readFileSync(join(app, "manifest.json"), "utf8")));
  const entry = manifest.find((one) => one.isEntry);
  const styles = (entry.css ?? []).map((name) => `<link rel="stylesheet" href="/static/app/${name}">`).join("");
  return `<!doctype html><html lang="en" data-surface="product"><head><meta charset="utf-8"><title>Krizaka Agents</title>${styles}<script type="module" src="/static/app/${entry.file}"></script></head><body><div id="root"></div></body></html>`;
}

const stagePage = () => {
  const birds = BIRDS.map(([bird, mood], index) => {
    const drawn = renderToStaticMarkup(createElement(Mascot, { bird, mood, size: 200, animated: false }));
    return `<div class="bird" data-bird="${index}">${drawn}</div>`;
  }).join("");
  return readFileSync(join(here, "stage", "stage.html"), "utf8").replace("<!--birds-->", birds);
};

/** A file under a folder, or the 404: a path never leaves its folder. */
function fileIn(folder, name) {
  const path = normalize(join(folder, name));
  if (!path.startsWith(folder) || !existsSync(path)) return NOT_FOUND;
  return { status: 200, kind: KINDS[extname(path)] ?? "application/octet-stream", body: readFileSync(path) };
}

/** Starts the server; `film` is the recorder's clock (`second` of the story, `now` in epoch seconds), read at each request. */
export async function startServer(checkout, film, version) {
  const app = join(checkout, CONSOLE, "static", "app");
  const json = (value) => ({ status: 200, kind: "application/json", body: JSON.stringify(value) });
  const html = (body) => ({ status: 200, kind: "text/html; charset=utf-8", body });
  const folders = [["/static/app/", app], ["/kit/", KIT], ["/stage/", join(here, "stage")]];
  const answer = (path) => {
    switch (path) {
      case "/":
        return html(consolePage(app));
      case "/stage":
        return html(stagePage());
      case "/world.json":
        return json(worldAt(film.second, film.now, version));
      case "/flows.json":
        return json(flowsAt(film.second, film.now));
      case "/favicon.svg":
        return fileIn(join(checkout, CONSOLE), "favicon.svg");
      default: {
        const found = folders.find(([prefix]) => path.startsWith(prefix));
        return found ? fileIn(found[1], path.slice(found[0].length)) : NOT_FOUND;
      }
    }
  };
  const server = createServer((request, response) => {
    const { status, kind, body } = answer(request.url.split("?")[0]);
    response.writeHead(status, { "Content-Type": kind, "Cache-Control": "no-store" });
    response.end(body);
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return { url: `http://127.0.0.1:${server.address().port}`, stop: () => server.close() };
}
