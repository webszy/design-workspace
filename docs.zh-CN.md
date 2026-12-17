[English](docs.md) · [产品介绍](README.zh-CN.md) · [MIT 许可证](LICENSE) · [GitHub Issues](https://github.com/webszy/design-workspace/issues)

# Design Workspace

> **Early Preview · 早期概念预览 · Clone. Design. Share.** 本指南介绍当前可用实现。原生画布渲染仍属实验性能力，架构和使用方式可能变化。规划中的功能不属于操作步骤。首次使用请从[本地演示](#2-快速开始)开始。

本文件是给人和 Coding Agent 执行的技术参考。产品定位在 [README.zh-CN.md](README.zh-CN.md)。Agent 行为规范在 [AGENTS.md](AGENTS.md)。某个 App 自己的 `AGENTS.md` 和 `DESIGN.md` 仍然约束该 App。

下文以本仓库的代码和配置为准。历史测量保留原来的日期、机器和适用范围。它们不是性能承诺。

## 目录

1. [概述](#1-概述)
   - [环境要求](#环境要求)
2. [快速开始](#2-快速开始)
   - [创建第一个设计项目](#创建第一个设计项目)
   - [创建第一个 UI 设计](#创建第一个-ui-设计)
   - [日常设计工作流](#日常设计工作流)
   - [AI 辅助设计（可选）](#ai-辅助设计可选)
   - [构建与分享](#构建与分享)
3. [架构](#3-架构)
4. [仓库结构](#4-仓库结构)
5. [项目管理](#5-项目管理)
6. [可选的 OpenDesign 集成](#6-opendesign-集成)
7. [设计资产](#7-设计资产)
   - [原生设计组件](#原生设计组件)
8. [PRD 管理](#8-prd-管理)
9. [HTML Canvas](#9-html-canvas)
10. [命令](#10-命令)
11. [配置](#11-配置)
12. [本地开发](#12-本地开发)
13. [分享与访问范围](#13-分享与访问范围)
14. [部署](#14-部署)
15. [测试与性能记录](#15-测试与性能记录)
   - [已知限制](#已知限制)
16. [故障排查](#16-故障排查)
17. [Agent 指南](#17-agent-指南)

## 1. 概述

Design Workspace 是一个开源、本地优先的 UI 设计工作台。每个项目都在 `projects/` 下有独立目录。你可以直接在项目文件中设计，在门户预览，自行决定是否部署。无需 AI 服务或第三方设计工具。

仓库名和 npm 包名均为 `design-workspace`。Node.js 用于本地开发与构建，线上只需静态 HTTP 托管。

设计预览页是 HTML、CSS 和 JavaScript。门户不会给这些页面再加一层应用框架。

| 原则 | 在本仓库中的含义 |
| --- | --- |
| Agent Agnostic | Agent 阅读 `docs.md` 或 `docs.zh-CN.md`、`AGENTS.md`，以及目标 App 的 `AGENTS.md` 和 `DESIGN.md`。 |
| Local First | 需求、规范、设计稿和素材留在 App 目录里。 |
| Git First | 提交源文件，以及项目规则要求提交的同步产物。不要提交密钥或 `dist/`。 |
| Self-hosted | 按需选择静态托管环境，只发布 `dist/`。本地设计无需部署。 |

安装完成后，编辑文件和本地预览无需账号、外部 AI 服务或已部署的站点。下载依赖、加载自行引用的远程资源以及部署可能需要网络。

### 环境要求

准备 Git、编辑器、浏览器和支持 v3 锁文件的 npm。Node.js 需满足 `^20.19.0 || >=22.12.0`，与 [Vite 的环境要求](https://vite.dev/guide/) 一致。推荐使用 Node.js 24。本次使用 macOS arm64、Git 2.55.0、Node.js 24.19.0、npm 12.2.0 和 Chrome 159 验证，未验证其他平台。可先用 `git --version`、`node -v`、`npm -v` 核对。

克隆和首次安装通常需要联网。安装时请包含开发依赖。构建使用 `parse5`，静态服务使用 `serve-static`。浏览器测试使用同一次安装提供的 `playwright-core`。静态预览无需托管账号，也无需单独安装 CLI。依赖和资源都在本地时，可以断网继续编辑、构建和预览。远程字体、API、在线工具和部署仍需网络。

## 2. 快速开始

**克隆。** 在没有同名 `design-workspace/` 文件夹的父目录中执行以下命令，下载仓库并进入根目录。

```bash
git clone https://github.com/webszy/design-workspace.git
cd design-workspace
```

**本地启动。** 以下命令在仓库根目录执行。`npm ci` 按锁文件安装依赖，替换已有的 `node_modules/`。让第二条命令启动的 Vite 开发服务保持运行。

```bash
npm ci
npm run dev
```

打开终端打印的地址，通常为 `http://127.0.0.1:8787/`。如果该端口被占用，以实际输出为准。点击 **Daylist** 进入 `/demo/`，检查 Daylist 引导页，再从分组工具栏 切换到 **02 Today**。这里展示的是使用示例数据的界面。保留该终端，在第二个终端进入同一仓库根目录执行后续命令。结束时用 Ctrl+C 停止服务。

### 创建第一个设计项目

```bash
npm run create-project -- my-app
```

命令把本地模板复制到 `projects/my-app/`。项目列表自动刷新后，点击 **My App** 进入 `/my-app/`。界面设计栏目初始为空，组件栏目已有示例。生成的文件见[项目目录树](#4-仓库结构)。下一步手动添加 `home.html`。

标识必须以小写英文字母开头，只能使用小写英文字母和数字，单词间可用一个连字符分隔。保留名见第 5 节。目录名与 `project.json` 中的 slug 必须一致。可修改 `name` 和 `desc` 调整卡片名称和搜索信息，文档标题在 `preview/index.html` 中修改。保存后开发预览自动更新，静态交付前重新构建。重复建项会校验已有项目，不会覆盖。当前没有重命名或删除项目的命令。

### 创建第一个 UI 设计

**设计。** 阅读根目录 `AGENTS.md` 及新项目的 `AGENTS.md` 和 `DESIGN.md`。本例设计一个计时器界面，点击按钮可切换到休息时长，不执行倒计时。把完整示例保存为 **`projects/my-app/preview/screens/home.html`**。构建会按路径发现页面，用标题作为页面名称，无需注册、额外元数据或 CDN。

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

CSS 复用模板里的设计变量。每个文档加载**同一版本**的样式表与模块。模块注册 `odp-button`，内联脚本处理点击。需要图片时，先把文件放到 `preview/assets/cover.png`，再在本页写 `<img src="../assets/cover.png" alt="Cover">`。页面目录加深时相应调整相对路径。引用的文件都放在本项目 `preview/` 内。

1. 保存文件。在 `/my-app/#screens` 选择 **Focus timer**，预览应显示 `25:00`。
2. 点击**打开**，在原页面 `/my-app/screens/home.html` 测试交互。点击 **Take a break**，应显示 `05:00`。缓存画布展示的是快照。
3. 在源文件中把 `25:00` 改为 `15:00` 并保存。校验通过后工作台自动刷新。若另开了 HTML 原页面，请手动刷新那个标签页。

### 日常设计工作流

- 在 `prd/v1.0/` 维护需求，在 `DESIGN.md` 记录设计决策。正式需求变更时保留旧目录，在 `prd/v1.1/` 保存完整新版，详见第 8 节。
- 把 `home.html` 和 `home_v2.html` 放在同一目录中对比，浏览器支持时可在画布平移和缩放。把交互流程入口放在 `preview/prototypes/index.html`，打开 `/my-app/#prototypes` 体验。
- 添加控件前先看 `/my-app/#components`，优先配置已有组件。确需新增可复用组件时，同步维护实现、模块入口、样式、README 和真实预览，详见第 7 节。
- 用 `git status --short` 检查新增文件，用 `git diff -- projects/my-app` 查看已跟踪文件的修改。提交阶段性成果前检查整个工作树有无敏感内容。不同项目使用独立标识，从 `/` 切换。

### AI 辅助设计（可选）

可以使用任意能操作本地文件的 Agent。用自然语言说明需求，在门户检查效果，再提出下一轮修改。处理私人文件前先确认工具会向外发送哪些数据。新项目提示词示例：

> 阅读根目录 AGENTS.md 和 projects/my-app/ 下的 AGENTS.md、DESIGN.md、project.json，检查组件 README、设计变量和已有页面。只新建 projects/my-app/preview/screens/home.html，按 docs.zh-CN.md 的计时器示例实现。文件已存在时停止。复用本地 v1 按钮和样式，设计决策缺失时先询问。不要修改其他项目、共享文件或门户框架。构建后在浏览器验证页面、本地资源和休息按钮。报告修改路径、检查结果和失败项。不要部署或提交。

### 构建与分享

**按需分享。** 到这里已可以独立完成本地设计。

- **本地预览。** 运行 `npm run dev`，直接打开终端显示的回环地址。该地址仅限本机使用。
- **静态构建。** 运行 `npm run build` 重建 `dist/`。检查门户、所有项目预览、资源和 PRD。发布前排除私人文件、凭证和敏感数据。
- **自主部署。** 用 `npm run preview` 检查已有构建，核对[访问范围](#13-分享与访问范围)。获授权后只将 `dist/` 发布到自选的静态托管环境。在托管站点中选择页面，点击 **复制链接**。

## 3. 架构

### 当前架构

**Vue 3 + Vite + TypeScript + Native Web Components + Independent HTML Canvas Engine**

左侧通栏放置项目搜索和分类导航。按 Ctrl+K 或 ⌘K 可按名称、标识和简介查找项目。右侧标题栏操作当前文件，工具栏切换画板组，底部状态栏显示所选画板和缩放比例。宽度不超过 880px 时使用抽屉导航，按 Escape 关闭。

Vue 3 门户使用 TypeScript、组合式 API、单文件组件与原生 CSS。Apple × Linear 设计变量、随系统切换的深浅主题仅用于工作台外壳。项目在自己的文档内加载 HTML、CSS、JavaScript 和自定义元素，无需 Vue 运行时。

**构建流程。** Node 校验项目配置，生成目录、页面元数据和 PRD 版本。Vite 只构建一次门户，使用相对资源地址，关闭自动清空输出目录。Node 为每个项目生成入口，复制过滤后的资源、原生组件、独立画布引擎与 PRD，最后校验本地引用。项目链接使用真实目录、查询参数和 URL 片段，无需路由兜底、Cloudflare Worker 或生产 Node 服务。

**Integration** 可复用 Core 的文件处理和项目锁。Core 不导入具体适配器。可选的 [OpenDesign 集成](#6-opendesign-集成)把 HTML 和资源输出到本地 `preview/synced/`。构建读取已有产物，无需验证外部项目 ID、连接 daemon 或发起导出。项目文件可供不同 Agent 和设计体系使用，各 App 自行决定视觉规范。

| 部分 | 职责 |
| --- | --- |
| `portal/` | 公司门户和共用项目工作台的源文件。 |
| `projects/<app>/preview/` | 该 App 可运行的设计文件。 |
| `scripts/build.mjs`、`scripts/site.mjs` | 静态构建命令和共用的目录生成、组装与校验流程。 |
| `scripts/projects.mjs`、`scripts/create-project.mjs` | 项目发现、字段校验、目录锁和本地脚手架。 |
| `scripts/integrations/opendesign/` | 可选的 CLI 发现、目录绑定和本地导出。 |
| `components/html-canvas/` | 在浏览器里绘制同源 HTML 的组件。门户是它的一个宿主。组件不了解清单。 |
| `scripts/develop.mjs`、`scripts/dev-snapshot.mjs` | Vite 提供门户热更新。每次项目重建在新进程和临时目录中完成。 |
| `scripts/dev.mjs` | 已有 `dist/` 的只读预览及共用静态 HTTP 处理。 |

构建把 html-canvas 的运行时模块和 `styles.css` 复制到 `dist/html-canvas/`。它不复制 `components/html-canvas/examples/` 或 `components/html-canvas/benchmark/`。

构建从 `project.json` 读取项目信息。预览文件过滤会排除项目元数据文件、`DESIGN.md`、`AGENTS.md`、`README.md`、`references/`、`shared/` 和隐藏路径。分享前请检查完整产物，构建无法识别页面或资源内的敏感内容。

### 规划架构

可视化编辑和更完整的设计资产管理仍属后续方向。当前工作台直接读取文件和清单，无需资产数据库。

## 4. 仓库结构

以下列出完成教程后的主要路径。日常设计只编辑 `projects/` 下的目标项目。门户、画布引擎、脚本、模板和测试属于框架维护范围。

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

`_template/` 是新 App 的脚手架，不是产品 App。`dist/` 是构建输出，已被 Git 忽略。

| 路径 | 职责 |
| --- | --- |
| `portal/` | 门户首页和共用工作台的源文件。 |
| `shared/` | 公司级规范、组件、模板和素材。不会发布。 |
| `_template/` | 由 `create-project` 复制。 |
| `projects/<app>/preview/` | 该 App 可部署的预览。 |
| `projects/<app>/references/` | 原始参考。不参与构建。 |
| `projects/<app>/prd/` | 构建时复制到 `dist/` 的 PRD 文档与资源。 |
| `dist/` | 生成的站点。门户在根路径，每个 App 在 `/<slug>/`。 |

一个 App 是 `projects/` 的直接子目录，并且包含 `preview/index.html`。隐藏目录和 [项目管理](#5-项目管理) 中的保留名称会被跳过。

`shared/README.md`、`_template/README.md` 和 `components/html-canvas/README.md` 是这些目录自己的说明。

| 源文件 | 内容 |
| --- | --- |
| `portal/index.html`、`portal/src/main.ts`、`portal/src/App.vue` | 共用入口，根据当前目录加载项目列表或工作台。 |
| `portal/src/layouts/`、`views/`、`components/` | 工作台布局、内容页、导航和控件。`CanvasViewer.vue` 负责挂载点、监听和销毁。引擎负责渲染、坐标、虚拟化和缓存。 |
| `portal/src/types.ts`、`services/`、`i18n.ts`、`styles/` | 目录和路由类型、导航、剪贴板、按需加载引擎、国际化及样式变量。 |
| `portal/screen-prompt.js`、`portal/screen-label.js`、`portal/component-frame.js` | 设计稿提示词、标签和组件尺寸测量。 |
| `portal/favicon.ico`、`portal/assets/` | [Design Workspace 图标原稿](portal/assets/design-workspace-icon.svg)、由它生成的 ICO 和 PNG 图标、横向标志及 Web 应用清单。 |
| `scripts/*.mjs` | 本地项目、清单、PRD、预览、构建脚本。 |
| `scripts/integrations/opendesign/` | `cli.mjs`、`bind.mjs`、`binding.mjs`、`sync.mjs`。 |
| `scripts/tests/` | [命令](#10-命令) 中列出的 Node 测试。 |
| `shared/design-systems/`、`shared/components/`、`shared/templates/`、`shared/assets/` | 公司级素材。资源子目录是 `icons/`、`illustrations/`、`images/`、`fonts/`、`animations/` 和 `sounds/`。不会部署。 |
| `components/html-canvas/` | 构建只把 `index.js`、`renderer.js`、`viewport-content.js`、`virtualizer.js`、`cache-manager.js`、`resolution-manager.js`、`html-canvas.js` 和 `styles.css` 复制到 `dist/html-canvas/`。 |

## 5. 项目管理

### 名称规则

`scripts/projects.mjs` 接受匹配 `^[a-z][a-z0-9]*(-[a-z0-9]+)*$` 的 slug。

保留 slug：`shared`、`portal`、`scripts`、`_template`、`dist`、`node_modules`。

同时拒绝与门户资源目录冲突的名字：`assets`、`html-canvas`。

示例 slug：`my-app`。这只是名称示例，不是本仓库自带的 App。

### `project.json`

新项目使用三个字段，例如 `{"slug":"my-app","name":"My App","desc":""}`。

| 字段 | 规则 |
| --- | --- |
| `slug` | 必须与目录名一致。预览地址是 `/<slug>/`。 |
| `name` | 门户卡片标题。为空时使用 slug。工作台文档标题仍来自 `preview/index.html` 的 `<title>`。 |
| `desc` | 项目简介，显示在卡片中并参与搜索。 |

已有项目无需迁移。缺少 `project.json` 时，构建用目录名作为项目名。`desc` 为空时依次使用旧字段 `description` 和页面简介。Core 忽略并保留额外字段，包括历史集成 ID。

### 创建本地项目

```bash
npm run create-project -- my-app
```

命令校验 slug 并取得项目锁。新建时，先把 `_template/` 复制到 `projects/.opendesignportal-create-*/`，替换 Markdown、HTML 和 JSON 中的 `{{APP_SLUG}}` 与 `{{APP_TITLE}}`，再改名为 `projects/<app-name>/`。可以直接在这个目录里编辑文件。有效的已有目录只做校验，保持原样。出错时命令停止，不删除已有 App。

### 锁和临时目录

| 路径 | 含义 |
| --- | --- |
| `.opendesignportal-<slug>.lock/` | 创建、绑定和同步使用的目录锁。进程已死时留下的空锁可以删除，然后重试。 |
| `projects/.opendesignportal-create-*/` | 脚手架临时目录。创建结束后删除。已被 Git 忽略。 |
| `projects/<app>/preview/.opendesignportal-sync-*/` | 可选适配器的同步暂存目录。成功替换或暂存失败后删除。已被 Git 忽略。 |
| `projects/<app>/preview/.opendesignportal-previous/` | 替换期间上一份 `preview/synced/`。成功后删除。已被 Git 忽略。 |
| `projects/<app>/.opendesignportal-binding.json` | `project.json` 尚未就位时暂存的项目 ID。已被 Git 忽略。导入结果还没确认时不要删除。 |

暂存和最终改名在同一个文件系统上。某一个 App 失败时，不会替换该 App 上一份 `preview/synced/`。多 App 同步会先暂存全部选中的 App，再改名。后面的改名失败时，这次已经改名的目录会回滚到上一份同步结果。

## 6. OpenDesign 集成

适配器默认关闭。直接编辑 HTML 的项目可跳到[设计资产](#7-设计资产)。只有需要用 OpenDesign 导入或导出时，才需安装该工具并启动本机 daemon。在 OpenDesign 中只打开目标 App 目录，例如 `projects/my-app/`。它会读取该 App 的 `DESIGN.md`。不要绑定整个仓库。

从仓库根目录直接用 Node.js 运行可选集成脚本。门户的 `package.json` 不再提供这些命令或 `sync` 别名。

```bash
node scripts/integrations/opendesign/cli.mjs
node scripts/integrations/opendesign/bind.mjs my-app
node scripts/integrations/opendesign/sync.mjs my-app
npm run build
```

绑定前先确保 App 已存在。适配器在 `project.json` 中验证或写入 `openDesignProjectId`，保留其他字段。不要编造 ID、写入对话 ID 或 daemon 路径。导入成功但保存 ID 时中断，应保留 `.opendesignportal-binding.json`，核实上次结果后重试绑定命令。

`import-folder` 每次都会新建 OpenDesign 项目。调用之前，脚本在 `metadata.baseDir`、`metadata.userWorkingDir`、`metadata.linkedDirs` 和 `resolvedDir` 中查找当前目录。唯一匹配则复用。匹配到多个 ID 时停止，并要求在 `project.json` 中写明 `openDesignProjectId`。

项目 ID 属于注册它的那个 OpenDesign 实例。之后的命令会核对这个 ID 是否仍指向该目录。

要提交的 OpenDesign 项目文件：`.od/`、`.od-manifest.json`、`.od-frames/` 和 `*.artifact.json`。不要手改这些文件。不要提交 daemon 的数据库、缓存或运行配置。

### CLI 发现

```bash
node scripts/integrations/opendesign/cli.mjs
```

它打印选中的入口路径，以及从最近一层、名称是 `open-design`、`open-design-packaged-app` 或 `@open-design/daemon` 的包中读到的版本。它不注册项目。

查找顺序：

1. 已设置的 `OPEN_DESIGN_CLI` 或 `OD_BIN`。值无效会立即失败。
2. `PATH` 中的 `od`，并跳过 macOS 的 `/usr/bin/od` 和 `/bin/od`。
3. 在 macOS 上，读取 `~/Library/Application Support/Open Design/launcher/channels/stable/namespaces/release-stable` 下的 `runtime.json`，再使用该版本的 `daemon-cli.mjs`。
4. `/Applications/Open Design.app/.../daemon-cli.mjs`，然后是用户 `Applications` 目录中的同一路径。

选中的程序必须在 `--help` 中列出这些能力：

```text
od project list --json
od project info PROJECT_ID --json
od project import-folder PATH --name NAME --json
od files list PROJECT_ID --json
od files read PROJECT_ID FILE_PATH
od export FILE_PATH --project PROJECT_ID --format html --out OUTPUT_PATH
```

本仓库引用的源码位置：[open-design daemon CLI](https://github.com/nexu-io/open-design/blob/main/apps/daemon/src/cli.ts)。

旧版根 README 曾把某一台机器的活动启动器记为 0.27.3，并在示例路径里写了这个版本。脚本不固定版本。以它打印出来的版本为准。

### Daemon 连接

适配器通过官方 CLI 绑定和导出，无需 AI 模型或 MCP 服务。以下环境变量仅作用于该适配器。

| 变量 | 作用 |
| --- | --- |
| `OD_DAEMON_URL` | 已经设置时原样传给 CLI。 |
| `OD_SIDECAR_CLIENT_ENDPOINT` | 已经设置时原样传给 CLI。 |
| 两者都未设置 | 脚本向桌面 sidecar socket 查询当前本地 HTTP 地址，并把该地址和 socket 传给 CLI。桌面 daemon 使用动态端口。 |

sidecar 没有返回地址时，本仓库不设置 `OD_DAEMON_URL`。CLI 随后使用它自己的默认地址。旧 README 把这个默认值写成 `http://127.0.0.1:7456`。本仓库没有把该地址写死。

目录导入令牌由 CLI 通过 sidecar 申请。令牌缺失、连接被拒绝和短超时最多重试三次。请求发出后连接中断则不重试，并保留绑定文件，避免再次调用 `import-folder`。

CLI 的大量标准输出会写到系统临时目录中的文件（`opendesignportal-cli-*` 或 `opendesignportal-export-*`），因为管道可能截断它。导出时的状态文本不会写进 HTML 文件。

### 可选的 OpenDesign 同步

```bash
node scripts/integrations/opendesign/sync.mjs my-app
node scripts/integrations/opendesign/sync.mjs --all
```

不传参数或传入 `--all` 时，只处理已有 ID 或存在待恢复绑定的 App，跳过普通本地项目。新接入的项目先运行 `node scripts/integrations/opendesign/bind.mjs my-app` 完成注册。

| 同步 | 行为 |
| --- | --- |
| 前置条件 | App 有 `preview/index.html`，官方 CLI 能连接对应实例。 |
| 读取 | OpenDesign 文件列表和文件字节，以及 App 内的本地文件。 |
| 写入 | 暂存检查通过后的 `projects/<app>/preview/synced/`，以及 `preview/synced/.opendesignportal-sync.json`。绑定时可能更新 `project.json`。 |
| 不会 | 修改 `preview/` 里的原始设计 HTML，读取或覆盖 `prd/`，或部署。 |
| 失败 | 保留上一份 `preview/synced/`。暂存目录被删除。命令打印 `错误：` 并以非零状态退出。 |
| 检查 | 日志行 `已同步 <slug>：原地使用 N，复制 N，导出 N`。然后运行 `npm run build` 或 `npm run dev`，在浏览器中打开该 App。 |

规则：

- 已经在 `preview/` 中、并且静态依赖也能在该 App 内解析的 HTML，直接使用原件，不导出。
- App 其他位置的独立 HTML 连同依赖，按相同相对路径复制到 `preview/synced/`。例如 `screens/home.html` 变成 `preview/synced/screens/home.html`。
- 其余页面使用 `od export`。本地缺失的相对资源通过 `files read` 写入暂存目录。可以静态解析的 HTML、CSS 和脚本引用会被检查。用 JavaScript 拼资源地址的页面，应和素材一起放在 `preview/` 的对应层级，并在浏览器里验证。
- `preview/synced/` 必须是生成的。如果没有清单，或者文件摘要与 `.opendesignportal-sync.json` 不一致，同步会停止，并要求先把这些文件移出。它不会悄悄搬走手写文件。
- 工作台 `preview/index.html`、`references/`、`project.json`、`DESIGN.md`、`AGENTS.md`、`README.md`、`.od/` 这类点目录，以及 `*.artifact.json`，都不在同步设计列表中。
- 提交 `preview/synced/` 时一并提交 `.opendesignportal-sync.json`。
- 同步不覆盖原始设计文件。

导出页面如果链回工作台，会被写成一个指向项目工作台的短 HTML 跳转。工作台文件本身不会被当作设计页复制。

如果同步页同时有一条公开路径，构建会在原来的公开地址放一个小跳转，指向 `synced/…`。这样旧链接仍然可用，又不会在原路径发布依赖 daemon 的字节。

## 7. 设计资产

### 文件放在哪里

| 种类 | App 内路径 |
| --- | --- |
| 界面 | `preview/screens/` |
| 组件预览 | `preview/components/` |
| 原生组件源码和设计变量 | `preview/assets/components/v/<版本>/` |
| 原型 | `preview/prototypes/` |
| 商店和广告 | `preview/marketing/app-store/`、`google-play/`、`ads/` |
| 页面素材 | `preview/assets/` |
| 原始参考 | `references/` |
| PRD | App 根目录的 `prd/` |

预览 HTML 使用该 App `preview/` 内的相对路径。不要引用 `shared/`、`references/` 或其他 App。要使用公共素材时，先把选定文件复制到 `preview/assets/`。

`shared/` 不会部署。没有明确要求时不要修改它。`_template/` 只作为脚手架。不要在里面填写真实产品的设计决策。

### 原生设计组件

**一次定义，多页复用。** 新项目从 `_template/` 获得独立的版本 `1`。完成安装后可以通过本地 HTTP 离线使用。组件使用 HTML、CSS、ES Modules、Light DOM 自定义元素和浏览器事件，无需框架、组件编译器、CDN、账号或集成。

```text
preview/
  assets/components/v/1/
    index.js               注册自定义元素
    styles.css             引入本版本的变量和组件样式
    tokens.css             项目设计变量
    icon/                  index.js、styles.css、README.md、paths.js
    button/                index.js、styles.css、README.md
    dialog/                index.js、styles.css、README.md
    tabbar/                index.js、styles.css、README.md
  components/v/1/          icon.html、button.html、dialog.html、tabbar.html、
                           preview.css、preview.js
  screens/
  prototypes/
```

**组件版本。** 每张 Screen 显式引用同一版本的样式和模块。`preview/screens/home.html` 和 `preview/prototypes/index.html` 可以直接使用这段代码。目录更深时相应增加 `../`。

```html
<link rel="stylesheet" href="../assets/components/v/1/styles.css">
<script type="module" src="../assets/components/v/1/index.js"></script>
<odp-button variant="secondary" icon="plus">Add</odp-button>
<odp-icon name="settings" size="20" aria-label="Settings"></odp-icon>
```

每个独立预览文档有自己的 Custom Elements 注册表。同一实现重复加载不会重复注册。已有同名元素使用其他实现时，新入口在注册前报错。构建会为 Copy Prompt 记录直接引用的版本入口，并核对能静态识别的 `index.js`、`styles.css`、`tokens.css` 与版本化示例路径是否一致。动态拼接的路径需在浏览器中核对。使用固定目录，不使用 `latest`。Git 记录修改历史，工作台不会自动升级版本。

重复运行 `create-project` 保留已有项目。旧项目接入时，先查找同职责的现有组件。只在相应目录缺失时从模板复制配套的两个版本目录。已有实现需要人工核对兼容性，设计变量遵守本项目已确认的设计决策。运行时不得引用模板、`shared/` 或其他项目。

**设计变量。** 每个版本的 `tokens.css` 使用 CSS 自定义属性管理颜色、字体、间距、圆角、边框、阴影、尺寸、焦点和其他交互状态。模板提供可替换的默认值。Demo 使用自己的 Daylist `--primary`、`--font` 等变量。公共值在该版本统一维护。单个实例可在宿主元素上写 `style="--odp-button-height: 52px"` 等文档列出的覆盖项。页面布局继续由项目样式表负责。

| 元素 | 用法 | 模板契约 |
| --- | --- | --- |
| `odp-icon` | 设置 `name`、`size`、`color` 和 `stroke-width`。带名称的图标具有图像语义，默认作为装饰。未知名称显示问号。 | [Icon](./_template/preview/assets/components/v/1/icon/README.md) |
| `odp-button` | 选择变体和 `sm`、`md`、`lg` 尺寸。内部 `type="button"` 只触发一次原生点击。纯图标按钮须提供名称。`loading` 和 `disabled` 阻止触发。 | [Button](./_template/preview/assets/components/v/1/button/README.md) |
| `odp-dialog` | 组合标题、正文和页脚。调用 `open()`、`close(value)`，监听 `odp-open`、`odp-close`。可选 `backdrop-close`。 | [Dialog](./_template/preview/assets/components/v/1/dialog/README.md) |
| `odp-tabbar` | 为每个 `odp-tabbar-item` 指定值。通过 `active` 设置选中项。页面监听 `odp-change` 并决定如何切换内容。 | [TabBar](./_template/preview/assets/components/v/1/tabbar/README.md) |

**预览与扩展。** 运行 `npm run dev`，打开 `/<app>/#components`。保存后工作台自动刷新。版本分组展示真实交互、变体、状态、API、用法和项目相对源码路径。工作台从同源 iframe 读取文本。`preview.js` 将 `template#usage` 的内容克隆到当前预览文档，页面上的用法示例直接运行项目实现。工作台自身不注册项目组件。

1. 确认组件版本，查看本项目组件 README、变体、变量与其他引用页面。先复用，再用 HTML 属性、JS 属性、内容组合和 CSS 自定义属性调整。
2. 兼容扩展时修改项目自己的实现和限定作用域的样式。同步更新组件 README 和预览，回归所有引用页面。破坏性修改先记录影响，保留稳定实现。
3. 没有同职责组件且需要跨页复用时，在对应版本下创建 `<name>/index.js`、`styles.css` 和 `README.md`。在版本入口引入并注册类，在版本样式表导入样式。元素名称使用项目命名空间，选择器限定在组件内。
4. 在 `preview/components/v/<版本>/<name>.html` 中按现有示例加载同一入口。提供标题、`description`、`odp-variants`、`odp-states` 和 `odp-api` 元数据、`template#usage` 以及带 `data-component-root` 的测量根节点。`preview.js` 和 `preview.css` 只供示例使用。其他组件预览保留原有卡片。

**构建和交付。** 构建沿用项目相对路径，运行文件进入 `dist/<app>/assets/components/v/1/`，示例进入 `dist/<app>/components/v/1/`。本地交付页面时附带相对依赖，必要时另外提供源码目录的 README。部署后的示例和辅助文件均可直接访问。组件 README 不进入构建。

### 页面清单

构建扫描 `preview/`、`preview/synced/` 与 `prd/`。编译后的门户模板仅在输出目录中替换项目入口。项目源文件 `preview/index.html` 继续提供元数据和配置。

打开项目后进入 Screens。

| 路径 | 清单分组 | 工作台分类 |
| --- | --- | --- |
| App 根目录的 `prd/` | prd | PRD |
| `screens/` | screens | Screens |
| `prototypes/` | prototypes | Prototypes |
| `components/` | components | Components |
| `marketing/app-store/` | app-store | App Store |
| `marketing/google-play/` | google-play | Google Play |
| `marketing/ads/` | ads | Ads |
| 其他 HTML | screens | Screens |

App Store 和 Google Play 各自使用独立画布，按目录或配置分组展示 HTML 画板。广告保留文件列表。

App Store 也按原始尺寸展示 `preview/marketing/app-store/<语言代码>/` 下的编号 PNG。每种语言独立分组，按数字升序排列。同一排从左到右依次为 `1.png`、`1-a.png`、`1-b.png` 等，下一编号另起一排。变体后缀支持单个字母 a–z。同名 SVG 供编辑使用，不单独展示。


可列入的扩展名：HTML、SVG、常见位图、MP4、WebM 和 PDF。分类目录之外只列入 HTML。`.gitkeep` 不会部署。`preview/index.html` 不会进入画布。

门户卡片：

- 标题：`project.json` 的 `name`，否则是 slug。
- 副标题：slug。
- 卡片显示 `desc`。搜索匹配 `name`、`slug` 和 `desc`。
- 预览地址使用 slug。
- 图标：`preview/assets/` 中第一个存在的 `icon.svg`、`icon.png`、`icon.webp`、`icon.jpg`、`icon.jpeg`、`app-icon.svg` 或 `app-icon.png`。没有图标时，卡片显示名称的字母标记。
- 可在 `preview/assets/cover.webp` 放置封面，也支持 PNG、JPEG 和 AVIF。点击卡片打开项目，底部数字链接到实际有内容的分类。

### 页面、分组、注释和链接

App 根目录的 `screens.config.js` 可以默认导出 Screens 数组。该数组替换 `preview/index.html` 里内联的 `screens` 列表。其他页面设置仍来自 JSON 脚本 `#opendesignportal-pages`。

| 键 | 作用 |
| --- | --- |
| `file` | 相对 `preview/` 的路径，例如 `screens/today.html`。 |
| `label` | 工作台标签。 |
| `group` 或 `section` | 页面组。优先于 `<meta name="opendesignportal-group">`。 |
| `order` | 排序。组的顺序取决于该组在排好序的列表里第一次出现的位置。 |
| `device` | `mobile`（390×844）、`tablet`（768×1024）或 `desktop`（1440×900）。 |
| `annotations` | `{ x, y, text }`。`x` 和 `y` 是 0 到 100 的百分比。 |
| `description` | 显示在该页面下方的说明。空白会折叠，文本保留 240 个字符。空字符串不改变布局。 |
| `width` 和 `height` | 组件上两项都写才锁定预览尺寸。清单的尺寸辅助函数会拒绝小于 200 或大于 4000 的屏幕尺寸。组件尺寸可以短于一屏。 |
| `prototype` | 原型入口的字符串路径。 |

省略 `group` 时，`screens/` 下的一级目录成为组。`home.html`、`home_v2.html`、`home_v10.html` 这类平铺文件归入 `home` 组。其他独立文件各自成组。组内先按配置顺序，然后是未指定顺序的文件，再按文件名中的版本号排列。

省略 `device` 时，`scripts/catalog.mjs` 读取路径。路径中的词 `desktop` 或 `wide` 选择 desktop。词 `tablet` 或 `ipad` 选择 tablet。其余路径是 mobile。

省略 `label` 时，清单依次使用页面的 `opendesignportal-label` 元数据、与文件名不同的文档 `<title>`，否则使用文件名的可读形式。连字符和下划线变成空格。全小写或全大写的词会把首字母大写，大小写混合的词保持原样。同一列表里重复的标签会在括号中附上文件路径。

`<meta name="opendesignportal-default" content="screens/today.html">` 记录默认文件。工作台仍打开清单顺序中的第一组，而不是只打开这个默认文件。默认页缺失，或配置指向不存在的文件，构建给出警告，但不会失败。

`<meta name="opendesignportal-prototype">` 可以指定原型入口。页面配置里的 `prototype` 字段优先。文件不存在时，Prototypes 这一栏为空。单独的 `prototypes/purchase.html` 不会变成入口。存在 `prototypes/index.html` 时，它是默认入口。

Hash 路由：

| URL | 打开 |
| --- | --- |
| `/<app>/#screens` | 第一个页面组 |
| `/<app>/?group=home#screens` | `home` 对比组 |
| `/<app>/#screens/screens/home_v2.html` | 包含该文件的组，并选中该文件 |
| `/<app>/#prd` | 最新 PRD 版本 |
| `/<app>/?version=v1.0#prd` | 该 PRD 版本 |
| `/<app>/#prd/prd/index.html` | Legacy 中的一份 HTML |
| `/<app>/#prd/prd/v1.0/index.html` | 该版本中的一份 HTML |
| `/<app>/#preview` | 与 `#screens` 相同 |

组链接可以刷新，也可以通过浏览器历史恢复。

工作台中的 Screens：

- 右侧工具栏显示分组和页数，分组较多时可横向滚动。标题栏可收起或展开侧边栏。
- 打开时选择清单顺序中的第一个有效组。
- 只有当前组的 Screen HTML 会作为 Artboard 交给 `components/html-canvas/`。
- 切换组时销毁上一组的画布。
- 最多四张画板时默认完整展示，较大的组按宽度适配。商店海报默认全部适配。手动缩放和平移优先。
- 加载提示跟踪首屏可见画板，收到 `ready` 后收起。超时可重试。
- Screens 使用 `render-mode="cached"`。自动布局每行 4 个画板。
- 滚动浏览后续行，拖动画布可平移。Ctrl 或 Command 加滚轮缩放。底部状态栏提供缩放、显示全部与重置操作，标题栏的「打开」可查看当前原稿。
- 点击画板标题的星光按钮打开提示词。**Copy Prompt** 包含项目、页面文件、任务、编辑约束和验证步骤。
- **复制链接** 在标题栏中复制所选页面地址，在提示词弹窗中复制当前画板地址。**复制提示词** 包含该直链及源文件路径。回环地址只能在本机使用。
- 浏览器没有 HTML-in-Canvas API 时，工作台按清单中的设备尺寸排列 iframe。按钮仍在卡片标题上。
- Screen 的 `description` 画在该页面下方，12px，最多两行。页面缩放时说明保持 CSS 尺寸。没有说明的页面保持原来的间距。浏览器没有 HTML-in-Canvas 时，iframe 列表在每个页面下方显示同一段说明。
- 画布组件接收 Artboard 和可选的操作按钮。它不读取清单。

Components：

- 每个组件预览显示原始文档、像素尺寸和在新窗口打开的入口。
- 页面配置里同时写了 `width` 和 `height` 时，iframe 使用这组尺寸。否则宽度是 390，高度在加载后测量组件根元素，内容变化时更新。
- 留白在组件文档外部。窄屏下固定尺寸预览可在容器内横向滚动。
- 组件目录中的图片、视频和 PDF 仍排在卡片下面的文件列表里。

广告使用文件列表，商店分类使用上文的分组预览。

### 不要手改的文件

| 路径 | 原因 |
| --- | --- |
| `dist/` | 会被删除并重新构建。 |
| `preview/synced/**` | 由同步拥有。手改会导致下一次同步失败，直到这些文件被移出。 |
| `.od/`、`.od-manifest.json`、`.od-frames/`、`*.artifact.json` | 由 OpenDesign 写入。 |
| 生成工作台里的门户链接 | 构建会重写 `dist/<app>/index.html`。 |

## 8. PRD 管理

PRD 文件位于 `projects/<app>/prd/`。同步不读取、不覆盖它们。构建把它们复制到 `dist/<app>/prd/`，并列入工作台。

| 规则 | 行为 |
| --- | --- |
| 版本目录 | `prd/v1.0/`、`prd/v1.1/` 等。每个目录是该版本的完整副本：文档、附件和静态资源。不要覆盖已确认的历史版本。 |
| 首个版本 | `v1.0`。 |
| 需求变更 | 把上一版本复制到新目录，保留完整需求，并更新 `version.json`。 |
| 非需求修改 | 错别字和排版不必新建版本。不要因为每一次 Agent 修改自动增加版本号。 |
| `version.json` | 可选。字段是 `version`、`date` 和 `changelog`。没有该文件时，版本号用目录名，日期和变更说明留空。不要编造。 |
| 排序 | 较新的版本号在前。`v1.10` 排在 `v1.9` 之前。 |
| Legacy | 没有放进版本目录的文件保持原位，并作为 Legacy 展示。没有要求时不要删除、覆盖或迁移。 |
| 工作台 | 侧边栏进入「需求文档」，上方工具栏切换文档和版本。最新版本带有标记，单一版本也显示版本号。 |
| HTML | 在 iframe 中按文档自己的版式阅读，不限制成手机尺寸。优先打开该版本的 `index.html`，否则打开第一份 HTML。有多份 HTML 时可以切换。Legacy 优先打开 `prd/index.html`。 |
| Markdown | `.md` 和 `.markdown` 可直接阅读。按需加载 `marked` 分词，Vue 按允许的节点生成列表、表格、代码、引用与本地图片。原始 HTML 按文本显示。仅启用本项目 PRD 目录内的链接和图片。 |
| 下载 | 所有非 HTML 文档，包括 Markdown、PDF、Word、Excel 和 TXT，均保留原名、类型、大小和下载操作。 |
| 依赖 | HTML PRD 使用的 CSS、JavaScript、图片和字体会随页面复制，但不列入文档列表。`version.json` 只作为版本信息。 |
| 可见范围 | 任何能访问站点的人都能查看已部署的 PRD 和附件。部署前逐一检查所有版本。 |

下载按钮通过同源请求获取文件，使用 Blob 和浏览器的 `download` 属性按原文件名保存，不依赖 `Content-Disposition`。若托管方未设置 `Content-Disposition: attachment`，直接打开附件地址时浏览器可能内联显示。HTML、CSS、模块和图片应保持内联加载。

## 9. HTML Canvas

实现说明、公开 API 和复现步骤在 [components/html-canvas/README.md](components/html-canvas/README.md)。本节记录门户如何使用它，以及会影响设计文件的限制。

渲染使用浏览器原生 HTML-in-Canvas。不使用 html2canvas，也不使用其他 Canvas 框架。

| 模式 | 行为 |
| --- | --- |
| `cached` | Screens 的默认模式。同源页面被快照成位图，然后释放 iframe。平移和缩放复用位图。预算还有余量时可以准备邻近行。 |
| `live` | 保持可见 HTML 继续运行。离开视口会结束该 iframe。无法捕获静态位图时使用。 |
| `unsupported` | 组件发出 `unsupported`，自己不会排成 iframe 画廊。门户宿主随后按设备尺寸显示 iframe。 |

缓存捕获会等待字体和文档，请求一次原生绘制，并保存 `ImageBitmap`。设计页里的持续动画会停在第一次完成的快照上，因为 iframe 已被释放。需要在 cached 模式里评审的页面，不要依赖定时器或无限 CSS 动画。

Artboard 的 `src` 必须是同源相对地址。绝对 URL、协议相对 URL、以 `/` 开头的路径、`..` 和查询串都会被拒绝。

除非宿主改掉配置，自动布局的间距是 64px，每行 4 个。名称栏高 28px，名称和页面之间是 6px。

### 兼容性和限制

- **实验性能力。** 工作台运行时检测 `requestPaint` 和 `drawElementImage`。缺少支持时，门户改用内嵌页面。下方浏览器记录来自历史测试，不代表兼容性承诺。
- 画布同时写 `layoutsubtree` 和 `content="drawable"`。每个被绘制的元素是 canvas 的直接子节点，并带 `drawable`。Chrome 157 使用后面这一组。更早的 Chromium 只认识 `layoutsubtree` 和直接子节点。组件使用 Light DOM，因为 shadow root 不在那棵子树上。
- 绘制发生在 `paint` 事件里。平移、缩放、尺寸变化和 iframe 加载各调用一次 `requestPaint()`。`paint` 回调里不会再调用 `requestPaint()`。
- 平移和缩放写在 Canvas 变换上。iframe 保持清单里的 CSS 视口，媒体查询按这个尺寸计算。目标宽高和缩放变换不会叠在一起。
- 高分屏优先用 `ResizeObserver` 的 `device-pixel-content-box`。不支持时用内容框乘 `devicePixelRatio`。`paint` 里先重置上下文，再用 `setTransform(zoom, 0, 0, zoom, pan * dpr)`，并在 `world * dpr` 处绘制。组件说明里的像素核对覆盖了 Chrome 158.0.8127.108 上的 DPR 1 和 DPR 2。更早的根 README 曾写本环境没有用 Chrome 核对设备像素比。以后来的组件说明为准，它记录了 DPR 1 和 2 的核对。
- Chrome 155 起，2D `drawElementImage()` 返回 `undefined`，命中测试由浏览器同步完成。更早的实现可能返回 `DOMMatrix`。只有这时才写入元素的 `transform`。
- 在 Chrome 158.0.8127.108 上，把 `ElementImage` 直接传给 `drawImage()` 或 `createImageBitmap()` 会抛出 `TypeError`。交给另一张 OffscreenCanvas 的 `drawElementImage()` 会抛出 `InvalidStateError`。最终的 `ImageBitmap` 可以用 OffscreenCanvas 2D 的 `drawImage()` 绘制。
- 快照不包含跨域 iframe、跨域图片、`url()`、SVG `use`、系统颜色、已访问链接、拼写标记、待定自动填充和子像素抗锯齿。源元素自己的 CSS transform 不参与绘制。溢出按 border box 裁切。`display: none` 没有盒子，不能绘制。
- 元素在布局上叠在画布原点。看到的位置来自绘制变换。
- 滚轮事件进入 iframe 内部文档后，父页面看不到，页面自己会滚动。空白画布、页面名称和中键可以平移。
- 第一次绘制如果还没有快照，`drawElementImage()` 会抛错并被忽略。下一次重绘来自加载、尺寸变化或用户操作，不来自 `paint` 回调。
- iframe 是否成功，使用导航的 HTTP 状态。浏览器没有提供状态码时，组件才读取同源 URL。404 会画在对应画板上，并计入失败。
- 单个 HTML 请求有 20 秒时限。首屏绘制进度连续 21 秒没有变化时，组件发出 `error`，`detail.reason` 为 `"timeout"`。
- 自动排列不会为已经指定 `x` 和 `y` 的画板让位。

组件使用的缓存和分辨率默认值：

| 设置 | 默认值 |
| --- | --- |
| `cache-bytes` | 67108864 |
| `capture-concurrency` | 2 |
| `columns` | 4 |
| `overscan-rows` | 上下各 1 行 |
| `max-live-iframes` | 4 |
| `resolution-levels` | 0.25、0.5、1、2 |
| `max-resolution-scale` | 2 |
| `resolution-upgrade-delay` | 250 毫秒 |
| `adaptive-resolution` | true |

390×844 CSS 像素的设计稿在这四档分别得到 98×211、195×422、390×844 和 780×1688 的位图。iframe 始终使用 390×844 CSS 像素。

组件说明引用的官方资料：[Chrome 概念说明](https://developer.chrome.com/docs/web-platform/html-in-canvas/concepts)、[Chrome 2D 接口](https://developer.chrome.com/docs/web-platform/html-in-canvas/2d) 和 [WICG 提案](https://github.com/WICG/html-in-canvas)。

## 10. 命令

所有命令均在仓库根目录（`.`）运行。npm 命令的额外参数写在 `--` 后，Node 脚本直接追加参数。斜线分隔的参数选其一。破折号表示无需额外参数。下表的构建包括重建 `dist/`。

各命令的脚本入口和执行顺序见 [package.json](package.json)。测试使用本地样例。浏览器测试需要安装 Chrome，或用 `CHROME_BIN` 指定兼容的可执行文件。

### 日常设计

| 命令 | 用途 | 执行目录 | 参数 | 输出 | 副作用 |
| --- | --- | --- | --- | --- | --- |
| `npm ci` | 安装锁定的依赖 | `.` | — | 安装摘要 | 替换 node_modules/ |
| `npm run create-project -- my-app` | 创建项目 | `.` | `my-app` | My App | 仅新建 projects/my-app/ |
| `npm run dev` | Vite 与本地项目预览 | `.` | `--port N / -p N` | 回环地址 | 热更新与临时项目产物 |
| `npm run dev:static` | `dev` 的兼容别名 | `.` | `--port N / -p N` | 回环地址 | 与 `dev` 相同 |

### 静态构建与预览

| 命令 | 用途 | 执行目录 | 参数 | 输出 | 副作用 |
| --- | --- | --- | --- | --- | --- |
| `npm run build` | 生成站点 | `.` | — | 项目与文件统计 | 重建 dist/ |
| `npm run preview` | 预览已有 `dist/` | `.` | `--port N / -p N` | 回环地址 | 仅启动 HTTP 服务 |

### 测试与维护

| 命令 | 用途 | 执行目录 | 参数 | 输出 | 副作用 |
| --- | --- | --- | --- | --- | --- |
| `npm run typecheck` | Vue 单文件组件与 TypeScript | `.` | — | vue-tsc 诊断 | 不生成文件 |
| `npm test` | 仓库测试 | `.` | — | Node 测试摘要 | 临时样例 |
| `npm run test:dev` | Vite 热更新、项目刷新、Markdown、错误恢复与退出清理 | `.` | — | 浏览器断言 | 临时项目与回环服务 |
| `npm run test:components` | 组件交互 | `.` | — | 浏览器断言 | 临时项目和服务 |
| `npm run test:canvas` | 依次运行四组测试 | `.` | — | 综合退出状态 | 包含下方四项副作用 |
| `npm run test:canvas:unit` | 渲染与缓存 | `.` | — | Node 测试摘要 | 不生成报告文件 |
| `npm run test:canvas:integration` | 集成与分组 | `.` | — | Node 测试摘要 | 本地测试 |
| `npm run test:canvas:e2e` | 浏览器画布 | `.` | — | 用例结果 | 写入 canvas-e2e.json |
| `npm run test:canvas:portal` | 工作台与本地静态服务 | `.` | — | 用例结果 | 构建并写入 canvas-portal.json |
| `npm run test:canvas:virtualization` | 视口冒烟测试 | `.` | — | 浏览器指标 | 写入 virtualization-smoke.json |
| `npm run test:canvas:acceptance` | 设备验收 | `.` | `--headed` | devices.json 或 headed.json | 写入报告目录和截图 |

### 性能测量

| 命令 | 用途 | 执行目录 | 参数 | 输出 | 副作用 |
| --- | --- | --- | --- | --- | --- |
| `npm run benchmark:canvas` | 对比基线 | `.` | `--stress` | 测量结果 | 默认写入 canvas-benchmark.json |
| `npm run benchmark:canvas:stress` | 默认 200 个画板 | `.` | — | 测量结果 | 写入 canvas-benchmark-stress.json |
| `npm run benchmark:canvas:regression` | 回归测量 | `.` | `--job=pilot --counts=12 --repeats=1 --resume` | 运行数据 | 写入报告和校验值 |
| `npm run benchmark:canvas:report` | 汇总已有运行 | `.` | — | CSV、JSON、Markdown | 覆盖汇总文件 |

### 仅限可选集成

| 命令 | 用途 | 执行目录 | 参数 | 输出 | 副作用 |
| --- | --- | --- | --- | --- | --- |
| `node scripts/integrations/opendesign/cli.mjs` | 检查可选 CLI | `.` | — | 版本和路径 | 探测本机 CLI |
| `node scripts/integrations/opendesign/bind.mjs` | 注册目录 | `.` | `my-app` | 绑定状态 | 外部注册并写入本地元数据 |
| `node scripts/integrations/opendesign/sync.mjs` | 导出设计 | `.` | `my-app / --all` | 同步结果 | 成功后替换 synced/ |

建项时请替换示例标识。可选同步脚本省略标识时会选择所有符合条件的项目，使用前先看第 6 节。

建议在临时副本运行会写报告的脚本，避免覆盖已有结果。验收与回归脚本默认写入 `components/html-canvas/benchmark/reports/phase01-03-full-regression/`。用 `CANVAS_ACCEPTANCE_DIR` 指定新目录。两个旧版 review 基准依赖 Git 对象 `2b43946`，先运行 `git cat-file -t 2b43946` 检查。本次克隆中缺少该对象。

### 副作用

| 命令 | 写入 | 失败 |
| --- | --- | --- |
| `create-project` | 仅在目录不存在时新建 `projects/<slug>/`。 | 见[项目管理](#5-项目管理)。退出码 1。 |
| `node scripts/integrations/opendesign/bind.mjs` | 外部目录注册和本地绑定字段。 | 重试前检查待确认的注册结果。 |
| `node scripts/integrations/opendesign/sync.mjs` | `preview/synced/`、绑定文件、锁和暂存目录。 | 保留上一份同步预览。退出码 1。 |
| `build` | 删除 `dist/` 后重建。 | 设计稿引用损坏时，打印 `错误：` 后以状态 1 退出。默认页、页面配置文件或原型缺失只产生警告，不会让构建失败。 |
| `dev`、`dev:static` | 写入 Vite 缓存和临时预览目录，保留已有 `dist/`。 | 首次构建失败时停止启动，后续失败保留上次成功的预览。 |
| `preview` | 直接提供已有产物，不重建。 | 缺少入口或产物包含符号链接时停止启动。请先用 `npm run build` 重新构建。 |

## 11. 配置

### 本地端口

可用 `npm run dev -- --port 8000` 或 `npm run preview -- -p 8000` 指定端口，命令行参数优先于 `PORT`。默认监听 `127.0.0.1:8787`，默认端口被占用时会打印另一个可用端口。指定端口被占用时启动失败。无需账号、云服务商配置或环境变量文件。

### 可选的 OpenDesign 环境变量

`OPEN_DESIGN_CLI`、`OD_BIN`、`OD_DAEMON_URL` 和 `OD_SIDECAR_CLIENT_ENDPOINT` 是可选覆盖。见 [OpenDesign 集成](#6-opendesign-集成)。

### 页面配置

`projects/<app>/preview/index.html` 包含：

- 工作台文档标题用的 `<title>`。
- `<meta name="description">`。
- `<meta name="opendesignportal-default">`。
- `<meta name="opendesignportal-prototype">`。
- `<script id="opendesignportal-pages" type="application/json">`。

`projects/<app>/screens.config.js` 在默认导出数组时，覆盖 screens 数组。

单文件上的 `opendesignportal-label`、`opendesignportal-group`、`opendesignportal-device` 和 `opendesignportal-order` 会被读取，然后由 `#opendesignportal-pages` 覆盖。

## 12. 本地开发

运行一次 `npm run dev`。Vite 在 `/__vite/` 下提供门户模块和热更新。项目元数据、`screens.config.js`、HTML、CSS、脚本和 PRD 修改后会重新生成、过滤和校验。成功后工作台自动刷新。若仍显示旧版，请检查终端报错。单独打开的原文件需要手动刷新。

单独检查静态产物时，在仓库根目录执行以下命令。

```bash
npm run build
npm run preview
```

两种本地服务共用 `serve-static` 提供项目文件，仅 `dev` 开放门户开发模块。本地支持省略 `.html` 和 `.htm`，例如 `/my-app/screens/home` 可打开 `/my-app/screens/home.html`。分享时请使用完整文件名。项目目录 `/my-app/` 解析为其中的 `index.html`。请使用 HTTP 访问模块、内嵌页面和下载文件。

构建读取当前工作空间及已有同步产物，不接受附加参数，不触发远程同步或部署。

## 13. 分享与访问范围

Design Workspace 目前不提供内置身份验证或访问控制。本地启动后可以直接使用，无需登录。公开部署后的内容可由能够访问该站点的任何人查看。

如需限制访问范围，用户可以自行使用部署环境提供的外部访问控制机制。

**检查完整构建产物。** 直链打开单个页面，访问者也可以浏览同一构建中的其他项目、PRD、原型和资源。链接没有内置有效期。即使文件没有导航入口，也应逐一核对。发布前从构建输入中排除私人内容并重新构建。

发布前排除私人项目和 PRD、未公开业务资料、客户数据、API 密钥、访问令牌、密码、私有服务配置及未获授权的设计资源。逐项核对 `dist/`，包括未列入导航的组件。仅展示 Demo 时，建议在独立工作空间中只保留已获授权的内容。

只构建和托管可信内容。同源预览可以执行 JavaScript，PRD 与原型的 iframe 当前没有 `sandbox` 属性。项目分目录及各文档独立的组件注册表无法隔离不可信代码。

## 14. 部署

获得明确授权后，只把 `dist/` 中的文件交给静态 HTTP 服务器。禁止公开 Git 仓库根目录或 `projects/`。线上无需 Node.js 进程、数据库、认证服务器或特定服务商的 SDK。

1. 执行 `npm ci` 和 `npm run build`，再用 `npm run preview` 检查产物。若脚本动态拼接资源名，可用相对路径的 preload 链接帮助构建脚本检查引用。
2. 将文件挂载到 `/` 或 `/workspace/` 等子路径，保留相对路径、大小写与完整文件名。项目中以 `/` 开头的链接仍指向域名根目录，构建不会自动改写。
3. 在托管环境逐项核对下表。静态文件本身无法设置 HTTP 响应头。用新的浏览器会话验证首页、页面直链、刷新、下载与缺失文件。

| 行为 | 本地预览策略与托管配置建议 |
| --- | --- |
| 访问 | 允许 `GET` 和 `HEAD`，拒绝写请求。本地返回 `405` 和 `Allow: GET, HEAD`。关闭目录列表，无需上传或管理接口。 |
| 路由 | 目录重定向到同源、带结尾斜线的地址，解析 `index.html`。缺失文件返回 `404`，避免统一回退到门户首页。旧同步地址使用 HTML 相对跳转。 |
| 类型 | HTML 使用 `text/html`，CSS 使用 `text/css`，JS 和 MJS 使用 JavaScript 类型，其他资源使用匹配的 MIME 类型。设置 `X-Content-Type-Options: nosniff`。 |
| PRD | 若要求附件直链强制下载，为可下载文档设置 `Content-Disposition: attachment`。详见 [PRD 管理](#8-prd-管理)。 |
| 缓存 | HTML、下载、重定向和错误使用 `Cache-Control: private, no-store` 及 `CDN-Cache-Control: no-store`。样式、脚本、媒体和字体使用 `Cache-Control: public, max-age=0, must-revalidate`。 |
| 来源与索引 | 全站设置 `Referrer-Policy: no-referrer` 和 `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet`，覆盖直接访问的文件。 |

门户和工作台页面保留 robots 与 referrer 元数据。`dist/robots.txt` 对所有爬虫声明禁止抓取。子路径托管时，请与域名管理者核对根目录 `/robots.txt` 中对应路径的规则。爬虫指令和 `noindex` 均不能限制访问。

**本地验证。** 使用 Python `http.server` 在 `/` 和 `/design-workspace/` 提供独立构建副本。带扩展名的 HTML 直链可用，省略页面扩展名返回 `404`，POST 返回 `501`。没有附件、缓存和索引响应头时，工作台仍可下载文档。Vercel、Cloudflare Pages、Nginx 等生产托管环境尚未验证。

### 可选的 GitHub Pages 演示

[Daylist 演示](https://webszy.github.io/design-workspace/)位于 `/design-workspace/` 子路径，无需登录。在 Chrome 159 中已验证画布、页面直链、需求文档、组件、交互清单和网站图标。[从提交 `8e53d89` 部署](https://github.com/webszy/design-workspace/actions/runs/50071992656)的 63 个文件均与该提交的审核清单一致。

[Pages 工作流](.github/workflows/pages.yml)仅用于 `webszy/design-workspace` 仓库的 Daylist 公开演示。拉取请求和分支推送不会触发部署。手动运行只部署网站。

1. 核对公开仓库及其历史。使用经审核的 `main` 提交的干净副本，确保项目目录下只有 `projects/demo/`。在 Node.js 24 下依次运行 `npm ci`、`npm run typecheck` 和 `npm run build`。检查 `dist/` 下的全部文件，包括 PRD、未列入导航的文件和打包资源。不得公开私人资料或凭证。
2. 对照[经审核的文件清单](.github/pages.sha256)检查全部产物。在提供 `sha256sum` 的 macOS 或 Linux 环境中，从仓库根目录执行下方命令。发现差异时会阻止发布。先核查新增路径和内容变化，再通过代码评审更新清单。禁止在 CI 中自动刷新清单。

   ```sh
   find dist -type f -exec sha256sum {} + | LC_ALL=C sort -k2 | diff -u .github/pages.sha256 -
   ```

3. 保持 Vite 的相对基路径 `./`。用普通静态服务器将产物副本挂载到 `/design-workspace/`，验证首页、`demo/`、HTML 分享直链及刷新。独立文档的素材和站点图标使用相对路径。
4. 获得部署授权后，在 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。确认 `main` 上对应提交的 **Workspace CI** 推送检查成功。在 **Actions → Daylist on GitHub Pages → Run workflow** 选择 `main`，填写完整的 40 位提交 SHA。发现额外项目、文件系统链接或未审核的产物时，构建会停止。仅将 `dist/` 交给 `github-pages` 环境。
5. 以部署任务实际返回的地址为准。在全新浏览器环境检查 HTTPS、导航、Daylist、PRD、组件、原型、画布或回退视图以及复制出的链接。分享前核对网络请求是否保留项目路径前缀，并排查控制台报错和失败请求。

#### 通过标签部署并发布预览版

仓库所有者 `webszy` 推送新建的 `release-*` 标签后，[发布工作流](.github/workflows/release.yml)会公开发布 **Pre-release**。请先完成上述仓库、历史和构建产物审核。在审查通过的 `main` 最新提交上创建一个标签，例如 `release-0.1.0-preview.1`。后缀以英文字母或数字开头，后续还可使用 `.`、`_`、`+` 和 `-`。只推送该标签。移动或删除标签不会触发发布。

工作流等待该提交的主分支 CI 通过，再把标签对应的完整提交 SHA 交给 `main` 上的现有 Pages 工作流。`github-pages` 环境仍然只允许 `main` 部署。工作流会检查本次触发的部署任务是否成功，并在创建 Release 前再次确认标签和 `main` 都指向该提交。

Release 沿用已有标签。[RELEASE_NOTES.md](RELEASE_NOTES.md) 的标题版本与标签匹配时，使用文件中的标题和双语说明。其他标签使用 GitHub 自动生成的说明。工作流保留已有的 Release 和草稿，预览版不会标为 Latest。如果部署成功后发布失败，网站仍保留新版本。重试前请核对两次工作流的运行记录。

## 15. 测试与性能记录

**本地验证（2026-12-17）**　在隔离副本中使用 Node.js 24 和 Chrome 159，类型检查、构建、仓库测试、浏览器测试及画布验收均通过。模板与 Daylist 的 v1 对话框在按 Escape 关闭后立即重开时，会先发出上一次的 `odp-close`，再发出新的 `odp-open`。已有项目保留各自的组件副本。开发服务正常退出或收到 SIGINT、SIGTERM 时会清理自己的临时预览目录。

[工作台 CI](.github/workflows/ci.yml) 由拉取请求和向 `main` 的推送触发。在 Linux 上使用 Node.js 24 和 npm 检查类型、执行仓库测试、构建站点，并用运行器上的 Chrome 执行组件和开发服务测试。原生画布验收需在支持该能力的浏览器中单独运行。CI 不部署站点。

### Stage 05 · 2026-12-12

新项目与 Demo 各自维护 v1 原生组件。Demo 的八张页面已复用本项目的组件。`npm run test:components` 验证真实交互、重复挂载、版本冲突、独立文档和修改源码后的构建与重载。额外版本只在临时测试目录中存在。`npm run test:canvas` 现在会在独立浏览器上下文中打开页面直链。详见 [Stage 05 实施报告](stage-05-implementation-report.md)。

### Stage 04 · 2026-12-12

项目创建与构建使用本地文件。外部绑定与导出由可选适配器负责。Copy Prompt 可通过仓库路径交付页面。[Stage 04 实施报告](stage-04-implementation-report.md)记录了依赖审计、兼容性说明、测试结果和未验证项。

运行 `npm test` 执行仓库测试，运行 `npm run build` 检查本地清单和资源引用。

### 浏览器测试

测试和性能记录都在本地。它们不部署。若干浏览器套件需要 Chrome。`CHROME_BIN` 可以为虚拟化冒烟测试指定 Chrome 可执行文件。`CANVAS_SMOKE_RESULTS` 可以指定它的 JSON 输出。

`npm run test:canvas` 依次运行 unit、integration、e2e 和 portal，并保留失败状态。前面的套件失败时，后面的套件仍会运行。

`npm run test:canvas:acceptance -- --headed` 是有界面的验收入口。`CANVAS_ACCEPTANCE_DIR` 选择一个新的测量目录。仅回归测量脚本的 `--resume` 会跳过同一工作区、浏览器、脚本和参数下已经完成的轮次。失败轮次留在该目录。新的审计使用新目录。

回归示例为 `npm run benchmark:canvas:regression -- --job=pilot`。可选 `pilot`、`matrix`（默认）、`budget`、`soak` 或 `lod`。输入结果齐全后用 `npm run benchmark:canvas:report` 汇总。

这些脚本和 [components/html-canvas/benchmark/README.md](components/html-canvas/benchmark/README.md) 使用的环境变量名：`CANVAS_ACCEPTANCE_DIR`、`CANVAS_E2E_RESULTS`、`CANVAS_SMOKE_RESULTS`、`CANVAS_PORTAL_RESULTS`、`CANVAS_COUNTS`, `CANVAS_RESULTS`, `CANVAS_PHASE2`, `CANVAS_RESUME` 和 `PORT`。

### 其他已记录的运行

完整表格、硬件和复现命令保留在：

- [components/html-canvas/benchmark/README.md](components/html-canvas/benchmark/README.md)：2026-12-10，arm64 macOS 27.0.1，无头 Chrome 158.0.8127.108，基线提交 `2b43946`，260×340 画板，浏览器视口 1280×900，组件视口 1200×465，DPR 1。
- [components/html-canvas/benchmark/lod-results.md](components/html-canvas/benchmark/lod-results.md)：2026-12-11，无头 Chrome 158.0.8127.108，cached 模式，64 MiB 预算，并发 2。
- [components/html-canvas/benchmark/virtualization-results.md](components/html-canvas/benchmark/virtualization-results.md)：Apple M4，无头 Chrome 158.0.8127.108。移除旧项目资料后的基线归档是 `components/html-canvas/benchmark/baselines/phase03-before-virtualization.tar.gz`，SHA-256 为 `d6f31cf7af32ac396cd26cd4bf3c2fa160c3f13fa2789a0cfdc7be501759e441`，Git HEAD 为 `2b439466cb28930795f7d017beb967f615b794e9`，冻结时还包含未提交文件。
- [components/html-canvas/benchmark/reports/phase01-03-full-regression/](components/html-canvas/benchmark/reports/phase01-03-full-regression/)：组件回归测试记录。

下面是 2026-12-10 独立组件运行的摘要。箭头表示旧路径到 cached 路径。空闲 CPU 一列和该次运行的其余说明留在所链接的 benchmark 文件中。

| 画板 | 首绘 ms | 首绘后 iframe | 浏览后 renderer RSS（MiB） | 平移缩放 FPS | P95 ms |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 12 | 52 → 107 | 12 → 0 | 531.5 → 526.0 | 60.0 → 60.0 | 16.7 → 16.7 |
| 20 | 94 → 105 | 20 → 0 | 544.5 → 530.1 | 60.0 → 60.0 | 16.8 → 16.7 |
| 50 | 148 → 115 | 50 → 0 | 592.0 → 530.9 | 60.0 → 60.0 | 16.7 → 16.8 |
| 100 | 310 → 120 | 100 → 0 | 660.9 → 533.0 | 60.0 → 60.0 | 16.7 → 16.8 |

### 已知限制

- 当前通过文件编辑，未提供内置可视化编辑器、实时协同、用户目录或按项目授权。Git 历史需要自行提交。素材按目录组织。外部依赖可能导致离线预览不完整。
- 原生画布绘制属于实验性能力，请在原始 HTML 页面测试交互。静态托管验证范围和限制见[部署](#14-部署)。

## 16. 故障排查

| 现象 | 检查 |
| --- | --- |
| `npm ci` 失败 | 检查 `node -v`、`npm -v`、`package-lock.json` 和包仓库网络。若锁文件与包清单不匹配，使用同一检出版本的文件，包含开发依赖重新执行 `npm ci`。 |
| 本地服务无法启动 | 单独运行 `npm run build` 排查构建错误。指定端口被占用时，选空闲端口，例如 `npm run dev -- --port 8000`，打开打印的地址。 |
| 项目缺失或修改不生效 | 核对 `projects/my-app/preview/index.html` 和标识。编辑源文件，勿改 `dist/`。运行 `npm run build` 核对项目数，在 `/` 清空搜索并刷新。 |
| 页面或资源缺失 | 直接打开 `/my-app/screens/home.html`。在网络面板查 404，核对文件名大小写与相对路径，再检查分组及 `screens.config.js` 覆盖配置。 |
| 组件只显示文字 | 打开 `/my-app/#components`，检查 v1 两个入口均返回 200、脚本使用 `type="module"`，页面控制台无模块错误。用 HTTP 访问，勿直接打开 `file://`。 |
| 部署后资源报 404 | 比对请求路径与 `dist/`，检查挂载前缀与目录结尾斜线。修正源文件引用并重建，获授权后再部署。 |
| `<slug> 被锁定` | 等待当前项目操作结束。那个进程已经不在时，删除空的 `.opendesignportal-<slug>.lock` 目录后重试。 |
| 构建打印 `错误：` 并以状态 1 退出 | 设计稿引用无法解析，或同步清单中的文件缺失。信息里包含路径。 |
| 构建警告默认页或原型 | meta 或页面配置的路径不在清单中。构建仍会完成。 |
| 对方无法打开复制的地址 | 回环地址只在本机有效。请复制部署后的地址，或交付源文件及其相对依赖。 |
| 画布空白 | 检查原页面地址和控制台。浏览器缺少原生支持时，门户收到 `unsupported` 后应回退到 iframe。 |
| 画布里的页面被裁切或缺少图片 | 见 [HTML Canvas](#9-html-canvas) 的快照限制。跨域图片、`url()` 资源和 `display: none` 的内容不会被绘制。 |

### 仅适用于可选的 OpenDesign 集成

| 现象 | 检查 |
| --- | --- |
| `找不到支持项目、文件及 HTML 导出的 OpenDesign CLI` | 安装 OpenDesign，或把 `OPEN_DESIGN_CLI` 设为 `daemon-cli.mjs` 或兼容的 `od`。运行 `node scripts/integrations/opendesign/cli.mjs`。 |
| `系统 od 不能用作 OpenDesign CLI` | `PATH` 解析到了 `/usr/bin/od` 或 `/bin/od`。设置 `OPEN_DESIGN_CLI`。 |
| `无法连接 OpenDesign Daemon` | 打开桌面应用。如果覆盖过地址，确认 `OD_DAEMON_URL` 或 `OD_SIDECAR_CLIENT_ENDPOINT`。 |
| `同一目录已关联多个 OpenDesign 项目` | 把正确的 `openDesignProjectId` 写入该 App 的 `project.json`。 |
| `上次导入结果未确认` | OpenDesign 里已经有该项目时，把 ID 写入 `project.json`。确认没有注册时，删除 `.opendesignportal-binding.json` 后重试。导入可能已经成功时，不要删除绑定文件。 |
| `同步目录含有新增或手工修改的文件` | `preview/synced/` 与清单不一致。把手写文件移出。不要在原地修改同步产物。 |

## 17. Agent 指南

修改前阅读 [AGENTS.md](AGENTS.md)。任务属于某个 App 时，还要阅读该 App 的 `AGENTS.md` 和 `DESIGN.md`。`DESIGN.md` 里待填写的条目没有设计决策。不要为这些空白编造色彩、字体、间距、圆角、阴影、图标、组件或交互规则。

用户没有明确要求时，不要部署、发布或修改远程配置。不要提交密钥、环境文件或对话记录。

**速查。** 以根目录和项目规范为准。目标为 `my-app` 时使用 `projects/my-app/preview/screens/home.html`，按[创建第一个 UI 设计](#创建第一个-ui-设计)加载同一版本的两项 v1 入口。设计任务不改 `portal/`、`components/html-canvas/`、`scripts/`、`_template/` 或无关项目。核对 `/my-app/#screens` 和原始页面。改组件后运行 `npm run test:components`。经授权修改 Core 或集成边界后运行 `npm test` 和 `npm run build`。分别报告失败项和跳过项。

### 编辑并验证 App

页面与原型遵守[组件复用顺序](AGENTS.md#component-reuse-protocol)。能识别版本时，Copy Prompt 会带上相应入口。历史文件以实际引用为准。交接给独立代码库时，遵循接收方的技术栈和规范。

1. 首次检出后在仓库根目录运行 `npm ci`。新项目用目标标识替换 `npm run create-project -- my-app` 中的 `my-app`。已有项目可以直接编辑。
2. 阅读 App 规范、已有的 `project.json`、对应版本的 `prd/` 和现有预览文件。查阅 `preview/index.html` 中的页面设置及 `screens.config.js` 中的页面覆盖配置。各 App 的视觉决策相互独立。
3. 仅在目标 App 内修改任务涉及的源文件。把可运行文件放到[设计资产](#7-设计资产)中列出的目录。`preview/` 内使用相对路径。保护原始参考和历史需求。
4. 启动 `npm run dev` 或复用已有开发服务。打开 `/` 和 `/<app-name>/`，验证受影响的栏目、链接和资源。用 `npm run build` 和 `npm run preview` 验证交付产物。
5. 交付时点击页面上的 AI 按钮并复制提示词。本地接收方需要能够读取对应的 HTML 和资源。
6. 用户要求提交时，除 Git 忽略的文件外，把当前变更全部纳入同一次提交。如有导出产物，同时提交产物和清单。

### 生成文件和可选工具

不要手改 `dist/` 或 `preview/synced/`。提示词可能指向用于对照的生成预览，编辑时应修改原始源文件。仅当用户选择外部导出时，按 [OpenDesign 集成](#6-opendesign-集成)操作。保留工具元数据，导出成功后再构建。

### 处理 PRD 版本

新的正式需求版本放在新的 `prd/vX.Y/` 目录，包含完整文档，并按实际情况更新 `version.json`。Legacy 文件留在原位。不要编造日期或变更说明。不要为了排版而增加版本号。

### 需要明确同意的操作

- 发布 `dist/` 或修改托管服务
- 修改另一个 App 或 `shared/`
- 删除 App 目录、PRD 版本，或可能仍在使用的锁
- 强制推送，或用户没有要求的其他远程 Git 操作
