<script setup lang="ts">
import type { IconName } from "../services/icons";
import Icon from "./Icon.vue";
defineProps<{ name: IconName; label: string }>();
</script>
<template>
  <button type="button" class="btn icon-btn" :aria-label="label" :title="label"><Icon :name="name" /></button>
</template>
