import assert from "node:assert/strict";
import test from "node:test";
import { assertUniqueSlugs, projectFields } from "../projects.mjs";

test("project fields use slug, name, and desc", () => {
  assert.deepEqual(projectFields("sample-project", {
    slug: "sample-project",
    name: "Sample Project",
    desc: "示例应用",
    openDesignProjectId: "kept",
  }), { slug: "sample-project", name: "Sample Project", desc: "示例应用" });
  assert.deepEqual(projectFields("sample-project", { description: "旧简介" }), {
    slug: "sample-project",
    name: "sample-project",
    desc: "旧简介",
  });
  assert.equal(projectFields("sample-project", { desc: "  " }, "页面简介").desc, "页面简介");
  assert.equal(projectFields("sample-project", {}).desc, "");
});

test("slug must match the directory and stay unique", () => {
  assert.throws(() => projectFields("sample-project", { slug: "other-app" }), /不一致/);
  assert.throws(() => projectFields("Bad Name", {}), /无效/);
  assert.throws(() => assertUniqueSlugs([{ slug: "sample-project" }, { slug: "sample-project" }]), /重复/);
});
