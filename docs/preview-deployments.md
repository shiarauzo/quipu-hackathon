# Pull request previews

Production stays on Vercel at <https://hackatonquipu.com>. Previews use the free
Cloudflare Pages project **quipu-previews**, connected to `cuevaio/quipu`.
This avoids Vercel Hobby's private-repository commit-author restriction without
rewriting contributors' commits or adding empty release/version commits.

## Everyday use

1. Push a branch in this repository and open a pull request.
2. Cloudflare builds each branch push and reports the result in GitHub.
3. Open the preview link in the PR's Cloudflare check/comment.

Successful deployments get a custom URL in this format:

```text
https://<branch-name>-<generated-id-short>.preview.cueva.io
```

For example, Shiara's original commit `45d39ab` is deployed at:

<https://codex-interactive-quipu-landing-e4a8cf5f.preview.cueva.io>

Branch names are lowercased, non-alphanumeric runs become hyphens, and the
branch portion is capped at 54 characters so the DNS label stays within 63
characters. The last eight characters come from Cloudflare's generated
deployment UUID, not the commit hash. Every URL points to one immutable
deployment; a later commit gets a different URL.

The **Preview links** GitHub Action updates one PR comment and the
**Preview / cueva.io** commit status after the native **Cloudflare Pages**
check succeeds and the custom URL passes an HTTPS check. It only runs trusted
default-branch tooling, never executes PR code, and needs no Cloudflare secret.
Its only credential is GitHub's short-lived repository token.

Cloudflare's own comment also includes the original `pages.dev` URL and a
stable branch alias. If a later build fails, the stable alias still shows the
previous successful build. Check the commit SHA before assuming it is current.
Each push triggers a build, subject to Cloudflare's queue and free-plan limits;
superseded queued builds may be skipped.

Branches must live in `cuevaio/quipu`. Cloudflare's native integration does not
create automatic previews for pull requests from forks.

## Project configuration

Build settings live in Cloudflare, not in a GitHub Actions workflow:

| Setting | Value |
| --- | --- |
| Account | The Cave, personal `hi@cueva.io` |
| Pages project | `quipu-previews` |
| Git repository | `cuevaio/quipu` |
| Production branch | `main` |
| Automatic production deployments | **Disabled** |
| Preview branches | All non-production branches |
| PR comments | Enabled |
| Build image | v3 |
| Node | `24.21.0` |
| pnpm | `9.15.4` |
| Dependency auto-install | Skipped; the build installs with the frozen lockfile |
| Build command | `pnpm install --frozen-lockfile && pnpm test && pnpm build` |
| Output | `dist` |

Cloudflare uses the existing GitHub app installation. Production Vercel
settings and `hackatonquipu.com` are independent. No application source changes,
repository secrets, VPS listener, or paid plan is needed.

## Custom domain router

`infra/preview-router/wrangler.jsonc` defines a small, separately deployed
Worker named `cueva-quipu-preview-router` on the personal Cloudflare account.
It serves `*.preview.cueva.io/*` and maps the generated ID to the fixed origin
`https://<id>.quipu-previews.pages.dev`, preserving the path and query.
It cannot proxy arbitrary origins, strips browser credentials, permits only
GET/HEAD, and rewrites origin-local redirects back to the custom hostname.

The preview-only Worker Custom Domain `preview.cueva.io` provisions wildcard
DNS and HTTPS for `*.preview.cueva.io`. The `router-bootstrap` Worker Preview
initializes that certificate. The wildcard route handles the site's actual
traffic; no new Worker Preview, DNS record, or certificate is created for each
Pages deployment. No paid Advanced Certificate Manager subscription is needed.
Keep the preview-only Custom Domain enabled when updating the router.

Router updates are intentional infrastructure deployments, separate from the
site's automatic PR builds:

```sh
pnpm dlx wrangler@4.147.0 deploy \
  --config infra/preview-router/wrangler.jsonc --profile personal
```

The account ID is pinned in the configuration. Verify personal identity and
the destination before deploying. Never put Cloudflare management credentials
in the router, the application, or the repository.

Previews are publicly accessible to anyone with their URL, even though the
source repository is private. The router sends `X-Robots-Tag: noindex, nofollow`
and serves a crawler-blocking `robots.txt`; this is not access control. Do not
put credentials or private data in the site's source or build output.

The free Pages plan currently includes 500 builds per month, one concurrent
build, and unlimited active preview deployments. No automatic paid upgrade is
configured. The router also uses the Workers free allowance (currently
100,000 requests per day), and the link publisher uses GitHub Actions' included
minutes. Reaching a free quota can pause/fail previews; this setup does not
upgrade a plan. See [Pages limits][limits] and [Workers limits][worker-limits].

## Retry and verification

To retry a failed build, use **Retry deployment** on this project's deployment
page in Cloudflare. For an existing branch with no build yet, an account owner
can request a deployment through the [Pages deployment API][create-deployment],
passing that branch explicitly. Do not default to `main`.

To republish a custom URL for an existing successful PR deployment, run:

```sh
gh workflow run preview-links.yml --repo cuevaio/quipu -f pr=1
```

For emergency direct upload from Grotte, use the saved personal Wrangler
profile, pin the personal account, and specify a **non-main** branch:

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm build
CLOUDFLARE_ACCOUNT_ID=541e1e926ecd3c40c0b204180978349f \
  wrangler pages deploy dist --profile personal \
  --project-name quipu-previews --branch <non-main-branch>
```

A direct upload is a manual fallback, not proof that Git-triggered builds work.
Verify the source commit, all four routes (`/`, `/en`, `/brand`, `/en/brand`),
JavaScript/CSS, downloads, and the `noindex` response header on the custom URL.
`X-Preview-Deployment` must match the short generated ID. Compare HTML with
the immutable Pages origin to avoid mistaking another branch's build for this
one. Cloudflare serves the prerendered directories without Vercel's rewrites.

The old Vercel PR check may still report its Hobby collaboration restriction.
Use the **Cloudflare Pages** and **Preview / cueva.io** checks for PR previews.
Vercel still owns production.

[limits]: https://developers.cloudflare.com/pages/platform/limits/
[worker-limits]: https://developers.cloudflare.com/workers/platform/limits/
[create-deployment]: https://developers.cloudflare.com/api/resources/pages/subresources/projects/subresources/deployments/methods/create/
