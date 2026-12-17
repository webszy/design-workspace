import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { appendFile, mkdtemp, readdir, readFile, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { openBrowser } from "../../components/html-canvas/tests/browser.mjs";
import { buildPortalFixture, withServer } from "./portal-fixture.mjs";

test("Vite HMR, isolated project rebuilds, Markdown and read-only boundaries", { timeout: 60000 }, async suite => {
  const root = await realpath(await mkdtemp(join(tmpdir(), "workspace-vite-")));
  suite.after(() => rm(root, {recursive:true, force:true}));
  const dist = await buildPortalFixture(root, "sample");
  const original = await readFile(join(dist, "index.html"));
  const browser = await openBrowser();
  suite.after(() => browser.close());
  const tempDir = await mkdtemp(join(root, "snapshots-"));
  const previews = async () => (await readdir(tempDir)).filter(name => name.startsWith("design-preview-"));
  let notifyFailure;
  const failed = new Promise(resolve => { notifyFailure = resolve; });
  const diagnostics = [];
  await withServer(root, "develop", async url => {
    assert.equal(new URL(url).hostname, "127.0.0.1");
    assert.equal((await previews()).length, 1);
    const page = await browser.newPage({locale:"en-US"});
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("response", response => {
      if (response.status() >= 400) console.error("Unexpected response", response.status(), response.url());
    });
    for (const path of ["package.json", ".env", "projects/sample/project.json", "scripts/build.mjs",
      "sample/AGENTS.md", "__vite/@fs/" + root + "/package.json", "__vite/__open-in-editor", "__vite/src/../../.env"]) {
      assert.equal((await fetch(url + path)).status, 404, path);
    }
    for (const path of ["", "__vite/src/main.ts", "sample/"]) {
      const response = await fetch(url + path, {method:"POST"});
      assert.equal(response.status, 405);
      assert.equal(response.headers.get("allow"), "GET, HEAD");
    }
    await page.goto(url);
    await page.fill("#query", "sample");
    assert.equal(await page.locator(".portal-card").count(), 1);
    await page.evaluate(() => { window.testPage = true; });
    await appendFile(join(root, "portal/src/styles.css"), "\n:root { --hmr-check: 71px; }\n");
    await page.waitForFunction(() => getComputedStyle(document.documentElement).getPropertyValue("--hmr-check").trim() === "71px");
    const view = join(root, "portal/src/views/ProjectsView.vue");
    await writeFile(view, (await readFile(view, "utf8")).replace('<section class="projects-view"', '<section data-hmr class="projects-view"'));
    await page.locator("section[data-hmr]").waitFor();
    assert.equal(await page.evaluate(() => window.testPage), true);
    assert.equal(await page.inputValue("#query"), "sample");
    execFileSync(process.execPath, ["scripts/create-project.mjs", "new-app"], {cwd:root});
    await page.waitForSelector('.portal-card[href="new-app/"]');
    const save = (file,text) => writeFile(join(root, "projects/new-app", file), text);
    await save("preview/screens/home.html", "<!doctype html><title>Original</title><main>One</main>");
    await save("project.json", JSON.stringify({slug:"new-app",name:"New <b>title</b>",desc:"Search clue"}));
    await save("prd/v1.0/brief.md", "# Brief\n\n| A | B |\n|---|---|\n| 1 | 2 |\n\n<script>window.bad=true</script>\n\n![remote](https://example.invalid/image)\n\n[unsafe](javascript:alert(1))");
    await page.getByText("New <b>title</b>", {exact:true}).first().waitFor();
    await page.fill("#query", "clue");
    await page.click(".portal-card");
    await page.waitForSelector("html-canvas, .fallback-card iframe");
    await save("screens.config.js", 'export default [{file:"screens/home.html",group:"Group A"}]');
    await page.locator(".group-name").getByText("Group A").waitFor();
    await save("screens.config.js", 'export default [{file:"screens/home.html",group:"Group B"}]');
    await save("preview/screens/home.html", "<!doctype html><title>Updated</title><main>Two</main>");
    await page.locator(".group-name").getByText("Group B").waitFor();
    assert.match(await (await fetch(url + "new-app/screens/home.html")).text(), /Two/);
    await page.click("#tab-prd");
    await page.waitForSelector(".markdown table");
    assert.equal(await page.locator(".markdown img, .markdown script, .markdown a").count(), 0);
    assert.equal(await page.evaluate(() => window.bad), undefined);
    await save("prd/v1.0/brief.md", "# Changed");
    await page.getByRole("heading", {name:"Changed"}).waitFor();

    // Exercise an actual project document and its dependencies through the viewer.
    await save("preview/assets/live.css", "body { --revision: one }");
    await save("preview/assets/live.js", 'document.body.dataset.script = "one"');
    await save("preview/prototypes/index.html", `<!doctype html>
      <link rel="stylesheet" href="../assets/live.css">
      <link rel="stylesheet" href="../assets/components/v/1/styles.css">
      <script type="module" src="../assets/components/v/1/index.js"></script>
      <script type="module" src="../assets/live.js"></script>
      <odp-button>Test</odp-button>`);
    await page.locator("#tab-prototypes:not(.is-empty)").waitFor();
    await page.click("#tab-prototypes");
    const prototype = page.frameLocator(".prototype-frame");
    await prototype.locator('body[data-script="one"] odp-button button').waitFor();
    await save("preview/assets/live.css", "body { --revision: two }");
    await page.waitForFunction(() => {
      const body = document.querySelector(".prototype-frame")?.contentDocument?.body;
      return body && getComputedStyle(body).getPropertyValue("--revision").trim() === "two";
    });
    await save("preview/assets/live.js", 'document.body.dataset.script = "two"');
    await prototype.locator('body[data-script="two"]').waitFor();
    const button = "preview/assets/components/v/1/button/index.js";
    const source = await readFile(join(root, "projects/new-app", button), "utf8");
    await save(button, source.replace("connectedCallback() {", 'connectedCallback() { this.dataset.revision = "two";'));
    await prototype.locator('odp-button[data-revision="two"] button').waitFor();

    // An invalid edit must leave the previous snapshot readable until recovery.
    await save("screens.config.js", "export default false;");
    await failed;
    assert.match(diagnostics.join("\n"), /screens\.config\.js/);
    assert.match(await (await fetch(url + "new-app/screens/home.html")).text(), /Two/);
    await save("screens.config.js", 'export default [{file:"screens/home.html",group:"Recovered"}]');
    await page.locator("#tab-screens:not(.is-empty)").waitFor();
    await page.click("#tab-screens");
    await page.locator(".group-name").getByText("Recovered").waitFor();
    await rm(join(root, "projects/new-app/preview/screens/home.html"));
    await page.locator("#tab-screens.is-empty").waitFor();
    assert.equal((await fetch(url + "new-app/screens/home.html")).status, 404);
    assert.deepEqual(await readFile(join(dist, "index.html")), original);
    assert.deepEqual(errors, []);
  }, {
    tempDir,
    onStderr(line) {
      diagnostics.push(line);
      if (line.includes("预览生成失败")) notifyFailure();
    },
  });
  assert.deepEqual(await previews(), []);
});
