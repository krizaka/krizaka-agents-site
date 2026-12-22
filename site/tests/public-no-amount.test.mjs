/* agents.krizaka.com never shows a price: the public words (messages and content, English and French) hold no money amount,
   no « à partir de » and no « sur devis ». Model: krizaka-com tests/no-amount.test.mjs. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { sourceTexts } from "./published-texts.mjs";

const PUBLIC_WORDS = ["content/", "messages/"];
const CURRENCY_AFTER_NUMBER = /\d\s?[$€£]/u;
const CURRENCY_BEFORE_NUMBER = /[$€£]\s?\d/u;
const PRICE_PHRASES = ["sur devis"];
const FROM_PRICE = /à partir de\s?\d/u; // « générée à partir de ce ticket » is ordinary French, not a price

/** What in a text reads as a price: a currency amount in either order, or a price phrase. Names the kind, never quotes the text. */
export function priceKinds(text) {
  const lower = text.toLowerCase();
  const kinds = [];
  if (CURRENCY_AFTER_NUMBER.test(text) || CURRENCY_BEFORE_NUMBER.test(text)) kinds.push("currency amount");
  for (const phrase of PRICE_PHRASES) if (lower.includes(phrase)) kinds.push(phrase);
  if (FROM_PRICE.test(lower)) kinds.push("à partir de");
  return kinds;
}

test("refuses an amount", () => {
  for (const sample of ["12 $", "$12", "12 €", "€12", "12$", "Tarif sur devis", "Sur devis", "À partir de 12"]) {
    assert.notDeepEqual(priceKinds(`Our offer: ${sample}`), [], `not refused: ${sample}`);
  }
  assert.deepEqual(priceKinds("Une consigne générée à partir de ce ticket."), []);
  assert.deepEqual(priceKinds("Six pages, two languages, no price."), []);
});

test("the site holds none", () => {
  const offenders = sourceTexts()
    .filter(([path]) => PUBLIC_WORDS.some((dir) => path.startsWith(dir)))
    .flatMap(([path, text]) => priceKinds(text).map((kind) => `${path}: ${kind}`));
  assert.deepEqual(offenders, []);
});
