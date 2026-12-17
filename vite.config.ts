import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

export default defineConfig({
  root: "portal",
  base: "./",
  plugins: [vue()],
  publicDir: false,
  envDir: false,
  appType: "custom",
  build: { emptyOutDir: false },
});
