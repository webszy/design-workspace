import { once } from "node:events";
import { createServer, STATUS_CODES } from "node:http";
import { lstat, readdir, realpath } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import serveStatic from "serve-static";
import { prdContentDisposition } from "./prd-http.mjs";

const host = "127.0.0.1";
const dist = fileURLToPath(new URL("../dist", import.meta.url));
const revalidate = /\.(?:css|m?js|apng|avif|bmp|gif|ico|jpe?g|png|svg|webp|woff2?|otf|ttf|eot|mp[34]|m4a|webm|ogg|wav|webmanifest)$/i;

function noStore(response) {
  response.setHeader("Cache-Control", "private, no-store");
  response.setHeader("CDN-Cache-Control", "no-store");
}

export function localHeaders(request, response) {
  response.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive, nosnippet");
  response.setHeader("Referrer-Policy", "no-referrer");
  response.setHeader("X-Content-Type-Options", "nosniff");
  noStore(response);
  // Accept only local paths, including when constructing directory redirects.
  if (!request.url?.startsWith("/") || request.url.startsWith("//") || request.url.includes("\\")) {
    response.writeHead(400);
    response.end(STATUS_CODES[400]);
    return false;
  }
  return true;
}

export function staticHandler(dist) {
  const serve = serveStatic(dist, {
    extensions: ["html", "htm"],
    fallthrough: false,
    setHeaders(response, file) {
      // Use the resolved file so directory indexes and extension aliases agree.
      const pathname = "/" + path.relative(dist, file).split(path.sep).map(encodeURIComponent).join("/");
      const disposition = prdContentDisposition(pathname);
      if (disposition) response.setHeader("Content-Disposition", disposition);
      else if (revalidate.test(file)) {
        response.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
        response.removeHeader("CDN-Cache-Control");
      }
    },
  });

  return (request, response) => {
    serve(request, response, error => {
      if (response.headersSent) {
        response.destroy();
        return;
      }
      const status = error?.statusCode ?? 500;
      noStore(response);
      response.removeHeader("Content-Disposition");
      response.setHeader("Content-Type", "text/plain; charset=utf-8");
      response.writeHead(status, error?.headers);
      response.end(STATUS_CODES[status]);
    });
  };
}

const serve = staticHandler(dist);
export const server = createServer((request, response) => {
  if (localHeaders(request, response)) serve(request, response);
});

async function listen(port) {
  server.listen(port, host);
  await once(server, "listening");
}

if (import.meta.main ?? (process.argv[1] && pathToFileURL(await realpath(process.argv[1])).href === import.meta.url)) {
  const { values } = parseArgs({ options: { port: { type: "string", short: "p" } } });
  try {
    if (!(await lstat(dist)).isDirectory() || !(await lstat(path.join(dist, "index.html"))).isFile()) {
      throw new Error("缺少静态站点入口");
    }
    const entries = await readdir(dist, { recursive: true, withFileTypes: true });
    if (entries.some(entry => !entry.isFile() && !entry.isDirectory())) {
      throw new Error("含有符号链接或特殊文件");
    }
  } catch (error) {
    console.error(`无法预览 dist/（${error.message}）。请先运行 npm run build。`);
    process.exit(1);
  }
  const requestedPort = values.port ?? process.env.PORT;
  try {
    await listen(Number(requestedPort ?? 8787));
  } catch (error) {
    if (error.code !== "EADDRINUSE" || requestedPort !== undefined) throw error;
    await listen(0);
  }
  console.log(`本地预览 http://${host}:${server.address().port}/`);
}
