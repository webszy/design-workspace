<script setup lang="ts">
import { computed } from "vue";
import type { Entry } from "../types";
import { t } from "../i18n";
import ComponentCard from "../components/ComponentCard.vue";
import FileList from "../components/FileList.vue";

const props = defineProps<{items: Entry[]}>();
const versions = computed(() => {
  const groups = new Map<string, Entry[]>();
  for (const item of props.items.filter(item => item.kind === "html" && item.componentSource)) {
    const id = item.componentVersion || "";
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id)!.push(item);
  }
  return groups;
});
const other = computed(() => props.items.filter(item => item.kind === "html" && !item.componentSource));
const assets = computed(() => props.items.filter(item => item.kind !== "html"));
function jump(file: string) {
  const card = document.getElementById(file);
  card?.scrollIntoView({block:"start"});
  card?.querySelector("iframe")?.focus({preventScroll:true});
}
</script>

<template>
  <div class="component-gallery">
    <template v-for="[version,entries] in versions" :key="version">
      <nav class="component-nav" :aria-label="t('componentVersion') + ' ' + version">
        <h2>{{ t("componentVersion") }} {{ version }}</h2>
        <button v-for="item in entries" :key="item.file" class="btn" @click="jump(item.file)">{{ item.label }}</button>
      </nav>
      <ComponentCard v-for="item in entries" :id="item.file" :key="item.file" :item="item" />
    </template>
    <h2 v-if="versions.size && other.length">{{ t("other") }}</h2>
    <ComponentCard v-for="item in other" :key="item.file" :item="item" />
    <FileList v-if="assets.length" :items="assets" />
  </div>
</template>
