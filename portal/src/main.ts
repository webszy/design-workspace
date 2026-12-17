import { createApp } from "vue";
import App from "./App.vue";
import "./styles.css";

function data(id: string) {
  return JSON.parse(document.getElementById("opendesignportal-" + id)!.textContent || "null");
}
try {
  const { projects } = data("projects");
  createApp(App, { projects, catalog: data("catalog") }).mount("#app");
} catch (error) {
  document.getElementById("app")!.textContent = "Design Workspace · Unable to load the catalog.";
  console.error(error);
}
