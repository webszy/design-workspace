import assert from "node:assert/strict";
import test from "node:test";
import { screenChromeName } from "../../portal/screen-label.js";
import { implementationPrompt, screenFileUrl } from "../../portal/screen-prompt.js";

const page = "http://127.0.0.1:8791/sample-project/#screens";

test("screen URLs use the host serving the design, including local and preview ports", () => {
  const file = "screens/group/B%20%23%E9%A1%B5.html";
  for (const origin of ["http://127.0.0.1:8791", "https://preview.example", "https://design.example"]) {
    for (const viewer of ["/sample-project/#screens", "/sample-project/index.html?version=v1#screens"]) {
      assert.equal(screenFileUrl(file, origin + viewer), origin + "/sample-project/" + file);
    }
  }
});

test("screen URLs stay within the project and exclude the viewer itself", () => {
  assert.equal(screenFileUrl("#screens", page), "");
  assert.equal(screenFileUrl("/sample-project/#screens", page), "");
  assert.equal(screenFileUrl("https://design.example/sample-project/#screens", page), "");
  assert.equal(screenFileUrl("https://evil.example/screens/home.html", page), "");
  assert.equal(screenFileUrl("../secrets.html", page), "");
  assert.equal(screenFileUrl("index.html", page), "");
});

test("artboard titles drop a repeated project suffix and prompts keep the full name", () => {
  assert.equal(screenChromeName("Walk · Sample Project", "Sample Project"), "Walk");
  assert.equal(screenChromeName("Settings · Sample Project", "Sample Project"), "Settings");
  assert.equal(screenChromeName("WALK · Splash Screen", "Sample Project"), "WALK · Splash Screen");
  assert.equal(screenChromeName("Walk", "Sample Project"), "Walk");
  assert.equal(screenChromeName("Walk · Sample Project", ""), "Walk · Sample Project");
});

test("the prompt fills the fixed template and can add the design size", () => {
  const text = implementationPrompt({
    projectName: "示例应用",
    screenName: "Home",
    url: "https://design.example/sample-project/screens/home.html",
    width: 390,
    height: 844,
  });
  assert.match(text, /^请根据以下 HTML 设计稿，在当前项目中高保真实现对应页面。/);
  assert.match(text, /项目：示例应用\n页面：Home\n/);
  assert.match(text, /HTML 设计稿地址：\nhttps:\/\/design\.zmobi\.work\/sample-project\/screens\/home\.html\n\n设计尺寸：390 × 844\n/);
  assert.match(text, /7\. 完成后对照原始设计稿进行视觉检查，修正明显差异。$/);
  assert.equal(text.includes("{{"), false);
  const plain = implementationPrompt({
    projectName: "Walk",
    screenName: "Home",
    url: "https://design.example/sample-project/screens/home.html",
  });
  assert.equal(plain.includes("设计尺寸"), false);
});
