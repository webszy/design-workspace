<script setup lang="ts">
import { t } from "../i18n";
import Icon from "./Icon.vue";
import IconButton from "./IconButton.vue";
import type { Entry } from "../types";
defineProps<{count:number; selected:Entry; zoom:number}>();
defineEmits<{scale:[factor:number]; fit:[]; reset:[]}>();
</script>
<template>
  <footer class="status-bar">
    <span class="board-count"><Icon name="boards" />{{ count }}{{ t(count === 1 ? "board" : "boards") }}</span>
    <span class="board-selected truncate">{{ selected.label }} · {{ selected.width }} × {{ selected.height }}</span>
    <div id="canvas-tools" class="screen-tools">
      <IconButton name="minus" :label="t('zoomOut')" @click="$emit('scale',1/1.2)" />
      <output id="zoom-readout">{{ zoom }}%</output>
      <IconButton name="plus" :label="t('zoomIn')" @click="$emit('scale',1.2)" />
      <span class="separator"></span>
      <button id="fit" class="btn" :title="t('fit')" :aria-label="t('fit')" @click="$emit('fit')">
        <Icon name="fit" /><span>{{ t("fit") }}</span>
      </button>
      <IconButton id="reset" name="reset" :label="t('reset')" @click="$emit('reset')" />
    </div>
  </footer>
</template>
