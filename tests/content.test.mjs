import test from "node:test";
import assert from "node:assert/strict";
import { content, registrationUrl } from "../src/content.ts";

function shape(value) {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, v]) => [key, shape(v)]));
  }
  return typeof value;
}

test("Spanish and English have complete, matching content structures", () => {
  assert.deepEqual(shape(content.es), shape(content.en));
});

test("all translated content is nonempty", () => {
  function check(value, path = "") {
    if (typeof value === "string") assert.ok(value.trim().length > 0, path);
    else for (const [key, v] of Object.entries(value)) check(v, `${path}.${key}`);
  }
  check(content);
});

test("registration points to the official event, never a placeholder form", () => {
  assert.equal(registrationUrl, "https://luma.com/20r90p2n");
});

test("navigation uses the exact neutral labels approved by the organizer", () => {
  assert.deepEqual([...content.es.nav, content.es.brand], ["Hackatón", "Premios", "FAQ", "Marca"]);
});

test("both languages preserve the official prize amounts and concise FAQ", () => {
  for (const t of Object.values(content)) {
    assert.equal(t.faq.length, 3);
    assert.deepEqual(t.prizes.map(p => p.amount), ["2,500", "1,500", "800"]);
    assert.equal(t.prizes.reduce((sum, p) => sum + Number(p.amount.replace(",", "")), 0), 4800);
  }
});
