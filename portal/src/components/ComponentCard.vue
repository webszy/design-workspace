<script setup lang="ts">
import { ref, shallowRef, onBeforeUnmount } from "vue";
import { previewFrameSize, measureComponent } from "../../component-frame.js";
import Icon from "./Icon.vue";
import { t } from "../i18n";
import type { Entry } from "../types";

const props = defineProps<{item: Entry}>();
const size = previewFrameSize(props.item);
const height = ref(size.height);
const label = ref(size.configured ? size.width + " × " + size.height : "");
const notes = shallowRef<{description: string; usage: string; fields: string[][]}>();
let observer: ResizeObserver | undefined;
let paint = 0;
function cleanup() {
  cancelAnimationFrame(paint);
  observer?.disconnect();
}
onBeforeUnmount(cleanup);
function loaded(event: Event) {
  cleanup();
  const frame = event.currentTarget as HTMLIFrameElement;
  const doc = frame.contentDocument;
  if (!doc || !frame.isConnected) return;
  const meta = (name: string) => doc.querySelector<HTMLMetaElement>('meta[name="' + name + '"]')?.content || "";
  if (props.item.componentSource) {
    notes.value = {
      description: meta("description"),
      usage: doc.querySelector("template#usage")?.innerHTML.trim() || "",
      fields: [["Variants", meta("odp-variants")], ["States", meta("odp-states")],
        ["Public API", meta("odp-api")], ["Source", props.item.componentSource]].filter(([,value]) => !!value),
    };
  }
  if (size.configured) return;
  function measure() {
    if (!frame.isConnected) return;
    const box = measureComponent(doc);
    if (!box || box.height <= 0.5) return;
    height.value = Math.max(1, Math.ceil(box.height));
    label.value = Math.ceil(box.width) + " × " + height.value;
    return box;
  }
  paint = requestAnimationFrame(() => {
    let box = measure();
    if (!box) {
      frame.style.height = "240px";
      box = measure();
      frame.style.height = height.value + "px";
    }
    if (!box || !window.ResizeObserver) return;
    observer = new ResizeObserver(measure);
    for (const node of box.elements) observer.observe(node);
  });
}
</script>

<template>
  <article class="component-card" :class="{'is-versioned':item.componentSource}">
    <div class="component-bar">
      <h3>{{ item.label || item.file }}</h3>
      <p class="component-size">{{ label }}</p>
      <a class="btn icon-btn" :aria-label="t('open')" :title="t('open')" :href="item.href" target="_blank" rel="noopener noreferrer"><Icon name="open" /></a>
    </div>
    <div class="component-preview">
      <iframe class="component-frame" :title="item.label || item.file" scrolling="no" :src="item.href"
              :style="{width:size.width+'px',height:height+'px'}" @load="loaded"></iframe>
    </div>
    <div v-if="notes" class="component-notes">
      <p>{{ notes.description }}</p>
      <dl><template v-for="[name,value] in notes.fields" :key="name"><dt>{{ name }}</dt><dd>{{ value }}</dd></template></dl>
      <template v-if="notes.usage"><h4>Usage</h4><pre>{{ notes.usage }}</pre></template>
    </div>
  </article>
</template>
