<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from "vue";
import { t } from "../i18n";
import { writeClipboard } from "../services/clipboard";
const props = defineProps<{ text: string; label: "copyUrl" | "copyPrompt" }>();
const phase = ref<"copying" | "copied" | "clipboardError">();
let timer: number;
watch(() => props.text, () => { phase.value = undefined; });
onBeforeUnmount(() => clearTimeout(timer));
async function copy() {
  clearTimeout(timer);
  phase.value = "copying";
  phase.value = await writeClipboard(props.text) ? "copied" : "clipboardError";
  timer = window.setTimeout(() => { phase.value = undefined; }, 1800);
}
</script>
<template>
  <button class="btn" :disabled="!text || phase === 'copying'" :title="t(label === 'copyUrl' ? 'urlHint' : label)"
          aria-live="polite" :aria-label="t(phase ?? label)" @click="copy"><slot /><span>{{ t(phase === 'clipboardError' ? 'shortError' : phase ?? label) }}</span></button>
</template>
