<script setup lang="ts">
import { computed, defineAsyncComponent } from "vue";
import FileList from "../components/FileList.vue";
import type { Entry } from "../types";
import { t } from "../i18n";

const MarkdownDocument = defineAsyncComponent(() => import("../components/MarkdownDocument.vue"));
const props = defineProps<{ items: Entry[]; selected?: Entry }>();
const attachments = computed(() => props.items.filter(item => item.kind !== "html"));
</script>

<template>
  <div v-if="selected" class="prd-view">
    <MarkdownDocument v-if="selected.kind === 'markdown'" :key="selected.file" :href="selected.href" />
    <iframe v-else class="prd-frame" :title="selected.filename || selected.label" :src="selected.href"></iframe>
    <section v-if="attachments.length" class="prd-attachments">
      <h2>{{ t("attachments") }}</h2><FileList :items="attachments" download />
    </section>
  </div>
  <FileList v-else :items="attachments" download />
</template>
