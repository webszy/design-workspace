// A fresh module graph on each rebuild also reloads screens.config.js imports.
// The parent supplies an empty temporary directory as the working directory.
import { assemble } from "./site.mjs";

if (!process.send) throw new Error("请使用 npm run dev");
await assemble(process.cwd(), true);
