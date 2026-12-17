// Keep the independent engine's distribution and public URLs intact.
// These imports are resolved relative to the current project, even on a subpath.
export type Viewer = InstanceType<typeof import("../../../components/html-canvas/index.js").HtmlCanvasElement>;
type Engine = typeof import("../../../components/html-canvas/index.js");
type Renderer = typeof import("../../../components/html-canvas/renderer.js");
export async function loadEngine() {
  const base = new URL("../html-canvas/", document.baseURI);
  const [engine, renderer]: [Engine, Renderer] = await Promise.all([
    import(/* @vite-ignore */ new URL("index.js", base).href),
    import(/* @vite-ignore */ new URL("renderer.js", base).href),
  ]);
  return { engine, frameLoadStatus: renderer.frameLoadStatus };
}
