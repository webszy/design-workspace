# Design Workspace v0.1.0-preview.1 — First Public Preview

> **Local draft · Intended GitHub pre-release**
>
> This describes the local candidate. No release commit or tag has been selected. The default branch may still differ.
>
> **本地草稿 · 拟作为 GitHub 预发布版本**
>
> 以下内容描述本地候选版本。发布提交和标签尚未确定，远程默认分支的内容可能仍有差异。

[English](#first-public-preview) · [简体中文](#首次公开预览)

## First Public Preview

**Clone. Design. Share.**

Design Workspace is an open-source, local-first UI design workspace you can customize and self-host. Clone the repository, design in your own project and choose what to share. You can work locally without an account, an AI service or an online design platform.

### Early Concept Preview

We’re sharing this concept to show the workflow and learn where it helps or gets in your way. Many core features are still in development. The architecture, features, design workflow and user experience may change substantially.

### Design Principles

Local First · Ownership · Git First · Open Web Standards · Agent Agnostic · Style Agnostic · Self-hosted

### Current Capabilities

**Vue 3 + Vite + TypeScript + Native Web Components + Independent HTML Canvas Engine**

The portal now uses Vue, a full-height sidebar and an Apple × Linear interface. The viewer supports versioned HTML and Markdown requirements. Project files keep their own styles and component registries. Vite provides portal HMR. Saving a project updates the local preview. Static hosting needs no Cloudflare Worker or production Node process. The workspace includes no authentication.

The v1 dialog in the template and Daylist now delivers the close event when reopened immediately after Escape. Existing projects keep their own component copies. The development server cleans up its temporary preview on shutdown.

- **Explore Daylist.** Follow a product brief to eight mobile screens. Compare related screens, try the interactive checklist and inspect the components behind it.
- **Design locally.** Create projects from a template. Edit HTML, CSS and JavaScript, reuse native Web Components and track changes with Git. You can also copy a screen-specific prompt for an agent of your choice.
- **Preview multiple screens.** Native HTML-in-Canvas rendering is **experimental**. The viewer uses individual frames when the browser lacks the API. Open a page or prototype to test interactions.
- **Share on your terms.** Build a static site locally. Host only `dist/` on a static server of your choice and copy a direct screen link.

### Getting Started

See the [README](https://github.com/webszy/design-workspace/blob/main/README.md) and [technical guide](https://github.com/webszy/design-workspace/blob/main/docs.md) for prerequisites. The commands below use the default branch.

```sh
git clone https://github.com/webszy/design-workspace.git
cd design-workspace
npm ci
npm run dev
```

Open the printed address and select **Daylist**. Keep the server running. In a second terminal at the repository root, run the following commands.

```sh
npm run create-project -- my-app
```

Open `/my-app/` on the same server. Save the first UI example from the technical guide as `projects/my-app/preview/screens/home.html`. The development preview refreshes automatically.

With Node.js 24, use `npm run typecheck`, `npm run build` and then `npm run preview` to check the generated site. Only `dist/` is intended for static hosting. The repository has no deployment command.

### What's Next

We plan to simplify setup and iteration, improve workspace performance, expand native components, improve the viewer and explore more hosting options. Lightweight visual editing is planned, with controls still under exploration. Design asset management is deferred. These directions have no fixed delivery dates.

### Known Limitations

- Editing requires working with source files. There is no built-in visual editor yet. Daylist’s checklist resets on reload.
- Canvas behavior depends on browser support.
- A build can include **every project’s screens, assets and requirements**. Inspect the output before sharing. Anyone who can reach the site can view the entire build. Use your hosting environment to restrict access.
- Local HTTP tests cover the root and a subpath. Production hosts, including Cloudflare Pages, GitHub Pages and Vercel, remain unverified. Response headers and direct attachment links depend on the host.

### Feedback

What did you design, and where did you get stuck? Share examples, suggestions, deployment experiences and bug reports in [GitHub Issues](https://github.com/webszy/design-workspace/issues).

---

## 首次公开预览

**Clone. Design. Share.**

Design Workspace 是一个属于你自己的开源、本地优先 UI 设计工作台，支持自定义和自主部署。克隆仓库后，你可以在自己的项目中直接开展设计，自行决定分享哪些内容。本地设计无需账号、AI 服务或在线设计平台。

### 早期概念预览

我们希望通过这次预览展示设计流程，了解哪些环节有帮助、哪些地方还不够顺手。许多核心功能仍在实现中，架构、功能、设计工作流和使用体验都可能发生较大变化。

### 设计理念

本地优先 · 设计所有权 · Git 优先 · 开放 Web 标准 · 不绑定特定 AI Agent · 不限制设计风格 · 自主部署

### 当前能力

**Vue 3 + Vite + TypeScript + Native Web Components + Independent HTML Canvas Engine**

Vue 门户采用左侧通栏导航和 Apple × Linear 工作台风格，支持阅读版本化 HTML 和 Markdown 需求。用户项目保留自己的样式和组件注册表。门户使用 Vite 热更新，设计项目保存后自动刷新。纯静态托管无需 Cloudflare Worker 或生产 Node 进程，工作台不提供内置认证。

模板与 Daylist 的 v1 对话框已修复按 Escape 关闭后立即重开时漏发关闭事件的问题。已有项目的组件副本保持原样。开发服务退出时会清理自己的临时预览目录。

- **体验 Daylist。** 从产品需求跳转到 8 张移动端画板，对比相关页面，试用交互清单，查看背后的组件实现。
- **在本地设计。** 从模板创建项目，编辑 HTML、CSS 和 JavaScript，复用原生 Web Components，并用 Git 记录变化。也可以复制当前页面的提示词，交给自己选择的 Agent。
- **预览多个页面。** 原生 HTML-in-Canvas 渲染属于**实验性能力**。浏览器缺少这一接口时，工作台会改用独立内嵌页面。请打开原页面或原型测试交互。
- **自主分享。** 在本地构建静态站点。按需将 `dist/` 交给自选的静态托管服务，复制页面直链。

### 开始使用

先阅读[中文 README](https://github.com/webszy/design-workspace/blob/main/README.zh-CN.md) 和[中文技术文档](https://github.com/webszy/design-workspace/blob/main/docs.zh-CN.md)，完成环境准备。以下命令克隆默认分支。

```sh
git clone https://github.com/webszy/design-workspace.git
cd design-workspace
npm ci
npm run dev
```

打开终端打印的地址，选择 **Daylist**。保持服务运行，在第二个终端进入仓库根目录，执行以下命令。

```sh
npm run create-project -- my-app
```

在同一开发服务中打开 `/my-app/`。将技术文档中的首个 UI 示例保存为 `projects/my-app/preview/screens/home.html`，预览会自动刷新。

建议使用 Node.js 24。依次运行 `npm run typecheck`、`npm run build`、`npm run preview`，检查生成的静态站点。托管时仅使用 `dist/`。仓库不提供部署命令。

### 未来方向

我们计划简化环境准备和设计迭代，改善工作台性能，扩展原生组件，优化画布，并探索更多部署环境。轻量可视化编辑已列入规划，具体操作仍在探索。设计资产管理暂缓实施。以上方向没有固定交付日期。

### 已知限制

- 目前需要编辑源文件，尚无内置可视化编辑器。Daylist 交互清单会在刷新后重置。
- 画布体验取决于浏览器支持情况。
- 构建产物可能包含**所有项目的画板、资源和需求文档**。分享前请检查完整产物。能访问站点的人可以查看整个构建产物。如需限制访问，请在托管环境中配置。
- 本地 HTTP 验证覆盖根路径和子路径。生产部署、Cloudflare Pages、GitHub Pages 和 Vercel 尚未验证。响应头与附件直链的行为取决于托管环境。

### 反馈与参与

你设计了什么？在哪一步遇到了困难？欢迎通过 [GitHub Issues](https://github.com/webszy/design-workspace/issues) 分享设计案例、功能建议、部署经验或问题报告。
