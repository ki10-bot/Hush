// Source of the web dock content script. Built into js/webdock/dock.js (one
// classic script, see tools/build-webdock.sh) and listed in the manifest.
//
// Earlier versions loaded the dock with import(chrome.runtime.getURL(…)) from a
// small loader. Chrome blocks some of those requests ("Unsafe attempt to load
// URL chrome-extension://… from frame with URL https://www.youtube.com/") – an
// error no try/catch can hide. As one bundled script, Chrome injects the whole
// dock itself and the page never requests an extension file.
(() => {
  if (window.top !== window || !/^https?:$/.test(location.protocol)) return;
  if (globalThis.__hushWebDock) return;
  globalThis.__hushWebDock = true;
  const go = () => { import('./content.js').catch(() => {}); };
  // Pages Chrome prerenders in the background start once they are shown.
  if (document.prerendering) document.addEventListener('prerenderingchange', go, { once: true });
  else go();
})();
