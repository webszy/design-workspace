# Design Workspace v0.1.0-preview.1 — First Public Preview

[English](#first-public-preview) · [简体中文](#首次公开预览) · [GitHub](https://github.com/webszy/design-workspace) · [MIT License](https://github.com/webszy/design-workspace/blob/main/LICENSE)

## First Public Preview

**Clone. Design. Share.**

Design Workspace is an open-source, local-first UI design workspace you can customize and self-host. Clone the repository, design with HTML, CSS and JavaScript, and choose what to share. After setup, you can work locally without an account, an AI service or an online design platform.

**Early Preview · Pre-release.** This is our first public concept preview. Many core features are still under development. The architecture, workflow and user experience may change.

### Live Demo

[Open the Daylist demo](https://webszy.github.io/design-workspace/) on GitHub Pages. Select **Daylist → UI Designs → 02 Today** to compare three screens. In **Prototypes**, check off “Review the product brief” and switch to **Completed**. Reload to restore the sample tasks.

The public demo lets you view the designs and try the prototype without signing in. To create or edit projects, work in your own local clone.

### What's Included

- **A project workspace.** Create a project from a template. Keep versioned requirements, design guidelines, screens and prototypes together. Save a file to refresh the local preview and use Git to track design changes.
- **A multi-artboard viewer.** Use the full-height sidebar to move between the brief, grouped screens, component examples and interactive prototypes. Pan and zoom across artboards in supported browsers.
- **Daylist.** Explore a sample product brief, eight mobile screens, eleven component previews and an interactive checklist. The versioned Button, Icon, Dialog and TabBar examples run the same native Web Components as the screens that use them.
- **Bilingual guides and project conventions.** Use your own editor, or share a screen-specific prompt and the project's file conventions with an optional coding agent.
- **Static sharing.** Build locally, host `dist/` on a static server of your choice and copy direct links to individual screens.

### Technology

The portal uses Vue 3, Vite and TypeScript, with an interface inspired by Apple and Linear. The HTML Canvas engine is independent. Your design projects can use plain HTML, CSS, JavaScript and native Web Components without adopting Vue. Static hosting requires no production Node.js process.

### Getting Started

Use Git, Node.js 24 and npm. To try the current default branch, run these commands in a new directory.

```sh
git clone https://github.com/webszy/design-workspace.git
cd design-workspace
npm ci
npm run dev
```

To use this exact preview, clone the release tag in a separate directory.

```sh
git clone --branch release-0.1.0-preview.1 https://github.com/webszy/design-workspace.git design-workspace-preview
cd design-workspace-preview
npm ci
npm run dev
```

Open the address printed by the development server. To create a project, run `npm run create-project -- my-app` from the repository root in a second terminal, then open `/my-app/` on the same server.

Run `npm run build` and then `npm run preview` to inspect the static site. See the [README](https://github.com/webszy/design-workspace/blob/main/README.md) and [technical guide](https://github.com/webszy/design-workspace/blob/main/docs.md) for help creating your first screen and deploying it.

### Known Limitations

- Editing is code-based. There is no built-in visual editor yet.
- Native HTML-in-Canvas rendering is **experimental**. Browsers without the API display individual frames. Open a screen or prototype to test interactions.
- The workspace has no built-in authentication. Builds can include **every project's screens, assets and requirements**. Review the full output before sharing and configure any access restrictions on your host.
- GitHub Pages verification covers the Daylist demo under `/design-workspace/`. Paths, response headers and downloads can vary across hosts.

### Roadmap

We plan to improve the canvas, make components easier to reuse and test more static hosts. We’re exploring controls for lightweight visual editing. Design asset management is deferred. The [roadmap](https://github.com/webszy/design-workspace/blob/main/ROADMAP.md#project-status) describes these priorities without fixed delivery dates.

### Feedback

What did you design, and where did you get stuck? Use [GitHub Issues](https://github.com/webszy/design-workspace/issues) to report bugs, suggest features, share a workflow or discuss the architecture.

---

## 首次公开预览

**Clone. Design. Share.**

Design Workspace 是一个开源、本地优先的 UI 设计工作台，支持自定义和自主部署。克隆仓库，用 HTML、CSS 和 JavaScript 设计界面，再自行决定分享哪些内容。环境准备好后，无需账号、AI 服务或在线设计平台，就可以在本地工作。

**Early Preview · 预发布版。** 这是首次公开概念预览，许多核心功能仍在开发中。架构、工作流程和使用体验都可能变化。

### 在线演示

打开托管在 GitHub Pages 上的 [Daylist 演示](https://webszy.github.io/design-workspace/)，选择 **Daylist → UI Designs → 02 Today**，并排对比三张界面。在 **Prototypes** 中勾选 “Review the product brief”，再切换到 **Completed** 查看已完成的任务。刷新即可恢复示例数据。

在线演示无需登录，可以查看设计成果、体验交互原型。要创建项目或修改设计，请使用自己的本地仓库副本。

### 本次预览包含什么

- **独立项目空间。** 从模板创建项目，在同一目录中维护各版本的需求、设计规范、页面和原型。保存文件后，本地预览自动刷新，设计改动可用 Git 追踪。
- **多画板预览。** 通过左侧通栏导航切换需求、分组画板、组件示例和交互原型。在支持的浏览器中可以平移、缩放画布。
- **Daylist 示例。** 包含一份产品需求、8 张移动端界面、11 个组件预览和一份交互清单。Button、Icon、Dialog 和 TabBar 按版本组织，组件示例与引用它们的页面共用同一套原生 Web Components 实现。
- **双语指南和项目约定。** 可以用熟悉的编辑器独立工作，也可以把当前页面的提示词和项目文件规范交给自选的编程助手。
- **静态分享。** 在本地构建，自行选择静态服务器托管 `dist/`，也可以复制单个页面的直链。

### 技术架构

门户采用 Vue 3、Vite 和 TypeScript，界面设计参考 Apple 和 Linear。HTML Canvas 引擎独立运行。设计项目可以直接使用 HTML、CSS、JavaScript 和原生 Web Components，无需引入 Vue。静态托管无需在生产环境运行 Node.js。

### 开始使用

准备好 Git、Node.js 24 和 npm。在新目录中执行以下命令，体验当前默认分支。

```sh
git clone https://github.com/webszy/design-workspace.git
cd design-workspace
npm ci
npm run dev
```

如需固定使用本次预览版本，请将发布标签克隆到单独的目录。

```sh
git clone --branch release-0.1.0-preview.1 https://github.com/webszy/design-workspace.git design-workspace-preview
cd design-workspace-preview
npm ci
npm run dev
```

打开开发服务打印的地址。要创建自己的项目，在第二个终端进入仓库根目录，执行 `npm run create-project -- my-app`，再从同一服务打开 `/my-app/`。

依次运行 `npm run build` 和 `npm run preview`，检查生成的静态站点。首个页面的制作和部署步骤见[中文 README](https://github.com/webszy/design-workspace/blob/main/README.zh-CN.md) 和[中文技术文档](https://github.com/webszy/design-workspace/blob/main/docs.zh-CN.md)。

### 已知限制

- 当前通过编辑源文件进行设计，尚无内置可视化编辑器。
- 原生 HTML-in-Canvas 渲染属于**实验性能力**。缺少该接口的浏览器会使用独立内嵌页面。请打开原页面或原型测试交互。
- 工作台不提供内置认证。构建产物可能包含**所有项目的画板、资源和需求文档**。分享前请检查完整产物，需要限制访问时在托管环境中配置。
- GitHub Pages 仅验证了 `/design-workspace/` 下的 Daylist 演示。路径、响应头和下载行为可能因托管平台而异。

### 路线图

我们计划优化画布、组件复用和跨平台静态部署，并探索轻量可视化编辑的操作方式。设计资产管理暂缓实施。[产品路线图](https://github.com/webszy/design-workspace/blob/main/ROADMAP.md#项目状态)列出了各项工作的优先级，尚无固定交付日期。

### 反馈与参与

你设计了什么？哪一步让你卡住了？欢迎通过 [GitHub Issues](https://github.com/webszy/design-workspace/issues) 报告问题、建议新功能、分享设计流程或讨论项目架构。
