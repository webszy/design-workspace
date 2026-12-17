<script setup lang="ts">
import { h, onBeforeUnmount, ref, shallowRef, type VNodeChild } from "vue";
import { marked, type Token } from "marked";
import { t } from "../i18n";

const props = defineProps<{ href: string }>();
const content = shallowRef<Token[]>();
const failed = ref(false);
const controller = new AbortController();
onBeforeUnmount(() => controller.abort());
const source = new URL(props.href, location.href);
const root = new URL("prd/", location.href);
function resource(href: string) {
  try {
    const target = new URL(href, source);
    if (target.origin === root.origin && target.pathname.startsWith(root.pathname) && !target.username && !target.password) {
      return target.href;
    }
  } catch { /* Keep the label as text. */ }
}

// Only construct known nodes and attributes. Raw HTML stays literal text.
function render(tokens: Token[]): VNodeChild[] {
  return tokens.map((token): VNodeChild => {
    const text = "text" in token ? token.text : token.raw;
    const children = () => "tokens" in token && token.tokens ? render(token.tokens) : [text];
    switch (token.type) {
      case "space": return null;
      case "heading": return h("h" + token.depth, children());
      case "paragraph": return h("p", children());
      case "blockquote": return h("blockquote", children());
      case "em": case "strong": case "del": return h(token.type, children());
      case "hr": case "br": return h(token.type);
      case "code": return h("pre", [h("code", text)]);
      case "codespan": return h("code", text);
      case "list": return h(token.ordered ? "ol" : "ul", token.items.map((item: Token) => h("li", render("tokens" in item ? item.tokens || [] : []))));
      case "link": {
        const href = resource(token.href);
        return href ? h("a", { href, target: "_blank", rel: "noopener noreferrer" }, children()) : children();
      }
      case "image": {
        const src = resource(token.href);
        return src ? h("img", { src, alt: text, loading: "lazy" }) : text;
      }
      case "table": {
        const row = (cells: {tokens:Token[]}[], tag: string) => h("tr", cells.map(cell => h(tag, render(cell.tokens))));
        return h("div", { class: "table-scroll" }, [h("table", [
          h("thead", [row(token.header, "th")]),
          h("tbody", token.rows.map((cells: {tokens:Token[]}[]) => row(cells, "td"))),
        ])]);
      }
      case "text": return children();
      default: return text;
    }
  });
}
const Article = () => h("article", { class: "markdown" }, render(content.value || []));
async function load() {
  failed.value = false;
  try {
    const response = await fetch(source, { mode: "same-origin", signal: controller.signal });
    if (!response.ok) throw new Error(String(response.status));
    content.value = marked.lexer(await response.text());
  } catch { failed.value = true; }
}
load();
</script>

<template>
  <div class="reader">
    <Article v-if="content" />
    <div v-else-if="failed" role="alert">{{ t("failed") }} <button class="btn" @click="load">{{ t("retry") }}</button></div>
    <p v-else role="status">{{ t("loading") }}</p>
  </div>
</template>
