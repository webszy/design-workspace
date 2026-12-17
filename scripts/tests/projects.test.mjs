import assert from "node:assert/strict";
import test from "node:test";
import { assertUniqueSlugs, projectFields } from "../projects.mjs";

test("project fields use slug, name, and desc", () => {
  assert.deepEqual(projectFields("sample-studio", {
    slug: "sample-studio",
    name: "Sample Studio",
    desc: "示例工作室",
    openDesignProjectId: "kept",
  }), { slug: "sample-studio", name: "Sample Studio", desc: "示例工作室" });
  assert.deepEqual(projectFields("sample-studio", { description: "旧简介" }), {
    slug: "sample-studio",
    name: "sample-studio",
    desc: "旧简介",
  });
  assert.equal(projectFields("sample-studio", { desc: "  " }, "页面简介").desc, "页面简介");
  assert.equal(projectFields("sample-studio", {}).desc, "");
});

test("slug must match the directory and stay unique", () => {
  assert.throws(() => projectFields("sample-studio", { slug: "other-app" }), /不一致/);
  assert.throws(() => projectFields("Bad Name", {}), /无效/);
  assert.throws(() => assertUniqueSlugs([{ slug: "sample-studio" }, { slug: "sample-studio" }]), /重复/);
});
