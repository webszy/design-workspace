<script setup lang="ts">
import { computed, ref } from "vue";
import type { Entry } from "../types";
import { t } from "../i18n";
const props = defineProps<{ items: Entry[]; download?: boolean }>();
const groups = computed(() => {
  const groups = new Map<string, Entry[]>();
  for (const item of props.items) {
    const key = item.section || "";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(item);
  }
  return groups;
});
const saving = ref(new Set<string>());
const failed = ref(new Set<string>());
const labels: Record<string,string> = {markdown:"Markdown",pdf:"PDF",word:"Word",excel:"Excel",presentation:"PowerPoint",text:"TXT",image:"Image",video:"Video",html:"HTML"};
async function save(item: Entry) {
  const name = item.filename;
  if (!name || /[/\\]/.test(name) || name === "." || name === ".." || saving.value.has(item.file)) return;
  saving.value.add(item.file);
  failed.value.delete(item.file);
  try {
    const response = await fetch(item.href, {mode:"same-origin"});
    if (!response.ok) throw new Error(String(response.status));
    const link = document.createElement("a");
    link.href = URL.createObjectURL(await response.blob());
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  } catch {
    failed.value.add(item.file);
  } finally {
    saving.value.delete(item.file);
  }
}
function formatSize(bytes?: number) {
  const size = Number(bytes);
  if (!Number.isFinite(size) || size < 0) return "";
  if (size < 1024) return `${size} B`;
  const units = ["KB", "MB", "GB"];
  let value = size / 1024;
  let unit = units[0];
  for (let index = 0; index < units.length; index += 1) {
    unit = units[index];
    if (value < 1024 || index === units.length - 1) break;
    value /= 1024;
  }
  const rounded = value >= 10 ? value.toFixed(0) : value.toFixed(1);
  return `${rounded.replace(/\.0$/, "")} ${unit}`;
}
</script>

<template>
  <div class="file-list">
    <section v-for="[name,entries] in groups" :key="name" class="file-group">
      <h3 v-if="name || groups.size > 1">{{ name || t("ungrouped") }}</h3>
      <ul><li v-for="item in entries" :key="item.file">
        <div v-if="download" class="file-row">
          <button class="file-name" :disabled="saving.has(item.file)" @click="save(item)">{{ item.filename || item.label }}</button>
          <span class="file-type">{{ labels[item.kind] || item.kind }}</span>
          <span class="file-size">{{ formatSize(item.size) }}</span>
          <button class="btn" :disabled="saving.has(item.file)" @click="save(item)">{{ failed.has(item.file) ? t("retry") : t("download") }}</button>
        </div>
        <a v-else :href="item.href" target="_blank" rel="noopener noreferrer">
          <span class="file-name">{{ item.label || item.file }}</span>
          <span class="file-type">{{ labels[item.kind] || item.file.split(".").pop()?.toUpperCase() }}</span>
        </a>
      </li></ul>
    </section>
  </div>
</template>
