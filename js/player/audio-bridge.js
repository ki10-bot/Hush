// Isolated-world partner of audio-tap.js. Confirms that this embed frame
// belongs to Hush's offscreen player, switches the tap on and forwards its
// measurements to the Hush pages. Embeds on normal websites are ignored.
(() => {
  if (window.top === window) return;
  let ours = false;
  try {
    const me = chrome.runtime.getURL('').replace(/\/$/, '');
    const ancestors = Array.from(location.ancestorOrigins || []);
    ours = ancestors.length > 0 && ancestors[ancestors.length - 1] === me;
  } catch {
    ours = false;
  }
  if (!ours) return;

  const enable = () => document.dispatchEvent(new CustomEvent('hush-audio:enable'));
  document.addEventListener('hush-audio:hello', enable);
  enable();

  document.addEventListener('hush-audio:frame', (event) => {
    const raw = event.detail;
    if (typeof raw !== 'string' || raw.length > 4000) return;
    let frame;
    try { frame = JSON.parse(raw); } catch { return; }
    try {
      if (!chrome.runtime?.id) return;
      chrome.runtime.sendMessage({ type: 'hush-audio:frame', frame }).catch(() => {});
    } catch {}
  });
})();
