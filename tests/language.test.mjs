import test from "node:test";
import assert from "node:assert/strict";
import { languageFromPathname } from "../src/language.ts";

test("Spanish is the default; English has a shareable static route", () => {
  assert.equal(languageFromPathname("/"), "es");
  assert.equal(languageFromPathname("/en"), "en");
  assert.equal(languageFromPathname("/en/"), "en");
  assert.equal(languageFromPathname("/en/brand"), "en");
  assert.equal(languageFromPathname("/brand"), "es");
  assert.equal(languageFromPathname("/en-other"), "es");
});
