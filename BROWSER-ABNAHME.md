# Browser acceptance · Hush 2.2.0

This checklist is for a real Chromium browser. jsdom, static audits and HTTP previews do not replace it.

## Startup and Wallpaper

- [ ] A reload starts with no Settings window open; the desktop is calm and empty of popups.
- [ ] A new tab fades in softly from black; the default wallpaper never flashes before the saved one.
- [ ] With a custom image, wallpaper pack or video, the first visible frame is already the chosen wallpaper.
- [ ] Dark, light and color wallpapers keep their selected index per theme; no `dark1.webp`, black fallback or zoom-pop appears.
- [ ] Parallax follows the pointer subtly without black edges; reduced motion and the Parallax switch override every transform.
- [ ] The transparent HUSH wordmark sits in the Settings header with the tiny `2.1.3` version beside it; there is no black badge or eyebrow.

## Settings, Editor, Explorer and Snap

- [ ] Traffic lights, X, Escape and whole-window close all close Settings; it does not intermittently reappear or vanish on drag release.
- [ ] The Settings window uses transparent glass and closes only through its own controls.
- [ ] Settings opens and closes with the same soft fade-and-scale as the Explorer, never instantly.
- [ ] A minimized Settings window is restored, not closed, by its Dock icon.
- [ ] Window focus keeps the last-used window in the foreground; dragging does not make windows vanish.
- [ ] The Editor tab activates the stage and the clock can be dragged and resized.
- [ ] Explorer Back, Forward, sidebar, breadcrumbs, search, view switching and refresh work.
- [ ] Edge and corner snapping show a neutral monochrome preview and settle smoothly.

## Dock and Icons

- [ ] With Dock auto-hide on, the Dock appears when the pointer is within about 64 px of its edge.
- [ ] The Dock stays visible while the pointer is on or just around it and hides after a short delay.
- [ ] Colorful favicons (YouTube, Netflix) keep their colors whether or not the site is open in a tab.
- [ ] Dark, colorless favicons (e.g. GitHub) are lightened consistently on dark backgrounds.

## Widgets and Backup

- [ ] Exactly five widget types are offered: notes, tasks, timer, calendar and world clock.
- [ ] No Battery, Quick links or Counter widget remains in the UI, search, commands, backup or CSS.
- [ ] Widgets start empty, can be dragged and resized, and persist after reload.
- [ ] JSON backup export and restore keep settings, shortcuts, Dock pins, widgets and Spaces.

## Hush Spaces

- [ ] Up to three local Spaces can be created; the add control stops at three.
- [ ] Each Space keeps its own theme, wallpaper, desktop shortcuts, Dock pins and widgets after switching.
- [ ] The Spaces pane only appears on the Spaces tab; switching tabs never leaves it stacked under another pane.
- [ ] Spaces render as one grouped list with hairline dividers, not as separate decorated cards.
- [ ] Each row carries exactly one color signal: the dot, which doubles as the color picker.
- [ ] The name reads as a label and only becomes a field on hover or focus.
- [ ] Switch and delete stay invisible until the row is hovered or focused, and remain keyboard reachable.
- [ ] The live Space is marked with the word "Aktiv", not a badge, and cannot be deleted.
- [ ] The footer offers "Space hinzufügen" plus a plain sentence about the free slots and disables at three Spaces.
- [ ] There is no separate Spaces icon in the Dock; Spaces stay reachable through Settings, search and the Settings context menus.
- [ ] Search switches Spaces; rename and Space color persist.
- [ ] Switching to a light Space uses its light wallpaper, never a dark fallback or black frame.
- [ ] Migration from settings version 11 removes saved Battery, Quick links and Counter widgets and creates a valid default Space.

## Settings chrome

- [ ] Actions are intrinsic-width buttons aligned right, never full-width stretched bars.
- [ ] Buttons show distinct hover, active, focus-visible and disabled states.
- [ ] Editor, Widgets and Spaces tabs share one sunken track; the active tab is a raised chip with `aria-selected`.
- [ ] Arrow keys, Home and End move between tabs.
- [ ] The whole Settings window is legible in the light theme.

## Fonts

- [ ] "Apple (SF)" uses SF Pro on macOS and the bundled Inter elsewhere; "Manrope" uses the bundled Manrope. Neither loads anything from the network.
- [ ] Cyrillic text renders in both fonts.

## Music player

- [ ] The note icon sits at the end of the Dock; Settings → Musik → "Player im Dock" removes it and stops playback.
- [ ] Pasting a YouTube video, a YouTube playlist, a YouTube Music link, a Spotify track/album/playlist, a SoundCloud track/set or a direct audio URL starts playback.
- [ ] Unsupported links, SoundCloud short links, embed-blocked or private videos each show a clear hint.
- [ ] Spotify without a Spotify login shows the 30-second preview hint; its volume control is disabled with a tooltip.
- [ ] Loop is off on first use, toggles per click and survives reloads.
- [ ] Music keeps playing after closing the Hush tab and while browsing other sites; volume changes apply immediately.
- [ ] After a long pause (offscreen document closed) Play resumes at the saved position.
- [ ] Reduced motion (system or "Animationen" off) keeps the visuals calm (no ripples, slower motion).
- [ ] `newtab.html#app=player` opens the player.
- [ ] Effects: Horizon (default), Strings, Spectrum, Ring, Edge glow, Off. Aurora, Pulse and Fireflies are gone; old settings switch to Horizon.
- [ ] For songs in AcousticBrainz (most releases up to 2022) the tempo button shows a green dot: the effects hit the recording's real beats, go quiet in intros, breaks and outros and follow tempo changes. If a music video starts with an extra intro, one tap on the beat aligns it.
- [ ] Without that data the tempo comes from Deezer (or tapping); without any tempo the effects only breathe slowly and never move off-beat.
- [ ] The tempo is looked up automatically (Settings → Tempo automatisch erkennen); the tempo button shows the BPM. One tap on the beat aligns the phase, three or more taps set a new tempo.
- [ ] Effect colours come from the cover/thumbnail of the playing track and blend over ~1.4 s when the track changes; grey covers give calm neutral colours.

## Dock on websites

- [ ] Every http(s) page shows the Hush Dock at the bottom with the same items, icons, colors, radius and blur as on the Hush screen.
- [ ] Changing the Dock in Hush updates open websites without reloading them.
- [ ] Links focus an existing tab of the same site or open in the current tab; middle-click/Ctrl-click opens a new tab.
- [ ] Ablage, Darstellung and Widgets open Hush with that app; the note icon opens the player directly on the website.
- [ ] The gear circle at the top-right appears on hover and offers: never on this website, hide for now (back after reload) and never on any website.
- [ ] Hidden websites are listed in Settings → Dock auf Websites and can be restored there; the main switch re-enables the dock everywhere.
- [ ] Fullscreen video hides the dock; page styles never leak into the dock and vice versa.
- [ ] Reloading or updating the extension leaves no errors from already open pages; they simply show the dock again after their next reload.
- [ ] The page cannot see the user's dock items: icons are data URLs and the shadow root is closed.

## Opening a site

- [ ] Clicking a site in the dock, desktop, explorer or search immediately shows a frosted veil; the site icon glides from the click position to the centre with its name and a quiet shimmer line.
- [ ] Fast pages never cut the animation off half-way: navigation only starts after the 240 ms intro, then the picture simply rests until the page replaces Hush.
- [ ] Opening in a new or background tab, or switching to an already open tab, shows no overlay; Back to Hush never shows a stuck overlay.
- [ ] Reduced motion: no flight or breathing, only a short fade.

- [ ] The pin button (last icon) pins exactly the current page URL (without #fragment); it then shows the pinned state and unpins on the next click. The pin appears immediately on websites and in Hush.
- [ ] With auto-hide the dock hides after 240 ms (25 % faster than on the start screen).
- [ ] The dock only appears when the pointer reaches the very bottom edge (or leaves the window through it); elements 10–80 px above the bottom of a page stay clickable without the dock popping up.
- [ ] Clicks on the dock's glass between the icons, and clicks while it fades out, reach the page underneath.
- [ ] Accidental reveal: after the dock popped up and the pointer left without touching an icon (or the page was clicked right below it), the dock needs a rest at the very bottom edge (300 ms, then 700 ms). Using the dock on purpose, or ~30 s of quiet, makes it relaxed again.

## Safety

- [ ] Option/Alt opens a safe local app card with no iframe and no unsafe embedding.
- [ ] `javascript:` and unsafe `data:` URLs are blocked; labels use safe text handling.
- [ ] No runtime CDN, inline extension script, external font or remote telemetry is loaded.
- [ ] No rejected focus mode, transient popup or arbitrary embedded frame appears; the only frames are the player embeds (youtube-nocookie.com, open.spotify.com, w.soundcloud.com), hidden in the offscreen document.

## Environment note

No real Chromium browser binary is available in this workspace. The automated results cover static, jsdom and HTTP checks; the boxes above remain the manual acceptance record.
