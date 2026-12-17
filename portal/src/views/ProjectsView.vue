<script setup lang="ts">
import { ref } from "vue";
import type { Project } from "../types";
import { t } from "../i18n";
import WorkspaceLayout from "../layouts/WorkspaceLayout.vue";
import Icon from "../components/Icon.vue";
import IconButton from "../components/IconButton.vue";

defineProps<{projects:Project[]}>();
const list = ref(false);
const links = ["screens", "prd", "components", "prototypes"] as const;
function monogram(name: string) {
  const parts = name.trim().split(/\s+/);
  return (parts.length > 1 ? parts[0][0]+parts[1][0] : name.slice(0,2)).toUpperCase();
}
</script>

<template>
  <WorkspaceLayout :projects="projects">
    <template #actions>
      <div class="view-toggle">
        <IconButton name="projects" :label="t('grid')" :aria-pressed="!list" @click="list=false" />
        <IconButton name="list" :label="t('list')" :aria-pressed="list" @click="list=true" />
      </div>
    </template>
    <template #default="{filtered, query, clear}">
      <section class="projects-view">
        <div class="projects-title">
          <h2>{{ query ? t("results") : t("allProjects") }}</h2>
          <span id="count" aria-live="polite">{{ filtered.length === projects.length ? "" : filtered.length + " / " }}{{ projects.length }}{{ t(projects.length === 1 ? "project" : "projects") }}</span>
          <button v-if="query" class="btn" @click="clear">{{ t("clear") }}</button>
        </div>
        <div v-if="!projects.length" class="empty-state">
          <Icon name="folder" /><h3>{{ t("noProjects") }}</h3>
          <p>{{ t("create") }}<code>npm run create-project -- app-name</code>{{ t("instructions") }}</p>
        </div>
        <div v-else-if="!filtered.length" class="empty-state">
          <Icon name="search" /><h3>{{ t("noMatches") }}</h3><p>{{ t("tryAgain") }}</p>
        </div>
        <div v-else id="grid" class="portal-grid" :class="{'as-list':list}">
          <article v-for="p in filtered" :key="p.slug" class="project-tile">
            <a class="portal-card" :href="p.href">
              <div class="project-cover">
                <img v-if="!list && p.cover" class="cover-image" :src="p.cover" alt="">
                <img v-else-if="p.icon" class="portal-icon" alt="" :src="p.icon">
                <span v-else class="portal-monogram">{{ monogram(p.name) }}</span>
              </div>
              <div class="project-info">
                <div class="project-title"><h3 class="truncate">{{ p.name }}</h3><span class="portal-slug truncate">{{ p.slug }}</span><Icon name="arrow" /></div>
                <p v-if="p.desc">{{ p.desc }}</p>
              </div>
            </a>
            <nav v-if="links.some(id => p.counts[id])" class="project-links" :aria-label="p.name">
              <template v-for="id in links" :key="id">
                <a v-if="p.counts[id]" :href="p.href+'#'+id" :title="t(id)" :aria-label="t(id)+' · '+p.counts[id]">
                  <Icon :name="id" />{{ p.counts[id] }}
                </a>
              </template>
            </nav>
          </article>
        </div>
      </section>
    </template>
  </WorkspaceLayout>
</template>
