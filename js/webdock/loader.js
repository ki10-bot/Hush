// Content script entry (classic script). Loads the dock module from the
// extension so it can share code with Hush.
(() => {
  if (window.top !== window || !/^https?:$/.test(location.protocol)) return;
  if (globalThis.__hushWebDock) return;
  globalThis.__hushWebDock = true;
  const runtime = globalThis.chrome?.runtime;
  if (!runtime?.getURL) return;
  import(runtime.getURL('js/webdock/content.js')).catch(() => {});
})();
