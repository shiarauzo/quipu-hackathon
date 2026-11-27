import { setTimeout as delay } from "node:timers/promises";
import { customPreviewUrl, deploymentId } from "./preview-url.mjs";

const marker = "<!-- quipu-custom-preview -->";

export async function publishLink({ github, context, core }) {
  const repo = context.repo;
  let check = context.payload.check_run;
  let candidates;
  if (context.eventName === "workflow_dispatch") {
    const number = Number(context.payload.inputs?.pr);
    if (!Number.isSafeInteger(number) || number < 1) throw new Error("Invalid PR number");
    const { data: pr } = await github.rest.pulls.get({ ...repo, pull_number: number });
    const checks = await github.paginate(github.rest.checks.listForRef, { ...repo, ref: pr.head.sha, per_page: 100 });
    check = checks.filter(item => deploymentId(item))
      .sort((a, b) => b.completed_at.localeCompare(a.completed_at))[0];
    candidates = [pr];
  } else if (check && deploymentId(check)) {
    candidates = await github.paginate(github.rest.repos.listPullRequestsAssociatedWithCommit, {
      ...repo, commit_sha: check.head_sha, per_page: 100,
    });
  }
  const id = check && deploymentId(check);
  if (!id) {
    core.info("No successful quipu-previews deployment to publish.");
    return;
  }
  for (const pr of candidates ?? []) {
    // Never publish a fork's artifact or let an old build replace the current PR
    // link. All API identifiers come from GitHub, not executable PR content.
    if (pr.state !== "open"
      || pr.head.repo?.full_name !== `${repo.owner}/${repo.repo}`
      || pr.base.ref !== "main"
      || pr.head.sha !== check.head_sha) continue;
    const url = customPreviewUrl(pr.head.ref, id);
    let ready = false;
    for (let attempt = 0; attempt < 12; attempt++) {
      try {
        const response = await fetch(url, { method: "HEAD", redirect: "manual" });
        ready = response.status === 200
          && response.headers.get("X-Preview-Deployment") === id
          && response.headers.get("X-Robots-Tag")?.includes("noindex");
      } catch {
        // DNS/TLS can take a moment to propagate after a deployment.
      }
      if (ready) break;
      if (attempt < 11) await delay(5000);
    }
    if (!ready) throw new Error(`Custom preview is not ready over HTTPS: ${url}`);
    const { data: current } = await github.rest.pulls.get({ ...repo, pull_number: pr.number });
    if (current.state !== "open" || current.head.sha !== check.head_sha) continue;
    await github.rest.repos.createCommitStatus({
      ...repo, sha: check.head_sha, state: "success", context: "Preview / cueva.io",
      description: `Ready · ${check.head_sha.slice(0, 7)}`, target_url: url,
    });
    const body = `${marker}\n### Preview\n\n${url}\n\nCommit: \`${check.head_sha.slice(0, 7)}\` · Immutable deployment: \`${id}\`\n\nProduction stays on Vercel.`;
    const comments = await github.paginate(github.rest.issues.listComments, {
      ...repo, issue_number: pr.number, per_page: 100,
    });
    const existing = comments.find(comment =>
      comment.user?.login === "github-actions[bot]" && comment.body?.includes(marker));
    if (existing) {
      await github.rest.issues.updateComment({ ...repo, comment_id: existing.id, body });
    } else {
      await github.rest.issues.createComment({ ...repo, issue_number: pr.number, body });
    }
    await core.summary.addHeading(`PR #${pr.number} preview`)
      .addLink(url, url).addRaw(`\n\nCommit: ${check.head_sha}`).write();
  }
}
