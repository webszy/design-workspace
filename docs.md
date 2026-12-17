[中文](docs.zh-CN.md) · [Product overview](README.md) · [MIT License](LICENSE) · [GitHub Issues](https://github.com/webszy/design-workspace/issues)

# Design Workspace

> **Early Preview · Clone. Design. Share.** This guide covers the current implementation. Native canvas rendering is experimental. The architecture and workflow may change. Planned features are outside this walkthrough. Start with the [local demo](#2-quick-start).

This file is the execution reference for humans and coding agents. Product positioning is in [README.md](README.md). Agent behavior rules are in [AGENTS.md](AGENTS.md). An app's own `AGENTS.md` and `DESIGN.md` still govern that app.

Facts below come from this repository. Historical measurements keep their original date, machine, and scope. They are not a performance promise.

## Contents

1. [Overview](#1-overview)
   - [Requirements](#requirements)
2. [Quick Start](#2-quick-start)
   - [Create your first project](#create-your-first-project)
   - [Create your first UI](#create-your-first-ui)
   - [Daily design workflow](#daily-design-workflow)
   - [AI-assisted design (optional)](#ai-assisted-design-optional)
   - [Build and share](#build-and-share)
3. [Architecture](#3-architecture)
4. [Repository Structure](#4-repository-structure)
5. [Project Management](#5-project-management)
6. [Optional OpenDesign Integration](#6-opendesign-integration)
7. [Design Assets](#7-design-assets)
   - [Native Design Components](#native-design-components)
8. [PRD Management](#8-prd-management)
9. [HTML Canvas](#9-html-canvas)
10. [Commands](#10-commands)
11. [Configuration](#11-configuration)
12. [Local Development](#12-local-development)
13. [Sharing and Access](#13-sharing-and-access)
14. [Deployment](#14-deployment)
15. [Testing and Benchmarks](#15-testing-and-benchmarks)
   - [Known limitations](#known-limitations)
16. [Troubleshooting](#16-troubleshooting)
17. [Agent Guide](#17-agent-guide)

## 1. Overview

Design Workspace is an open-source, local-first UI design workspace. Each app lives under `projects/`. Design directly in these files, preview them in the portal and choose whether to self-host. No AI service or third-party design tool is required.

The repository and npm package are named `design-workspace`. Node.js handles local development and builds. The published site needs only static HTTP hosting.

Design preview pages are HTML, CSS, and JavaScript. The portal does not add an application framework to those pages.

| Principle | What it means in this repo |
| --- | --- |
| Agent Agnostic | Agents read `docs.md` or `docs.zh-CN.md`, `AGENTS.md`, and the target app's `AGENTS.md` and `DESIGN.md`. |
| Local First | Requirements, specs, screens, and assets stay in the app directory. |
| Git First | Commit source files and generated sync output that the project rules require. Do not commit secrets or `dist/`. |
| Self-hosted | Choose where to host `dist/`. Local design requires no deployment. |

After installation you can edit and preview local files without an account, an external AI service, or a published site. Dependency downloads, remote assets you choose to use, and deployment may require a network.

### Requirements

Use Git, an editor, a browser and npm with lockfile v3 support. Node.js must match `^20.19.0 || >=22.12.0`, in line with the [Vite requirements](https://vite.dev/guide/). We recommend Node.js 24. This walkthrough used macOS arm64, Git 2.55.0, Node.js 24.19.0, npm 12.2.0 and Chrome 159. Check `git --version`, `node -v` and `npm -v` first. Other platforms have not been verified here.

Cloning and a fresh install normally need network access. Install dev dependencies too. The build uses `parse5` and the static server uses `serve-static`. The same install includes `playwright-core` for browser tests. Neither a hosting account nor a separate CLI install is needed for static preview. With local dependencies and assets you can disconnect and keep editing, building and previewing. Remote fonts, APIs, hosted tools and deployment still need connectivity.

## 2. Quick Start

**Clone.** In a parent directory where `design-workspace/` does not already exist, clone the repository and enter its root.

```bash
git clone https://github.com/webszy/design-workspace.git
cd design-workspace
```

**Start locally.** Run these commands from the repository root. `npm ci` installs the locked dependencies and replaces any existing `node_modules/`. Leave the Vite development process running.

```bash
npm ci
npm run dev
```

Open the printed address, normally `http://127.0.0.1:8787/`. If that port is busy, use the port printed instead. Open **Daylist** at `/demo/`. Look for the Daylist onboarding screen and switch to **02 Today** in the group toolbar. This is a UI demo with sample data. Keep this terminal running. Use a second terminal at the same repository root for all commands below. Stop the server with Ctrl+C.

### Create your first project

```bash
npm run create-project -- my-app
```

The command copies the local template into `projects/my-app/`. The project list refreshes automatically. Open **My App** at `/my-app/`. UI Designs starts empty. Components already has live examples. See the [project tree](#4-repository-structure). You add `home.html` next.

Use lowercase ASCII letters, digits and single hyphens between words. Start with a letter. See section 5 for reserved names. Keep the folder and `project.json` slug identical. Edit `name` and `desc` there for the card title and search, and `preview/index.html` for the document title. Save to refresh the development preview automatically. Rebuild before static delivery. Repeating creation checks an existing app without overwriting it. There is no rename or delete command.

### Create your first UI

**Design.** Read the root `AGENTS.md` and the generated app’s `AGENTS.md` and `DESIGN.md`. The following exercise defines a timer mockup with a single break action. It does not count down. Save the entire example as **`projects/my-app/preview/screens/home.html`**. The filename and location are sufficient for discovery. The title supplies the page label. No registration, extra metadata or CDN is required.

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Focus timer</title>
  <link rel="stylesheet" href="../assets/components/v/1/styles.css">
  <script type="module" src="../assets/components/v/1/index.js"></script>
  <style>
    main { font-family: var(--odp-font); text-align: center; }
    output { display: block; margin: var(--odp-space-lg); font-size: 3rem; }
  </style>
</head>
<body>
  <main>
    <h1>Focus timer</h1>
    <output id="duration">25:00</output>
    <odp-button id="pause">Take a break</odp-button>
  </main>
  <script type="module">
    document.querySelector("#pause").addEventListener("click", () => {
      document.querySelector("#duration").textContent = "05:00";
    });
  </script>
</body>
</html>
```

The CSS uses the template’s tokens. Load the stylesheet and module from the **same version** in each document. The module registers `odp-button` and the inline script handles its click. For a local image, put your file at `preview/assets/cover.png` and use `<img src="../assets/cover.png" alt="Cover">` from this screen. Adjust the relative path for nested screens. Keep all referenced files inside this app’s `preview/`.

1. Save the file. In `/my-app/#screens` select **Focus timer**. Look for `25:00`.
2. Use **Open** to test the original page at `/my-app/screens/home.html`. Click **Take a break** and expect `05:00`. The cached canvas shows a snapshot.
3. Change `25:00` to `15:00` in the source and save. The workspace refreshes after validation. Reload any separate tab showing the original HTML.

### Daily design workflow

- Keep the brief in `prd/v1.0/` and decisions in `DESIGN.md`. For a new approved requirement version, preserve the old directory and put the full updated document in `prd/v1.1/`. See section 8.
- Compare `home.html` and `home_v2.html` in the same group under `preview/screens/`. Pan and zoom where supported. For a clickable flow use `preview/prototypes/index.html` and open `/my-app/#prototypes`.
- Check `/my-app/#components` before adding controls. Configure existing components first. For a new reusable component, keep implementation, exports, styles, README and the live example in sync (see section 7).
- Run `git status --short` to include new files in your review and `git diff -- projects/my-app` to inspect tracked edits. Review the entire tree for sensitive files before committing a milestone. Use a separate slug for each project and switch via `/`.

### AI-assisted design (optional)

Use any agent with local file access. Give it a specific change, review the result in the portal and describe the next iteration. Check what the tool sends off-device before sharing private files. Example prompt for a fresh project:

> Read the root AGENTS.md, then AGENTS.md, DESIGN.md and project.json under projects/my-app/. Inspect component READMEs, tokens and existing screens. Create only projects/my-app/preview/screens/home.html following the timer example in docs.md. Stop if it already exists. Reuse the local v1 button and styles. Ask about missing design decisions. Leave other apps, shared files and the portal framework untouched. Build and verify the page, local assets and break button in the browser. Report changed paths, checks and any failures. Do not deploy or commit.

### Build and share

**Share only if you choose.** Local design is complete at this point.

- **Local preview.** Run `npm run dev` and open the printed loopback URL. It only works on this computer.
- **Static build.** Run `npm run build` to rebuild `dist/`. Review the portal, every project preview, assets and PRDs. Exclude private files, credentials and sensitive data before publishing.
- **Self-hosting.** Run `npm run preview` to inspect the existing build. Check [who can see it](#13-sharing-and-access). With authorization, publish only `dist/` to your chosen static host. Open the hosted workspace and use **Copy URL** on a screen.

## 3. Architecture

### Current architecture

**Vue 3 + Vite + TypeScript + Native Web Components + Independent HTML Canvas Engine**

The full-height sidebar holds project search and navigation. Use Ctrl+K or ⌘K to search by name, slug or description. The context header controls the selected file. Screen groups sit above the canvas and the status bar shows the selection and zoom. At widths up to 880px the sidebar opens as a dialog. Press Escape to close it.

The Vue 3 portal uses TypeScript, Composition API, single-file components and native CSS. The Apple × Linear tokens and light/dark system themes apply only to the shell. Project documents use their own HTML, CSS, JavaScript and Custom Elements. A project needs no Vue runtime.

**Build pipeline.** Node validates project settings, catalogs and PRD versions. Vite builds the shell once with relative asset URLs and directory cleanup disabled. Node creates an index for each project, copies the filtered assets, native components, independent engine and PRDs, then checks local references. Project URLs use real directories, query parameters and hash fragments. No fallback router, Cloudflare Worker or production Node server is required.

**Integrations** can use Core file and locking helpers. Core never imports a specific adapter. The optional [OpenDesign integration](#6-opendesign-integration) produces local HTML and assets in `preview/synced/`. Build reads existing output without checking the external project ID, connecting to a daemon, or starting an export. Keep project data portable across agents and styles. Each app sets its own design rules.

| Piece | Role |
| --- | --- |
| `portal/` | Source of the company portal and the shared project viewer. |
| `projects/<app>/preview/` | That app's runnable design files. |
| `scripts/build.mjs`, `scripts/site.mjs` | Static CLI and shared catalog, assembly and validation pipeline. |
| `scripts/projects.mjs`, `scripts/create-project.mjs` | Project discovery, field validation, locks, and local scaffolding. |
| `scripts/integrations/opendesign/` | Optional CLI discovery, folder binding and local export. |
| `components/html-canvas/` | Browser component that paints same-origin HTML. The portal is one host. The component does not know about catalogs. |
| `scripts/develop.mjs`, `scripts/dev-snapshot.mjs` | Vite HMR for the shell. Each project rebuild uses a clean module graph and a temporary directory. |
| `scripts/dev.mjs` | Read-only preview of `dist/` and shared HTTP handling for local files. |

Build copies the html-canvas runtime modules and `styles.css` into `dist/html-canvas/`. It does not copy `components/html-canvas/examples/` or `components/html-canvas/benchmark/`.

The build reads project metadata from `project.json`. Preview filtering excludes project metadata files, `DESIGN.md`, `AGENTS.md`, `README.md`, `references/`, `shared/` and hidden paths. Review all output before sharing. The build cannot detect sensitive content embedded in pages or assets.

### Planned architecture

Visual editing and broader design asset management remain future work. The current viewer reads files and catalogs without an asset database.

## 4. Repository Structure

Selected paths after the tutorial. For normal design tasks, edit only the target app under `projects/`. The portal, canvas engine, scripts, template and tests belong to the framework.

```text
.
├── README.md
├── README.zh-CN.md
├── docs.md
├── docs.zh-CN.md
├── AGENTS.md
├── package.json
├── homePage.png
├── portal.png
├── components/html-canvas/
│   ├── tests/
│   └── benchmark/
├── vite.config.ts
├── tsconfig.json
├── portal/
│   ├── index.html
│   ├── src/
│   └── assets/
├── shared/
├── _template/
├── projects/
│   ├── demo/
│   └── my-app/
│       ├── project.json
│       ├── AGENTS.md
│       ├── DESIGN.md
│       ├── README.md
│       ├── prd/
│       ├── references/
│       └── preview/
│           ├── index.html
│           ├── screens/home.html
│           ├── assets/components/v/1/
│           ├── components/v/1/
│           ├── prototypes/
│           └── marketing/
├── scripts/
│   ├── create-project.mjs
│   ├── build.mjs
│   ├── site.mjs
│   ├── develop.mjs
│   ├── dev-snapshot.mjs
│   ├── dev.mjs
│   ├── tests/
│   └── integrations/opendesign/
└── dist/
```

`_template/` is the scaffold for a new app. It is not a product app. `dist/` is build output and is gitignored.

| Path | Role |
| --- | --- |
| `portal/` | Portal home and the shared viewer source. |
| `shared/` | Company-level specs, components, templates, and assets. Not published. |
| `_template/` | Copied by `create-project`. |
| `projects/<app>/preview/` | Deployable preview for that app. |
| `projects/<app>/references/` | Original references. Not part of the build. |
| `projects/<app>/prd/` | PRD documents and resources copied into `dist/` at build time. |
| `dist/` | Generated site. Portal at the root, each app at `/<slug>/`. |

An app is a direct child of `projects/` that contains `preview/index.html`. Hidden directories and the reserved names in [Project Management](#5-project-management) are skipped.

`shared/README.md`, `_template/README.md`, and `components/html-canvas/README.md` are the local notes for those trees.

| Source | What it is |
| --- | --- |
| `portal/index.html`, `portal/src/main.ts`, `portal/src/App.vue` | Shared entry and choice of project list or viewer. |
| `portal/src/layouts/`, `views/`, `components/` | Workspace layout, content views, navigation and controls. `CanvasViewer.vue` owns the mount point, subscriptions and teardown. The engine owns rendering, coordinates, virtualization and caches. |
| `portal/src/types.ts`, `services/`, `i18n.ts`, `styles/` | Typed catalog and route data, navigation, clipboard, lazy engine loading, localized controls and CSS tokens. |
| `portal/screen-prompt.js`, `portal/screen-label.js`, `portal/component-frame.js` | Screen prompt, labels, and component measurement. |
| `portal/favicon.ico`, `portal/assets/` | [Design Workspace icon](portal/assets/design-workspace-icon.svg), its ICO and PNG variants, the horizontal logo and the web manifest. |
| `scripts/*.mjs` | Local project, catalog, PRD, preview and build scripts. |
| `scripts/integrations/opendesign/` | `cli.mjs`, `bind.mjs`, `binding.mjs` and `sync.mjs`. |
| `scripts/tests/` | Node tests named in [Commands](#10-commands). |
| `shared/design-systems/`, `shared/components/`, `shared/templates/`, `shared/assets/` | Company material. Asset folders are `icons/`, `illustrations/`, `images/`, `fonts/`, `animations/`, and `sounds/`. Not deployed. |
| `components/html-canvas/` | Build copies only `index.js`, `renderer.js`, `viewport-content.js`, `virtualizer.js`, `cache-manager.js`, `resolution-manager.js`, `html-canvas.js`, and `styles.css` into `dist/html-canvas/`. |

## 5. Project Management

### Name rules

`scripts/projects.mjs` accepts a slug that matches `^[a-z][a-z0-9]*(-[a-z0-9]+)*$`.

Reserved slugs: `shared`, `portal`, `scripts`, `_template`, `dist`, `node_modules`.

Also rejected because they collide with portal asset directories: `assets`, `html-canvas`.

Example slug: `my-app`. That name is only an example. It is not an app shipped in this repository.

### `project.json`

New projects use three fields. For example, `{"slug":"my-app","name":"My App","desc":""}`.

| Field | Rule |
| --- | --- |
| `slug` | Must equal the directory name. The preview URL is `/<slug>/`. |
| `name` | Portal card title. If empty, the slug is used. The workbench document title still comes from `preview/index.html` `<title>`. |
| `desc` | Project summary shown on cards and included in search. |

Existing projects need no migration. If `project.json` is absent, build uses the directory slug as the name. It accepts legacy `description` and the page description as fallbacks for `desc`. Additional fields, including historical integration IDs, are ignored by Core and left untouched.

### Create a local project

```bash
npm run create-project -- my-app
```

The command validates the slug and takes the project lock. For a new app, it copies `_template/` into `projects/.opendesignportal-create-*/`, replaces `{{APP_SLUG}}` and `{{APP_TITLE}}` in Markdown, HTML, and JSON, then renames the prepared directory to `projects/<app-name>/`. Edit files here directly. A valid existing directory is checked and left unchanged. Errors stop the command without deleting an existing app.

### Locks and temporary directories

| Path | Meaning |
| --- | --- |
| `.opendesignportal-<slug>.lock/` | Directory lock for create, bind, and sync. An empty lock left by a dead process can be removed, then the command retried. |
| `projects/.opendesignportal-create-*/` | Scaffold temp dir. Removed when create finishes. Gitignored. |
| `projects/<app>/preview/.opendesignportal-sync-*/` | Optional adapter staging directory. Removed after a successful replace or a failed stage. Gitignored. |
| `projects/<app>/preview/.opendesignportal-previous/` | Previous `preview/synced/` during replacement. Removed after success. Gitignored. |
| `projects/<app>/.opendesignportal-binding.json` | Pending project id if `project.json` was not renamed into place. Gitignored. Do not delete it while an import result is unverified. |

Staging and the final rename stay on the same filesystem. One failed app does not replace that app's previous `preview/synced/`. A multi-app sync stages every selected app first, then renames. If a later rename fails, completed renames in that run are rolled back to the previous synced directories.

## 6. OpenDesign Integration

This adapter is off by default. For ordinary HTML projects, continue to [Design Assets](#7-design-assets). Install the external tool and start its local daemon only if you want to import or export with it. Use a single app directory such as `projects/my-app/` in OpenDesign. It reads that app's `DESIGN.md`. Keep the repository root outside the binding.

Run the optional adapter scripts directly with Node.js from the repository root. The portal no longer exposes these commands or the `sync` alias in `package.json`.

```bash
node scripts/integrations/opendesign/cli.mjs
node scripts/integrations/opendesign/bind.mjs my-app
node scripts/integrations/opendesign/sync.mjs my-app
npm run build
```

Binding requires an existing app. The adapter verifies or writes `openDesignProjectId` in `project.json` and preserves other fields. Never invent an ID or store a conversation ID or a daemon path. If an import succeeds but saving the ID is interrupted, keep `.opendesignportal-binding.json` and retry the bind after checking the previous result.

`import-folder` always creates a new OpenDesign project. Before calling it, the script looks for the current directory in `metadata.baseDir`, `metadata.userWorkingDir`, `metadata.linkedDirs`, and `resolvedDir`. One match is reused. Several matches stop the command and require `openDesignProjectId` in `project.json`.

The project id belongs to the OpenDesign instance that registered it. Later commands check that the id still points at this directory.

Commit OpenDesign project files: `.od/`, `.od-manifest.json`, `.od-frames/`, and `*.artifact.json`. Do not hand-edit them. Do not commit the daemon database, cache, or runtime config.

### CLI discovery

```bash
node scripts/integrations/opendesign/cli.mjs
```

This prints the selected entry path and the version read from the nearest package whose name is `open-design`, `open-design-packaged-app`, or `@open-design/daemon`. It does not register a project.

Search order:

1. `OPEN_DESIGN_CLI` or `OD_BIN`, if set. An invalid value fails immediately.
2. `od` on `PATH`, skipping macOS `/usr/bin/od` and `/bin/od`.
3. On macOS, `runtime.json` under `~/Library/Application Support/Open Design/launcher/channels/stable/namespaces/release-stable`, then that version's `daemon-cli.mjs`.
4. `/Applications/Open Design.app/.../daemon-cli.mjs`, then the same path under the user `Applications` folder.

The selected binary must list these capabilities in `--help`:

```text
od project list --json
od project info PROJECT_ID --json
od project import-folder PATH --name NAME --json
od files list PROJECT_ID --json
od files read PROJECT_ID FILE_PATH
od export FILE_PATH --project PROJECT_ID --format html --out OUTPUT_PATH
```

Source reference used by this repository: [open-design daemon CLI](https://github.com/nexu-io/open-design/blob/main/apps/daemon/src/cli.ts).

A previous copy of the root README recorded one machine's active launcher as 0.27.3 and showed that version in an example path. The script does not pin a version. Read the version it prints.

### Daemon connection

The adapter uses the official CLI for binding and export. It needs no AI model or MCP server. Its environment overrides apply only to the adapter.

| Variable | Effect |
| --- | --- |
| `OD_DAEMON_URL` | Passed through to the CLI when already set. |
| `OD_SIDECAR_CLIENT_ENDPOINT` | Passed through when already set. |
| Neither set | The script asks the desktop sidecar socket for the current local HTTP URL and passes that URL and socket to the CLI. The desktop daemon uses a dynamic port. |

If the sidecar does not return a URL, this repository does not set `OD_DAEMON_URL`. The CLI then uses its own default. A previous README described that default as `http://127.0.0.1:7456`. This repository does not hardcode that address.

Folder import tokens are requested by the CLI through the sidecar. Missing token, connection refused, and short timeouts retry up to three times. A connection that drops after the request is sent is not retried, and the binding file is kept so the script does not call `import-folder` again.

Large CLI stdout is written to a temp file under the OS temp directory (`opendesignportal-cli-*` or `opendesignportal-export-*`) because a pipe can truncate it. Export status text is kept off the HTML file.

### Optional OpenDesign sync

```bash
node scripts/integrations/opendesign/sync.mjs my-app
node scripts/integrations/opendesign/sync.mjs --all
```

Omitting the slug or using `--all` selects only apps with an existing ID or a pending binding. Ordinary local projects are skipped. Use `node scripts/integrations/opendesign/bind.mjs my-app` to register an app first.

| Sync | Behavior |
| --- | --- |
| Preconditions | The app has `preview/index.html` and the official CLI can reach the matching instance. |
| Reads | The OpenDesign file list and file bytes, plus local files under the app. |
| Writes | `projects/<app>/preview/synced/` after a staged check. Also `preview/synced/.opendesignportal-sync.json`. May update `project.json` when binding. |
| Does not | Edit original design HTML in `preview/`, read or overwrite `prd/`, or deploy. |
| Failure | The previous `preview/synced/` stays. The stage directory is removed. The command prints `错误：` and exits non-zero. |
| Check | The log line `已同步 <slug>：原地使用 N，复制 N，导出 N`. Then `npm run build` or `npm run dev` and open the app in a browser. |

Rules:

- HTML already under `preview/` whose static dependencies also resolve inside the app is used in place. It is not exported.
- Standalone HTML elsewhere in the app is copied, with its dependencies, to the same relative path under `preview/synced/`. Example: `screens/home.html` becomes `preview/synced/screens/home.html`.
- Other pages use `od export`. Relative assets that are missing locally are read with `files read` into the stage directory. HTML, CSS, and script references that can be parsed statically are checked. A page that builds asset URLs in JavaScript should live under `preview/` with its assets, and be checked in a browser.
- `preview/synced/` must be generated. If it has no manifest, or the file hashes do not match `.opendesignportal-sync.json`, sync stops and asks you to move those files out. It does not silently relocate handwritten files.
- The workbench `preview/index.html`, `references/`, `project.json`, `DESIGN.md`, `AGENTS.md`, `README.md`, dot-directories such as `.od/`, and `*.artifact.json` are outside the sync design list.
- Commit `preview/synced/` together with `.opendesignportal-sync.json`.
- Sync does not overwrite the original design files.

A link back to the workbench from an exported page is rewritten to a short HTML redirect toward the project viewer. The workbench file itself is not copied as a design page.

Build turns a synced page that also has a public path into a small redirect from the original public URL to `synced/…`, so old links keep working without publishing daemon-dependent bytes at the original path.

## 7. Design Assets

### Where files go

| Kind | Path inside the app |
| --- | --- |
| Screens | `preview/screens/` |
| Component previews | `preview/components/` |
| Native component sources and tokens | `preview/assets/components/v/<version>/` |
| Prototypes | `preview/prototypes/` |
| Store and ads | `preview/marketing/app-store/`, `google-play/`, `ads/` |
| Page assets | `preview/assets/` |
| Original references | `references/` |
| PRD | `prd/` at the app root |

Preview HTML uses relative paths inside that app's `preview/`. Do not reference `shared/`, `references/`, or another app. Copy a chosen shared file into `preview/assets/` first.

`shared/` is not deployed. Do not change it without an explicit request. `_template/` stays a scaffold. Do not fill it with a real product's design decisions.

### Native Design Components

**Design once. Reuse across screens.** A new project gets its own copy of version `1` from `_template/`. It can run offline over local HTTP after setup. The components use ordinary HTML, CSS, ES modules, Light DOM custom elements and browser events. No framework, component compiler, CDN, account or integration is required.

```text
preview/
  assets/components/v/1/
    index.js               custom element definitions
    styles.css             imports tokens and scoped component styles
    tokens.css             local design values
    icon/                  index.js, styles.css, README.md, paths.js
    button/                index.js, styles.css, README.md
    dialog/                index.js, styles.css, README.md
    tabbar/                index.js, styles.css, README.md
  components/v/1/          icon.html, button.html, dialog.html, tabbar.html,
                           preview.css, preview.js
  screens/
  prototypes/
```

**Component Version.** Load both files from the chosen version in the screen's document. For `preview/screens/home.html` or `preview/prototypes/index.html` use the following markup. Adjust the number of `../` segments for deeper files.

```html
<link rel="stylesheet" href="../assets/components/v/1/styles.css">
<script type="module" src="../assets/components/v/1/index.js"></script>
<odp-button variant="secondary" icon="plus">Add</odp-button>
<odp-icon name="settings" size="20" aria-label="Settings"></odp-icon>
```

The project viewer keeps each preview in its own document. Each document has its own custom element registry. Loading the same implementation twice is safe. A conflicting definition throws before the new set is registered. The build records direct versioned entry references for Copy Prompt and checks that detected `index.js`, `styles.css`, `tokens.css` and the versioned example path agree. This check covers explicit local references, not dynamically constructed imports. Use a fixed directory, never `latest`. Git tracks edits. There is no automatic version upgrade.

Running `create-project` again leaves existing projects intact. To adopt these components in an older project, inspect its current equivalents first. Copy the two matching version directories from the scaffold only where absent, reconcile any existing code by hand, and adapt the local tokens to confirmed project decisions. Never link to `_template/`, `shared/` or another project's files at runtime.

**Design Tokens.** Each version carries CSS custom properties for colors, fonts, spacing, radius, borders, shadows, dimensions, focus and other interaction states. The scaffold provides editable defaults. Demo maps Daylist's established `--primary`, `--font` and other values in its own `tokens.css`. Change shared values there. For a single instance set a documented property such as `style="--odp-button-height: 52px"` on the host. Keep page layout in the project stylesheet.

| Element | Use | Local contract |
| --- | --- | --- |
| `odp-icon` | Use `name`, `size`, `color` and `stroke-width`. A labeled icon is an image. Unlabeled icons are decorative. Unknown names show a question mark. | [Icon](./_template/preview/assets/components/v/1/icon/README.md) |
| `odp-button` | Choose a variant and `sm`, `md` or `lg`. The native `type="button"` emits a single click. Label icon-only actions. `loading` and `disabled` block activation. | [Button](./_template/preview/assets/components/v/1/button/README.md) |
| `odp-dialog` | Compose a heading, body and footer. Use `open()`, `close(value)`, `odp-open`, `odp-close` and optional `backdrop-close`. | [Dialog](./_template/preview/assets/components/v/1/dialog/README.md) |
| `odp-tabbar` | Give each `odp-tabbar-item` a value. Set `active` and handle `odp-change` in the screen. The navigation component owns selection only. | [TabBar](./_template/preview/assets/components/v/1/tabbar/README.md) |

**Preview and extend.** Open `/<app>/#components` after `npm run dev`. Save to refresh the viewer. A version section shows interactive examples, variants, states, API, usage and the project-relative implementation path. The viewer reads text from the same-origin frame. `preview.js` inserts a clone of `template#usage` into that frame so the displayed example runs against the actual project code. The viewer never registers the project's elements in its own document.

1. Inspect the selected version, local component READMEs, variants, tokens and other consumers. Reuse existing components. Configure attributes, properties, content and CSS variables first.
2. For a compatible extension, edit that project's implementation and scoped styles. Update its README and example. Verify every affected screen. Document breaking changes and keep the stable implementation intact.
3. Only create a new component for a recurring need with no equivalent. Add `<name>/index.js`, `styles.css` and `README.md` in that version. Include the class in the version entry and import the styles in its stylesheet. Use a project-specific element name and scope all selectors.
4. Add `preview/components/v/<version>/<name>.html` using the same entry paths and the existing example pattern. Provide a title, `description`, `odp-variants`, `odp-states` and `odp-api` meta tags, `template#usage` and a measured `data-component-root`. Keep `preview.js` and `preview.css` local to the examples. Other component previews still use their existing cards.

**Build and handoff.** The existing build copies the runtime files to `dist/<app>/assets/components/v/1/` and the examples to `dist/<app>/components/v/1/`. Hand off the screen with its relative dependencies and include local READMEs separately when needed. Deployed examples and helper files are directly accessible. Component READMEs stay out of the build.

### Page catalog

The build scans `preview/`, `preview/synced/` and `prd/`. The compiled portal shell replaces each project index only in the output. The original `preview/index.html` supplies metadata and configuration.

Opening a project lands on Screens.

| Path | Catalog group | Viewer tab |
| --- | --- | --- |
| `prd/` at the app root | prd | PRD |
| `screens/` | screens | Screens |
| `prototypes/` | prototypes | Prototypes |
| `components/` | components | Components |
| `marketing/app-store/` | app-store | App Store |
| `marketing/google-play/` | google-play | Google Play |
| `marketing/ads/` | ads | Ads |
| Other HTML | screens | Screens |

App Store and Google Play display HTML boards in separate canvases grouped by folder or configured group. Ads retain their file list.

App Store also reads numbered PNGs from `preview/marketing/app-store/<locale>/` at their original dimensions. Within each language, `1.png`, `1-a.png`, and `1-b.png` share a row. The next number starts a new row. Use single-letter suffixes a–z. Matching SVGs are editable sources and do not appear as boards.


Listed extensions: HTML, SVG, common bitmaps, MP4, WebM, and PDF. Outside a category directory, only HTML is listed. `.gitkeep` is not deployed. `preview/index.html` is not a canvas page.

Portal card:

- Title: `project.json` `name`, otherwise the slug.
- Subtitle: slug.
- The card includes `desc`. Search matches `name`, `slug` and `desc`.
- The preview href is the slug.
- Icon: the first file that exists in `preview/assets/` among `icon.svg`, `icon.png`, `icon.webp`, `icon.jpg`, `icon.jpeg`, `app-icon.svg`, `app-icon.png`. With no icon, the card shows a monogram of the name.
- Optionally put a cover image at `preview/assets/cover.webp` (also PNG, JPEG or AVIF). The card links to the project and shows shortcuts for available content.

### Screens, groups, annotations, and links

`screens.config.js` at the app root may default-export the Screens array. That array replaces the inline `screens` list from `preview/index.html`. Other page settings still come from the JSON script `#opendesignportal-pages`.

| Key | Effect |
| --- | --- |
| `file` | Path relative to `preview/`, such as `screens/today.html`. |
| `label` | Viewer label. |
| `group` or `section` | Screen group. Wins over `<meta name="opendesignportal-group">`. |
| `order` | Sort key. Group order follows the first time a group appears in the sorted list. |
| `device` | `mobile` (390×844), `tablet` (768×1024), or `desktop` (1440×900). |
| `annotations` | `{ x, y, text }` with `x` and `y` as percentages from 0 to 100. |
| `description` | Caption under that screen. Whitespace collapses, and the text is kept to 240 characters. A blank value leaves the layout unchanged. |
| `width` and `height` | On a component, both are required to lock the preview size. Screen sizes below 200 or above 4000 are rejected by the catalog size helper. Component sizes may be shorter than a screen. |
| `prototype` | String path of the prototype entry. |

If `group` is omitted, a first-level directory under `screens/` becomes the group. Flat files such as `home.html`, `home_v2.html`, and `home_v10.html` share the `home` group. Any other standalone file is its own group. Inside a group, configured order comes first. Unordered files follow, then filename version order.

If `device` is omitted, `scripts/catalog.mjs` reads the path. A token `desktop` or `wide` selects desktop. A token `tablet` or `ipad` selects tablet. Every other path is mobile.

If `label` is omitted, the catalog uses the page meta `opendesignportal-label`, then the document `<title>` when that title is not the same as the filename, otherwise a readable form of the filename. Hyphens and underscores become spaces. A word that is all lowercase or all uppercase is capitalized; a mixed-case word is kept. A label that appears more than once in the same list is followed by the file path in parentheses.

`<meta name="opendesignportal-default" content="screens/today.html">` records a default file. The viewer still opens the first group in catalog order. It does not open only that default file. A missing default or a missing configured file produces a build warning, not a failed build.

`<meta name="opendesignportal-prototype">` can set the prototype entry. The `prototype` field in page config wins. If the file is missing, the Prototypes tab is empty. A lone `prototypes/purchase.html` does not become the entry. The default entry is `prototypes/index.html` when that file exists.

Hash routes:

| URL | Opens |
| --- | --- |
| `/<app>/#screens` | First screen group |
| `/<app>/?group=home#screens` | The `home` comparison group |
| `/<app>/#screens/screens/home_v2.html` | The group that contains that file, with that file selected |
| `/<app>/#prd` | Latest PRD version |
| `/<app>/?version=v1.0#prd` | That PRD version |
| `/<app>/#prd/prd/index.html` | A legacy HTML file |
| `/<app>/#prd/prd/v1.0/index.html` | An HTML file inside that version |
| `/<app>/#preview` | Same as `#screens` |

Group links survive refresh and browser history.

Screens behavior in the viewer:

- The right toolbar lists groups and page counts. Scroll horizontally to reach more groups. The header toggles the sidebar.
- The first valid group in catalog order is selected on open.
- Only the current group's screen HTML is passed to `components/html-canvas/` as artboards.
- Changing groups destroys the previous canvas.
- Up to four boards initially fit in view. Larger groups fit the width. Store posters fit together. Manual zoom and pan take precedence over automatic fitting.
- A loading indicator tracks the visible set until the engine reports `ready`. A timeout offers a retry.
- Screens use `render-mode="cached"`. Automatic layout uses 4 columns.
- Scroll through later rows or drag to pan. Ctrl or Command plus wheel zooms. The status bar has zoom, **Fit to view** and reset. **Open** in the header opens the selected original file.
- Use the spark icon on an artboard to open its prompt. **Copy Prompt** includes the project, screen file, task, editing rules, and verification steps.
- **Copy URL** copies the selected screen in the header or the current artboard in the prompt dialog. **Copy Prompt** includes that direct URL alongside the source path. A loopback URL only works locally.
- If the browser has no HTML-in-Canvas API, the viewer lays out iframes at the catalog device size. The buttons stay on the card titles.
- A screen `description` is drawn under that artboard at 12px, at most two lines. The caption keeps its CSS size while the page zooms. Screens without a description keep the previous spacing. The iframe fallback shows the same caption under the frame.
- The canvas component receives artboards and optional action buttons. It does not read the catalog.

Components:

- Each component preview shows the original document, dimensions and a link to open it independently.
- Both `width` and `height` in page config fix the iframe. Otherwise the width is 390 and the height is measured from the component root after load, including later resizes.
- Padding stays outside the component document. A narrow viewport can scroll a fixed-size preview horizontally.
- Images, video, and PDF in the components folder stay in a file list under the cards.

Ads use a file list. Store categories use the grouped previews described above.

### What not to hand-edit

| Path | Why |
| --- | --- |
| `dist/` | Deleted and rebuilt. |
| `preview/synced/**` | Owned by sync. Hand edits fail the next sync until the files are moved out. |
| `.od/`, `.od-manifest.json`, `.od-frames/`, `*.artifact.json` | Written by OpenDesign. |
| Portal links inside generated viewers | The build rewrites `dist/<app>/index.html`. |

## 8. PRD Management

PRD files live in `projects/<app>/prd/`. Sync does not read or overwrite them. The build copies them into `dist/<app>/prd/` and lists them in the viewer.

| Rule | Behavior |
| --- | --- |
| Version directory | `prd/v1.0/`, `prd/v1.1/`, and so on. Each directory is a full copy of that version: documents, attachments, and static assets. Do not overwrite a confirmed historical version. |
| First version | `v1.0`. |
| Requirement change | Copy the previous version to a new directory, keep the full requirements, and update `version.json`. |
| Non-requirement edits | Typos and formatting do not require a new version. Do not bump the version on every agent edit. |
| `version.json` | Optional. Fields are `version`, `date`, and `changelog`. If the file is absent, the version label is the directory name and the date and changelog stay empty. Do not invent them. |
| Sort | Newer version numbers first. `v1.10` sorts before `v1.9`. |
| Legacy | Files that are not inside a version directory stay where they are and appear as Legacy. Do not delete, overwrite, or migrate them unless asked. |
| Viewer | Choose **Requirements** in the sidebar. The toolbar switches documents and versions. The latest version is marked even if only one exists. |
| HTML | Read in an iframe at the document's own layout, not a phone frame. Prefer that version's `index.html`, otherwise the first HTML file. Several HTML files can be switched. Legacy prefers `prd/index.html`. |
| Markdown | Read `.md` and `.markdown` in the viewer. A lazy-loaded `marked` lexer supplies tokens. Vue renders supported nodes, including lists, tables, code, blockquotes and local images. HTML is literal text. Only links and images within this project’s PRD tree are enabled. |
| Downloads | All non-HTML documents, including Markdown, PDF, Word, Excel and TXT, retain filename, type, size and download controls. |
| Dependencies | CSS, JavaScript, images, and fonts used by an HTML PRD are copied with the page and omitted from the document list. `version.json` is metadata only. |
| Visibility | Published PRDs and attachments are accessible to everyone who can reach the site. Check every version before deploying. |

The download button fetches the same-origin file and saves a Blob with the original filename using the browser’s `download` attribute. It works without `Content-Disposition`. A direct URL may open inline unless the host supplies `Content-Disposition: attachment`. Keep HTML, CSS, modules and images inline.

## 9. HTML Canvas

The implementation notes, public API, and reproduction steps are in [components/html-canvas/README.md](components/html-canvas/README.md). This section records how the portal uses it and the limits that affect design files.

The renderer uses the browser's HTML-in-Canvas API. It does not use html2canvas or another canvas framework.

| Mode | Behavior |
| --- | --- |
| `cached` | Default for Screens. A same-origin page is snapshotted to a bitmap, then the iframe is released. Pan and zoom reuse the bitmap. Nearby rows can be prepared while budget remains. |
| `live` | Keeps the visible HTML running. Leaving the viewport ends that iframe. Used when a static bitmap cannot be captured. |
| `unsupported` | The component emits `unsupported` and does not build an iframe gallery itself. The portal host then shows device-sized iframes. |

Cached capture waits for fonts and the document, requests a native paint, and stores an `ImageBitmap`. Continuous animation in a design page is frozen at the first completed snapshot because the iframe is released. Do not rely on timers or infinite CSS animation for a screen that must be reviewed in cached mode.

Artboard `src` must be a same-origin relative URL. Absolute URLs, protocol-relative URLs, root-relative paths, `..`, and query strings are rejected.

Automatic layout uses a 64px gap and 4 columns unless the host changes it. The label row is 28px, with 6px between the label and the page.

### Compatibility and limits

- **Experimental.** The viewer checks `requestPaint` and `drawElementImage` at runtime. If unsupported, the portal falls back to frames. Browser observations below are historical and do not guarantee compatibility.
- The canvas sets both `layoutsubtree` and `content="drawable"`. Each painted element is a direct child of the canvas and is marked `drawable`. Chrome 157 uses the latter pair. Older Chromium builds only understand `layoutsubtree` and a direct child. The component uses Light DOM because a shadow root is not part of that child tree.
- Painting happens in the `paint` event. Pan, zoom, size changes, and iframe loads each call `requestPaint()` once. The `paint` callback does not call `requestPaint()` again.
- Pan and zoom are canvas transforms. The iframe keeps the catalog CSS viewport, so media queries use that size. The target width and the zoom transform are not stacked.
- High-DPI setup prefers `ResizeObserver` `device-pixel-content-box`. Otherwise the content box is multiplied by `devicePixelRatio`. `paint` resets the context, then uses `setTransform(zoom, 0, 0, zoom, pan * dpr)` and draws at `world * dpr`. Pixel checks in the component notes covered DPR 1 and DPR 2 on Chrome 158.0.8127.108. An earlier note in the root README said this environment had not been checked against Chrome for the device-pixel ratio. The later component note is the one that records the DPR 1 and 2 check.
- From Chrome 155, 2D `drawElementImage()` returns `undefined` and hit testing is synchronous. Older implementations may return a `DOMMatrix`. Only then is the element's `transform` written.
- On Chrome 158.0.8127.108, passing an `ElementImage` to `drawImage()` or `createImageBitmap()` throws `TypeError`. Passing it to another OffscreenCanvas `drawElementImage()` throws `InvalidStateError`. The final `ImageBitmap` can be drawn with OffscreenCanvas 2D `drawImage()`.
- A snapshot omits cross-origin iframes, cross-origin images, `url()`, SVG `use`, system colors, visited links, spelling markers, pending autofill, and subpixel antialiasing. A source element's own CSS transform is not painted. Overflow is clipped to the border box. `display: none` has no box and cannot be painted.
- Elements are laid out at the canvas origin. The visible position comes from the draw transform.
- Wheel events that enter an iframe's document are not seen by the parent, so the page scrolls itself. Empty canvas, the page name, and the middle button can pan.
- The first paint can throw from `drawElementImage()` when no snapshot exists yet. The error is ignored. The next paint comes from load, resize, or a user action, not from the `paint` callback.
- Iframe success uses the navigation HTTP status. If the browser does not expose a status, the component reads the same-origin URL. A 404 is drawn on that artboard and counted as failed.
- One HTML request has a 20 second limit. If first-screen paint progress does not change for 21 seconds, the component emits `error` with `detail.reason` of `"timeout"`.
- Automatic layout does not move artboards that already have `x` and `y`.

Cache and resolution defaults used by the component:

| Setting | Default |
| --- | --- |
| `cache-bytes` | 67108864 |
| `capture-concurrency` | 2 |
| `columns` | 4 |
| `overscan-rows` | 1 row above and below |
| `max-live-iframes` | 4 |
| `resolution-levels` | 0.25, 0.5, 1, 2 |
| `max-resolution-scale` | 2 |
| `resolution-upgrade-delay` | 250 ms |
| `adaptive-resolution` | true |

A 390×844 CSS design becomes bitmaps of 98×211, 195×422, 390×844, and 780×1688 at those four levels. The iframe stays 390×844 CSS pixels.

Official references cited by the component notes: [Chrome concepts](https://developer.chrome.com/docs/web-platform/html-in-canvas/concepts), [Chrome 2D API](https://developer.chrome.com/docs/web-platform/html-in-canvas/2d), and the [WICG proposal](https://github.com/WICG/html-in-canvas).

## 10. Commands

All commands run from the repository root (`.`). Append npm options after `--`. For Node scripts append arguments directly. Use one argument alternative at a time. A dash means no additional argument is needed. The build effects below include replacing `dist/`.

For the exact entry points and chained commands, see [package.json](package.json). Tests use local fixtures. The browser suites need a Chrome installation or a compatible executable selected via `CHROME_BIN`.

### Everyday design

| Command | Purpose | Directory | Arguments | Output | Side effects |
| --- | --- | --- | --- | --- | --- |
| `npm ci` | Install locked dependencies | `.` | — | Installation summary | Replaces node_modules/ |
| `npm run create-project -- my-app` | Create project | `.` | `my-app` | My App | New projects/my-app/ only |
| `npm run dev` | Vite and local project previews | `.` | `--port N / -p N` | Loopback URL | HMR and temporary project output |
| `npm run dev:static` | Compatibility alias for `dev` | `.` | `--port N / -p N` | Loopback URL | Same as `dev` |

### Static build and preview

| Command | Purpose | Directory | Arguments | Output | Side effects |
| --- | --- | --- | --- | --- | --- |
| `npm run build` | Generate site | `.` | — | Project and file counts | Replaces dist/ |
| `npm run preview` | Serve existing `dist/` | `.` | `--port N / -p N` | Loopback URL | HTTP server only |

### Tests and maintenance

| Command | Purpose | Directory | Arguments | Output | Side effects |
| --- | --- | --- | --- | --- | --- |
| `npm run typecheck` | Vue SFC and TypeScript | `.` | — | vue-tsc diagnostics | No output files |
| `npm test` | Repository tests | `.` | — | Node test summary | Temporary fixtures |
| `npm run test:dev` | Vite HMR, project reloads, Markdown, error recovery and cleanup | `.` | — | Browser assertions | Temporary project and loopback server |
| `npm run test:components` | Component interactions | `.` | — | Browser assertions | Temporary apps and server |
| `npm run test:canvas` | Run four suites | `.` | — | Combined exit status | All four effects below |
| `npm run test:canvas:unit` | Renderer and cache | `.` | — | Node test summary | No report file |
| `npm run test:canvas:integration` | Integration and groups | `.` | — | Node test summary | Local tests |
| `npm run test:canvas:e2e` | Canvas in browser | `.` | — | Case results | Writes canvas-e2e.json |
| `npm run test:canvas:portal` | Viewer and local static server | `.` | — | Case results | Build + canvas-portal.json |
| `npm run test:canvas:virtualization` | Viewport smoke test | `.` | — | Browser metrics | Writes virtualization-smoke.json |
| `npm run test:canvas:acceptance` | Device checks | `.` | `--headed` | devices.json or headed.json | Report directory and screenshots |

### Benchmarks

| Command | Purpose | Directory | Arguments | Output | Side effects |
| --- | --- | --- | --- | --- | --- |
| `npm run benchmark:canvas` | Compare baseline | `.` | `--stress` | Measurements | Writes canvas-benchmark.json by default |
| `npm run benchmark:canvas:stress` | 200 boards by default | `.` | — | Measurements | Writes canvas-benchmark-stress.json |
| `npm run benchmark:canvas:regression` | Regression runs | `.` | `--job=pilot --counts=12 --repeats=1 --resume` | Run data | Writes reports and checksums |
| `npm run benchmark:canvas:report` | Summarize saved runs | `.` | — | CSV, JSON, Markdown | Overwrites summaries |

### Optional integration only

| Command | Purpose | Directory | Arguments | Output | Side effects |
| --- | --- | --- | --- | --- | --- |
| `node scripts/integrations/opendesign/cli.mjs` | Check optional CLI | `.` | — | Version and path | Probes local CLI |
| `node scripts/integrations/opendesign/bind.mjs` | Register folder | `.` | `my-app` | Binding status | External registration + local metadata |
| `node scripts/integrations/opendesign/sync.mjs` | Export designs | `.` | `my-app / --all` | Sync status | Replaces synced/ on success |

Replace the example slug for `create-project`. Omitting the slug for optional sync selects all eligible projects. See section 6.

Run report-producing scripts in a disposable checkout. Output files can overwrite previous runs. Acceptance and regression scripts default to `components/html-canvas/benchmark/reports/phase01-03-full-regression/`. Set `CANVAS_ACCEPTANCE_DIR` to a fresh path. The two legacy review benchmarks require Git object `2b43946`. Check `git cat-file -t 2b43946` first. This object is absent in the tested clone.

### Side effects

| Command | Writes | Failure |
| --- | --- | --- |
| `create-project` | A new `projects/<slug>/` only if absent. | See [Project Management](#5-project-management). Exit code 1. |
| `node scripts/integrations/opendesign/bind.mjs` | External folder registration and local binding fields. | Check pending registration before retrying. |
| `node scripts/integrations/opendesign/sync.mjs` | `preview/synced/`, binding files, locks, and staging directories. | Previous synced preview kept. Exit code 1. |
| `build` | Deletes `dist/`, then recreates it. | Broken screen references exit 1 after printing `错误：`. Warnings for a missing default page, missing page-config file, or missing prototype do not fail the build. |
| `dev`, `dev:static` | Vite cache and disposable snapshots. No write to `dist/`. | An initial failure stops startup. Later errors leave the last successful snapshot available. |
| `preview` | Serve existing files without rebuilding. | A missing entry or a symbolic link in the output stops startup. Rebuild with `npm run build`. |

## 11. Configuration

### Local port

Use `npm run dev -- --port 8000` or `npm run preview -- -p 8000`. An explicit port takes precedence over `PORT`. The default is `127.0.0.1:8787`. If the default is busy, the server prints another free port. An explicitly requested busy port fails. No account, provider configuration or environment file is required.

### Optional OpenDesign environment

`OPEN_DESIGN_CLI`, `OD_BIN`, `OD_DAEMON_URL`, and `OD_SIDECAR_CLIENT_ENDPOINT` are optional overrides. See [OpenDesign Integration](#6-opendesign-integration).

### Page config

`projects/<app>/preview/index.html` holds:

- `<title>` for the workbench document title.
- `<meta name="description">`.
- `<meta name="opendesignportal-default">`.
- `<meta name="opendesignportal-prototype">`.
- `<script id="opendesignportal-pages" type="application/json">`.

`projects/<app>/screens.config.js` overrides the screens array when it default-exports an array.

Per-file meta `opendesignportal-label`, `opendesignportal-group`, `opendesignportal-device`, and `opendesignportal-order` are read and then overridden by `#opendesignportal-pages`.

## 12. Local Development

Start `npm run dev` once. Vite serves the portal module graph under `/__vite/` with HMR. Saving project metadata, `screens.config.js`, HTML, CSS, scripts or a PRD triggers a filtered, validated rebuild. The workspace reloads on success. Check the terminal if it still shows an older version. Reload separately opened original files manually.

To inspect the static output independently, run

```bash
npm run build
npm run preview
```

Both commands use `serve-static` for project files on loopback. Only `dev` exposes Vite modules. Local previews support `.html` and `.htm` aliases, so `/my-app/screens/home` can open `/my-app/screens/home.html`. Use the explicit filename for sharing. A project directory such as `/my-app/` opens its `index.html`. Use HTTP for ES modules, frames and downloads.

The build reads the current workspace, including existing synced files. It accepts no arguments and performs no remote sync or deployment.

## 13. Sharing and Access

Design Workspace does not currently include built-in authentication or access control. Locally, you can open the workspace directly without signing in. Public deployments are accessible to anyone who can reach the deployed site.

If restricted access is required, users can choose access control provided by their own hosting environment.

**Review the whole build.** A direct link opens one screen, but visitors can also browse other projects, PRDs, prototypes and assets in the same build. Links have no built-in expiry. Check files even if they have no navigation entry. Remove private material from the build inputs and rebuild before publishing.

Before publishing, exclude private projects and PRDs, unreleased business material, customer data, API keys, tokens, passwords, private service configuration and assets without publication rights. Inspect every file in `dist/`, including unlisted components. Use a separate workspace containing only approved material for a demo.

Only build and serve trusted content. Same-origin previews can run JavaScript. The PRD and prototype frames have no `sandbox` attribute. Project folders and separate component registries do not isolate untrusted code.

## 14. Deployment

With explicit authorization, publish only the contents of `dist/` to a static HTTP server. Never expose the Git checkout or `projects/`. No production Node.js process, database, authentication server or provider SDK is required.

1. Run `npm ci` and `npm run build`. Check the output with `npm run preview`. A script that constructs asset names dynamically can declare relative preload links for the reference scan.
2. Mount the files at `/` or a prefix such as `/workspace/`. Preserve relative paths, case and explicit filenames. Root-relative links in your own projects still point to the domain root. The build does not rewrite them.
3. Verify the following policies at the host. Static files alone cannot set HTTP response headers. Check the homepage, direct links, reloads, downloads and missing URLs in a fresh browser.

| Behavior | Local preview and recommended host configuration |
| --- | --- |
| Access | Allow `GET` and `HEAD`. Reject writes (locally `405` with `Allow: GET, HEAD`). Disable directory listings. No upload or management endpoint is needed. |
| Routing | Redirect directories to their same-origin trailing slash, serve `index.html` and return `404` for missing files. Avoid a catch-all rewrite to the homepage. Legacy synced URLs use relative HTML redirects. |
| Types | Serve HTML as `text/html`, CSS as `text/css`, JS and MJS as JavaScript, and other assets with matching MIME types. Use `X-Content-Type-Options: nosniff`. |
| PRDs | Set `Content-Disposition: attachment` for downloadable documents if direct links must save files. See [PRD Management](#8-prd-management). |
| Caching | Use `Cache-Control: private, no-store` and `CDN-Cache-Control: no-store` for HTML, downloads, redirects and errors. Styles, scripts, media and fonts use `Cache-Control: public, max-age=0, must-revalidate`. |
| Referrers and indexing | Apply `Referrer-Policy: no-referrer` and `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet` site-wide, including direct file requests. |

The portal and viewer include robots and referrer metadata. `dist/robots.txt` disallows crawling for all agents. For subpath hosting, coordinate that path’s rule in the domain’s root `/robots.txt`. Neither crawler instructions nor `noindex` restrict access.

**Local verification.** Python’s `http.server` served copies of the build at `/` and `/design-workspace/`. Explicit HTML links worked. Extensionless screen URLs returned `404`, POST returned `501`, and attachment, cache and indexing headers were absent. The viewer still downloaded documents. Production hosting on Vercel, Cloudflare Pages, Nginx and other services remains unverified.

### Optional GitHub Pages demo

The [Daylist demo](https://webszy.github.io/design-workspace/) runs under `/design-workspace/` without sign-in. In Chrome 159, we verified the canvas, direct screen links, requirements, components, interactive checklist and site icons. All 63 files [deployed from `8e53d89`](https://github.com/webszy/design-workspace/actions/runs/50071992656) matched the checksums for that commit.

The [Pages workflow](.github/workflows/pages.yml) is scoped to the public Daylist demo in `webszy/design-workspace`. Pull requests and branch pushes do not deploy. A manual run deploys only the site.

1. Review the public repository, including its history. Use a clean checkout of the approved `main` commit with only `projects/demo/`. Run `npm ci`, `npm run typecheck` and `npm run build` with Node.js 24. Inspect every file under `dist/`, including PRDs, unlisted files and bundled assets. Never publish private work or credentials.
2. Compare the full output with the [reviewed file list](.github/pages.sha256). On macOS or Linux with `sha256sum`, run the command below at the repository root. A difference blocks publication. Review new paths and changed bytes before updating the list in a reviewed commit. Never regenerate it automatically in CI.

   ```sh
   find dist -type f -exec sha256sum {} + | LC_ALL=C sort -k2 | diff -u .github/pages.sha256 -
   ```

3. Keep Vite's relative base `./`. Serve a copy under `/design-workspace/` on an ordinary static server. Check the homepage, `demo/`, shared HTML links and reloads. Use relative URLs for assets and favicons in standalone documents.
4. After approval, select **Settings → Pages → Build and deployment → Source → GitHub Actions**. Wait for **Workspace CI** to pass on the exact push to `main`. Under **Actions → Daylist on GitHub Pages → Run workflow**, select `main` and enter the full 40-character SHA. The build rejects extra projects, links and unreviewed output. Only `dist/` goes to the `github-pages` environment.
5. Use the deployment job's returned URL. In a fresh browser, check HTTPS, navigation, Daylist, PRDs, components, prototypes, canvas or fallback, and copied URLs. Confirm that requests stay under the project prefix and inspect console errors and failed requests before sharing the link.

#### Deploy and publish a preview from a tag

The [release workflow](.github/workflows/release.yml) publishes a **pre-release** when the repository owner (`webszy`) pushes a new `release-*` tag. Complete the repository, history and output review above first. Create one tag on the reviewed tip of `main`, for example `release-0.1.0-preview.1`. Start the suffix with an ASCII letter or digit. Subsequent characters may also include `.`, `_`, `+` and `-`. Push only that tag. Moving or deleting a tag does not trigger publication.

The workflow waits for the main push CI, then dispatches the existing Pages workflow on `main` with the tag’s full commit SHA. The `github-pages` environment stays restricted to `main`. Release creation requires a successful deployment in that specific run and a final check that both refs still point to the same commit.

The release uses the existing tag. A matching version heading in [RELEASE_NOTES.md](RELEASE_NOTES.md) supplies the title and bilingual notes. Other labels use GitHub-generated notes. The workflow leaves existing releases and drafts unchanged and never marks a preview as Latest. If publication fails after deployment, the site stays live. Check both runs before retrying.

## 15. Testing and Benchmarks

**Local verification on 2026-12-17.** Type checking, the build, repository tests, browser tests and Canvas acceptance passed in a disposable checkout with Node.js 24 and Chrome 159. The v1 dialog in the template and Daylist now emits the previous `odp-close` before the next `odp-open` when reopened immediately after Escape. Existing projects keep their own component copies. The development server removes its temporary preview on normal shutdown, SIGINT and SIGTERM.

[Workspace CI](.github/workflows/ci.yml) runs on pull requests and pushes to `main`. It uses Node.js 24 and npm on Linux, checks types, runs repository tests, builds the site and uses the runner’s Chrome for component and development tests. Run native Canvas acceptance separately on a compatible browser. CI does not deploy the site.

### Stage 05 · 2026-12-12

New projects and Demo have independent v1 native components. Demo reuses them across eight screens. Run `npm run test:components` to exercise real interactions, repeat mounting, version conflicts, independent documents and edits followed by a rebuild and reload. The extra version exists only in a temporary fixture. `npm run test:canvas` now checks a direct page link in a fresh browser context. See the [Stage 05 Implementation Report](stage-05-implementation-report.md).

### Stage 04 · 2026-12-12

Project creation and builds use local files. The optional adapter owns external binding and export. Copy Prompt can hand off a screen through its repository path. See the [Stage 04 Implementation Report](stage-04-implementation-report.md) for the dependency audit, compatibility notes, test results, and verification limits.

Run `npm test` for repository tests and `npm run build` to check the local catalog and references.

### Browser suites

Tests and benchmarks are local. They do not deploy. Several browser suites need Chrome. `CHROME_BIN` can point at a Chrome binary for the virtualization smoke test. `CANVAS_SMOKE_RESULTS` can name its JSON output.

`npm run test:canvas` runs unit, integration, e2e, and portal in sequence and preserves a failing status. It does not stop the later suites when an earlier one fails.

`npm run test:canvas:acceptance -- --headed` is the headed acceptance entry. `CANVAS_ACCEPTANCE_DIR` selects a fresh measurement directory. For regression jobs only, `--resume` skips completed rounds for the same workspace, browser, script, and arguments. A failed round stays in that directory. A new audit uses a new directory.

Example regression command: `npm run benchmark:canvas:regression -- --job=pilot`. Choose one of `pilot`, `matrix` (default), `budget`, `soak` or `lod`. Use `npm run benchmark:canvas:report` with a complete set of saved inputs.

Environment names used by those scripts and by [components/html-canvas/benchmark/README.md](components/html-canvas/benchmark/README.md): `CANVAS_ACCEPTANCE_DIR`, `CANVAS_E2E_RESULTS`, `CANVAS_SMOKE_RESULTS`, `CANVAS_PORTAL_RESULTS`, `CANVAS_COUNTS`, `CANVAS_RESULTS`, `CANVAS_PHASE2`, `CANVAS_RESUME`, and `PORT`.

### Other recorded runs

Full tables, hardware, and reproduction commands stay in:

- [components/html-canvas/benchmark/README.md](components/html-canvas/benchmark/README.md) — 2026-12-10, arm64 macOS 27.0.1, headless Chrome 158.0.8127.108, baseline commit `2b43946`, 260×340 boards, viewport 1280×900, component viewport 1200×465, DPR 1.
- [components/html-canvas/benchmark/lod-results.md](components/html-canvas/benchmark/lod-results.md) — 2026-12-11, headless Chrome 158.0.8127.108, cached mode, 64 MiB budget, concurrency 2.
- [components/html-canvas/benchmark/virtualization-results.md](components/html-canvas/benchmark/virtualization-results.md) — Apple M4, headless Chrome 158.0.8127.108. The baseline archive after removal of retired project files is `components/html-canvas/benchmark/baselines/phase03-before-virtualization.tar.gz`, SHA-256 `d6f31cf7af32ac396cd26cd4bf3c2fa160c3f13fa2789a0cfdc7be501759e441`, Git HEAD `2b439466cb28930795f7d017beb967f615b794e9` plus uncommitted files at freeze time.
- [components/html-canvas/benchmark/reports/phase01-03-full-regression/](components/html-canvas/benchmark/reports/phase01-03-full-regression/) — component regression measurements.

Component benchmark summary from the 2026-12-10 independent-component run. The arrow is old path to cached path. The idle-CPU column and the remaining Phase 02 notes stay in the linked benchmark file.

| Boards | First paint ms | Iframes after first paint | Renderer RSS after browse (MiB) | Pan/zoom FPS | P95 ms |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 12 | 52 → 107 | 12 → 0 | 531.5 → 526.0 | 60.0 → 60.0 | 16.7 → 16.7 |
| 20 | 94 → 105 | 20 → 0 | 544.5 → 530.1 | 60.0 → 60.0 | 16.8 → 16.7 |
| 50 | 148 → 115 | 50 → 0 | 592.0 → 530.9 | 60.0 → 60.0 | 16.7 → 16.8 |
| 100 | 310 → 120 | 100 → 0 | 660.9 → 533.0 | 60.0 → 60.0 | 16.7 → 16.8 |

### Known limitations

- Editing is file-based. There is no built-in visual editor, real-time coediting, user directory or per-project access control. Git history requires your own commits. Assets live in folders. External dependencies can break offline use.
- Native painting is experimental. Test interaction in the original HTML page. See [Deployment](#14-deployment) for local coverage and host-specific limitations.

## 16. Troubleshooting

| Symptom | What to check |
| --- | --- |
| `npm ci` fails | Run `node -v` and `npm -v`, verify `package-lock.json` is present and check registry connectivity. If the lock and package disagree, use matching versions from the same checkout. Retry `npm ci` with dev dependencies. |
| Server fails to start | Run `npm run build` separately to isolate errors. For an occupied explicit port, try `npm run dev -- --port 8000` on a free port. Open the printed URL. |
| Missing app or stale preview | Check `projects/my-app/preview/index.html` and the slug. Run `npm run build`, confirm the app count and reload `/` with search cleared. Edit sources, never `dist/`. |
| Missing page or assets | Open `/my-app/screens/home.html` directly. Inspect Network for 404s, check exact case and relative paths, then check the Screens group and any `screens.config.js` overrides. |
| Plain component text | Open `/my-app/#components`. Verify both v1 entries return 200, the script uses `type="module"` and the page console has no module errors. Use HTTP instead of `file://`. |
| Hosted assets return 404 | Compare the request path with `dist/`. Check the mount prefix and trailing slash. Correct source references and rebuild before an authorized redeploy. |
| `<slug> 被锁定` | Wait for the current project operation. If that process is gone, remove the empty `.opendesignportal-<slug>.lock` directory and retry. |
| Build prints `错误：` and exits 1 | A screen reference does not resolve, or a synced manifest entry is missing. The message includes the path. |
| Build warns about a default page or prototype | The meta or page-config path is not in the catalog. The build still finishes. |
| A reviewer cannot open a copied URL | Loopback links only work on your machine. Copy the deployed address or provide the source and its relative assets. |
| Blank canvas | Check the original URL and console. Without native support, expect the portal iframe fallback after `unsupported`. |
| A screen looks clipped or missing images in the canvas | See the snapshot limits in [HTML Canvas](#9-html-canvas). Cross-origin images, `url()` assets, and `display: none` content are not painted. |

### Optional OpenDesign integration only

| Symptom | What to check |
| --- | --- |
| `找不到支持项目、文件及 HTML 导出的 OpenDesign CLI` | Install OpenDesign, or set `OPEN_DESIGN_CLI` to `daemon-cli.mjs` or a compatible `od`. Run `node scripts/integrations/opendesign/cli.mjs`. |
| `系统 od 不能用作 OpenDesign CLI` | `PATH` resolved to `/usr/bin/od` or `/bin/od`. Set `OPEN_DESIGN_CLI`. |
| `无法连接 OpenDesign Daemon` | Open the desktop app. Confirm `OD_DAEMON_URL` or `OD_SIDECAR_CLIENT_ENDPOINT` if you overrode them. |
| `同一目录已关联多个 OpenDesign 项目` | Put the correct `openDesignProjectId` in that app's `project.json`. |
| `上次导入结果未确认` | If OpenDesign shows the project, write its id into `project.json`. If it does not, remove `.opendesignportal-binding.json` and retry. Do not remove the binding file when an import may have succeeded. |
| `同步目录含有新增或手工修改的文件` | `preview/synced/` does not match its manifest. Move the handmade files out. Do not edit synced output in place. |

## 17. Agent Guide

Read [AGENTS.md](AGENTS.md) before editing. For an app task, also read that app's `AGENTS.md` and `DESIGN.md`. Unfilled `DESIGN.md` entries are not decisions. Do not invent colors, type, spacing, radius, shadow, icons, components, or interaction rules for those blanks.

Do not deploy, publish or change remote settings without an explicit request. Do not commit secrets, environment files or conversation logs.

**Quick reference.** Follow the root and app rules first. For `my-app` use `projects/my-app/preview/screens/home.html` and the two matching v1 imports in [Create your first UI](#create-your-first-ui). Keep changes out of `portal/`, `components/html-canvas/`, `scripts/`, `_template/` and unrelated projects. Verify `/my-app/#screens` and the original page. For component edits run `npm run test:components`. For authorized Core or integration boundary changes run `npm test` and `npm run build`. Report failed or skipped checks separately.

### Edit and verify an app

Use the [Component Reuse Protocol](AGENTS.md#component-reuse-protocol) for screens and prototypes. Copy Prompt includes the detected component entry when available. For a historical page follow its actual imports. Keep the receiving codebase's own conventions when implementing a handoff elsewhere.

1. For a fresh checkout, run `npm ci` from the repository root. For a new project, replace `my-app` in `npm run create-project -- my-app` with the requested slug. Existing projects can be edited directly.
2. Read the app rules, `project.json` if present, the relevant `prd/` version, and the existing preview files. Check `preview/index.html` for page settings and `screens.config.js` for screen overrides. Keep each app's visual decisions separate.
3. Make scoped source edits within that app. Put runnable files in [Design Assets](#7-design-assets) locations. Use relative paths under `preview/`. Keep original references and historical requirements intact.
4. Start `npm run dev` or use the existing development session. Check `/`, `/<app-name>/`, affected views, links and assets. Use `npm run build` and `npm run preview` to check delivery.
5. For handoff, open the screen's AI button and copy the prompt. A local recipient needs access to the referenced HTML and assets.
6. If asked to commit, include the full current change except gitignored files, including generated exports and their manifest when present.

### Generated files and optional tools

Never hand-edit `dist/` or `preview/synced/`. A prompt can point at a generated preview for reference. Change its original source. Only when the user chooses external export, follow [OpenDesign Integration](#6-opendesign-integration). Preserve tool metadata and rebuild after a successful export.

### PRD versions

Put a new formal requirements version in a new `prd/vX.Y/` directory with the full document set. Update `version.json` with confirmed details. Leave legacy files in place. Do not invent a date or changelog. Do not bump a version for formatting.

### Actions that need an explicit yes

- Publishing `dist/` or changing a hosting service
- Editing another app or `shared/`
- Deleting an app directory, a PRD version, or a lock that might still be live
- Force-pushing, or any other remote Git operation the user did not ask for
