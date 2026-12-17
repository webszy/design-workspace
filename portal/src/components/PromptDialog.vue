<script setup lang="ts">
import { ref } from "vue";
import { implementationPrompt, screenFileUrl } from "../../screen-prompt.js";
import type { Entry } from "../types";
import { t } from "../i18n";
import CopyButton from "./CopyButton.vue";

defineEmits<{ close: [] }>();
const dialog = ref<HTMLDialogElement>();
const url = ref("");
const name = ref("");
const prompt = ref("");
function open(item: Entry) {
  url.value = screenFileUrl(item.href, location.href);
  name.value = item.label || item.file;
  prompt.value = implementationPrompt({
    projectName: document.querySelector<HTMLMetaElement>('meta[name="opendesignportal-project-name"]')?.content,
    screenName: name.value, slug: new URL(".", location.href).pathname.split("/").at(-2),
    file: item.file, url: url.value, width: item.width, height: item.height, componentVersion: item.componentVersion,
  });
  dialog.value?.showModal();
}
defineExpose({ open });
</script>
<template>
  <dialog id="prompt-dialog" ref="dialog" class="prompt-dialog" aria-labelledby="prompt-title"
          :data-url="url" @close="$emit('close')">
    <div class="prompt-head">
      <h2 id="prompt-title">{{ t("prompt") }}</h2>
      <button id="prompt-close" class="btn" @click="dialog?.close()">{{ t("close") }}</button>
    </div>
    <p class="prompt-screen">{{ name }}</p>
    <textarea id="prompt-text" v-model="prompt" class="prompt-text" spellcheck="false" aria-label="Implementation Prompt"></textarea>
    <div class="prompt-actions">
      <CopyButton id="prompt-copy-url" :text="url" label="copyUrl" />
      <CopyButton id="prompt-copy" class="primary" :text="prompt" label="copyPrompt" />
    </div>
  </dialog>
</template>
