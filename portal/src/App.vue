<script setup lang="ts">
import type { Catalog, Project } from "./types";
import ProjectsView from "./views/ProjectsView.vue";
import Viewer from "./views/Viewer.vue";
const props = defineProps<{ projects: Project[]; catalog: Catalog | null }>();
const slug = new URL(".", location.href).pathname.split("/").at(-2);
const current = props.projects.find(p => p.slug === slug);
</script>

<template>
  <Viewer v-if="catalog && current" :catalog="catalog" :project="current" :projects="projects" />
  <ProjectsView v-else :projects="projects" />
</template>
