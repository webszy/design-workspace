<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { Catalog, Project } from "../types";
import { useNavigation, isCanvas } from "../services/navigation";
import { screenFileUrl } from "../../screen-prompt.js";
import { t } from "../i18n";
import WorkspaceLayout from "../layouts/WorkspaceLayout.vue";
import CanvasViewer from "../components/CanvasViewer.vue";
import CanvasStatus from "../components/CanvasStatus.vue";
import GroupToolbar from "../components/GroupToolbar.vue";
import CopyButton from "../components/CopyButton.vue";
import Icon from "../components/Icon.vue";
import FileList from "../components/FileList.vue";
import VersionPicker from "../components/VersionPicker.vue";
import ComponentsView from "./ComponentsView.vue";
import RequirementsView from "./RequirementsView.vue";

const props = defineProps<{ catalog: Catalog; projects: Project[]; project: Project }>();
const { category, groups, group, version, versions, items, documents, selected, navigate, hasContent } = useNavigation(props.catalog);
const canvas = ref<InstanceType<typeof CanvasViewer>>();
const retry = ref(0);
const native = ref(false);
const zoom = ref(100);
const canvasKey = computed(() => JSON.stringify([category.value, group.value?.id, retry.value]));
const direct = computed(() => selected.value && screenFileUrl(selected.value.href, location.href));
watch(canvasKey, () => { native.value = false; });
</script>

<template>
  <WorkspaceLayout :projects="projects" :project="project" :category="category" :has-content="hasContent" @select="navigate({category:$event})">
    <template #actions>
      <template v-if="selected && direct">
        <a id="open-toolbar" class="btn" :href="selected.href" :data-href="selected.href" target="_blank" rel="noopener noreferrer"
           :aria-label="t('open')" :title="t('open')"><Icon name="open" /><span>{{ t("openShort") }}</span></a>
        <CopyButton id="screen-copy-url" class="primary" :text="direct" label="copyUrl"><Icon name="link" /></CopyButton>
      </template>
    </template>
    <GroupToolbar v-if="group && selected" :groups="groups" :current="group.id" :items="items" :selected="selected"
                  @group="navigate({category,group:$event})" @file="navigate({category,file:$event})" />
    <div v-if="version" class="context-toolbar prd-toolbar">
      <Icon name="prd" />
      <label v-if="documents.length > 1" class="page-picker">
        <select id="prd-picker" :aria-label="t('prd')" :value="selected?.file"
                @change="navigate({category,file:($event.target as HTMLSelectElement).value,version:version.id})">
          <option v-for="doc in documents" :key="doc.file" :value="doc.file">{{ doc.section ? doc.section + " / " : "" }}{{ doc.filename || doc.label }}</option>
        </select>
        <Icon name="down" />
      </label>
      <span v-else class="truncate">{{ selected?.filename || t("attachments") }}</span>
      <VersionPicker :versions="versions" :current="version" @change="navigate({category,version:$event})" />
    </div>
    <section id="stage" :key="category" class="workspace-content" role="tabpanel" :aria-labelledby="'tab-'+category"
             :class="{'is-dotted':group,'is-scroll':category==='components' || category==='ads' || (category==='prd' && !selected)}">
      <div v-if="!hasContent(category)" class="empty-state">
        <Icon :name="category" /><h2>{{ t(category) }}</h2>
        <p>{{ t(category === "prototypes" ? "emptyPrototype" : "empty") }}</p>
      </div>
      <CanvasViewer v-else-if="isCanvas(category) && selected" :key="canvasKey" ref="canvas" :items="items" :selected="selected"
                    :category="category" :project="project.name" @mode="native=$event" @zoom="zoom=$event" @retry="retry++" />
      <RequirementsView v-else-if="category==='prd'" :items="items" :selected="selected" />
      <ComponentsView v-else-if="category==='components'" :items="items" />
      <iframe v-else-if="category==='prototypes' && selected" class="prototype-frame" :src="selected.href" :title="selected.label"></iframe>
      <FileList v-else :items="items" />
    </section>
    <CanvasStatus v-if="native && group && selected" :selected="selected" :count="items.length" :zoom="zoom"
                  @scale="canvas?.zoom($event)" @fit="canvas?.fit()" @reset="canvas?.reset()" />
  </WorkspaceLayout>
</template>
