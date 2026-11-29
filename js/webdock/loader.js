// Content script entry (classic script). Loads the dock module from the
// extension so it can share code with Hush.
//
// After the extension was reloaded or updated, scripts left over in open tabs
// lose their connection (chrome.runtime.id is gone) and Chrome refuses their
// requests for extension files ("Unsafe attempt to load URL …"). They simply
// do nothing then; the next page load gets a fresh, working copy.
(() => {
  if (window.top !== window || !/^https?:$/.test(location.protocol)) return;
  if (globalThis.__hushWebDock) return;
  globalThis.__hushWebDock = true;
  const alive = () => {
    try { return !!globalThis.chrome?.runtime?.id; } catch { return false; }
  };
  const load = (attempt) => {
    if (!alive()) return;
    let url = '';
    try { url = globalThis.chrome.runtime.getURL('js/webdock/content.js'); } catch { return; }
    import(url).catch(() => {
      // A tab restored while the extension was starting up: try once more.
      if (attempt === 0) setTimeout(() => load(1), 1500);
    });
  };
  load(0);
})();
