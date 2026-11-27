const suffix = ".preview.cueva.io";

export function previewTarget(url, project) {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(project ?? "")) return null;
  if (!url.hostname.endsWith(suffix)) return null;
  const label = url.hostname.slice(0, -suffix.length);
  if (label.length > 63) return null;
  const match = /^([a-z0-9](?:[a-z0-9-]*[a-z0-9])?)-([a-f0-9]{8})$/.exec(label);
  if (!match) return null;
  const target = new URL(url);
  target.protocol = "https:";
  target.hostname = `${match[2]}.${project}.pages.dev`;
  target.port = "";
  return target;
}

function noindex(response, deployment) {
  const headers = new Headers(response.headers);
  headers.set("X-Robots-Tag", "noindex, nofollow");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.delete("Set-Cookie");
  if (deployment) headers.set("X-Preview-Deployment", deployment);
  return new Response(response.body, { status: response.status, headers });
}

export async function routePreview(request, env, fetchOrigin = fetch) {
  const url = new URL(request.url);
  const target = previewTarget(url, env.PAGES_PROJECT);
  if (!target) return noindex(new Response("Preview not found", { status: 404 }));
  if (!["GET", "HEAD"].includes(request.method)) {
    return noindex(new Response("Method not allowed", {
      status: 405, headers: { Allow: "GET, HEAD" },
    }));
  }
  if (url.pathname === "/robots.txt") {
    return noindex(new Response("User-agent: *\nDisallow: /\n", {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    }));
  }
  // The target is fixed to this Pages project, never an arbitrary URL supplied
  // by a visitor. Do not forward browser credentials to the upstream host.
  const headers = new Headers(request.headers);
  for (const key of ["Host", "Cookie", "Authorization", "Proxy-Authorization"]) {
    headers.delete(key);
  }
  let response;
  try {
    response = await fetchOrigin(new Request(target, {
      method: request.method, headers, redirect: "manual",
    }));
  } catch {
    return noindex(new Response("Preview origin unavailable", { status: 502 }));
  }
  const location = response.headers.get("Location");
  if (location) {
    const destination = new URL(location, target);
    if (destination.origin === target.origin) {
      destination.host = url.host;
      destination.protocol = url.protocol;
      const redirected = new Headers(response.headers);
      redirected.set("Location", destination.href);
      response = new Response(response.body, {
        status: response.status, headers: redirected,
      });
    }
  }
  return noindex(response, target.hostname.split(".")[0]);
}

export default { fetch: (request, env) => routePreview(request, env) };
