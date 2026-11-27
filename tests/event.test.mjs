import test from "node:test";
import assert from "node:assert/strict";
import { countdownAt, eventCheckIn, eventEnd } from "../src/event.ts";
import { content } from "../src/content.ts";
import { buildSeo } from "../src/seo.ts";

test("countdown targets updated check-in at 17:30 Lima, not the visitor's timezone", () => {
  assert.equal(new Date(eventCheckIn).toISOString(), "2026-11-27T22:30:00.000Z");
  assert.deepEqual(countdownAt(Date.parse(eventCheckIn) - (86400 + 3600 + 60 + 1) * 1000), {
    phase: "upcoming", days: 1, hours: 1, minutes: 1, seconds: 1,
  });
});

test("Friday morning remains before the event rather than showing it as started", () => {
  assert.deepEqual(countdownAt(Date.parse("2026-11-27T09:00:00-05:00")), {
    phase: "upcoming", days: 0, hours: 8, minutes: 30, seconds: 0,
  });
});

test("countdown handles subsecond boundaries and never shows negative time", () => {
  const start = Date.parse(eventCheckIn);
  assert.equal(countdownAt(start - 1).seconds, 1);
  assert.deepEqual(countdownAt(start), { phase: "live", days: 0, hours: 0, minutes: 0, seconds: 0 });
  assert.equal(countdownAt(Date.parse(eventEnd) - 1).phase, "live");
  assert.deepEqual(countdownAt(Date.parse(eventEnd)), { phase: "ended", days: 0, hours: 0, minutes: 0, seconds: 0 });
  assert.equal(countdownAt(Date.parse(eventEnd) + 86400000).seconds, 0);
});

test("homepage deadlines and metadata follow the approved bases, with no stale draft claims", () => {
  assert.match(content.es.deadline, /25 de noviembre/);
  assert.match(content.en.deadline, /November 25/);
  assert.match(content.es.faq[0].a, /17:30/);
  assert.match(content.en.faq[0].a, /17:30/);
  for (const language of ["es", "en"]) {
    assert.doesNotMatch(buildSeo(language, "rules").description, /borrador|draft|aprobad|approved/i);
    assert.match(buildSeo(language, "home").description, /25/);
    assert.doesNotMatch(buildSeo(language, "home").description, /22/);
  }
});
