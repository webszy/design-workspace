import assert from "node:assert/strict";
import test from "node:test";
import worker from "../../worker/entry.js";

const origin = "https://portal.test";
const send = (path, fetch, method = "GET") =>
  worker.fetch(new Request(origin + path, { method }), { ASSETS: { fetch } });

test("public GET and HEAD preserve page headers and do not create browser state", async () => {
  for (const method of ["GET", "HEAD"]) {
    for (const path of ["/", "/demo/", "/demo/screens/login.html", "/demo/prd/v1.0/"]) {
      const response = await send(path, request => {
        assert.equal(request.url, origin + path);
        assert.equal(request.method, method);
        return new Response("preview", { headers: { "Content-Type": "text/html", ETag: '"example"' } });
      }, method);
      assert.equal(response.status, 200);
      assert.equal(await response.text(), method === "GET" ? "preview" : "");
      assert.equal(response.headers.get("Content-Type"), "text/html");
      assert.equal(response.headers.get("ETag"), '"example"');
      assert.equal(response.headers.get("Location"), null);
      assert.equal(response.headers.get("Set-Cookie"), null);
      assert.equal(response.headers.get("Vary"), null);
      assert.match(response.headers.get("Cache-Control"), /no-store/);
      assert.equal(response.headers.get("CDN-Cache-Control"), "no-store");
      assert.equal(response.headers.get("X-Content-Type-Options"), "nosniff");
      assert.equal(response.headers.get("Referrer-Policy"), "no-referrer");
      assert.match(response.headers.get("X-Robots-Tag"), /noindex/);
    }
  }
});

test("no write or former API request reaches the asset binding", async () => {
  let calls = 0;
  for (const path of ["/", "/demo/screens/home.html", "/__portal/login", "/__portal/logout", "/__portal/share", "/projects", "/upload", "/admin"]) {
    for (const method of ["POST", "PUT", "PATCH", "DELETE"]) {
      const response = await send(path, () => { calls++; }, method);
      assert.equal(response.status, 405);
      assert.equal(response.headers.get("Allow"), "GET, HEAD");
      assert.equal(response.headers.get("Set-Cookie"), null);
      assert.equal(response.headers.get("Location"), null);
    }
  }
  assert.equal(calls, 0);
});

test("assets revalidate, errors stay uncached and missing bindings return 503", async () => {
  for (const status of [200, 304, 404]) {
    const result = await send("/demo/assets/sample.css", () =>
      new Response(null, { status, headers: { "Content-Type": "text/css" } }));
    assert.equal(result.status, status);
    assert.match(result.headers.get("Cache-Control"), status === 404 ? /no-store/ : /must-revalidate/);
  }
  for (const fetch of [undefined, () => { throw new Error("private details"); }]) {
    const response = await send("/", fetch);
    assert.equal(response.status, 503);
    assert.equal(await response.text(), "");
  }
});

test("asset redirects stay on the same origin and preserve canonical paths", async () => {
  const url = "/demo/screens/Home%20%23%E9%A1%B5";
  const read = location => send(url + ".html", () => new Response(null, {status: 307, headers: { location }}));
  const canonical = await read(url);
  assert.equal(canonical.status, 307);
  assert.equal(canonical.headers.get("Location"), url);
  for (const other of ["//other.test/path", "https://other.test/", "https://["]) {
    const response = await read(other);
    assert.equal(response.status, 404);
    assert.equal(response.headers.get("Location"), null);
  }
});
