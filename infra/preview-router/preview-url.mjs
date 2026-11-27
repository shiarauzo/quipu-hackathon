export function deploymentId(check) {
  if (check.name !== "Cloudflare Pages"
    || check.app?.slug !== "cloudflare-workers-and-pages"
    || check.conclusion !== "success"
    || check.status !== "completed") return null;
  try {
    const url = new URL(check.details_url);
    if (url.origin !== "https://dash.cloudflare.com") return null;
    const match = /^\/541e1e926ecd3c40c0b204180978349f\/pages\/view\/quipu-previews\/([a-f0-9]{8})-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/
      .exec(url.searchParams.get("to") ?? "");
    return match?.[1] ?? null;
  } catch {
    return null;
  }
}

export function customPreviewUrl(branch, id) {
  if (!/^[a-f0-9]{8}$/.test(id)) throw new Error("Invalid Pages deployment ID");
  const slug = branch.toLowerCase().replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "").slice(0, 54).replace(/-$/g, "") || "branch";
  return `https://${slug}-${id}.preview.cueva.io`;
}
