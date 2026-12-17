<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import type { Category, Project } from "../types";
import { t } from "../i18n";
import IconButton from "../components/IconButton.vue";
import Icon from "../components/Icon.vue";
import LanguagePicker from "../components/LanguagePicker.vue";

const props = defineProps<{
  projects: Project[];
  project?: Project;
  category?: Category;
  hasContent?: (id: Category) => boolean;
}>();
const emit = defineEmits<{ select:[id:Category] }>();
const sections = [
  { label: "workspaceNav", items: ["prd","screens","components","prototypes"] },
  { label: "marketing", items: ["app-store","google-play","ads"] },
] as const;
const home = computed(() => props.project ? "../" : "./");
const query = ref("");
const filtered = computed(() => props.projects.filter(p =>
  [p.name, p.slug, p.desc].join(" ").toLowerCase().includes(query.value.trim().toLowerCase())));
const search = ref<HTMLInputElement>();
const results = ref<HTMLElement>();
function activateResult() {
  if (props.project && query.value.trim() && filtered.value.length === 1) results.value?.querySelector("a")?.click();
  else if (drawer.value && !props.project) toggle();
}
function escape(event: KeyboardEvent) {
  if (drawer.value && expanded.value && !sidebar.value?.querySelector(":popover-open")) {
    event.preventDefault();
    toggle();
  }
}
const narrow = matchMedia("(max-width: 880px)");
const drawer = ref(narrow.matches);
const sidebar = ref<HTMLElement>();
const expanded = ref(!drawer.value);
const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ K" : "Ctrl K";
function resize() {
  drawer.value = narrow.matches;
  expanded.value = !drawer.value;
}
function toggle() {
  if (sidebar.value instanceof HTMLDialogElement) {
    if (sidebar.value.open) sidebar.value.close();
    else sidebar.value.showModal();
    expanded.value = sidebar.value.open;
  } else expanded.value = !expanded.value;
}
function select(id: Category) {
  if (drawer.value) toggle();
  query.value = "";
  emit("select", id);
}
function keydown(event: KeyboardEvent) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k" && !document.querySelector("#prompt-dialog[open]")) {
    event.preventDefault();
    if (!expanded.value) toggle();
    nextTick(() => search.value?.select());
  }
}
function move(event: KeyboardEvent) {
  const buttons = Array.from((event.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>("[role=tab]"));
  const i = buttons.indexOf(event.target as HTMLButtonElement);
  if (i < 0) return;
  const positions: Record<string,number> = { ArrowUp:i-1, ArrowDown:i+1, Home:0, End:buttons.length-1 };
  if (!Object.hasOwn(positions,event.key)) return;
  event.preventDefault();
  const button = buttons[(positions[event.key]+buttons.length)%buttons.length];
  button.focus();
  if (!drawer.value) button.click();
}
watch(() => props.category, () => { if (drawer.value && expanded.value) toggle(); });
narrow.addEventListener("change", resize);
document.addEventListener("keydown", keydown);
onBeforeUnmount(() => {
  narrow.removeEventListener("change", resize);
  document.removeEventListener("keydown", keydown);
});
</script>

<template>
  <div class="workspace-shell" :class="{'is-collapsed': !expanded || drawer}">
    <component :is="drawer ? 'dialog' : 'aside'" v-show="drawer || expanded" id="sidebar" ref="sidebar"
               class="workspace-sidebar" :aria-label="t('workspaceNav')" @close="expanded=false"
               @keydown.esc.capture="escape" @click.self="drawer && toggle()">
      <div class="sidebar-body">
        <div class="portal-brand">
          <a class="brand portal-logo" :href="home"><img :src="home+'assets/design-workspace-icon.svg'" alt="" width="24" height="24">Design Workspace</a>
          <IconButton v-if="drawer" name="close" :label="t('close')" @click="toggle" />
        </div>
        <label class="portal-search">
          <Icon name="search" />
          <input id="query" ref="search" v-model="query" type="search" :aria-label="t('placeholder')" :placeholder="t('projectSearch')" autocomplete="off"
                 @keydown.enter="activateResult">
          <kbd v-if="!query && !drawer">{{ shortcut }}</kbd>
        </label>
        <div class="sidebar-scroll">
          <p class="section-title">{{ t("workspaceNav") }}</p>
          <a class="nav-row" :href="home" :aria-current="!project ? 'page' : undefined">
            <Icon name="projects" />{{ t("projectList") }}<span class="nav-count">{{ projects.length }}</span>
          </a>
          <nav v-if="!project || query.trim()" ref="results" :aria-label="t('projectList')">
            <p v-if="projects.length" class="section-title">{{ query.trim() ? t("results") : t("shortcuts") }}</p>
            <a v-for="p in filtered" :key="p.slug" :href="home+p.href" class="nav-row">
              <img v-if="p.icon" :src="home+p.icon" width="16" height="16" alt=""><Icon v-else name="folder" />
              <span class="truncate">{{ p.name }}</span>
            </a>
            <p v-if="project && !filtered.length" class="sidebar-message">{{ t("noMatches") }}</p>
          </nav>
          <nav v-if="project" class="viewer-tabs" role="tablist" :aria-label="t('assets')" aria-orientation="vertical" @keydown="move">
            <template v-for="(section,index) in sections" :key="section.label">
              <div v-if="!index" class="project-heading">
                <img v-if="project.icon" :src="home+project.icon" width="18" height="18" alt=""><Icon v-else name="folder" />
                <span class="truncate">{{ project.name }}</span>
              </div>
              <p v-else class="section-title">{{ t(section.label) }}</p>
              <button v-for="id in section.items" :id="'tab-'+id" :key="id" class="nav-row tab" role="tab" aria-controls="stage"
                      :aria-selected="id===category" :tabindex="id===category ? 0 : -1" :class="{'is-empty':!hasContent?.(id)}"
                      @click="select(id)">
                <Icon :name="id" />{{ t(id) }}
              </button>
            </template>
          </nav>
        </div>
        <footer class="sidebar-footer">
          <a class="nav-row portal-github" href="https://github.com/webszy/design-workspace" target="_blank" rel="noopener noreferrer" :aria-label="t('repository')">
            <Icon name="github" />GitHub<Icon name="open" class="trailing" />
          </a>
          <label class="nav-row language-row"><Icon name="language" /><LanguagePicker /><Icon name="down" class="trailing" /></label>
          <button class="preview-badge" popovertarget="preview-info" :aria-label="t('previewInfo')">
            <span aria-hidden="true"></span>Early Preview<Icon name="info" />
          </button>
          <div id="preview-info" class="annotation-text portal-info" popover>
            <strong>{{ t("workspace") }}</strong><p>{{ t("previewStatus") }}</p>
          </div>
        </footer>
      </div>
    </component>
    <main class="workspace-main">
      <header class="context-header">
        <IconButton id="sidebar-toggle" name="sidebar" :label="t('toggle')" aria-controls="sidebar" :aria-expanded="expanded" @click="toggle" />
        <div class="breadcrumb">
          <template v-if="project">
            <span class="project-name truncate">{{ project.name }}</span>
            <span aria-hidden="true" class="crumb">/</span>
          </template>
          <h1 class="truncate">{{ category ? t(category) : t("projectList") }}</h1>
        </div>
        <div class="header-actions"><slot name="actions" /></div>
      </header>
      <slot :filtered="filtered" :query="query.trim()" :clear="() => query = ''" />
    </main>
  </div>
</template>
