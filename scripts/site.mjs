import { open, cp, readdir, lstat, mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { storePoster, buildCatalog, buildPrdEntries, buildPrdVersions, missingPageConfig, normalizeSpecified, parsePageConfig, pickPrdEntry } from "./catalog.mjs";
import { copyPrdFiles, listPrdFiles, readPrdVersionMetas } from "./prd.mjs";
import { assertUniqueSlugs, entryAt, assertApp, listProjectSlugs, projectPath, readProjectConfig, root } from "./projects.mjs";
import { componentVersion, encodePath, hasReferences, isHtml, localFile, manifestName, publicPath, references, resolveRef, walkFiles } from "./preview-files.mjs";

const iconCandidates = ["icon.svg", "icon.png", "icon.webp", "icon.jpg", "icon.jpeg", "app-icon.svg", "app-icon.png"];
function posix(value) {
  return value.split(path.sep).join("/");
}

function readTag(html, pattern) {
  return html.match(pattern)?.[1]?.trim() ?? "";
}

function readMeta(html, name) {
  return readTag(html, new RegExp(`<meta\\s+name=["']${name}["']\\s+content=["']([^"']*)["']`, "i"))
    || readTag(html, new RegExp(`<meta\\s+content=["']([^"']*)["']\\s+name=["']${name}["']`, "i"));
}

function readJsonScript(html, id) {
  const pattern = new RegExp(`<script\\b[^>]*\\bid=["']${id}["'][^>]*>([\\s\\S]*?)</script>`, "i");
  return html.match(pattern)?.[1]?.trim() ?? "";
}

async function readdirAssets(preview) {
  const folder = path.join(preview, "assets");
  if (!(await entryAt(folder))?.isDirectory()) return [];
  return (await readdir(folder, { withFileTypes: true })).filter(file => file.isFile()).map(file => file.name).sort();
}

async function discoverProjects() {
  const projects = [];
  for (const slug of await listProjectSlugs()) {
    const directory = projectPath(slug);
    await assertApp(directory);
    const preview = path.join(directory, "preview");
    const indexPath = path.join(preview, "index.html");
    const html = await readFile(indexPath, "utf8");
    const title = readTag(html, /<title>([^<]*)<\/title>/i);
    const description = readMeta(html, "description");
    const fields = await readProjectConfig(directory, slug, description);
    const defaultPreview = readTag(html, /<meta\s+name=["']opendesignportal-default["']\s+content=["']([^"']*)["']/i)
      || readTag(html, /<meta\s+content=["']([^"']*)["']\s+name=["']opendesignportal-default["']/i);
    let pageConfig = parsePageConfig(readJsonScript(html, "opendesignportal-pages"));
    const screensPath = path.join(directory, "screens.config.js");
    const screensEntry = await entryAt(screensPath);
    if (screensEntry) {
      if (!screensEntry.isFile()) throw new Error(`无效的 Screens 配置文件：${screensPath}`);
      const { default: screens } = await import(pathToFileURL(screensPath).href);
      if (!Array.isArray(screens)) throw new Error(`Screens 配置须默认导出数组：${screensPath}`);
      pageConfig = { ...pageConfig, screens };
    }
    const prototypeMeta = readMeta(html, "opendesignportal-prototype");
    if (prototypeMeta) {
      if (!pageConfig || typeof pageConfig !== "object" || Array.isArray(pageConfig)) pageConfig = {};
      if (typeof pageConfig.prototype !== "string") pageConfig.prototype = prototypeMeta;
    }
    let icon = null;
    for (const candidate of iconCandidates) {
      try {
        await stat(path.join(preview, "assets", candidate));
        icon = `${slug}/assets/${candidate}`;
        break;
      } catch (error) {
        if (error.code !== "ENOENT") throw error;
      }
    }
    const cover = (await readdirAssets(preview)).find(file => /^cover\.(png|webp|jpe?g|avif)$/i.test(file));
    projects.push({
      cover: cover ? `${slug}/assets/${cover}` : null,
      slug: fields.slug,
      name: title || slug,
      displayName: fields.name,
      description,
      desc: fields.desc,
      icon,
      href: `${slug}/`,
      preview,
      defaultPreview,
      pageConfig,
    });
  }
  assertUniqueSlugs(projects);
  return projects;
}

async function pngSize(file) {
  const handle = await open(file, "r");
  try {
    const header = Buffer.alloc(24);
    await handle.read(header, 0, header.length, 0);
    const width = header.readUInt32BE(16);
    const height = header.readUInt32BE(20);
    if (header.toString("hex", 0, 8) !== "89504e470d0a1a0a" ||
        header.toString("ascii", 12, 16) !== "IHDR" || !width || !height) {
      throw new Error(`无效的 PNG 图片：${file}`);
    }
    return { width, height };
  } finally {
    await handle.close();
  }
}

async function catalogFor(preview, generated, specified, pageConfig) {
  const records = [];
  for (const file of await walkFiles(preview)) {
    const rel = posix(path.relative(preview, file));
    if (rel === "index.html") continue;
    const synced = rel.startsWith("synced/");
    const source = synced ? rel.slice("synced/".length) : "preview/" + rel;
    if (generated && (synced ? !generated.has(source) : generated.has(source))) continue;
    const name = source.replace(/^preview\//, "");
    let title = "";
    let page = null;
    if (isHtml(name)) {
      let html;
      try {
        html = await readFile(file, "utf8");
        title = readTag(html, /<title>([^<]*)<\/title>/i);
        page = {
          label: readMeta(html, "opendesignportal-label"),
          section: readMeta(html, "opendesignportal-group"),
          device: readMeta(html, "opendesignportal-device"),
          order: readMeta(html, "opendesignportal-order"),
        };
      } catch {
        title = "";
      }
      if (page) page.componentVersion = componentVersion(rel, html);
    }
    const shot = storePoster(rel);
    const poster = shot ? { ...shot, ...await pngSize(file) } : null;
    records.push({ name, file: rel, title, page, poster });
  }
  return buildCatalog(records, specified, pageConfig);
}

function escapeHtml(value) {
  return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function renderShell(template, project) {
  const prefix = project ? "../" : "./";
  const links = [
    '<link rel="icon" href="./favicon.ico" sizes="16x16 32x32 48x48">',
    '<link rel="icon" href="./assets/design-workspace-icon.svg" type="image/svg+xml" sizes="any">',
    '<link rel="apple-touch-icon" href="./assets/apple-touch-icon.png" sizes="180x180">',
    '<link rel="manifest" href="./assets/portal.webmanifest">',
  ];
  if (project) links.push('<link rel="stylesheet" href="./html-canvas/styles.css">');
  // Only rewrite shell links. Catalog URLs stay relative to the project directory.
  const page = template.replace("<!-- workspace-assets -->", links.join("\n  "))
    .replace(/(src|href)="\.\//g, '$1="' + prefix);

  const fields = {
    "{{APP_TITLE}}": project ? project.name + " · Design Workspace" : "Design Workspace",
    "{{APP_DESCRIPTION}}": project?.description || "Design Workspace — Clone. Design. Share. Early Preview.",
    "{{APP_DEFAULT}}": project?.defaultPreview,
    "{{APP_PROJECT_NAME}}": project?.displayName,
  };
  return page.replace(/{{APP_\w+}}/g, token => {
    if (!Object.hasOwn(fields, token)) throw new Error("未知的工作台模板字段 " + token);
    return escapeHtml(fields[token]);
  });
}

function injectJson(html, id, data) {
  const pattern = new RegExp(`(<script id="${id}" type="application/json">)[\\s\\S]*?(</script>)`);
  if (!pattern.test(html)) throw new Error(`找不到 #${id}`);
  const json = JSON.stringify(data).replaceAll("<", "\\u003c");
  return html.replace(pattern, (_, before, after) => before + json + after);
}

async function copyFiltered(source, destination) {
  await cp(source, destination, {
    recursive: true,
    async filter(item) {
      if (!publicPath(path.basename(item))) return false;
      if ((await lstat(item)).isSymbolicLink()) throw new Error(`预览目录含有符号链接：${item}`);
      return true;
    },
  });
}

const assetExtension = /\.(?:css|m?js|apng|avif|bmp|gif|ico|jpe?g|png|svg|webp|woff2?|otf|ttf|eot|mp[34]|m4a|webm|ogg|wav|json|lottie|wasm|bin)$/i;

async function checkReferences(dist, development) {
  const pages = (await walkFiles(dist)).filter(isHtml).map(file => posix(path.relative(dist, file))).filter(file => !/^[^/]+\/prd\//.test(file));
  const todo = pages.map(file => [file, file]);
  // The Vue adapter resolves these imports against document.baseURI at runtime.
  for (const entry of ["html-canvas/index.js", "html-canvas/renderer.js"]) todo.push([entry, entry]);
  const seen = new Set(), problems = [];
  for (const [rel, document] of todo) {
    const key = document + "\0" + rel;
    if (seen.has(key)) continue;
    seen.add(key);
    const text = await readFile(path.join(dist, rel), "utf8");
    for (const ref of references(rel, text, document, true)) {
      try {
        if (development && (ref.url === "/__vite/@vite/client" || ref.url === "/__vite/src/main.ts")
          && /^(?:[^/]+\/)?index\.html$/.test(rel)) continue;
        const target = resolveRef(rel, ref);
        if (target.localOnly) throw new Error("引用了本地服务");
        let dest = target.absolute ? target.absolute.replace(/^\//, "") || "index.html" : target.rel;
        if (!dest || (ref.optional && !assetExtension.test(dest))) continue;
        if (dest.endsWith("/")) dest += "index.html";
        const child = await localFile(dist, dest);
        if (!child && ref.optional) continue;
        if (!child) throw new Error("目标不存在");
        if (hasReferences(child)) todo.push([child, isHtml(child) ? child : document]);
      } catch (error) {
        if (!ref.optional) problems.push(`${rel} 引用 ${ref.url}：${error.code === "ENOENT" ? "目标不存在" : error.message}`);
      }
    }
  }
  return { files: new Set(todo.map(([file]) => file)).size, problems };
}

async function describe(project) {
  const original = await readFile(path.join(project.preview, "index.html"), "utf8");
  if (!original.includes('id="opendesignportal-catalog"')) throw new Error(`找不到 #opendesignportal-catalog：${project.slug}`);
  const manifestPath = path.join(project.preview, "synced", manifestName);
  const marker = await entryAt(manifestPath);
  if (marker && !marker.isFile()) throw new Error(`无效的同步清单：${manifestPath}`);
  const generated = marker ? new Set(JSON.parse(await readFile(manifestPath, "utf8")).generated) : null;
  const catalog = await catalogFor(project.preview, generated, project.defaultPreview, project.pageConfig);
  const appDir = path.dirname(project.preview);
  const prdFiles = await listPrdFiles(appDir);
  catalog.prd = buildPrdEntries(prdFiles.map((item) => ({ file: "prd/" + item.rel, size: item.size })));
  catalog.prdVersions = buildPrdVersions(catalog.prd, await readPrdVersionMetas(appDir));
  catalog.prdEntry = pickPrdEntry(catalog.prd, catalog.prdVersions);
  const wanted = normalizeSpecified(project.defaultPreview);
  const resolved = wanted && [...catalog.screens, ...catalog.prototypes].some((item) => item.file === wanted || item.name === wanted || item.file.endsWith("/" + wanted));
  if (wanted && !resolved) console.warn(`警告：${project.slug} 的默认页面不在 Screens 或 Prototypes 中：${project.defaultPreview}`);
  const missing = missingPageConfig(catalog, project.pageConfig);
  if (missing.length) console.warn(`警告：${project.slug} 的页面配置没有对应文件：${missing.join(", ")}`);
  const prototypeSpec = typeof project.pageConfig?.prototype === "string" ? project.pageConfig.prototype.trim() : "";
  if (prototypeSpec && !catalog.prototype) console.warn(`警告：${project.slug} 的原型入口不存在：${prototypeSpec}`);
  return { project, catalog, generated, prdFiles };
}

async function writeProject(dist, shell, index, { project, catalog, generated, prdFiles }) {
  const destination = path.join(dist, project.slug);
  await copyFiltered(project.preview, destination);
  if (project.icon) await stat(path.join(dist, project.icon));
  for (const source of generated || []) {
    if (!publicPath(source) || !isHtml(source) || source === "preview/index.html") throw new Error(`无效的同步路径：${source}`);
    const output = path.join(destination, "synced", source);
    if (!(await stat(output)).isFile()) throw new Error(`缺少同步产物：${source}`);
    if (!source.startsWith("preview/")) continue;
    // Keep legacy URLs working while serving only the generated, portable copy.
    const alias = path.join(destination, source.slice("preview/".length));
    const href = encodePath(posix(path.relative(path.dirname(alias), output))).replaceAll("&", "&amp;").replaceAll("'", "&#39;");
    await mkdir(path.dirname(alias), { recursive: true });
    await writeFile(alias, `<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=${href}"><a href="${href}">打开设计</a>\n`);
  }
  for (const item of catalog.screens) {
    const file = project.slug + "/" + item.file;
    // Extensionless HTML routes must resolve to the same screen as the original URL.
    if (item.kind === "html" && file.endsWith(".html") && !file.endsWith("/index.html") &&
        (await entryAt(path.join(dist, file.slice(0, -5))))?.isFile()) {
      throw new Error(`页面地址与同名静态文件冲突：${file}`);
    }
  }
  await copyPrdFiles(prdFiles, destination);
  const html = injectJson(renderShell(shell, project), "opendesignportal-projects", { projects: index });
  await writeFile(path.join(destination, "index.html"), injectJson(html, "opendesignportal-catalog", catalog));
}

async function portalTemplate(dist, development) {
  if (development) {
    const source = await readFile(path.join(root, "portal/index.html"), "utf8");
    return source.replace('<script type="module" src="./src/main.ts"></script>',
      '<script type="module" src="/__vite/@vite/client"></script>\n  <script type="module" src="/__vite/src/main.ts"></script>');
  }
  const { build } = await import("vite");
  await build({ build: { outDir: dist } });
  return readFile(path.join(dist, "index.html"), "utf8");
}

// The caller owns the destination. Vite never cleans a generated project tree.
export async function assemble(dist, development = false) {
  const projects = await discoverProjects();
  const entries = [];
  for (const project of projects) entries.push(await describe(project));
  if (!development) await rm(dist, { recursive: true, force: true });
  await mkdir(dist, { recursive: true });
  const template = await portalTemplate(dist, development);
  await copyFiltered(path.join(root, "portal/favicon.ico"), path.join(dist, "favicon.ico"));
  const htmlCanvas = path.join(root, "components", "html-canvas");
  await mkdir(path.join(dist, "html-canvas"), { recursive: true });
  for (const file of ["index.js", "renderer.js", "viewport-content.js", "virtualizer.js", "cache-manager.js", "resolution-manager.js", "html-canvas.js", "styles.css"]) {
    await copyFiltered(path.join(htmlCanvas, file), path.join(dist, "html-canvas", file));
  }
  await copyFiltered(path.join(root, "portal", "assets"), path.join(dist, "assets"));
  const index = entries.map(({ project, catalog }) => {
    const { slug, displayName, desc, icon, cover, href } = project;
    const counts = {
      screens: catalog.screenGroups.reduce((total, group) => total + group.files.length, 0),
      components: catalog.components.length,
      prd: catalog.prd.length,
      prototypes: catalog.prototype ? 1 : 0,
    };
    return { slug, name: displayName, desc, icon, cover, href, counts };
  });
  const home = injectJson(renderShell(template), "opendesignportal-projects", { projects: index });
  await writeFile(path.join(dist, "index.html"), home);
  await writeFile(path.join(dist, "robots.txt"), "User-agent: *\nDisallow: /\n");
  for (const entry of entries) await writeProject(dist, template, index, entry);
  const check = await checkReferences(dist, development);
  console.log(`门户项目：${projects.length}`);
  for (const { project, catalog } of entries) {
    const previewKeys = ["screens", "components", "prototypes", "app-store", "google-play", "ads"];
    const count = previewKeys.reduce((sum, key) => sum + (Array.isArray(catalog[key]) ? catalog[key].length : 0), 0);
    const prdCount = Array.isArray(catalog.prd) ? catalog.prd.length : 0;
    console.log(`  ${project.slug}  ${count} 个预览文件，${prdCount} 个 PRD`);
  }
  console.log(`已检查 ${check.files} 个页面和资源文件`);
  if (check.problems.length > 0) {
    for (const problem of check.problems) console.error(`错误：${problem}`);
    throw new Error("构建产物包含无效引用");
  }
  console.log(`构建完成：${dist}`);
}
