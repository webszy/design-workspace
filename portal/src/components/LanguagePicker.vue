<script setup lang="ts">
import { language, chooseLanguage, t } from "../i18n";
</script>

<template>
  <select class="btn language-picker" :value="language" :aria-label="t('language')"
          @change="chooseLanguage(($event.target as HTMLSelectElement).value)">
    <option value="zh" lang="zh">中文</option>
    <option value="en" lang="en">English</option>
  </select>
</template>
