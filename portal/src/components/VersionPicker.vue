<script setup lang="ts">
import { ref, onBeforeUnmount } from "vue";
import type { Version } from "../types";
import Icon from "./Icon.vue";
import { t } from "../i18n";

defineProps<{ versions: Version[]; current: Version }>();
defineEmits<{ change: [id:string] }>();
const box = ref<HTMLElement>();
const button = ref<HTMLButtonElement>();
const open = ref(false);
function close() {
  open.value = false;
  button.value?.focus();
}
function outside(event: Event) {
  if (!box.value?.contains(event.target as Node)) open.value = false;
}
document.addEventListener("pointerdown", outside);
document.addEventListener("focusin", outside);
onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", outside);
  document.removeEventListener("focusin", outside);
});
</script>
<template>
  <div id="prd-version" ref="box" class="prd-version" @keydown.esc="close">
    <button id="prd-version-button" ref="button" class="btn prd-version-button" :aria-expanded="open" aria-controls="prd-version-menu"
            :aria-label="t('version') + ' ' + current.version" :title="current.changelog || t('version')" @click="open = !open">
      <span class="prd-version-current">{{ current.version || current.id }}</span>
      <span v-if="current.date" class="prd-version-date">{{ current.date }}</span>
      <span v-if="current.latest" id="prd-version-badge" class="prd-version-badge">{{ t("latest") }}</span>
      <Icon name="down" />
    </button>
    <div id="prd-version-menu" class="prd-version-menu" :hidden="!open">
      <button v-for="item in versions" :key="item.id" class="prd-version-option" :data-id="item.id"
              :aria-pressed="item.id === current.id" @click="close(); if (item.id !== current.id) $emit('change', item.id)">
        <span class="prd-version-option-line">
          <span class="prd-version-name">{{ item.version || item.id }}</span>
          <span v-if="item.latest" class="prd-version-badge">{{ t("latest") }}</span>
          <span v-if="item.date" class="prd-version-date">{{ item.date }}</span>
        </span>
        <span v-if="item.changelog" class="prd-version-changelog">{{ item.changelog }}</span>
      </button>
    </div>
  </div>
</template>
