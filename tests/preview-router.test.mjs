import test from "node:test";
import assert from "node:assert/strict";
import { previewTarget, routePreview } from "../infra/preview-router/worker.mjs";

const env = { PAGES_PROJECT: "quipu-previews" };
const host = "codex-interactive-quipu-landing-e4a8cf5f.preview.cueva.io";

test("preview hostname maps to the exact immutable deployment, preserving paths and queries", () => {
  assert.equal(previewTarget(new URL(`https://${host}/en/brand?download=1`), env.PAGES_PROJECT).href,
    "https://e4a8cf5f.quipu-previews.pages.dev/en/brand?download=1");
});

test("router rejects unrelated hosts, invalid IDs, oversized labels and arbitrary origins", () => {
  for (const hostname of [
    "preview.cueva.io", "feature.preview.cueva.io", "feature-123.preview.cueva.io",
    "feature-ghijklmn.preview.cueva.io", `other.${host}`, `${host}.evil.test`,
    `${"a".repeat(55)}-e4a8cf5f.preview.cueva.io`,
  ]) assert.equal(previewTarget(new URL(`https://${hostname}/`), env.PAGES_PROJECT), null, hostname);
  assert.equal(previewTarget(new URL(`https://${host}/`), "evil.example.com"), null);
});

test("static proxy drops credentials and sets noindex while preserving the response", async () => {
  let upstream;
  const response = await routePreview(new Request(`https://${host}/en`, {
    headers: { Cookie: "private=value", Authorization: "Bearer private", Range: "bytes=0-99" },
  }), env, async request => {
    upstream = request;
    return new Response("site", { headers: { "Content-Type": "text/html", "Set-Cookie": "not=forwarded" } });
  });
  assert.equal(upstream.url, "https://e4a8cf5f.quipu-previews.pages.dev/en");
  assert.equal(upstream.headers.get("Cookie"), null);
  assert.equal(upstream.headers.get("Authorization"), null);
  assert.equal(upstream.headers.get("Range"), "bytes=0-99");
  assert.equal(await response.text(), "site");
  assert.match(response.headers.get("X-Robots-Tag"), /noindex/);
  assert.equal(response.headers.get("X-Preview-Deployment"), "e4a8cf5f");
  assert.equal(response.headers.get("Set-Cookie"), null);
});

test("same-origin redirects stay on the custom preview hostname", async () => {
  const response = await routePreview(new Request(`https://${host}/en/`), env, async () =>
    new Response(null, { status: 308, headers: { Location: "https://e4a8cf5f.quipu-previews.pages.dev/en" } }));
  assert.equal(response.status, 308);
  assert.equal(response.headers.get("Location"), `https://${host}/en`);
});

test("router does not rewrite intentional external redirects", async () => {
  const response = await routePreview(new Request(`https://${host}/register`), env, async () =>
    new Response(null, { status: 302, headers: { Location: "https://luma.com/20r90p2n" } }));
  assert.equal(response.headers.get("Location"), "https://luma.com/20r90p2n");
});

test("unsupported methods and robots requests do not reach the origin", async () => {
  const never = () => { throw new Error("Unexpected origin request"); };
  const post = await routePreview(new Request(`https://${host}/`, { method: "POST" }), env, never);
  assert.equal(post.status, 405);
  assert.equal(post.headers.get("Allow"), "GET, HEAD");
  const robots = await routePreview(new Request(`https://${host}/robots.txt`), env, never);
  assert.equal(await robots.text(), "User-agent: *\nDisallow: /\n");
});

test("upstream failures are handled without exposing details", async () => {
  const response = await routePreview(new Request(`https://${host}/`), env, async () => {
    throw new Error("private upstream details");
  });
  assert.equal(response.status, 502);
  assert.equal(await response.text(), "Preview origin unavailable");
  assert.match(response.headers.get("X-Robots-Tag"), /noindex/);
});
