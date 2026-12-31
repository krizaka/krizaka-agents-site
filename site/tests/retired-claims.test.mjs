import { test } from "node:test";
import assert from "node:assert/strict";
import { built, builtTexts, sourceTexts } from "./published-texts.mjs";

// What Krizaka Agents no longer does (krizaka-internal#5597, #6914): none of these sentences comes back on a page. The retired
// tools are spelled in pieces, so no file of the site names them.
const name = (...parts) => parts.join("");
const RETIRED = [
  /five open pull requests|cinq pull requests ouvertes/i,
  /one session at a time per lane|une session à la fois par voie/i,
  /never writes to GitHub|n'écrit jamais sur\s+GitHub/i,
  /not on the clock|pas sur l'horloge/i,
  /accepted or refused by a person|accepté ou refusé par une personne/i,
  /a person accepts or refuses|une personne les accepte ou les refuse/i,
  /coordinator|coordinateur/i,
  /acceptance (check|session)|recette/i,
  /(38 things are waiting|38 choses vous attendent)/i,
  /\b(the|a) trains?\b|\b(le|un|les) trains?\b/i,
  /9[0-9] (merged )?pull requests (merged|fusionnées)|190[ ,\u202f]000/i,
  // « Not for sale » is cancelled (krizaka-internal#7384): the site says « contact us », and still offers nothing.
  /not for sale|nothing (is )?(for sale|to buy)|neither on sale|self-service/i,
  /(pas|rien( n'est)?) à vendre|rien à acheter|ni en\s+vente|libre-service/i,
  // What the former pages said and the code no longer does (krizaka-internal#8673).
  /land on green checks alone|contrôles verts, sans relecture/i,
  /writes to GitHub in one case|n'écrit sur GitHub que dans un cas/i,
  /console exists in English only|console n[’']existe qu[’']en anglais/i,
  /krizaka agents 1\.3\.0|before-krizaka-agents-1-3-0/i,
  // It had worked nights before the one of the end of December 2026 (krizaka-internal#8673).
  /première nuit|first night/i,
  new RegExp(name("kz", "-run")),
  new RegExp(name("anti", "gravity"), "i"),
  new RegExp(`\\b${name("a", "gy")}\\b`),
];
/** Words and markup on one line each, as a reader meets them. */
const flat = (text) => text.replaceAll(/\s+/g, " ").replaceAll("&#x27;", "'").replaceAll("&#39;", "'");
const offenders = (entries) => entries.flatMap(([file, text]) => RETIRED.filter((re) => re.test(flat(text))).map((re) => `${file}: ${re}`));

test("the list catches the sentences it retires", () => {
  for (const sentence of ["a repository already at five open pull requests", "It never writes to GitHub.", "Il n'écrit jamais sur\nGitHub.", "puis la met dans le train du dépôt", "Un coordinateur sans modèle", "Nothing is for sale today; we answer.", "It is not for sale for now.", "there is nothing to buy or to request here", "neither on sale nor self-service", "Rien n'est à vendre aujourd'hui", "Pas à vendre.", "Il n'est pas à vendre pour l'instant", "ni en\nvente ni en libre-service", "rien à acheter ni à demander ici", "Our other repositories land on green checks alone.", "It writes to GitHub in one case only.", "Sa console n’existe qu’en anglais.", "Before Krizaka Agents 1.3.0: five simple ideas", "il a travaillé sa première nuit", "The first night shipped."])
    assert.notDeepEqual(offenders([["sample", sentence]]), [], sentence);
  assert.deepEqual(offenders([["sample", "A pull request is a wagon on the track that leads to main."]]), []);
});

test("no retired sentence is on the site", () => {
  const published = [...sourceTexts(), ...(built() ? builtTexts() : [])];
  assert.ok(published.length >= 14);
  assert.deepEqual(offenders(published), []);
});

test("a page says a person, never the founder", () => {
  const role = /\bthe founder\b|\b(?:le|du|au) fondateur\b/i;
  for (const sentence of ["decisions that only the founder can take", "Le fondateur, la session CTO"]) assert.match(sentence, role);
  const said = [...sourceTexts().filter(([f]) => /^messages\//.test(f)), ...(built() ? builtTexts() : [])];
  assert.deepEqual(said.filter(([, text]) => role.test(flat(text))).map(([file]) => file), []);
});
