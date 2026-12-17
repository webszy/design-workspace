import { fork } from "node:child_process";
import { once } from "node:events";
import { rmSync, watch } from "node:fs";
import { mkdir, mkdtemp, realpath, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { createServer } from "vite";
import { localHeaders, staticHandler } from "./dev.mjs";
import { root } from "./projects.mjs";

const { values } = parseArgs({ options: { port: { type: "string", short: "p" } } });
const port = values.port ?? process.env.PORT;
const host = "127.0.0.1";
const base = "/__vite/";
// Vite's client imports exactly this one internal module by absolute URL.
const envFile = fileURLToPath(new URL("./dist/client/env.mjs", import.meta.resolve("vite/package.json")));
const envURL = "@fs/" + envFile.split(path.sep).join("/").replace(/^\//, "");
const temp = await realpath(await mkdtemp(path.join(tmpdir(), "design-preview-")));
// Vite can call process.exit() on SIGTERM before our async shutdown resumes.
// Only this process owns this directory. Finish cleanup synchronously on exit.
process.once("exit", () => rmSync(temp, { recursive: true, force: true }));
let directory;
let serve;

async function rebuild() {
  const next = await mkdtemp(path.join(temp, "site-"));
  const child = fork(new URL("./dev-snapshot.mjs", import.meta.url), [], { cwd: next });
  const [code] = await once(child, "exit");
  if (code !== 0) {
    await rm(next, { recursive: true, force: true });
    throw new Error("预览生成失败，请修复上方错误后保存。");
  }
  const previous = directory;
  serve = staticHandler(next);
  directory = next;
  if (previous) await rm(previous, { recursive: true, force: true });
}

// Only the portal module graph goes through Vite. Project HTML, JS, PRDs and
// assets use the same filtering and HTTP semantics as static preview.
function route(request, response, next) {
  if (!localHeaders(request, response)) return;
  if (!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(request.headers.host || "")) {
    return response.writeHead(403).end();
  }
  if (request.method !== "GET" && request.method !== "HEAD") {
    return response.writeHead(405, { Allow: "GET, HEAD" }).end();
  }
  if (!request.url.startsWith(base)) return serve(request, response);
  const file = request.url.slice(base.length).split("?")[0];
  const module = /^(?:src\/[\w/-]+\.(?:vue|ts|css)|(?:screen-label|screen-prompt|component-frame)\.js|@vite\/(?:client|env)|@id\/__x00__plugin-vue:export-helper|node_modules\/\.vite\/deps\/[\w.-]+\.js(?:\.map)?)$/;
  if (file !== envURL && !module.test(file)) return response.writeHead(404).end();
  next();
}

let server, timer, running, dirty, closing;
const watchers = [];
function refresh() {
  clearTimeout(timer);
  timer = setTimeout(async () => {
    if (running) { dirty = true; return; }
    do {
      dirty = false;
      running = rebuild();
      try {
        await running;
        server.ws.send({ type: "full-reload" });
      } catch (error) {
        console.error(error.message);
      } finally {
        running = null;
      }
    } while (dirty && !closing);
  }, 120);
}

async function close() {
  if (closing) return;
  closing = true;
  for (const watcher of watchers) watcher.close();
  clearTimeout(timer);
  await running?.catch(() => {});
  await server?.close();
}

try {
  await rebuild();
  await mkdir(path.join(root, "projects"), {recursive:true});
  server = await createServer({
    base,
    cacheDir: "node_modules/.vite",
    plugins: [{ name: "workspace-files", configureServer(vite) { vite.middlewares.use(route); } }],
    optimizeDeps: { include: ["vue", "marked"] },
    server: {
      host, port: Number(port ?? 8787), strictPort: port !== undefined,
      cors: false, fs: { strict: true, allow: [path.join(root, "portal")] },
    },
  });
  for (const dir of ["projects", "portal/assets", "components/html-canvas"]) {
    watchers.push(watch(path.join(root, dir), { recursive: true }, refresh));
  }
  watchers.push(watch(path.join(root, "portal/index.html"), refresh));
  await server.listen();
  console.log(`Vite · Design Workspace http://${host}:${server.httpServer.address().port}/`);
  // npm may forward a signal already delivered to the foreground group.
  process.on("SIGINT", close);
  process.on("SIGTERM", close);
} catch (error) {
  await close();
  throw error;
}
