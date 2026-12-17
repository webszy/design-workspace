<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from "vue";
import { screenChromeName } from "../../screen-label.js";
import { loadEngine, type Viewer } from "../services/engine";
import { t } from "../i18n";
import type { CanvasCategory, Entry } from "../types";
import Icon from "./Icon.vue";
import { paths } from "../services/icons";
import PromptDialog from "./PromptDialog.vue";

const props = defineProps<{ items: Entry[]; category: CanvasCategory; selected: Entry; project: string }>();
const emit = defineEmits<{ retry: []; zoom: [percent: number]; mode: [native: boolean] }>();
const host = ref<HTMLElement>();
const prompt = ref<InstanceType<typeof PromptDialog>>();
const fallback = ref(false);
const loading = ref(true);
const failed = ref(false);
const progress = shallowRef({ loaded: 0, settled: 0, total: props.items.length, failed: 0 });
const lifetime = new AbortController();
const { signal } = lifetime;
let viewer: Viewer | undefined;
let frameStatus: Awaited<ReturnType<typeof loadEngine>>["frameLoadStatus"] | undefined;
let timeout: number;
let resize: ResizeObserver | undefined;
let fittedZoom: number | undefined;
function fit() {
  viewer?.fitAll();
  fittedZoom = viewer?.getZoom();
}
function manualView() { fittedZoom = undefined; }
const title = (item: Entry) => screenChromeName(item.label || item.file, props.project);
function openPrompt(item: Entry) {
  viewer?.setGeometrySuspended(true);
  prompt.value?.open(item);
}
function action(board: { id: string }) {
  const item = props.items.find(entry => entry.file === board.id)!;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "screen-prompt-button";
  button.title = t("copyPrompt");
  button.setAttribute("aria-label", button.title);
  const ns = "http://www.w3.org/2000/svg";
  const icon = document.createElementNS(ns, "svg");
  icon.setAttribute("viewBox","0 0 24 24");
  icon.setAttribute("aria-hidden","true");
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d",paths.spark);
  icon.append(path);
  button.append(icon);
  button.addEventListener("click", event => {
    event.preventDefault();
    event.stopPropagation();
    openPrompt(item);
  }, { signal });
  return button;
}

function annotations(canvas: Viewer, labelHeight: number) {
  const items = new Map(props.items.map(item => [item.file, item]));
  const pins = [];
  for (const board of canvas.getArtboards()) {
    for (const [i, note] of (items.get(board.id)?.annotations || []).entries()) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "annotation-pin";
      button.textContent = "i";
      button.setAttribute("aria-label", board.name + " · " + t("note") + " " + (i + 1));
      const popup = document.createElement("div");
      popup.className = "annotation-text";
      popup.popover = "auto";
      popup.textContent = note.text;
      button.popoverTargetElement = popup;
      canvas.append(button, popup);
      pins.push({ button, x: board.x + board.width * note.x / 100, y: board.y + labelHeight + board.height * note.y / 100 });
    }
  }
  return pins;
}

function finish(error = false) {
  if (signal.aborted) return;
  clearTimeout(timeout);
  loading.value = false;
  failed.value = error;
}

async function mount() {
  try {
    const api = await loadEngine();
    if (signal.aborted) return;
    frameStatus = api.frameLoadStatus;
    if (api.engine.supportsHtmlInCanvas()) {
      const canvas = document.createElement("html-canvas") as Viewer;
      viewer = canvas;
      let unsupported = false;
      canvas.setAttribute("aria-label", t(props.category));
      canvas.setAttribute("render-mode", "cached");
      canvas.addEventListener("unsupported", () => { unsupported = true; }, { signal });
      const update = (event: Event) => { progress.value = (event as CustomEvent).detail; };
      canvas.addEventListener("loadingstart", update, { signal });
      canvas.addEventListener("loadingprogress", update, { signal });
      canvas.addEventListener("ready", () => finish(), { signal });
      canvas.addEventListener("error", event => {
        if (event instanceof CustomEvent && event.detail?.reason === "timeout") finish(true);
      }, { signal });
      canvas.setArtboards(props.items.map(item => ({
        id: item.file, name: title(item), src: item.href, width: item.width, height: item.height,
        rowKey: item.poster ? item.order : undefined, description: item.description || "",
      })));
      if (props.category === "screens") canvas.setActions([{ id: "copy-prompt", create: action }]);
      canvas.select(props.selected.file);
      host.value!.append(canvas);
      if (!unsupported) {
        const pins = annotations(canvas, api.engine.ARTBOARD_LABEL_HEIGHT);
        let percent = 0;
        canvas.addEventListener("view", event => {
          const { panX, panY, zoom } = (event as CustomEvent<{panX:number;panY:number;zoom:number}>).detail;
          for (const pin of pins) {
            pin.button.style.left = panX + pin.x * zoom + "px";
            pin.button.style.top = panY + pin.y * zoom + "px";
          }
          const rounded = Math.round(zoom * 100);
          if (rounded !== percent) emit("zoom", percent = rounded);
        }, { signal });
        emit("mode", true);
        // fitAll is a one-time engine command. Reapply it on host resizes only
        // until the user takes control of the camera.
        let width = canvas.clientWidth, height = canvas.clientHeight;
        resize = new ResizeObserver(() => {
          if (width === canvas.clientWidth && height === canvas.clientHeight) return;
          width = canvas.clientWidth;
          height = canvas.clientHeight;
          if (fittedZoom === canvas.getZoom() && width && height) fit();
        });
        resize.observe(canvas);
        canvas.addEventListener("wheel", manualView, { signal, passive:true });
        canvas.addEventListener("pointerdown", event => {
          if (!(event.target as Element).closest("button")) manualView();
        }, { signal });
        // Start small sets in full view. Keep larger collections readable and virtualized.
        if (props.items.length <= 4 || props.items.some(item => item.poster)) fit();
        else canvas.fitWidth();
        return;
      }
    }
  } catch (error) {
    console.warn("Canvas unavailable", error);
  }
  if (signal.aborted) return;
  viewer?.remove();
  viewer = undefined;
  emit("mode", false);
  fallback.value = true;
  timeout = window.setTimeout(() => finish(true), 20000);
}

const settled = new WeakSet<HTMLIFrameElement>();
async function loaded(event: Event) {
  const frame = event.currentTarget as HTMLIFrameElement;
  const status = event.type === "error" ? "error" : await frameStatus?.(frame, signal) ?? "ready";
  if (signal.aborted || settled.has(frame) || status === "loading") return;
  settled.add(frame);
  const next = { ...progress.value };
  next[status === "ready" ? "loaded" : "failed"]++;
  progress.value = { ...next, settled: next.settled + 1 };
  if (progress.value.settled === props.items.length) finish(next.failed > 0);
}
const rows: Entry[][] = [];
for (const item of props.items) {
  if (!item.poster || !rows.length || rows.at(-1)![0].order !== item.order) rows.push([]);
  rows.at(-1)!.push(item);
}
onMounted(mount);
watch(() => props.selected.file, file => viewer?.select(file));
onBeforeUnmount(() => {
  lifetime.abort();
  clearTimeout(timeout);
  resize?.disconnect();
  viewer?.destroy();
  viewer?.remove();
});
defineExpose({
  fit,
  reset: () => { manualView(); viewer?.resetView(); viewer?.setZoom(0.8); },
  zoom: (factor: number) => { manualView(); if (viewer) viewer.setZoom(viewer.getZoom() * factor); },
});
</script>

<template>
  <div v-if="!fallback" ref="host" class="canvas-host" :aria-busy="loading"></div>
  <div v-else class="fallback-scroll">
    <p class="canvas-note">{{ t("fallback") }}</p>
    <div class="fallback-list">
      <div v-for="row in rows" :key="row[0].file" :class="row[0].poster ? 'poster-row' : 'board-row'">
        <article v-for="item in row" :key="item.file" class="fallback-card" :class="{ 'is-current': item.file === selected.file }">
          <div class="fallback-title"><h3>{{ title(item) }}</h3>
            <button v-if="category === 'screens'" class="screen-prompt-button" :title="t('copyPrompt')" :aria-label="t('copyPrompt')" @click="openPrompt(item)"><Icon name="spark" /></button>
          </div>
          <div class="annotated-frame">
            <iframe :title="item.label" :src="item.href" :width="item.width" :height="item.height" @load="loaded" @error="loaded"></iframe>
            <template v-for="(note,i) in item.annotations" :key="i">
              <button class="annotation-pin" :aria-label="title(item) + ' ' + t('note') + (i+1)"
                      :style="{left: note.x+'%',top: note.y+'%'}" :popovertarget="'note-'+item.file+i">i</button>
              <div :id="'note-'+item.file+i" class="annotation-text" popover>{{ note.text }}</div>
            </template>
          </div>
          <p v-if="item.description" class="fallback-description" :style="{width:item.width+'px'}">{{ item.description }}</p>
        </article>
      </div>
    </div>
  </div>
  <div id="screens-loading" class="screens-loading" role="status" :hidden="!loading">
    <div class="screens-loading-body">
      <div class="screens-loading-spinner"></div>
      <p class="screens-loading-title">{{ t("loading") }} {{ t(category) }}</p>
      <progress :max="progress.total" :value="progress.settled"></progress>
      <p id="screens-loading-count" class="screens-loading-count">{{ progress.loaded }} / {{ progress.total }}</p>
    </div>
  </div>
  <div v-if="failed" id="screens-retry" role="alert" class="screens-retry">
    <p>{{ t("failed") }}</p><button class="btn" @click="emit('retry')">{{ t("retry") }}</button>
  </div>
  <PromptDialog ref="prompt" @close="viewer?.setGeometrySuspended(false)" />
</template>
