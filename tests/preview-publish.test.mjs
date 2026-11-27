import test from "node:test";
import assert from "node:assert/strict";
import { publishLink } from "../infra/preview-router/publish-link.mjs";

const sha = "45d39ab31014b2ca9cd10d2a4dd604c9b1878289";
const check = {
  name: "Cloudflare Pages", app: { slug: "cloudflare-workers-and-pages" },
  head_sha: sha, conclusion: "success", status: "completed",
  completed_at: "2026-11-16T14:38:02Z",
  details_url: "https://dash.cloudflare.com/?to=/541e1e926ecd3c40c0b204180978349f/pages/view/quipu-previews/e4a8cf5f-d620-4fae-a2a1-57f5f82114f2",
};
const pr = {
  number: 1, state: "open", base: { ref: "main" },
  head: { ref: "codex/interactive-quipu-landing", sha, repo: { full_name: "cuevaio/quipu" } },
};

function fixture({ candidate = pr, current = candidate, comments = [] } = {}) {
  const writes = [];
  const rest = {
    pulls: { get: async () => ({ data: current }) },
    repos: {
      listPullRequestsAssociatedWithCommit: () => {},
      createCommitStatus: async data => writes.push({ kind: "status", ...data }),
    },
    checks: { listForRef: () => {} },
    issues: {
      listComments: () => {},
      createComment: async data => writes.push({ kind: "createComment", ...data }),
      updateComment: async data => writes.push({ kind: "updateComment", ...data }),
    },
  };
  const github = {
    rest,
    paginate: async method => {
      if (method === rest.repos.listPullRequestsAssociatedWithCommit) return [candidate];
      if (method === rest.checks.listForRef) return [check];
      if (method === rest.issues.listComments) return comments;
      throw new Error("Unexpected API method");
    },
  };
  const summary = { addHeading: () => summary, addLink: () => summary, addRaw: () => summary, write: async () => {} };
  return {
    writes, github,
    core: { info: () => {}, summary },
    context: { repo: { owner: "cuevaio", repo: "quipu" }, eventName: "check_run", payload: { check_run: check } },
  };
}

function ready(t) {
  return t.mock.method(globalThis, "fetch", async () => new Response(null, {
    headers: { "X-Preview-Deployment": "e4a8cf5f", "X-Robots-Tag": "noindex" },
  }));
}

test("a successful native build publishes the exact custom URL on the current PR commit", async t => {
  ready(t);
  const f = fixture();
  await publishLink(f);
  assert.equal(f.writes[0].target_url,
    "https://codex-interactive-quipu-landing-e4a8cf5f.preview.cueva.io");
  assert.equal(f.writes[0].sha, sha);
  assert.equal(f.writes[1].kind, "createComment");
  assert.match(f.writes[1].body, /<!-- quipu-custom-preview -->/);
});

test("a later deployment updates the bot's existing comment instead of adding duplicates", async t => {
  ready(t);
  const f = fixture({ comments: [
    { id: 1, user: { login: "someone" }, body: "<!-- quipu-custom-preview -->" },
    { id: 2, user: { login: "github-actions[bot]" }, body: "<!-- quipu-custom-preview -->" },
  ] });
  await publishLink(f);
  assert.equal(f.writes[1].kind, "updateComment");
  assert.equal(f.writes[1].comment_id, 2);
});

test("forks, closed PRs, other bases and stale heads never publish a preview", async t => {
  const network = ready(t);
  for (const candidate of [
    { ...pr, state: "closed" }, { ...pr, base: { ref: "other" } },
    { ...pr, head: { ...pr.head, sha: "newer" } },
    { ...pr, head: { ...pr.head, repo: { full_name: "other/quipu" } } },
  ]) {
    const f = fixture({ candidate });
    await publishLink(f);
    assert.equal(f.writes.length, 0);
  }
  assert.equal(network.mock.callCount(), 0);
});

test("a PR advancing while HTTPS is checked cannot receive a stale comment", async t => {
  ready(t);
  const f = fixture({ current: { ...pr, head: { ...pr.head, sha: "newer" } } });
  await publishLink(f);
  assert.equal(f.writes.length, 0);
});

test("manual publication resolves the PR's existing successful deployment", async t => {
  ready(t);
  const f = fixture();
  f.context.eventName = "workflow_dispatch";
  f.context.payload = { inputs: { pr: "1" } };
  await publishLink(f);
  assert.equal(f.writes[0].sha, sha);
  assert.equal(f.writes[1].issue_number, 1);
});

test("unrelated checks are ignored without making writes", async () => {
  const f = fixture();
  f.context.payload = { check_run: { ...check, conclusion: "failure" } };
  await publishLink(f);
  assert.equal(f.writes.length, 0);
});
