// Content script entry (classic script). Loads the dock module from the
// extension so it can share code with Hush.
//
// After the extension was reloaded or updated, scripts left over in open tabs
// lose their connection, and Chrome refuses their requests for extension
// files with an "Unsafe attempt to load URL …" console error that no
// try/catch can hide. So before touching any extension file the loader asks
// the service worker whether it is reachable – a message to a dead extension
// fails quietly – and only then imports the dock.
(() => {
  if (window.top !== window || !/^https?:$/.test(location.protocol)) return;
  if (globalThis.__hushWebDock) return;
  globalThis.__hushWebDock = true;
  const api = globalThis.chrome;

  const ping = () => {
    try {
      if (!api?.runtime?.id) return Promise.resolve(false);
      return api.runtime.sendMessage({ type: 'hush:webdock-hello' })
        .then((reply) => !!reply?.ok, () => false);
    } catch {
      return Promise.resolve(false); // "Extension context invalidated"
    }
  };

  const load = async (attempt) => {
    if (!(await ping())) {
      // The service worker may still be starting (tab restored at launch).
      if (attempt === 0) setTimeout(() => load(1), 1500);
      return;
    }
    let url = '';
    try { url = api.runtime.getURL('js/webdock/content.js'); } catch { return; }
    import(url).catch(() => {});
  };

  // Pages Chrome prerenders in the background start once they are shown.
  if (document.prerendering) {
    document.addEventListener('prerenderingchange', () => load(0), { once: true });
  } else {
    load(0);
  }
})();
