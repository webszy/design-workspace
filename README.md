# <img src="portal/assets/design-workspace-icon.svg" width="36" height="36" alt=""> Design Workspace

**English** · [简体中文](README.zh-CN.md) · **[Live Demo](https://webszy.github.io/design-workspace/)** · [Documentation](docs.md) · [MIT License](LICENSE)

**Clone. Design. Share.**

Your own open-source, local-first UI design workspace.

> **Early Preview**
>
> Design Workspace is currently an early concept preview. Many core features are still under development. Its architecture, functionality, and user experience may evolve as the project develops.

## The Story

I'm a developer, not a designer.

I've never really learned Figma, never studied design theory, and never even finished a UI tutorial. Still, I've always wanted to design my own stuff.

For years, that meant relying on others. Sometimes it worked out; other times, the result was miles away from what I had in my head. Worse, I'd end up wrestling with layouts that looked fine on a static canvas but felt awkward and painful to actually build in CSS.

I knew exactly what kind of product I wanted to make. I just couldn't get it out of my head and onto the screen by myself.

AI changed that. For the first time, I don't have to wait on someone else—or settle for a UI I'm only half-happy with. Using the web stack I already know, I can throw ideas together, experiment in real code, and tweak things until they finally feel right.

What I really wanted was a design workspace that felt like home to a developer: local-first, versioned with Git, open to whatever tools I like, and easy to share whenever I'm ready.

So I started building **Design Workspace**.

**If you're a dev who has always wanted to design your own products without becoming a full-time designer, I built this for you too.**

**It's still an early preview and plenty of core features are a work in progress—but it's out in the wild, and I'm building it in the open.**

**Clone. Design. Share.**

## Screenshots

**Project home** · Search your projects and open a preview.

![Project search and the Daylist card in the full-height workspace](homePage.png)

**UI Designs** · Compare screens side by side.

![Daylist screens side by side in the Design Workspace canvas](portal.png)

**More screenshots** · [Requirements](assets/screenshots/daylist-requirements.png) · [Components](assets/screenshots/daylist-components.png) · [Prototype](assets/screenshots/daylist-prototype.png) · [Dark mode](assets/screenshots/daylist-dark.png)

## Vision

We want anyone to be able to clone a repository and have a design space of their own. Sketch out a screen in HTML, try a different layout, and compare the two in your browser. The designs, the decisions behind them, and the project data stay in files you control.

Choose the tools you like. You can work entirely on your computer, independent of any online design platform. When you want feedback, you can host the workspace yourself and manage access through your hosting provider.

## Design Principles

- **Local First.** Once set up, you can design and preview locally without a workspace account.
- **Ownership.** Keep the source files and project data on your own machine. Move or back them up whenever you like.
- **Open Web Standards.** HTML, CSS, and JavaScript let you open and edit designs with familiar tools.
- **Git First.** Review what changed, compare alternatives, and return to an earlier design with Git.
- **Agent Agnostic.** Use your preferred editor or bring an AI assistant of your choice. AI is optional.
- **Style Agnostic.** Choose the visual language and components for each project.
- **Self-hosted.** Decide whether to put your workspace online and control the deployment yourself.

## Current Capabilities

| Status | What you can expect |
| --- | --- |
| **Available** | Create projects from the local template, edit files and see grouped screens and interactive prototypes update in the browser. |
| **Available** | Keep design guidelines and versioned product requirements alongside your screens. Preview and reuse components such as buttons and dialogs across pages. |
| **Available** | Track source changes with Git. For optional AI assistance, copy a screen-specific prompt with the relevant file paths. |
| **Available** | Build a static site locally, host `dist/` on a static server of your choice, and copy direct links to individual screens. |
| **Experimental** | The HTML Canvas Viewer uses native HTML-in-Canvas to pan and zoom across screens. When the browser lacks that API, the workspace displays screens in individual frames. |
| **Planned** | Lightweight visual editing in the workspace and more hosting options. See the [roadmap](#roadmap). |

## Workflow

**Clone**

1. Clone [Design Workspace](https://github.com/webszy/design-workspace) to your computer.
2. Install the dependencies and start the local workspace.

**Design**

3. Create a project and record its requirements and design guidelines.
4. Edit a screen in your project. Try a second layout in a separate file.
5. Save both files and compare the layouts in the workspace. Refine the design and repeat.
6. Save milestones in Git if you want a version history.

**Share**

7. Review the full build, including every project and its requirements, before deploying it. Send reviewers the workspace URL or a direct screen link. Anyone who can reach the site can browse the entire build.

You can complete the entire design process locally. Deployment and sharing are optional.

## Getting Started

```bash
git clone https://github.com/webszy/design-workspace.git
cd design-workspace
npm ci
npm run dev
```

Use Node.js 24 and npm. Open the printed loopback URL. The sidebar searches projects. Choose a project to read requirements, compare designs, inspect components or try a prototype. Save your changes to refresh the development preview.

Run `npm run typecheck` and `npm run build`, then `npm run preview` to inspect the resulting `dist/`. You can host those files on a static HTTP server of your choice. The workspace has no built-in access control. Check every project and requirement before sharing.

**Vue 3 + Vite + TypeScript + Native Web Components + Independent HTML Canvas Engine**

Vue powers the portal and its full-height sidebar. The Apple × Linear styling applies only to the workspace. Design files keep their own HTML, CSS, JavaScript and native components. No Cloudflare Worker is required.

Follow the [Quick Start](docs.md#2-quick-start) and try changing the timer from `25:00` to `15:00`. Save and check the result.

## Roadmap

These are directions we’re exploring, with no fixed delivery dates.

- Make the standalone workspace easier to set up and the first screen easier to create.
- Improve navigation, accessibility and performance in the Vue workspace.
- Expand the Web Components library and improve the HTML Canvas Viewer.
- Explore lightweight visual editing and better ways to organize design assets.
- Verify that static builds work across more hosting environments.

[Read the full product and technical roadmap](ROADMAP.md#project-status)

## Feedback

We’re sharing this preview to show what we’ve built and learn how an open, local-first workflow fits real design projects. What did you try? Where did you get stuck? What would make your next iteration easier?

Share your experience, suggest an improvement, or report a bug in [GitHub Issues](https://github.com/webszy/design-workspace/issues). Your feedback will help shape what comes next.

## Documentation

The [technical guide](docs.md) covers installation, commands, project structure, and architecture. Go directly to [project management](docs.md#5-project-management), [sharing and access](docs.md#13-sharing-and-access), or [deployment](docs.md#14-deployment).

## License

Design Workspace is licensed under the [MIT License](LICENSE).
