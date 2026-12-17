<script setup lang="ts">
import { paths, type IconName } from "../services/icons";
defineProps<{ name: IconName }>();
</script>
<template>
  <svg class="icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path :d="paths[name]" />
  </svg>
</template>
