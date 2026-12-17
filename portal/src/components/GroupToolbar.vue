<script setup lang="ts">
import { nextTick, watch, ref } from "vue";
import type { Entry } from "../types";
import { t } from "../i18n";
import Icon from "./Icon.vue";

const props = defineProps<{
  groups: {id:string; label:string; items:Entry[]}[];
  current: string;
  items: Entry[];
  selected: Entry;
}>();
defineEmits<{ group:[id:string]; file:[file:string] }>();
const nav = ref<HTMLElement>();
watch(() => props.current, async () => {
  await nextTick();
  nav.value?.querySelector("[aria-current]")?.scrollIntoView({block:"nearest", inline:"nearest"});
}, {immediate:true});
</script>
<template>
  <div class="context-toolbar">
    <nav id="screen-groups" ref="nav" :aria-label="t('groups')">
      <button v-for="entry in groups" :key="entry.id" class="screen-group" :data-group="entry.id"
              :aria-current="entry.id === current ? 'true' : undefined" @click="$emit('group',entry.id)">
        <span class="group-name">{{ entry.label }}</span>
        <span class="group-count">{{ entry.items.length }}</span>
      </button>
    </nav>
    <label class="page-picker">
      <Icon name="layers" />
      <select id="screen-picker" :aria-label="t('page')" :value="selected.file" @change="$emit('file',($event.target as HTMLSelectElement).value)">
        <option v-for="item in items" :key="item.file" :value="item.file">{{ item.label || item.file }}</option>
      </select>
      <Icon name="down" />
    </label>
  </div>
</template>
