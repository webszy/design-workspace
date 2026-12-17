import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { once } from "node:events";
import { Duplex } from "node:stream";
import { mkdir, mkdtemp, readFile, realpath, readdir, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { pathToFileURL } from "node:url";
import { root } from "../projects.mjs";
import { buildPortalFixture } from "./portal-fixture.mjs";

const text = file => readFile(file, "utf8");
const readJson = async file => JSON.parse(await text(file));
const absent = file => assert.rejects(readFile(file), { code: "ENOENT" });

// Drive Node's HTTP parser in memory, including the actual serve-static middleware.
// Browser tests exercise the TCP listener separately.
async function localRequest(server, route, method = "GET", status = 200, headers = "") {
  const chunks = [];
  const stream = new Duplex({
    read() {},
    write(chunk, encoding, done) { chunks.push(chunk); done(); },
  });
  const finished = once(stream, "finish");
  server.emit("connection", stream);
  stream.push(`${method} ${route} HTTP/1.1\r\nHost: 127.0.0.1\r\n${headers}Connection: close\r\nContent-Length: 0\r\n\r\n`);
  await finished;
  stream.destroy();
  const response = Buffer.concat(chunks).toString("utf8");
  assert.ok(response.startsWith(`HTTP/1.1 ${status} `), route);
  return response;
}

test("default commands and runtime modules stay free of integration dependencies and cycles", async () => {
  const pkg = await readJson(path.join(root, "package.json"));
  const specific = /integrations\/|open[-_ ]?design(?!portal)|\bOD_(BIN|DAEMON|SIDECAR)|\brun sync\b/i;
  for (const deps of [pkg.dependencies, pkg.devDependencies, pkg.optionalDependencies]) {
    for (const name of Object.keys(deps || {})) assert.doesNotMatch(name, specific);
  }
  for (const [name, cmd] of Object.entries(pkg.scripts)) {
    assert.notEqual(name, "sync");
    assert.doesNotMatch(name, specific);
    assert.doesNotMatch(cmd, specific, name);
  }
  const modules = new Map();
  for (const dir of ["scripts", "portal", "portal/src", "components/html-canvas"]) {
    for (const file of await readdir(path.join(root, dir), { recursive: dir === "portal/src" })) {
      if (!/\.(?:m?js|ts|vue)$/.test(file)) continue;
      const id = dir + "/" + file;
      const source = await text(path.join(root, id));
      assert.doesNotMatch(source, specific, id);
      const edges = [];
      for (const [, rel] of source.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)["'](\.[^"']+)["']/g)) {
        if (/\.css$/.test(rel)) continue;
        const target = path.posix.join(path.posix.dirname(id), rel);
        edges.push(path.posix.extname(target) ? target : target + ".ts");
      }
      modules.set(id, edges);
    }
  }
  const done = new Set();
  function visit(id, parents = []) {
    if (done.has(id)) return;
    assert.ok(!parents.includes(id), [...parents, id].join(" -> "));
    assert.ok(modules.has(id), "Unexpected local dependency " + id);
    for (const child of modules.get(id)) visit(child, [...parents, id]);
    done.add(id);
  }
  for (const id of modules.keys()) visit(id);
});

test("a workspace without adapters can create, edit, build and deliver both local and legacy files", async t => {
  const dir = await realpath(await mkdtemp(path.join(tmpdir(), "portal-independent-")));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const dist = await buildPortalFixture(dir, "native");
  const app = path.join(dir, "projects/native");
  const legacy = path.join(dir, "projects/canvas-qa");
  const execute = (name, ...args) => spawnSync(process.execPath, ["scripts/" + name + ".mjs", ...args], {
    cwd: dir, encoding: "utf8", timeout: 10000, env: { HOME: dir, PATH: path.dirname(process.execPath) },
  });
  await absent(path.join(dir, "scripts/integrations/opendesign/cli.mjs"));
  assert.deepEqual(await readJson(path.join(app, "project.json")), { slug: "native", name: "Native", desc: "" });
  for (const file of ["README.md", "AGENTS.md"]) {
    assert.doesNotMatch(await text(path.join(app, file)), /OpenDesign\b|run sync|\{\{APP_/);
  }
  const html = '<!doctype html><link rel="stylesheet" href="../assets/page.css"><main>Edited locally</main>';
  await writeFile(path.join(app, "preview/screens/home.html"), html);
  const components = "assets/components/v/1";
  const tokens = path.join(app, "preview", components, "tokens.css");
  const originalTokens = await text(tokens);
  const editedTokens = originalTokens + "\n:root { --odp-primary: purple; }\n";
  await writeFile(tokens, editedTokens);
  await writeFile(path.join(app, "preview", components, "unused.js"), "export const privateExample = true;");
  const metadata = JSON.stringify({ slug: "canvas-qa", openDesignProjectId: "old-id", custom: "keep" });
  await writeFile(path.join(legacy, "project.json"), metadata);
  await writeFile(path.join(legacy, "preview/screens/private.artifact.json"), "{}");
  await writeFile(path.join(legacy, "preview/.env"), "private");
  await writeFile(path.join(legacy, "prd/v1.0/styles.css"), "body { color: navy; }");
  await writeFile(path.join(legacy, "prd/v1.0/产品需求.md"), "# Brief");
  const original = '<!doctype html><img src="http://localhost:5000/nonportable.png">';
  await writeFile(path.join(legacy, "preview/screens/home.html"), original);
  const output = path.join(legacy, "preview/synced");
  await mkdir(path.join(output, "preview/screens"), { recursive: true });
  await writeFile(path.join(output, "preview/screens/home.html"), "<!doctype html><main>Snapshot</main>");
  await writeFile(path.join(output, ".opendesignportal-sync.json"), JSON.stringify({version: 1, generated: ["preview/screens/home.html"]}));
  for (const slug of ["native", "canvas-qa"]) {
    const created = execute("create-project", slug);
    assert.equal(created.status, 0, created.stderr);
  }
  const built = execute("build");
  assert.equal(built.status, 0, built.stderr);
  assert.equal(await text(path.join(legacy, "project.json")), metadata);
  assert.equal(await text(path.join(legacy, "preview/screens/home.html")), original);
  assert.match(await text(path.join(dist, "canvas-qa/screens/home.html")), /synced\/preview\/screens\/home.html/);
  await absent(path.join(dist, "canvas-qa/screens/private.artifact.json"));
  await absent(path.join(dist, "canvas-qa/project.json"));
  await absent(path.join(dist, "canvas-qa/.env"));
  await absent(path.join(dist, "_headers"));
  assert.equal(await text(path.join(dist, "robots.txt")), "User-agent: *\nDisallow: /\n");
  const viewer = await text(path.join(dist, "native/index.html"));
  const catalog = JSON.parse(viewer.match(/id="opendesignportal-catalog"[^>]*>(.*?)<\/script>/s)[1]);
  for (const [kind, count] of Object.entries({screens: 4, components: 5, prototypes: 1, prd: 2})) {
    assert.equal(catalog[kind].length, count);
  }
  assert.equal(catalog.prototype, "prototypes/index.html");
  assert.deepEqual(catalog.prdVersions.map(ver => ver.id), ["v1.1", "v1.0"]);

  await t.test("workspace icons resolve from the homepage, project viewer and web manifest", async () => {
    const home = await text(path.join(dist, "index.html"));
    for (const [html, prefix] of [[home, "./"], [viewer, "../"]]) {
      assert.ok(html.includes(`rel="icon" href="${prefix}favicon.ico"`));
      assert.ok(html.includes(`rel="icon" href="${prefix}assets/design-workspace-icon.svg"`));
      assert.ok(html.includes(`rel="apple-touch-icon" href="${prefix}assets/apple-touch-icon.png"`));
      assert.ok(html.includes(`rel="manifest" href="${prefix}assets/portal.webmanifest"`));
    }
    const assets = path.join(dist, "assets");
    const { icons } = await readJson(path.join(assets, "portal.webmanifest"));
    assert.ok(icons.some(icon => icon.src === "design-workspace-icon.svg" && icon.sizes === "any"));
    assert.match(await text(path.join(assets, "design-workspace-icon.svg")), /<svg\b/);
    for (const size of [192, 512]) {
      assert.ok(icons.some(icon => icon.src === `app-icon-${size}.png` && icon.sizes === `${size}x${size}`));
    }
    for (const [file, size] of [["apple-touch-icon.png", 180], ["app-icon-192.png", 192], ["app-icon-512.png", 512]]) {
      const png = await readFile(path.join(assets, file));
      assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [size, size], file);
    }
    const ico = await readFile(path.join(dist, "favicon.ico"));
    const widths = Array.from({ length: ico.readUInt16LE(4) }, (_, i) => ico[6 + i * 16]);
    assert.deepEqual(widths.sort((a, b) => a - b), [16, 32, 48]);
  });

  await t.test("each scaffold owns its components and built previews include runtime files without project metadata", async () => {
    assert.equal(await text(tokens), editedTokens);
    assert.equal(await text(path.join(dist, "native", components, "tokens.css")), editedTokens);
    assert.equal(await text(path.join(dist, "canvas-qa", components, "tokens.css")), originalTokens);
    const previews = catalog.components.filter(item => item.componentVersion === "1");
    assert.deepEqual(previews.map(item => item.label), ["Icon", "Button", "Dialog", "TabBar"]);
    assert.equal(catalog.screens.find(item => item.file === "screens/home.html").componentVersion, undefined);
    assert.equal(catalog.screens.find(item => item.file === "screens/home_v2.html").componentVersion, "1");
    const files = ["index.js", "styles.css", "tokens.css", "icon/paths.js"];
    for (const name of ["icon", "button", "dialog", "tabbar"]) {
      files.push(`${name}/index.js`, `${name}/styles.css`);
      const doc = path.join(components, name, "README.md");
      assert.match(await text(path.join(app, "preview", doc)), /Accessibility|accessibility/);
      await absent(path.join(dist, "native", doc));
    }
    for (const file of files) {
      const source = await text(path.join(app, "preview", components, file));
      assert.doesNotMatch(source, /https?:\/\/(?!www\.w3\.org\/2000\/svg)|OpenDesign\b|import\s+.*from\s+["'][^.]/i);
      assert.equal(await text(path.join(dist, "native", components, file)), source);
    }
    assert.ok(!catalog.screens.some(item => item.file.startsWith("components/")));
  });

  const { server } = await import(pathToFileURL(path.join(dir, "scripts/dev.mjs")));
  await t.test("static HTTP serves the generated pages and rejects writes", async () => {
    for (const route of ["/", "/native/", "/native/screens/home.html", "/native/assets/page.css",
      "/native/screens/first.html", "/native/components/v/1/button.html", "/native/components/v/1/preview.js",
      `/native/${components}/button/index.js`, `/native/${components}/unused.js`, `/canvas-qa/${components}/index.js`,
      "/native/components/button.html", "/native/components/v/1/dialog.html", `/native/${components}/icon/paths.js`,
      `/native/${components}/tokens.css`, "/native/prototypes/index.html", "/native/prd/v1.1/index.html",
      "/canvas-qa/marketing/ads/listing.html", "/canvas-qa/synced/preview/screens/home.html"]) {
      const expected = await text(path.join(dist, route, route.endsWith("/") ? "index.html" : ""));
      assert.ok((await localRequest(server, route)).endsWith(expected), route);
    }
    for (const route of ["/__portal/login", "/__portal/logout", "/__portal/share", "/projects", "/upload", "/admin", "/native/screens/home.html"]) {
      for (const method of ["POST", "PUT", "PATCH", "DELETE"]) {
        assert.match(await localRequest(server, route, method, 405), /Allow: GET, HEAD/i);
      }
    }
  });

  await t.test("anonymous GET and HEAD serve directory indexes and explicit or extensionless HTML", async () => {
    for (const route of ["/", "/native/", "/native/screens/home", "/native/screens/home.html", "/native/prd/v1.1/"]) {
      for (const method of ["GET", "HEAD"]) {
        const response = await localRequest(server, route, method);
        assert.match(response, /Content-Type: text\/html/i);
        assert.match(response, /ETag:/i);
        assert.doesNotMatch(response, /^(Set-Cookie|Location|Content-Disposition):/im);
        assert.match(response, /Cache-Control: private, no-store/i);
        assert.match(response, /CDN-Cache-Control: no-store/i);
        assert.match(response, /X-Content-Type-Options: nosniff/i);
        assert.match(response, /Referrer-Policy: no-referrer/i);
        assert.match(response, /X-Robots-Tag: noindex, nofollow, noarchive, nosnippet/i);
        if (method === "HEAD") assert.ok(response.endsWith("\r\n\r\n"));
        else if (route.includes("/screens/")) assert.ok(response.endsWith(html));
      }
    }
    assert.match(await localRequest(server, "/native?q=a", "GET", 301), /Location: \/native\/\?q=a\r/i);
    for (const route of ["//other.test/", "http://other.test/native", "/%ZZ"]) {
      assert.doesNotMatch(await localRequest(server, route, "GET", 400), /Location:/i);
    }
  });

  await t.test("static assets revalidate while errors and PRD downloads stay uncached", async () => {
    const css = await localRequest(server, "/native/assets/page.css");
    assert.match(css, /Content-Type: text\/css/i);
    assert.match(css, /must-revalidate/i);
    const etag = css.match(/ETag: (.+)/i)[1];
    assert.match(await localRequest(server, "/native/assets/page.css", "GET", 304, `If-None-Match: ${etag}\r\n`), /must-revalidate/i);
    const entry = viewer.match(/src="\.\.\/(assets\/[^"]+\.js)"/)[1];
    assert.match(await localRequest(server, "/" + entry), /Content-Type: (application|text)\/javascript/i);
    for (const route of ["/native/project.json", "/.env", "/package.json", "/__portal/login", "/missing.css", "/native/prd/missing.pdf"]) {
      const error = await localRequest(server, route, "GET", 404);
      assert.match(error, /private, no-store/i);
      assert.doesNotMatch(error, /Content-Disposition|Set-Cookie/i);
    }
    await localRequest(server, "/%2e%2e/package.json", "GET", 403);
  });

  await t.test("PRD documents download with their original filenames while styles remain inline", async () => {
    const styles = await localRequest(server, "/canvas-qa/prd/v1.0/styles.css");
    assert.match(styles, /Content-Type: text\/css/i);
    assert.doesNotMatch(styles, /Content-Disposition/i);
    const filename = encodeURIComponent("产品需求.md");
    const brief = await localRequest(server, "/canvas-qa/prd/v1.0/" + filename, "HEAD");
    assert.ok(brief.includes("filename*=UTF-8''" + filename));
    assert.ok(brief.endsWith("\r\n\r\n"));
    const download = await localRequest(server, "/canvas-qa/prd/v1.0/acceptance.txt");
    assert.match(download, /Content-Disposition: attachment; filename="acceptance.txt"/i);
    assert.match(download, /private, no-store/i);
    assert.ok(download.endsWith("Canvas QA attachment\n"));
  });

  await t.test("build refuses extra arguments without replacing output and preview requires a safe dist", async () => {
    const { scripts } = await readJson(path.join(dir, "package.json"));
    assert.equal(scripts.publish, undefined);
    assert.equal(scripts.deploy, undefined);
    assert.equal(scripts.preview, "node scripts/dev.mjs");
    await writeFile(path.join(app, "preview/screens/home.html"), "unbuilt edit");
    for (const args of [["--deploy"], ["--deploy", "--help"], ["--all"]]) {
      const result = execute("build", ...args);
      assert.equal(result.status, 1);
      assert.match(result.stderr, /npm run build/);
      assert.equal(await text(path.join(dist, "native/screens/home.html")), html);
    }
    await symlink(app, path.join(dist, "outside"), "junction");
    assert.match(execute("dev").stderr, /符号链接/);
    await rm(dist, { recursive: true });
    const missing = execute("dev");
    assert.equal(missing.status, 1);
    assert.match(missing.stderr, /npm run build/);
  });
});
