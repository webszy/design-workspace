#!/usr/bin/env node
import path from "node:path";
import { root } from "./projects.mjs";
import { assemble } from "./site.mjs";

if (process.argv.length > 2) {
  console.error("用法：npm run build 仅生成静态站点 dist/，不接受额外参数。");
  process.exit(1);
}
await assemble(path.join(root, "dist"));
