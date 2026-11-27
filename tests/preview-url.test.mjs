import test from "node:test";
import assert from "node:assert/strict";
import { customPreviewUrl, deploymentId } from "../infra/preview-router/preview-url.mjs";

const check = {
  name: "Cloudflare Pages", app: { slug: "cloudflare-workers-and-pages" },
  conclusion: "success", status: "completed",
  details_url: "https://dash.cloudflare.com/?to=/541e1e926ecd3c40c0b204180978349f/pages/view/quipu-previews/e4a8cf5f-d620-4fae-a2a1-57f5f82114f2",
};

test("only successful checks for the exact Cloudflare project provide an ID", () => {
  assert.equal(deploymentId(check), "e4a8cf5f");
  for (const changed of [
    { conclusion: "failure" }, { status: "in_progress" }, { name: "Other project" },
    { app: { slug: "other-app" } }, { details_url: "not a URL" },
    { details_url: check.details_url.replace("quipu-previews", "other-project") },
    { details_url: check.details_url.replace("dash.cloudflare.com", "example.com") },
    { details_url: check.details_url.replace("541e1e926ecd3c40c0b204180978349f", "another-account") },
  ]) assert.equal(deploymentId({ ...check, ...changed }), null);
});

test("custom preview URLs use branch-name then generated short deployment ID", () => {
  assert.equal(customPreviewUrl("codex/interactive-quipu-landing", "e4a8cf5f"),
    "https://codex-interactive-quipu-landing-e4a8cf5f.preview.cueva.io");
  assert.equal(customPreviewUrl("Feature/HELLO__World", "1234abcd"),
    "https://feature-hello-world-1234abcd.preview.cueva.io");
  assert.equal(customPreviewUrl("☀", "1234abcd"), "https://branch-1234abcd.preview.cueva.io");
});

test("branch labels are DNS-safe and capped at 63 characters", () => {
  for (const branch of ["a".repeat(200), "a".repeat(53) + "/long", "--/branch/--"]) {
    const url = new URL(customPreviewUrl(branch, "1234abcd"));
    const label = url.hostname.split(".")[0];
    assert.ok(label.length <= 63);
    assert.match(label, /^[a-z0-9][a-z0-9-]*[a-z0-9]$/);
  }
  assert.throws(() => customPreviewUrl("feature", "arbitrary-host"));
});
