import { ref, watchEffect } from "vue";

const messages = {
  workspaceNav: { zh: "工作区", en: "Workspace" },
  projectList: { zh: "项目", en: "Projects" },
  allProjects: { zh: "全部项目", en: "All projects" },
  results: { zh: "搜索结果", en: "Search results" },
  shortcuts: { zh: "项目快捷入口", en: "Quick access" },
  marketing: { zh: "市场素材", en: "Marketing" },
  toggle: { zh: "切换侧边栏", en: "Toggle sidebar" },
  projectSearch: { zh: "搜索项目", en: "Search projects" },
  zoomIn: { zh: "放大", en: "Zoom in" },
  zoomOut: { zh: "缩小", en: "Zoom out" },
  board: { zh: " 个画板", en: " artboard" },
  boards: { zh: " 个画板", en: " artboards" },
  grid: { zh: "网格视图", en: "Grid view" },
  list: { zh: "列表视图", en: "List view" },
  openShort: { zh: "打开", en: "Open" },
  viewerLink: { zh: "复制工作台链接", en: "Copy view link" },
  shortError: { zh: "复制失败", en: "Copy failed" },
  prompt: { zh: "实现提示词", en: "Implementation prompt" },
  clear: { zh: "清空搜索", en: "Clear search" },
  "app-store": { zh: "App Store", en: "App Store" },
  "google-play": { zh: "Google Play", en: "Google Play" },
  groups: { zh: "页面分组", en: "Page groups" },
  empty: { zh: "此分类暂无文件", en: "No files in this category" },
  emptyPrototype: { zh: "暂无原型，请检查 prototypes/index.html", en: "No prototype found. Check prototypes/index.html." },
  download: { zh: "下载", en: "Download" },
  attachments: { zh: "附件", en: "Attachments" },
  failed: { zh: "加载失败", en: "Load failed" },
  loading: { zh: "正在加载", en: "Loading" },
  retry: { zh: "重试", en: "Retry" },
  fallback: { zh: "当前浏览器不支持原生画布，已切换为 iframe 预览。", en: "Native canvas unavailable. Showing iframe previews." },
  note: { zh: "注释", en: "Annotation" },
  close: { zh: "关闭", en: "Close" },
  other: { zh: "其他预览", en: "Other previews" },
  ungrouped: { zh: "未分组", en: "Ungrouped" },
  componentVersion: { zh: "组件版本", en: "Component Version" },
  language: { zh: "语言", en: "Language" },
  workspace: {
    zh: "属于你自己的开源、本地优先 UI 设计工作台。",
    en: "Your own open-source, local-first UI design workspace.",
  },
  previewInfo: { zh: "Early Preview，查看预览说明", en: "Early Preview details" },
  previewStatus: {
    zh: "Design Workspace 目前处于早期概念预览阶段，许多核心功能仍在实现中。",
    en: "Design Workspace is currently an early concept preview. Many core features are still under development.",
  },
  repository: {
    zh: "Design Workspace 的 GitHub 仓库（在新标签页打开）",
    en: "Design Workspace on GitHub (opens in a new tab)",
  },
  search: { zh: "搜索", en: "Search" },
  placeholder: { zh: "搜索名称、slug 或简介", en: "Search by name, slug or description" },
  project: { zh: " 个项目", en: " project" },
  projects: { zh: " 个项目", en: " projects" },
  noProjects: { zh: "还没有 App 项目", en: "No projects yet" },
  create: { zh: "使用 ", en: "Run " },
  instructions: {
    zh: " 创建项目。在 preview/screens/ 保存 HTML 即可在开发服务中预览。",
    en: " to create a project. Save HTML in preview/screens/ to preview it in development.",
  },
  noMatches: { zh: "没有匹配的项目", en: "No matching projects" },
  tryAgain: { zh: "换一个名称或简介再试。", en: "Try another name or description." },
  unnamed: { zh: "未命名项目", en: "Untitled project" },
  preview: { zh: "打开预览", en: "Open preview" },
  assets: { zh: "设计资产", en: "Design assets" },
  prd: { zh: "需求文档", en: "Requirements" },
  screens: { zh: "界面设计", en: "UI Designs" },
  prototypes: { zh: "交互原型", en: "Prototypes" },
  components: { zh: "组件", en: "Components" },
  ads: { zh: "广告", en: "Ads" },
  page: { zh: "页面", en: "Page" },
  copyPrompt: { zh: "复制提示词", en: "Copy Prompt" },
  copyUrl: { zh: "复制链接", en: "Copy URL" },
  urlHint: { zh: "复制当前文件地址", en: "Copy the current file URL" },
  copying: { zh: "复制中…", en: "Copying…" },
  copied: { zh: "已复制", en: "Copied" },
  clipboardError: { zh: "未能写入剪贴板，请重试。", en: "Could not copy to the clipboard. Please try again." },
  noSelection: { zh: "请选择可分享的设计稿。", en: "Select a design to share." },
  fit: { zh: "显示全部", en: "Fit to view" },
  reset: { zh: "重置视图", en: "Reset view" },
  open: { zh: "在新窗口打开", en: "Open in new window" },
  version: { zh: "PRD 版本", en: "PRD version" },
  latest: { zh: "最新", en: "Latest" },
};

const storageKey = "openDesignPortal.language";
function preferredLanguage(): "zh" | "en" {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === "zh" || saved === "en") return saved;
  } catch { /* Storage can be disabled. */ }
  return navigator.languages.map(tag => tag.split("-")[0]).find(lang => lang === "zh" || lang === "en") || "zh";
}

export const language = ref(preferredLanguage());
export function t(key: keyof typeof messages) {
  return messages[key][language.value];
}

watchEffect(() => {
  document.documentElement.lang = language.value === "zh" ? "zh-CN" : "en";
});
export function chooseLanguage(value: string) {
  if (value !== "zh" && value !== "en") return;
  language.value = value;
  try { localStorage.setItem(storageKey, value); } catch { /* Optional. */ }
}
const restore = (event: PageTransitionEvent) => {
  if (event.persisted) language.value = preferredLanguage();
};
window.addEventListener("pageshow", restore);
if (import.meta.hot) import.meta.hot.dispose(() => window.removeEventListener("pageshow", restore));
