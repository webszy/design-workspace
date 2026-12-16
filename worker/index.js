import { prdContentDisposition } from "../scripts/prd-http.mjs";

function responseHeaders(source, cacheable = false) {
  const headers = new Headers(source);
  headers.set("X-Robots-Tag", "noindex, nofollow, noarchive, nosnippet");
  headers.set("Referrer-Policy", "no-referrer");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Cache-Control", cacheable ? "public, max-age=0, must-revalidate" : "private, no-store");
  if (!cacheable) headers.set("CDN-Cache-Control", "no-store");
  return headers;
}

export async function handleRequest(request, env) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response(null, { status: 405, headers: responseHeaders({ Allow: "GET, HEAD" }) });
  }

  // ASSETS is bound only to the published dist/ tree.
  const url = new URL(request.url);
  let asset;
  try {
    asset = await env.ASSETS.fetch(request);
  } catch {
    return new Response(null, { status: 503, headers: responseHeaders() });
  }
  const location = asset.headers.get("Location");
  if (location && URL.parse(location, url)?.origin !== url.origin) {
    return new Response(null, { status: 404, headers: responseHeaders() });
  }

  const disposition = prdContentDisposition(url.pathname);
  const cacheable = (asset.ok || asset.status === 304) && !disposition &&
    /\.(?:css|m?js|apng|avif|bmp|gif|ico|jpe?g|png|svg|webp|woff2?|otf|ttf|eot|mp[34]|m4a|webm|ogg|wav|webmanifest)$/i.test(url.pathname) &&
    !/text\/html/i.test(asset.headers.get("Content-Type") || "");
  const headers = responseHeaders(asset.headers, cacheable);
  if (disposition && asset.ok) headers.set("Content-Disposition", disposition);
  return new Response(request.method === "HEAD" ? null : asset.body, {
    status: asset.status, statusText: asset.statusText, headers,
  });
}
