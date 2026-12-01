# Browser acceptance · Hush 3.0.1

This checklist is for a real Chromium browser. jsdom, static audits and HTTP previews do not replace it.

## Startup and Wallpaper

- [ ] A reload starts with no Settings window open; the desktop is calm and empty of popups.
- [ ] A new tab fades in softly from black; the default wallpaper never flashes before the saved one.
- [ ] With a custom image, wallpaper pack or video, the first visible frame is already the chosen wallpaper.
- [ ] Dark, light and color wallpapers keep their selected index per theme; no `dark1.webp`, black fallback or zoom-pop appears.
- [ ] **New wallpapers (3.0.0):** all 12 default wallpapers (dark, light, color × 4) show one product object with the HUSH logo on a fully black background – no photos, no frame, no visible crop edges. 3.0.1: cassette, CPU chip, mouse, floppy disk, handheld and keyboard switch replace the card, earbuds case and pebble speaker.
- [ ] **Smooth change (3.0.0):** when the wallpaper pack switches to the next picture (timer, theme change, pack chosen/removed), the new picture cross-fades in over about 1.4 s – no black frame, no hard cut, no flicker at the end. With "Animationen" off or reduced motion it switches instantly.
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

- [ ] **Square grid (2.7.0):** desktop icons are as far apart down as across (Rastergröße sets both); names with two lines never touch the icon below.
- [ ] **Icons glide (2.7.0):** turning the grid on, changing Rastergröße/Symbolgröße, dropping an icon or moving the Dock makes the icons slide softly to their new place instead of jumping. With "Animationen" off or reduced motion they move instantly.
- [ ] **Grid for widgets (2.7.0):** Settings → Layout → Raster für Widgets: every widget glides onto the grid and its size grows or shrinks softly to whole cells. While dragging or resizing, a dashed outline shows the cell it will land on; on release it glides there. Changing Rastergröße moves the widgets with it. Switched off, widgets move freely again.

- [ ] With Dock auto-hide on, the Dock appears when the pointer is within about 64 px of its edge.
- [ ] The Dock stays visible while the pointer is on or just around it and hides after a short delay.
- [ ] Colorful favicons (YouTube, Netflix) keep their colors whether or not the site is open in a tab.
- [ ] Dark, colorless favicons (e.g. GitHub) are lightened consistently on dark backgrounds.
- [ ] Settings → Dock → Transparenz: higher means more see-through (0 % opaque, 95 % almost clear), on the Hush screen and on websites alike, in every Dock style including Windows 10/11. An old setting at "maximum" opens as 95 % transparency; the untouched default looks the same as before. For a clearly readable page behind the Dock, lower Unschärfe as well.
- [ ] The Dock has no Widgets button and no separator lines; the magnification flows smoothly across all icons (bottom, top, left and right Dock).
- [ ] The pin icon reads as a clear pushpin: outline when not pinned, filled head when pinned, slight tilt on hover.
- [ ] Desktop icons snapped to the grid can sit right under the top edge (about 22 px) and in every row from there; the slots under the clock are skipped automatically. Moving the Dock to the left/top shifts the grid away from it.
- [ ] Rubber band: dragging on an empty spot of the desktop draws a selection rectangle; every icon it touches is selected. Shift/Ctrl/Cmd keeps the previous selection. Shift/Ctrl/Cmd-click toggles single icons; Ctrl/Cmd+A selects all, Esc clears.
- [ ] Dragging one of several selected icons moves the whole group with the same offset; icons never land on the same slot. Arrow keys move the group, Delete removes it from the desktop, right-click offers "Symbole vom Desktop entfernen".

## Widgets and Backup

- [ ] **Simple by default (3.0.0):** in the widget gallery the simple look comes first for every widget, and an added widget (gallery click, drag or the Widgets context menu) is simple unless the full card ("Gedanken & Ideen", "Zum Abhaken", "Plattenspieler" …) was chosen.

- [ ] Settings → Widgets shows a horizontal, scrollable gallery of real mini widgets (music turntable, music simple, note, tasks, timer, calendar, world clock) instead of the dropdown and "add" button. Mouse wheel and the side arrows scroll it.
- [ ] Dragging a mini widget out of the settings window drops it on the desktop where it is released; a plain click adds it at a free spot that covers no other widget, icon, the clock or the Dock. At 12 widgets the gallery greys out.
- [ ] No widget has an X. Right-click on a widget: (music) simple/turntable view, open player, default size, Widgets …, remove widget.
- [ ] Note: lined paper, word count. Tasks: round check boxes, progress ring, "1 of 3 done", new task field, remove on hover. Timer: ring with progress, presets 5/15/25/45/60, reset and start/pause, glows when finished. Calendar: month view with today highlighted, previous/next month and back to today. World clock: analogue face (dark at night), city, time with small AM/PM, difference to here, time zone picker.
- [ ] Music widget: title, artist, record with the cover, heart, repeat, favourites list, volume, seek bar with times, previous/play/next. The record only turns while music plays and stands still when paused; seeking moves it.
- [ ] Music widget: play without music opens the player; volume button mutes/unmutes, scrolling on it changes the volume; the three dots open the player panel.
- [ ] Music widget: the heart saves the track; the list shows favourites, plays them on click and removes them with ×; favourites survive a reload and the JSON backup.
- [ ] Music widget looks right in dark, light and colour themes and can be dragged on its surface and resized (not smaller than 380 × 180).
- [ ] Simple music view (iPhone-like, no record): cover, title, artist, heart, previous/play/next, volume; not smaller than 296 × 200. Switching views keeps favourites.
- [ ] When nothing plays, both music views show "recently played": three songs at a time with a button on each side that pages by three; a click plays the song. The player in the Dock shows a smaller version above its controls.
- [ ] Settings → Musik → Zuletzt gespielt: 3–40 songs (default 10); lowering it trims the list immediately; "Verlauf löschen" empties it. The list is shared by the Hush screen and the Dock on websites.
- [ ] Every widget also comes in a simple version (gallery card "· Einfach" / "· Digital"): no colours, only white/grey, flatter like the 2.4 widgets. Note with a word count; tasks with square boxes; timer with big digits, a thin bar and presets as text; calendar with today as a white circle; world clock as a **digital** clock (time, seconds, city, difference), not analogue.
- [ ] Right-click on a widget switches between "Einfache Ansicht" and "Volle Ansicht"; the content (text, tasks, timer, zone) stays and the size jumps to the new default size. The setting survives a reload and the JSON backup.
- [ ] No Battery, Quick links or Counter widget remains in the UI, search, commands, backup or CSS.
- [ ] Widgets start empty, can be dragged and resized, and persist after reload.
- [ ] JSON backup export and restore keep settings, shortcuts, Dock pins, widgets and Spaces.

## Vertical clock (2.7.0)

- [ ] Settings → Uhr-Stil → Vertikal: hours on the first line, minutes directly below; choosing it switches "Sekunden anzeigen" on (it can still be switched off).
- [ ] Variante Gestapelt: both lines the same size, seconds as a small third line between two hairlines.
- [ ] Variante Kontur: filled hours, outlined minutes, seconds small at the right of the minutes; no dark smear inside the outline.
- [ ] Variante Leiste: left-aligned digits with a thin bar beside them that fills up smoothly with the seconds and starts empty at each new minute (no sweep back down).
- [ ] Every clock font (Orbitron, Apple, Bebas, Playfair, own font file …), the clock colour, size and position in the Display Editor apply to all three variants; the Editor offers the three variants as buttons.

## iPhone clock

- [ ] Settings → Uhr-Stil → iPhone replaces the clock with big lock-screen numerals (no leading zero) and the short date (e.g. "Mo. 29. Nov.") just above. The own-font options disappear; Material (Liquid Glass, Milchglas, Flach), Dicke (Ultradünn–Schwarz), Uhr-Transparenz (0–85 %) and Höhe appear.
- [ ] **Rounded ends and corners (2.6.4):** every end and outer corner is clearly rounded – top and bottom of the 1, the tip of its flag, the 6/9 terminal, both ends of the 5's top bar, the 5's stem end and lower terminal; a soft inner curve where the 1's flag meets the stem.
- [ ] **No protruding parts:** the 5's stem runs straight into the bowl (no foot), its counter meets the stem without a beak; 6/9 keep a round arch at weight 900 / compact (the terminal is the end of the arch, no flap); the 2's base keeps its rounded bottom-left corner; the 8's upper counter is an open, rounded slot even at heavy weights.
- [ ] **Clean joins:** the 2's diagonal runs flush into the left end of its base and the 4's diagonal into the crossbar – no small spur or step; the waist of the 8 and the right side of the 3 flow softly; the 5 keeps an open aperture even at weight 900 / compact.
- [ ] **Liquid Glass without an outline:** no drawn border or inner contour line – a milky glass body, edges that glow softly towards the light (top left), smooth transitions; on black it looks like light grey glass, on a photo like Apple's lock screen.
- [ ] **Digit shapes like the iPhone (SF tall numerals):** soft, elongated curves – the counters of 0, 6, 8, 9, 3, 5 are tall round arches (much deeper than the outer curve), the outer arcs round, no squarish corners anywhere; flat-cut terminals with slightly rounded corners (6, 7, 2, 3, 5), slightly thinner horizontals, round colon dots. Nothing looks angular or pixelated – also at 4× size.
- [ ] **Height like on the iPhone:** pulling the bottom grip makes the digits taller – the straight strokes grow, the arcs stay round, the stroke width stays the same and the two colon dots stay perfectly round (they only move apart, at 29 % / 71 %). Height goes up to 320 %.
- [ ] **Live:** while dragging the bottom grip or the right grip, the digits *and* the glass (refraction, edge light) follow every mouse movement immediately – no jump or re-render after releasing.
- [ ] Liquid Glass is almost clear: the wallpaper is bent across each stroke like through a glass rod (a red hill behind the digits appears shifted inside them), with a soft light edge top-left, a fine rim line and the thin inner contour line. Frosted glass = the tinted iPhone look: lavender, blurred wallpaper, colours of the wallpaper shine through. Flat is plain colour. Transparency changes all three live.
- [ ] Editor: in iPhone style the clock gets a thin, light, rounded frame like the iPhone lock-screen editor, a grip on the right (size) and at the bottom (height). The Editor bar has the material buttons and the height slider (100–320 %).
- [ ] Switching back to Klassisch restores the previous clock and font exactly.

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
- [ ] **Autostart on Windows (2.6.5):** in Chrome and Helium on Windows (autoplay allowed for the site in the browser settings), pasting a link or clicking a song under "Zuletzt gespielt" starts the music with sound, just like on macOS. A slow start (first load, ad) is waited out for up to ~16 s; if the embed only starts muted, Hush turns the sound on by itself. Only if the browser really refuses does the panel say "Der Browser hat den Start blockiert" – then the next click anywhere on the Hush screen (or Play) starts it. Music never plays silently.
- [ ] Reduced motion (system or "Animationen" off) scales every movement down to about 40 %.
- [ ] `newtab.html#app=player` opens the player.
- [ ] Effects: Horizon (default), Strings, Spectrum, Ring, Edge glow, Pulsar, Tunnel, Off. Aurora, Pulse and Fireflies are gone; old settings switch to Horizon.
- [ ] **Pulsar (2.7.0):** the spectrum as stacked ridgelines above the Dock; the front line is the sound right now and older lines move back only while the music plays; nearer ridges hide the ones behind. Silent = nothing.
- [ ] **Tunnel (2.7.0):** screen-shaped frames nested towards the middle, each glowing as loud as its band (bass outside, treble inside); the outer frame bends with the spectrum, kicks send a frame flying inwards. Both new effects also work over websites.
- [ ] **Effects follow only the real sound** (YouTube, SoundCloud, direct audio): loud passages give big movement, quiet passages small movement, a very quiet song (player volume ~5 %) almost none, silence and pause none at all. Slow songs give slow, sparse hits; nothing moves by itself and there is no idle animation.
- [ ] Kick drums send waves (Horizon) / rings (Ring), snares and hi-hats pluck the upper strings (Strings), Spectrum bars match the frequencies heard.
- [ ] The small equaliser bars on the dock icon and on the cover follow the music and lie flat when it is quiet; in the dock on websites they stay flat (no data there).
- [ ] Spotify (DRM-protected audio): the effects stay completely still – no fake movement.
- [ ] The music sounds exactly the same with the analysis active (no silence, no volume change, no crackling), also after pause/play, seeking and track changes.
- [ ] YouTube or SoundCloud embeds on normal websites are not touched (DevTools → no `hush-audio` events there).
- [ ] The tempo button still shows the BPM (looked up automatically or by tapping) – for display only.
- [ ] Effect colours come from the cover/thumbnail of the playing track and blend over ~1.4 s when the track changes; grey covers give calm neutral colours.
- [ ] Player panel → Sensitivity (25–250 %): higher makes quiet music more visible, lower calms it; silence stays completely still at any setting.
- [ ] Player panel → "On other websites": while music plays, the effect appears semi-transparently over every website; the opacity slider (10–90 %) changes it live; all clicks, scrolling and text selection on the page keep working.
- [ ] Around the mouse pointer the website overlay becomes even more see-through: a very soft aura without a visible edge that follows the pointer with gentle easing, fades in on movement and fades out when the pointer leaves the window.
- [ ] The website overlay disappears when music pauses, the effect is "Aus", the tab is in the background or the switch is off; it costs nothing on websites while hidden.
- [ ] chrome://extensions shows no "ScriptProcessorNode is deprecated" warning and no "Extension context invalidated" error after reloading the extension with open tabs (clear old entries first).

## Dock on websites

- [ ] **No loader error (3.0.0):** on youtube.com (and any other site) the console shows no "Unsafe attempt to load URL chrome-extension://…" error; the dock is one bundled content script (`js/webdock/dock.js`) and requests no extension files. After reloading the extension, old tabs stay quiet too.
- [ ] **New tab (3.0.0):** a click on a site in the web dock opens it in a new tab next to the current one (Ctrl/Cmd or middle click: in the background) – even if the site is already open somewhere.
- [ ] **Explorer and Settings on the website (3.0.0):** Ablage/Finder, a folder, Einstellungen, Widgets and Spaces from the web dock open as a Hush window right over the page (page blurred behind). Bookmarks open in a new tab and close the window. The window closes with its X/traffic lights, minimise, Escape or a click next to it. Ctrl/Cmd-click still opens a Hush tab. Changes made there show up in Hush right away.

- [ ] Every http(s) page shows the Hush Dock at the bottom with the same items, icons, colors, radius and blur as on the Hush screen.
- [ ] Changing the Dock in Hush updates open websites without reloading them.
- [ ] Reloading or updating the extension while websites are open: the dock disappears quietly from those tabs (it returns after a page reload). Clicking, hovering or switching to such a tab adds no "Extension context invalidated" or "Unsafe attempt to load URL" errors on chrome://extensions. Clear old entries there first, because Chrome keeps errors from earlier versions and shows them with outdated line numbers.
- [ ] Links focus an existing tab of the same site or open in the current tab; middle-click/Ctrl-click opens a new tab.
- [ ] Ablage and Darstellung open Hush with that app; the note icon opens the player directly on the website.
- [ ] The gear circle at the top-right appears on hover and offers: never on this website, hide for now (back after reload) and never on any website.
- [ ] Hidden websites are listed in Settings → Dock auf Websites and can be restored there; the main switch re-enables the dock everywhere.
- [ ] Fullscreen video hides the dock; page styles never leak into the dock and vice versa.
- [ ] Reloading or updating the extension leaves no errors from already open pages; they simply show the dock again after their next reload.
- [ ] The page cannot see the user's dock items: icons are data URLs and the shadow root is closed.
- [ ] **Nothing clicks through (2.6.5):** pressing a dock icon, the gaps between icons, the edge of the dock glass, the gear, its menu or anything in the player panel never also clicks, selects or focuses the website behind it (test on a site with a big button or a link right under the dock, and with keyboard shortcuts like YouTube's "k" while typing in the player's link field). A click on the dock while it is just fading out still belongs to the dock and keeps it open. Once the dock has hidden completely, the page under it is clickable again; the music overlay over websites stays fully click-through.

## Opening a site

- [ ] **Always a new page (3.0.0):** clicking a Dock or desktop icon of a site that is already open in another tab (e.g. Discord) opens it again here / in a new tab – it never jumps to the existing tab.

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
- [ ] No rejected focus mode, transient popup or arbitrary embedded frame appears; the only frames are the player embeds (youtube-nocookie.com, open.spotify.com, w.soundcloud.com), hidden in the offscreen document. The audio analysis scripts run only inside those embeds and only when their top frame is Hush itself.

## Environment note

The full Hush page cannot run in this workspace's headless Chromium (software rendering stalls), so the automated results cover static, jsdom and HTTP checks. The music widget itself was rendered with Chromium 131 from the real markup and styles.css (dark, light, empty, favourites). The boxes above remain the manual acceptance record.
