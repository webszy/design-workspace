import { computed, onScopeDispose, shallowRef } from "vue";
import { screenFileUrl } from "../../screen-prompt.js";
import { categories, type Category, type CanvasCategory, type Entry, type Catalog, type Route } from "../types";

const aliases = new Map<string, Category>([
  ["preview","screens"], ["screen","screens"], ["component","components"],
  ["prototype","prototypes"], ["appstore","app-store"], ["googleplay","google-play"], ["ad","ads"],
]);
export function isCanvas(id: Category): id is CanvasCategory {
  return id === "screens" || id === "app-store" || id === "google-play";
}

function readRoute(): Route {
  let hash = location.hash.slice(1);
  try { hash = decodeURIComponent(hash); } catch { /* Unknown files use the default selection. */ }
  const [head, ...parts] = hash.split("/");
  const id = head.toLowerCase();
  const category = categories.find(key => key === id) ?? aliases.get(id) ?? "screens";
  const params = new URLSearchParams(location.search);
  return { category, file: parts.join("/"), group: params.get("group") || "", version: params.get("version") || "" };
}

function rank(item: Entry) {
  if (item.kind !== "html") return 3;
  const name = item.file.split("/").pop();
  return name === "index.html" ? 0 : /^index\.html?$/i.test(name || "") ? 1 : 2;
}

export function useNavigation(catalog: Catalog) {
  // Indexes live for one viewer. Do not wrap full projects or engine data in proxies.
  const list = (key: Category) => (catalog[key] || []).filter(entry =>
    typeof entry?.file === "string" && screenFileUrl(entry.href, location.href));
  const files = new Map(categories.map(key => [key, list(key)]));
  const prototype = files.get("prototypes")!.find(item => item.kind === "html" && item.file === catalog.prototype);
  function groupsFor(id: CanvasCategory) {
    const groups = id === "screens" ? catalog.screenGroups : catalog.storeGroups?.[id];
    const boards = new Map(files.get(id)!.filter(item => item.kind === "html" || item.poster).map(item => [item.file, item]));
    return (groups || []).map(({ id, label, files }) => ({
      id, label, items: files.map(file => boards.get(file)).filter((item): item is Entry => !!item),
    })).filter(group => group.items.length);
  }
  const byCategory = new Map(categories.filter(isCanvas).map(key => [key, groupsFor(key)]));
  function hasContent(id: Category) {
    if (id === "prototypes") return !!prototype;
    return !!(isCanvas(id) ? byCategory.get(id)?.length : files.get(id)?.length);
  }

  const versions = catalog.prdVersions || [];
  const latest = versions.find(v => v.latest) ?? versions[0];
  function versionFor({version, file}: Route) {
    const requested = version?.trim();
    if (!requested && file) {
      const item = files.get("prd")!.find(item => item.file === file);
      if (item) return versions.find(v => v.id === (item.version || "legacy")) ?? latest;
    }
    return versions.find(v => v.id === requested) || versions.find(v => v.version === requested)
      || versions.find(v => [v.id, v.version].some(s => s.toLowerCase() === requested?.toLowerCase())) || latest;
  }
  const route = shallowRef(readRoute());
  const category = computed(() => route.value.category);
  const groups = computed(() => isCanvas(category.value) ? byCategory.get(category.value)! : []);
  const group = computed(() => groups.value.find(g => g.items.some(item => item.file === route.value.file))
    ?? groups.value.find(g => g.id === route.value.group) ?? groups.value[0]);
  const version = computed(() => category.value === "prd" ? versionFor(route.value) : undefined);
  const items = computed(() => {
    if (isCanvas(category.value)) return group.value?.items || [];
    const all = files.get(category.value)!;
    return version.value ? all.filter(item => (item.version || "legacy") === version.value?.id) : all;
  });
  const documents = computed(() => items.value.filter(item => ["html", "markdown"].includes(item.kind))
    .sort((a,b) => rank(a) - rank(b) || a.file.localeCompare(b.file, "en")));
  const selected = computed(() => {
    if (category.value === "prototypes") return prototype;
    if (category.value === "prd") return documents.value.find(item => item.file === route.value.file)
      ?? documents.value.find(item => item.file === catalog.prdEntry) ?? documents.value[0];
    if (isCanvas(category.value)) return items.value.find(item => item.file === route.value.file) ?? items.value[0];
  });

  function navigate(target: Route, replace = false) {
    const { category, group } = target;
    const url = new URL(location.href);
    let file = isCanvas(category) || category === "prd" ? target.file : "";
    if (isCanvas(category) && group) url.searchParams.set("group", group);
    else url.searchParams.delete("group");
    const version = category === "prd" && versionFor(target);
    if (version) {
      url.searchParams.set("version", version.id);
      const docs = files.get("prd")!.filter(item => (item.version || "legacy") === version.id);
      if ((file && !docs.some(item => item.file === file)) || (!replace && !file && target.version)) {
        file = docs.filter(item => rank(item) < 3 || item.kind === "markdown")
          .sort((a,b) => rank(a) - rank(b) || a.file.localeCompare(b.file, "en"))[0]?.file;
      }
    } else url.searchParams.delete("version");
    url.hash = category + (file ? "/" + file.split("/").map(encodeURIComponent).join("/") : "");
    if (url.href !== location.href) {
      if (replace) history.replaceState(null, "", url);
      else history.pushState(null, "", url);
    }
    route.value = readRoute();
  }
  const restore = () => navigate(readRoute(), true);
  restore();
  window.addEventListener("popstate", restore);
  window.addEventListener("hashchange", restore);
  onScopeDispose(() => {
    window.removeEventListener("popstate", restore);
    window.removeEventListener("hashchange", restore);
  });
  return { category, groups, group, version, versions, items, documents, selected, navigate, hasContent };
}
