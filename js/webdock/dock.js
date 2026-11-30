// Built file – edit js/webdock/*.js and run tools/build-webdock.sh.
(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // js/i18n.js
  function t(text2) {
    const value = String(text2 ?? "");
    if (current === "de" || !value) return value;
    const entry = M[value];
    if (entry) return entry[current] || entry.en || value;
    for (const pattern of PATTERNS) {
      const match = value.match(pattern.re);
      if (match) return pattern.render(current, match);
    }
    return value;
  }
  function useLanguage(language) {
    current = LANGUAGES.includes(language) ? language : DEFAULT_LANGUAGE;
    return current;
  }
  var LANGUAGES, DEFAULT_LANGUAGE, current, M, PATTERNS;
  var init_i18n = __esm({
    "js/i18n.js"() {
      LANGUAGES = ["en", "de", "ru"];
      DEFAULT_LANGUAGE = "en";
      current = DEFAULT_LANGUAGE;
      M = {
        "Pulsar": { en: "Pulsar", ru: "Пульсар" },
        "Tunnel": { en: "Tunnel", ru: "Туннель" },
        "Vertikal": { en: "Vertical", ru: "Вертикальные" },
        "Variante": { en: "Variant", ru: "Вариант" },
        "Stunden oben, Minuten darunter – mit Sekunden und deiner Schrift": { en: "Hours on top, minutes below – with seconds and your font", ru: "Часы сверху, минуты снизу – с секундами и вашим шрифтом" },
        "Gestapelt": { en: "Stacked", ru: "Стопкой" },
        "Kontur": { en: "Outline", ru: "Контур" },
        "Leiste": { en: "Rail", ru: "Шкала" },
        "Klassisch oder vertikal mit eigener Schrift, oder wie auf dem iPhone-Sperrbildschirm": { en: "Classic or vertical with your own font, or like the iPhone lock screen", ru: "Классические или вертикальные со своим шрифтом, или как на экране блокировки iPhone" },
        "Raster für Widgets": { en: "Grid for widgets", ru: "Сетка для виджетов" },
        "Position und Größe der Widgets am selben Raster ausrichten": { en: "Snap widget position and size to the same grid", ru: "Выравнивать положение и размер виджетов по той же сетке" },
        "Ablage": { en: "Files", ru: "Файлы" },
        "Darstellung": { en: "Appearance", ru: "Оформление" },
        "Ablage · Lesezeichen": { en: "Files · Bookmarks", ru: "Файлы · Закладки" },
        "Darstellung · Einstellungen": { en: "Appearance · Settings", ru: "Оформление · Настройки" },
        "Ablage – Lesezeichen": { en: "Files – Bookmarks", ru: "Файлы – Закладки" },
        "Hush Suche": { en: "Hush Search", ru: "Поиск Hush" },
        "Desktop-Symbole": { en: "Desktop icons", ru: "Значки рабочего стола" },
        "HEUTE": { en: "TODAY", ru: "СЕГОДНЯ" },
        "Öffne die": { en: "Open", ru: "Откройте" },
        "und ziehe Lesezeichen oder Ordner hierher.": { en: "and drag bookmarks or folders here.", ru: "и перетащите сюда закладки или папки." },
        "Hush": { en: "Hush", ru: "Hush" },
        "Schließen": { en: "Close", ru: "Закрыть" },
        "Bewegung & Glas": { en: "Motion & Glass", ru: "Движение и стекло" },
        "Animationen": { en: "Animations", ru: "Анимации" },
        "Ruhige, reduzierte Übergänge": { en: "Calm, reduced transitions", ru: "Спокойные, сдержанные переходы" },
        "Dock-Vergrößerung": { en: "Dock magnification", ru: "Увеличение дока" },
        "Dezente Bewegung, standardmäßig aus": { en: "Subtle movement, off by default", ru: "Лёгкое движение, по умолчанию выключено" },
        "Parallax-Hintergrund": { en: "Parallax wallpaper", ru: "Параллакс фона" },
        "Sehr leichte Bewegung": { en: "Very subtle movement", ru: "Очень лёгкое движение" },
        "Abdunklung": { en: "Dimming", ru: "Затемнение" },
        "Glas & Unschärfe": { en: "Glass & blur", ru: "Стекло и размытие" },
        "Dock": { en: "Dock", ru: "Док" },
        "Zuletzt besuchte Websites": { en: "Recent websites", ru: "Недавние сайты" },
        "8 Apps": { en: "8 apps", ru: "8 приложений" },
        "Hintergrund": { en: "Wallpaper", ru: "Фон" },
        "Eigenes Bild": { en: "Custom image", ru: "Своё изображение" },
        "Nachtgarten": { en: "Night Garden", ru: "Ночной сад" },
        "Desktop": { en: "Desktop", ru: "Рабочий стол" },
        "Anordnen": { en: "Arrange", ru: "Упорядочить" },
        "Leeren": { en: "Clear", ru: "Очистить" },
        "Einstellungen, Symbole und Pins bleiben lokal. Der Orbitron-Font ist eingebettet; Favicons kommen aus dem Browser-Cache bzw. direkt von offenen Tabs.": {
          en: "Settings, icons and pins stay local. Fonts are bundled; favicons come from the browser cache or open tabs.",
          ru: "Настройки, значки и закрепления остаются локальными. Шрифты встроены; значки сайтов берутся из кэша браузера или открытых вкладок."
        },
        "Einstellungen, Symbole und Pins bleiben lokal. Alle Schriften sind eingebettet; Favicons kommen aus dem Browser-Cache bzw. direkt von offenen Tabs.": {
          en: "Settings, icons and pins stay local. All fonts are bundled; favicons come from the browser cache or open tabs.",
          ru: "Настройки, значки и закрепления остаются локальными. Все шрифты встроены; значки сайтов берутся из кэша браузера или открытых вкладок."
        },
        "Lesezeichen, Websites und Befehle suchen …": { en: "Search bookmarks, websites and commands …", ru: "Поиск закладок, сайтов и команд …" },
        "Navigieren": { en: "Navigate", ru: "Навигация" },
        "Öffnen": { en: "Open", ru: "Открыть" },
        "Esc": { en: "Esc", ru: "Esc" },
        "Alle Lesezeichen": { en: "All Bookmarks", ru: "Все закладки" },
        "Lesezeichenleiste": { en: "Bookmarks bar", ru: "Панель закладок" },
        "Andere Lesezeichen": { en: "Other bookmarks", ru: "Другие закладки" },
        "Mobile Lesezeichen": { en: "Mobile bookmarks", ru: "Мобильные закладки" },
        "Zuletzt besucht": { en: "Recent", ru: "Недавние" },
        "Favoriten": { en: "Favorites", ru: "Избранное" },
        "Orte": { en: "Locations", ru: "Места" },
        "Befehle": { en: "Commands", ru: "Команды" },
        "Lesezeichen": { en: "Bookmarks", ru: "Закладки" },
        "Ordner": { en: "Folder", ru: "Папка" },
        "Website": { en: "Website", ru: "Сайт" },
        "App": { en: "App", ru: "Приложение" },
        "Objekt": { en: "object", ru: "объект" },
        "Objekte": { en: "objects", ru: "объектов" },
        "Keine Treffer": { en: "No results", ru: "Нет результатов" },
        "Noch nichts hier": { en: "Nothing here yet", ru: "Здесь пока пусто" },
        "Ziehe Lesezeichen aus einem Ordner hierher oder lege sie auf dem Desktop ab.": { en: "Drag bookmarks from a folder here or place them on the desktop.", ru: "Перетащите закладки из папки сюда или поместите их на рабочий стол." },
        "Keine Treffer. Versuche einen anderen Begriff.": { en: "No results. Try another term.", ru: "Нет результатов. Попробуйте другой запрос." },
        "Suchergebnisse · Ziehen zum Ablegen": { en: "Search results · Drag to place", ru: "Результаты поиска · Перетащите, чтобы добавить" },
        "Doppelklick öffnen · Ziehen zum Ablegen": { en: "Double-click to open · Drag to place", ru: "Двойной клик — открыть · Перетащите, чтобы добавить" },
        "· 1 ausgewählt": { en: "· 1 selected", ru: "· 1 выбрано" },
        " · 1 ausgewählt": { en: " · 1 selected", ru: " · 1 выбрано" },
        "öffnen": { en: "open", ru: "открыть" },
        "öffnen oder ziehen": { en: "open or drag", ru: "открыть или перетащить" },
        "Zurück": { en: "Back", ru: "Назад" },
        "Vorwärts": { en: "Forward", ru: "Вперёд" },
        "Symbole": { en: "Icons", ru: "Значки" },
        "Liste": { en: "List", ru: "Список" },
        "Symbolansicht": { en: "Icon view", ru: "Значки" },
        "Listenansicht": { en: "List view", ru: "Список" },
        "In Lesezeichen suchen": { en: "Search bookmarks", ru: "Поиск в закладках" },
        "Aktualisieren": { en: "Refresh", ru: "Обновить" },
        "Minimieren": { en: "Minimize", ru: "Свернуть" },
        "Maximieren": { en: "Maximize", ru: "Развернуть" },
        "Lesezeichen & Verlauf aktualisiert": { en: "Bookmarks & history refreshed", ru: "Закладки и история обновлены" },
        "Ordner öffnen": { en: "Open folder", ru: "Открыть папку" },
        "In neuem Tab öffnen": { en: "Open in new tab", ru: "Открыть в новой вкладке" },
        "Im Hintergrund öffnen": { en: "Open in background", ru: "Открыть в фоне" },
        "Auf Desktop legen": { en: "Place on Desktop", ru: "Поместить на рабочий стол" },
        "Im Dock anheften": { en: "Pin to Dock", ru: "Закрепить в доке" },
        "In Ablage zeigen": { en: "Reveal in Files", ru: "Показать в Файлах" },
        "Verknüpfung entfernen": { en: "Remove shortcut", ru: "Удалить ярлык" },
        "Adresse kopieren": { en: "Copy address", ru: "Копировать адрес" },
        "Adresse kopiert": { en: "Address copied", ru: "Адрес скопирован" },
        "Vom Desktop entfernen": { en: "Remove from Desktop", ru: "Удалить с рабочего стола" },
        "Nicht mehr anheften": { en: "Unpin", ru: "Открепить" },
        "Ablage öffnen": { en: "Open Files", ru: "Открыть Файлы" },
        "Suche öffnen": { en: "Open Search", ru: "Открыть поиск" },
        "Such-Shortcut": { en: "Search shortcut", ru: "Горячая клавиша поиска" },
        "Such-Shortcut ändern": { en: "Change search shortcut", ru: "Изменить горячую клавишу поиска" },
        "Leertaste": { en: "Space", ru: "Пробел" },
        "Leertaste öffnet die Suche": { en: "Space opens search", ru: "Пробел открывает поиск" },
        "öffnet die Suche": { en: "opens search", ru: "открывает поиск" },
        "Taste drücken …": { en: "Press a key …", ru: "Нажмите клавишу …" },
        "Esc bricht ab": { en: "Esc cancels", ru: "Esc отменяет" },
        "Windows 10 links, Windows 11 zentriert": { en: "Windows 10 left, Windows 11 centered", ru: "Windows 10 слева, Windows 11 по центру" },
        "Lokale Vorschau": { en: "Local preview", ru: "Локальный предпросмотр" },
        "https://": { en: "https://", ru: "https://" },
        "Symbole anordnen": { en: "Arrange icons", ru: "Упорядочить значки" },
        "Hintergrundbild ändern …": { en: "Change wallpaper …", ru: "Сменить фон …" },
        "Darstellung …": { en: "Appearance …", ru: "Оформление …" },
        "Desktop leeren": { en: "Clear Desktop", ru: "Очистить рабочий стол" },
        "Darstellung öffnen": { en: "Open Appearance", ru: "Открыть оформление" },
        "Alle Lesezeichen und Ordner durchsuchen": { en: "Browse all bookmarks and folders", ru: "Просмотреть все закладки и папки" },
        "Glas, Bewegung, Hintergrund und Dock": { en: "Glass, motion, wallpaper and Dock", ru: "Стекло, движение, фон и док" },
        "Einstellungen": { en: "Settings", ru: "Настройки" },
        "Hintergrundbild ändern": { en: "Change wallpaper", ru: "Сменить фон" },
        "Eigenes Bild auswählen": { en: "Choose your own image", ru: "Выбрать своё изображение" },
        "Bild": { en: "Image", ru: "Изображение" },
        "Desktop-Symbole anordnen": { en: "Arrange desktop icons", ru: "Упорядочить значки рабочего стола" },
        "Symbole wieder im Raster ausrichten": { en: "Snap icons back to grid", ru: "Выровнять значки по сетке" },
        "Ordnen": { en: "Arrange", ru: "Упорядочить" },
        "Lesezeichen aktualisieren": { en: "Refresh bookmarks", ru: "Обновить закладки" },
        "Bookmarks und Verlauf neu laden": { en: "Reload bookmarks and history", ru: "Перезагрузить закладки и историю" },
        "Laden": { en: "Load", ru: "Загрузить" },
        "Verschieben": { en: "Move", ru: "Переместить" },
        "Sanft ablegen": { en: "Drop gently", ru: "Аккуратно отпустите" },
        "Bereits vorhanden": { en: "Already there", ru: "Уже есть" },
        "Verknüpfung ablegen": { en: "Place shortcut", ru: "Поместить ярлык" },
        "Zum Ablegen auf Desktop, Dock oder Entfernen ziehen": { en: "Drag to Desktop, Dock or Remove to drop", ru: "Перетащите на рабочий стол, док или «Удалить»" },
        "Im Dock angeheftet": { en: "Pinned to Dock", ru: "Закреплено в доке" },
        "Liegt schon auf dem Desktop": { en: "Already on the Desktop", ru: "Уже на рабочем столе" },
        "Vom Desktop entfernt": { en: "Removed from Desktop", ru: "Удалено с рабочего стола" },
        "Ist bereits im Dock angeheftet": { en: "Already pinned to Dock", ru: "Уже закреплено в доке" },
        "Nicht mehr angeheftet": { en: "Unpinned", ru: "Откреплено" },
        "Keine Verknüpfung vorhanden": { en: "No shortcut to remove", ru: "Нет ярлыка для удаления" },
        "Verknüpfung entfernt": { en: "Shortcut removed", ru: "Ярлык удалён" },
        "Symbole angeordnet": { en: "Icons arranged", ru: "Значки упорядочены" },
        "Der Desktop ist bereits leer": { en: "The Desktop is already empty", ru: "Рабочий стол уже пуст" },
        "Desktop geleert": { en: "Desktop cleared", ru: "Рабочий стол очищен" },
        "Rückgängig": { en: "Undo", ru: "Отменить" },
        "Diese Adresse kann nicht geöffnet werden.": { en: "This address cannot be opened.", ru: "Этот адрес нельзя открыть." },
        "Konnte die Seite nicht öffnen.": { en: "Could not open the page.", ru: "Не удалось открыть страницу." },
        "Diese Adresse kann aus Sicherheitsgründen nicht geöffnet werden.": { en: "This address cannot be opened for security reasons.", ru: "Этот адрес нельзя открыть по соображениям безопасности." },
        "Bitte eine Bilddatei auswählen.": { en: "Please choose an image file.", ru: "Выберите файл изображения." },
        "Neues Hintergrundbild gespeichert": { en: "New wallpaper saved", ru: "Новый фон сохранён" },
        "Das Bild konnte nicht gelesen werden.": { en: "The image could not be read.", ru: "Не удалось прочитать изображение." },
        "Nachtgarten-Wallpaper wiederhergestellt": { en: "Night Garden wallpaper restored", ru: "Фон «Ночной сад» восстановлен" },
        "Bild konnte nicht geladen werden.": { en: "Image could not be loaded.", ru: "Не удалось загрузить изображение." },
        "Lesefehler": { en: "Read error", ru: "Ошибка чтения" },
        "Hush: Aktualisierung fehlgeschlagen.": { en: "Hush: Refresh failed.", ru: "Hush: не удалось обновить." },
        "Hush: Einstellungen konnten nicht gespeichert werden.": { en: "Hush: Settings could not be saved.", ru: "Hush: не удалось сохранить настройки." },
        "Hush Desktop konnte nicht starten:": { en: "Hush Desktop could not start:", ru: "Hush Desktop не запустился:" },
        "Hush Desktop konnte nicht vollständig starten.": { en: "Hush Desktop could not start completely.", ru: "Hush Desktop запустился не полностью." },
        "Webseite": { en: "Website", ru: "Сайт" },
        "Ohne Titel": { en: "Untitled", ru: "Без названия" },
        "gerade eben": { en: "just now", ru: "только что" },
        "Suche nach „?“": { en: "Search", ru: "Поиск" },
        "Sprache & Uhr": { en: "Language & Clock", ru: "Язык и часы" },
        "Sprache": { en: "Language", ru: "Язык" },
        "Sprache der Oberfläche": { en: "Interface language", ru: "Язык интерфейса" },
        "Englisch": { en: "English", ru: "Английский" },
        "Deutsch": { en: "German", ru: "Немецкий" },
        "Russisch": { en: "Russian", ru: "Русский" },
        "Uhr": { en: "Clock", ru: "Часы" },
        "Sekunden anzeigen": { en: "Show seconds", ru: "Показывать секунды" },
        "Zeit mit HH:MM:SS anzeigen": { en: "Show time as HH:MM:SS", ru: "Показывать время как ЧЧ:ММ:СС" },
        "Schrift": { en: "Font", ru: "Шрифт" },
        "Schriftart der Uhr": { en: "Clock font", ru: "Шрифт часов" },
        "Eigene Schriftdatei": { en: "Custom font file", ru: "Свой файл шрифта" },
        "Eigene Schriftdatei (lokal, .woff2/.ttf)": { en: "Custom font file (local, .woff2/.ttf)", ru: "Свой файл шрифта (локально, .woff2/.ttf)" },
        "Datei auswählen": { en: "Choose file", ru: "Выбрать файл" },
        "Keine Datei ausgewählt": { en: "No file chosen", ru: "Файл не выбран" },
        "Bitte eine .woff2- oder .ttf-Datei auswählen.": { en: "Please choose a .woff2 or .ttf file.", ru: "Выберите файл .woff2 или .ttf." },
        "Schriftdatei gespeichert": { en: "Font file saved", ru: "Файл шрифта сохранён" },
        "Eigene Schrift aktiv": { en: "Custom font active", ru: "Пользовательский шрифт активен" },
        "Schriftdatei konnte nicht gelesen werden.": { en: "The font file could not be read.", ru: "Не удалось прочитать файл шрифта." },
        "Display Editor öffnen": { en: "Open Display Editor", ru: "Открыть редактор экрана" },
        "Dock und Uhr frei positionieren": { en: "Position the Dock and clock freely", ru: "Свободно размещайте док и часы" },
        "Anzeige-Editor": { en: "Display Editor", ru: "Редактор экрана" },
        "Display Editor": { en: "Display Editor", ru: "Редактор экрана" },
        "Editor öffnen": { en: "Open editor", ru: "Открыть редактор" },
        "Ziehe das Dock an eine Kante. Ziehe die Uhr an eine beliebige Position; mit dem Griff unten rechts änderst du ihre Größe.": {
          en: "Drag the Dock to an edge. Drag the clock anywhere; use the bottom-right handle to resize it.",
          ru: "Перетащите док к краю. Часы можно переместить куда угодно; правый нижний маркер меняет размер."
        },
        "Dock-Seite": { en: "Dock side", ru: "Сторона дока" },
        "Oben": { en: "Top", ru: "Верх" },
        "Rechts": { en: "Right", ru: "Право" },
        "Unten": { en: "Bottom", ru: "Низ" },
        "Links": { en: "Left", ru: "Лево" },
        "Uhr-Größe": { en: "Clock size", ru: "Размер часов" },
        "Zurücksetzen": { en: "Reset", ru: "Сбросить" },
        "Fertig": { en: "Done", ru: "Готово" },
        "Layout zurückgesetzt": { en: "Layout reset", ru: "Расположение сброшено" },
        "Position gespeichert": { en: "Position saved", ru: "Положение сохранено" },
        "Dock ziehen": { en: "Drag Dock", ru: "Перетащить док" },
        "Uhr ziehen": { en: "Drag clock", ru: "Перетащить часы" },
        "Größe ändern": { en: "Resize", ru: "Изменить размер" },
        "Editor schließen": { en: "Close editor", ru: "Закрыть редактор" },
        "Google-Suche": { en: "Google Search", ru: "Поиск Google" },
        "Verlauf": { en: "History", ru: "История" },
        "Websuche": { en: "Web search", ru: "Веб-поиск" },
        "Verlauf durchsuchen": { en: "Search history", ru: "Поиск в истории" },
        "Im Verlauf": { en: "In history", ru: "В истории" },
        "Website öffnen": { en: "Open website", ru: "Открыть сайт" },
        "Google-Suche öffnen": { en: "Open Google Search", ru: "Открыть поиск Google" },
        "Suchanfrage": { en: "Search query", ru: "Поисковый запрос" },
        "Suchergebnisse": { en: "Search results", ru: "Результаты поиска" },
        "Als Lesezeichen hinzufügen": { en: "Add as bookmark", ru: "Добавить в закладки" },
        "Lesezeichen hinzugefügt": { en: "Bookmark added", ru: "Закладка добавлена" },
        "Konnte Lesezeichen nicht hinzufügen": { en: "Could not add bookmark", ru: "Не удалось добавить закладку" },
        "Mit Google suchen": { en: "Search with Google", ru: "Найти в Google" },
        "Webadresse öffnen": { en: "Open web address", ru: "Открыть веб-адрес" },
        "In Google suchen": { en: "Search on Google", ru: "Найти в Google" },
        "Nach „?“ suchen": { en: "Search", ru: "Поиск" },
        "Keine Web-Treffer": { en: "No web results", ru: "Нет веб-результатов" },
        "Google öffnet die Suche in einem neuen Tab.": { en: "Google opens the search in a tab.", ru: "Google откроет поиск во вкладке." },
        "Rechtsklick: Als Lesezeichen hinzufügen": { en: "Right-click: Add as bookmark", ru: "Правый клик: добавить в закладки" },
        "Zeit mit HH:MM.SS anzeigen": { en: "Show time as HH:MM.SS", ru: "Формат времени ЧЧ:ММ.СС" },
        "Lokal, .woff2 / .ttf / .otf": { en: "Local, .woff2 / .ttf / .otf", ru: "Локально, .woff2 / .ttf / .otf" },
        "Layout": { en: "Layout", ru: "Раскладка" },
        "Dock, Uhr, Farben und Größe": { en: "Dock, clock, colors and size", ru: "Док, часы, цвета и размер" },
        "Rastergröße": { en: "Grid size", ru: "Размер сетки" },
        "Symbole am Raster ausrichten": { en: "Snap icons to the grid", ru: "Выравнивать значки по сетке" },
        "Raster": { en: "Grid", ru: "Сетка" },
        "Hintergrund & Desktop": { en: "Wallpaper & Desktop", ru: "Фон и рабочий стол" },
        "Ziehe das Dock an eine Kante. Ziehe die Uhr frei; mit dem Griff unten rechts änderst du ihre Größe.": {
          en: "Drag the Dock to an edge. Drag the clock freely; use the lower-right handle to resize it.",
          ru: "Перетащите док к краю. Часы можно двигать свободно; правый нижний маркер меняет размер."
        },
        "Uhrfarbe": { en: "Clock color", ru: "Цвет часов" },
        "Dockfarbe": { en: "Dock color", ru: "Цвет дока" },
        "Uhrfarbe Presets": { en: "Clock color presets", ru: "Пресеты цвета часов" },
        "Dockfarbe Presets": { en: "Dock color presets", ru: "Пресеты цвета дока" },
        "Weiß": { en: "White", ru: "Белый" },
        "Silber": { en: "Silver", ru: "Серебряный" },
        "Stahlblau": { en: "Steel blue", ru: "Стальной синий" },
        "Mauve": { en: "Mauve", ru: "Мов" },
        "Salbei": { en: "Sage", ru: "Шалфей" },
        "Rauchschwarz": { en: "Smoke black", ru: "Дымный чёрный" },
        "Graphit": { en: "Graphite", ru: "Графит" },
        "Nachtviolett": { en: "Night violet", ru: "Ночной фиолетовый" },
        "Petrol": { en: "Petrol", ru: "Петроль" },
        "Tiefrot": { en: "Deep red", ru: "Тёмно-красный" },
        "Umbenennen": { en: "Rename", ru: "Переименовать" },
        "Neuer Name": { en: "New name", ru: "Новое имя" },
        "Abbrechen": { en: "Cancel", ru: "Отмена" },
        "Speichern": { en: "Save", ru: "Сохранить" },
        "Symbol umbenannt": { en: "Icon renamed", ru: "Значок переименован" },
        "Name darf nicht leer sein": { en: "Name cannot be empty", ru: "Имя не может быть пустым" },
        "Themen": { en: "Themes", ru: "Темы" },
        "Thema": { en: "Theme", ru: "Тема" },
        "Fenster-Glas": { en: "Window glass", ru: "Стекло окон" },
        "Hintergrund leicht sichtbar, mit sanfter Unschärfe": { en: "Background faintly visible with soft blur", ru: "Фон слегко виден с мягким размытием" },
        "Auto-Ausblenden": { en: "Auto-hide", ru: "Автоскрытие" },
        "Dock erscheint an der gewählten Kante": { en: "Dock appears at the chosen edge", ru: "Док появляется у выбранного края" },
        "Dock-Stil": { en: "Dock style", ru: "Стиль дока" },
        "Island": { en: "Island", ru: "Остров" },
        "Windows 10": { en: "Windows 10", ru: "Windows 10" },
        "Windows 11": { en: "Windows 11", ru: "Windows 11" },
        "Transparenz": { en: "Transparency", ru: "Прозрачность" },
        "Unschärfe": { en: "Blur", ru: "Размытие" },
        "Rundung": { en: "Corner radius", ru: "Скругление" },
        "Darstellung · Hush": { en: "Appearance · Hush", ru: "Оформление · Hush" },
        "Symbolgröße": { en: "Icon size", ru: "Размер значков" },
        "Video-Hintergrund": { en: "Video wallpaper", ru: "Видеофон" },
        "Lokale Datei oder geprüfte Adresse": { en: "Local file or verified URL", ru: "Локальный файл или проверенный адрес" },
        "Eigenes Video": { en: "Custom video", ru: "Своё видео" },
        "Video entfernen": { en: "Remove video", ru: "Удалить видео" },
        "Anwenden": { en: "Apply", ru: "Применить" },
        "Video-URL": { en: "Video URL", ru: "URL видео" },
        "https://…/hintergrund.mp4": { en: "https://…/background.mp4", ru: "https://…/fon.mp4" },
        "Kein Video aktiv": { en: "No video active", ru: "Видео не активно" },
        "Lokales Video aktiv": { en: "Local video active", ru: "Локальное видео активно" },
        "Video-URL aktiv": { en: "Video URL active", ru: "URL видео активен" },
        "Adresse ändern …": { en: "Change address …", ru: "Изменить адрес …" },
        "Adresse ändern": { en: "Change address", ru: "Изменить адрес" },
        "Neue Adresse": { en: "New address", ru: "Новый адрес" },
        "Link gespeichert": { en: "Link saved", ru: "Ссылка сохранена" },
        "Bitte eine Videodatei auswählen.": { en: "Please choose a video file.", ru: "Выберите видеофайл." },
        "Video-Hintergrund gespeichert": { en: "Video wallpaper saved", ru: "Видеофон сохранён" },
        "Video konnte nicht gespeichert werden.": { en: "The video could not be saved.", ru: "Не удалось сохранить видео." },
        "Video-URL übernommen": { en: "Video URL applied", ru: "URL видео применён" },
        "Ungültige Video-Adresse": { en: "Invalid video address", ru: "Недействительный адрес видео" },
        "Video-Hintergrund entfernt": { en: "Video wallpaper removed", ru: "Видеофон удалён" },
        "Video ist zu groß (max. 150 MB).": { en: "Video is too large (150 MB max).", ru: "Видео слишком большое (максимум 150 МБ)." },
        "Island, Windows 10 oder Windows 11": { en: "Island, Windows 10 or Windows 11", ru: "Остров, Windows 10 или Windows 11" },
        "Kante": { en: "Edge", ru: "Край" },
        "Oben, rechts, unten oder links": { en: "Top, right, bottom or left", ru: "Вверху, справа, внизу или слева" },
        "Ausrichtung": { en: "Alignment", ru: "Выравнивание" },
        "Position innerhalb der Kante": { en: "Position along the edge", ru: "Положение вдоль края" },
        "Zentriert": { en: "Centered", ru: "По центру" },
        "Hintergrund-Pack": { en: "Wallpaper pack", ru: "Набор обоев" },
        "Kein Ordner gewählt": { en: "No folder selected", ru: "Папка не выбрана" },
        "Ordner wählen": { en: "Choose folder", ru: "Выбрать папку" },
        "Pack entfernen": { en: "Remove pack", ru: "Удалить набор" },
        "Intervall": { en: "Interval", ru: "Интервал" },
        "Bei Neuladen wechseln": { en: "Change on reload", ru: "Менять при перезагрузке" },
        "Nächstes Bild beim Öffnen": { en: "Next image when opening", ru: "Следующее изображение при открытии" },
        "Links auf Domain kürzen": { en: "Shorten links to domain", ru: "Сокращать ссылки до домена" },
        "Nur Origin für neue Pins und Desktop-Links": { en: "Store only the origin for new pins and desktop links", ru: "Сохранять только домен для новых закреплений и ссылок на рабочем столе" },
        "Timer und Neuladen": { en: "timer and reload", ru: "таймер и перезагрузка" },
        "nur Timer": { en: "timer only", ru: "только таймер" },
        "Hintergrund-Pack wählen …": { en: "Choose wallpaper pack …", ru: "Выбрать набор обоев …" },
        "Hintergrund-Pack wählen": { en: "Choose wallpaper pack", ru: "Выбрать набор обоев" },
        "Ordner mit Bildern auswählen": { en: "Choose a folder of images", ru: "Выберите папку с изображениями" },
        "Hintergrund-Pack gespeichert": { en: "Wallpaper pack saved", ru: "Набор обоев сохранён" },
        "Hintergrund-Pack entfernt": { en: "Wallpaper pack removed", ru: "Набор обоев удалён" },
        "Hintergrund-Pack konnte nicht gespeichert werden.": { en: "The wallpaper pack could not be saved.", ru: "Не удалось сохранить набор обоев." },
        "Bitte einen Ordner mit Bildern wählen.": { en: "Please choose a folder containing images.", ru: "Выберите папку с изображениями." },
        "Zum Ablegen auf Desktop oder Dock ziehen": { en: "Drag onto the desktop or Dock to place it", ru: "Перетащите на рабочий стол или в док, чтобы разместить" },
        "5 Min": { en: "5 min", ru: "5 мин" },
        "Dunkel": { en: "Dark", ru: "Тёмная" },
        "Hell": { en: "Light", ru: "Светлая" },
        "Farbig": { en: "Color", ru: "Цветная" },
        "Dunkel, Hell oder transparenter Glas-Dock": { en: "Dark, light or transparent glass Dock", ru: "Тёмный, светлый или прозрачный стеклянный док" },
        "Bild abdunkeln": { en: "Darken image", ru: "Затемнять изображение" },
        "Standardmäßig aus; helle Bilder bleiben hell": { en: "Off by default; bright images stay bright", ru: "Выключено по умолчанию; светлые изображения остаются светлыми" },
        "Eigenes Bild aktiv": { en: "Custom image active", ru: "Активно своё изображение" },
        "Eigener Ordner": { en: "Custom folder", ru: "Своя папка" },
        "Theme-Pack": { en: "Theme pack", ru: "Набор темы" },
        "Widgets zurücksetzen": { en: "Reset widgets", ru: "Сбросить виджеты" },
        "Widgets zurückgesetzt": { en: "Widgets reset", ru: "Виджеты сброшены" },
        "Notizen, Aufgaben, Timer und Kalender verwalten": { en: "Manage notes, tasks, timers and calendar", ru: "Управлять заметками, задачами, таймерами и календарём" },
        "Alles bis auf Uhr und ein Widget ausblenden": { en: "Hide everything except the clock and one widget", ru: "Скрыть всё, кроме часов и одного виджета" },
        "Widgets": { en: "Widgets", ru: "Виджеты" },
        "Widget": { en: "Widget", ru: "Виджет" },
        "Notiz": { en: "Note", ru: "Заметка" },
        "Aufgaben": { en: "Tasks", ru: "Задачи" },
        "Timer": { en: "Timer", ru: "Таймер" },
        "Kalender": { en: "Calendar", ru: "Календарь" },
        "Weltuhr": { en: "World clock", ru: "Мировые часы" },
        "Widget hinzufügen": { en: "Add widget", ru: "Добавить виджет" },
        "Alle Widgets entfernen": { en: "Remove all widgets", ru: "Удалить все виджеты" },
        "Widgets geleert": { en: "Widgets cleared", ru: "Виджеты удалены" },
        "Widgets aktivieren": { en: "Enable widgets", ru: "Включить виджеты" },
        "Notizen, Aufgaben, Timer und Kalender auf dem Desktop": { en: "Notes, tasks, timers and calendar on the desktop", ru: "Заметки, задачи, таймеры и календарь на рабочем столе" },
        "Verfügbare Typen": { en: "Available types", ru: "Доступные типы" },
        "Widgets aktiv. Standardmäßig ist der Desktop leer. Ziehe am Kopf, ändere die Größe unten rechts.": { en: "widgets active. The desktop is empty by default. Drag the header; resize from the bottom-right corner.", ru: "виджетов активно. По умолчанию рабочий стол пуст. Перетаскивайте за заголовок; меняйте размер за правый нижний угол." },
        "Ziehe am Kopf, ändere die Größe unten rechts.": { en: "Drag the header; resize from the bottom-right corner.", ru: "Перетаскивайте за заголовок; меняйте размер за правый нижний угол." },
        "Lokales Backup": { en: "Local backup", ru: "Локальная копия" },
        "Alles lokal sichern": { en: "Save everything locally", ru: "Сохранить всё локально" },
        "Einstellungen, Desktop-Symbole, Dock-Pins und Widgets": { en: "Settings, desktop icons, Dock pins and widgets", ru: "Настройки, значки рабочего стола, закрепленные элементы Dock и виджеты" },
        "Backup exportieren": { en: "Export backup", ru: "Экспортировать копию" },
        "Backup importieren": { en: "Import backup", ru: "Импортировать копию" },
        "Noch kein Backup geladen": { en: "No backup loaded yet", ru: "Копия ещё не загружена" },
        "Ein Backup enthält Einstellungen, Desktop-Symbole, Dock-Pins und Widgets. Videos und selbst gewählte Hintergrund-Pack-Bilder bleiben in IndexedDB und werden nicht exportiert.": { en: "A backup contains settings, desktop icons, Dock pins and widgets. Videos and custom wallpaper-pack images stay in IndexedDB and are not exported.", ru: "Копия содержит настройки, значки рабочего стола, закрепленные элементы Dock и виджеты. Видео и изображения пользовательских наборов остаются в IndexedDB и не экспортируются." },
        "Backup exportiert": { en: "Backup exported", ru: "Копия экспортирована" },
        "Backup wiederhergestellt": { en: "Backup restored", ru: "Копия восстановлена" },
        "Backup ist ungültig": { en: "Backup is invalid", ru: "Копия недействительна" },
        "Backup konnte nicht exportiert werden": { en: "Backup could not be exported", ru: "Не удалось экспортировать копию" },
        "Maximal 12 Widgets": { en: "Maximum of 12 widgets", ru: "Максимум 12 виджетов" },
        "Start": { en: "Start", ru: "Старт" },
        "Pause": { en: "Pause", ru: "Пауза" },
        "Minuten": { en: "minutes", ru: "мин" },
        "Neue Aufgabe": { en: "New task", ru: "Новая задача" },
        "Aufgabe hinzufügen": { en: "Add task", ru: "Добавить задачу" },
        "Aufgabe entfernen": { en: "Remove task", ru: "Удалить задачу" },
        "Aufgabe erledigt": { en: "Task done", ru: "Задача выполнена" },
        "Widget entfernen": { en: "Remove widget", ru: "Удалить виджет" },
        "Gedanken, Notizen, Ideen …": { en: "Thoughts, notes, ideas …", ru: "Мысли, заметки, идеи …" },
        "Widget-Typ": { en: "Widget type", ru: "Тип виджета" },
        "Widgets · Desktop": { en: "Widgets · Desktop", ru: "Виджеты · Рабочий стол" },
        "Acht Widget-Typen verwalten": { en: "Manage eight widget types", ru: "Управлять восемью типами виджетов" },
        "Einstellungen, Symbole und Widgets lokal sichern": { en: "Save settings, icons and widgets locally", ru: "Локально сохранить настройки, значки и виджеты" },
        "Widgets öffnen": { en: "Open widgets", ru: "Открыть виджеты" },
        "Notiz hinzufügen": { en: "Add note", ru: "Добавить заметку" },
        "Aufgaben hinzufügen": { en: "Add tasks", ru: "Добавить задачи" },
        "Timer hinzufügen": { en: "Add timer", ru: "Добавить таймер" },
        "Kalender hinzufügen": { en: "Add calendar", ru: "Добавить календарь" },
        "Weltuhr hinzufügen": { en: "Add world clock", ru: "Добавить мировые часы" },
        "Hush Widgets": { en: "Hush Widgets", ru: "Виджеты Hush" },
        "Zeitzone": { en: "Time zone", ru: "Часовой пояс" },
        "Hush Spaces": { en: "Hush Spaces", ru: "Hush Spaces" },
        "Spaces": { en: "Spaces", ru: "Spaces" },
        "Space": { en: "Space", ru: "Пространство" },
        "Hauptbereich": { en: "Main", ru: "Главное" },
        "Arbeit": { en: "Work", ru: "Работа" },
        "Privat": { en: "Private", ru: "Личное" },
        "Space-Name": { en: "Space name", ru: "Название пространства" },
        "Space-Farbe": { en: "Space color", ru: "Цвет пространства" },
        "Aktiv": { en: "Active", ru: "Активно" },
        "Wechseln": { en: "Switch", ru: "Переключить" },
        "Space hinzufügen": { en: "Add Space", ru: "Добавить пространство" },
        "Space erstellen": { en: "Create Space", ru: "Создать пространство" },
        "Space erstellt": { en: "Space created", ru: "Пространство создано" },
        "Space gelöscht": { en: "Space deleted", ru: "Пространство удалено" },
        "Space gewechselt": { en: "Space switched", ru: "Пространство переключено" },
        "Zu Space wechseln": { en: "Switch to Space", ru: "Переключить пространство" },
        "Maximal drei Spaces": { en: "Up to three Spaces", ru: "До трёх пространств" },
        "Platz frei": { en: "slot free", ru: "место свободно" },
        "Plätze frei": { en: "slots free", ru: "мест свободно" },
        "Bis zu drei lokale Arbeitsbereiche mit eigener Darstellung, eigenen Symbolen, Dock-Pins und Widgets.": { en: "Up to three local workspaces, each with its own appearance, shortcuts, Dock pins and widgets.", ru: "До трёх локальных рабочих пространств с собственным оформлением, ярлыками, закреплениями и виджетами." },
        "Space öffnen": { en: "Open Spaces", ru: "Открыть пространства" },
        "Space umbenennen": { en: "Rename Space", ru: "Переименовать пространство" },
        "Space-Farbe ändern": { en: "Change Space color", ru: "Изменить цвет пространства" },
        "Spaces öffnen": { en: "Open Spaces", ru: "Открыть пространства" },
        "Lokale Arbeitsbereiche verwalten": { en: "Manage local workspaces", ru: "Управлять локальными пространствами" },
        "Fünf Widget-Typen verwalten": { en: "Manage five widget types", ru: "Управлять пятью типами виджетов" },
        "Hush Spaces öffnen": { en: "Open Hush Spaces", ru: "Открыть Hush Spaces" },
        "Space löschen": { en: "Delete Space", ru: "Удалить пространство" },
        "Ein Space muss aktiv bleiben.": { en: "One Space must remain active.", ru: "Одно пространство должно оставаться активным." },
        "Aus": { en: "Off", ru: "Выкл." },
        "Weiter": { en: "Next", ru: "Далее" },
        "Abspielen": { en: "Play", ru: "Воспроизвести" },
        "Entfernen": { en: "Remove", ru: "Убрать" },
        "Musik": { en: "Music", ru: "Музыка" },
        "Player": { en: "Player", ru: "Плеер" },
        "Position": { en: "Position", ru: "Позиция" },
        "Lautstärke": { en: "Volume", ru: "Громкость" },
        "Wiederholen": { en: "Repeat", ru: "Повтор" },
        "Ton aus": { en: "Mute", ru: "Без звука" },
        "Saiten": { en: "Strings", ru: "Струны" },
        "Spektrum": { en: "Spectrum", ru: "Спектр" },
        "Ring": { en: "Ring", ru: "Кольцо" },
        "Lichtkante": { en: "Edge glow", ru: "Светлая кромка" },
        "Tempo dieser Aufnahme – nur zur Anzeige, die Effekte folgen dem echten Klang": { en: "Tempo of this recording – for display only, the effects follow the actual sound", ru: "Темп этой записи – только для отображения, эффекты следуют реальному звуку" },
        "Takt tippen": { en: "Tap the beat", ru: "Отстучать такт" },
        "Tippen …": { en: "Tapping …", ru: "Нажимайте …" },
        "Takt angeglichen.": { en: "Beat aligned.", ru: "Такт выровнен." },
        "Mehrmals im Takt tippen, um das Tempo neu zu messen – nur zur Anzeige": { en: "Tap along several times to measure the tempo again – for display only", ru: "Нажмите несколько раз в такт, чтобы заново измерить темп – только для отображения" },
        "Tempo automatisch erkennen": { en: "Detect tempo automatically", ru: "Определять темп автоматически" },
        "Zeigt das Tempo (BPM) des Titels an – nachgeschlagen bei Deezer und AcousticBrainz": { en: "Shows the tempo (BPM) of the track – looked up on Deezer and AcousticBrainz", ru: "Показывает темп (BPM) трека – по данным Deezer и AcousticBrainz" },
        "Automatisch ausblenden": { en: "Hide automatically", ru: "Скрывать автоматически" },
        "Erscheint erst am unteren Rand und lernt, wenn du darunter klicken willst": { en: "Appears at the bottom edge and learns when you want to click underneath", ru: "Появляется у нижнего края и понимает, когда вы хотите нажать под ним" },
        "Diese Seite im Dock anheften": { en: "Pin this page to the Dock", ru: "Закрепить эту страницу в Dock" },
        "Diese Seite vom Dock lösen": { en: "Unpin this page from the Dock", ru: "Открепить эту страницу от Dock" },
        "Horizont": { en: "Horizon", ru: "Горизонт" },
        "Visuelle Effekte": { en: "Visual effects", ru: "Визуальные эффекты" },
        "Weiter tippen …": { en: "Keep tapping …", ru: "Продолжайте нажимать …" },
        "Im Takt tippen, um das Tempo zu messen": { en: "Tap along to the beat to measure the tempo", ru: "Нажимайте в такт, чтобы измерить темп" },
        "Link von YouTube, Spotify, SoundCloud …": { en: "Link from YouTube, Spotify, SoundCloud …", ru: "Ссылка YouTube, Spotify, SoundCloud …" },
        "Musik-Link": { en: "Music link", ru: "Ссылка на музыку" },
        "Wird geladen …": { en: "Loading …", ru: "Загрузка …" },
        "Nichts ausgewählt": { en: "Nothing selected", ru: "Ничего не выбрано" },
        "Füge unten einen Link ein": { en: "Paste a link below", ru: "Вставьте ссылку ниже" },
        "Dieser Link wird nicht unterstützt. Versuche YouTube, YouTube Music, Spotify, SoundCloud oder eine Audiodatei.": { en: "This link isn’t supported. Try YouTube, YouTube Music, Spotify, SoundCloud or an audio file.", ru: "Эта ссылка не поддерживается. Попробуйте YouTube, YouTube Music, Spotify, SoundCloud или аудиофайл." },
        "SoundCloud-Kurzlinks gehen nicht. Öffne den Link und kopiere die volle Adresse.": { en: "SoundCloud short links don’t work. Open the link and copy the full address.", ru: "Короткие ссылки SoundCloud не работают. Откройте ссылку и скопируйте полный адрес." },
        "Der Urheber erlaubt das Abspielen nur auf der Originalseite.": { en: "The owner only allows playback on the original site.", ru: "Владелец разрешает воспроизведение только на исходном сайте." },
        "Dieser Titel ist nicht verfügbar oder privat.": { en: "This track is unavailable or private.", ru: "Этот трек недоступен или скрыт." },
        "Der Browser hat den Start blockiert. Drücke Play.": { en: "The browser blocked autoplay. Press play.", ru: "Браузер заблокировал запуск. Нажмите «Воспроизвести»." },
        "Der Player konnte nicht gestartet werden.": { en: "The player couldn’t start.", ru: "Не удалось запустить плеер." },
        "Füge zuerst einen Link ein.": { en: "Paste a link first.", ru: "Сначала вставьте ссылку." },
        "Spotify erlaubt keine Lautstärkeregelung im eingebetteten Player.": { en: "Spotify doesn’t allow volume control in the embedded player.", ru: "Spotify не позволяет менять громкость во встроенном плеере." },
        "Spotify spielt nur 30-Sekunden-Vorschauen. Melde dich im Browser bei Spotify an.": { en: "Spotify only plays 30-second previews. Sign in to Spotify in your browser.", ru: "Spotify воспроизводит только 30-секундные превью. Войдите в Spotify в браузере." },
        "Player öffnen": { en: "Open player", ru: "Открыть плеер" },
        "Nächster Titel": { en: "Next track", ru: "Следующий трек" },
        "Wiederholen aus": { en: "Repeat off", ru: "Повтор выкл." },
        "Wiederholen an": { en: "Repeat on", ru: "Повтор вкл." },
        "Player ausblenden": { en: "Hide player", ru: "Скрыть плеер" },
        "Keine ausgeblendeten Websites": { en: "No hidden websites", ru: "Нет скрытых сайтов" },
        "Wieder anzeigen": { en: "Show again", ru: "Показать снова" },
        "Player im Dock": { en: "Player in the Dock", ru: "Плеер в доке" },
        "YouTube, YouTube Music, Spotify, SoundCloud oder Audiodateien": { en: "YouTube, YouTube Music, Spotify, SoundCloud or audio files", ru: "YouTube, YouTube Music, Spotify, SoundCloud или аудиофайлы" },
        "Bewegen sich nur mit dem echten Klang – bei Spotify (geschützt) bleiben sie still": { en: "Move only with the actual sound – they stay still for Spotify (protected)", ru: "Двигаются только вместе с реальным звуком – для Spotify (защищён) остаются неподвижными" },
        "Dock auf Websites": { en: "Dock on websites", ru: "Док на сайтах" },
        "Auf allen Websites zeigen": { en: "Show on all websites", ru: "Показывать на всех сайтах" },
        "Das Dock erscheint unten auf jeder Seite": { en: "The Dock appears at the bottom of every page", ru: "Док появляется внизу каждой страницы" },
        "Ausgeblendete Websites": { en: "Hidden websites", ru: "Скрытые сайты" },
        "Hier wieder einblenden": { en: "Show them again here", ru: "Здесь можно вернуть их" },
        "Dock-Optionen": { en: "Dock options", ru: "Параметры дока" },
        "Auf dieser Website nie mehr anzeigen": { en: "Never show on this website", ru: "Больше не показывать на этом сайте" },
        "Vorerst ausblenden": { en: "Hide for now", ru: "Пока скрыть" },
        "Erscheint beim nächsten Neuladen wieder": { en: "Comes back on the next reload", ru: "Появится снова после перезагрузки" },
        "Auf keiner Website anzeigen": { en: "Don’t show on any website", ru: "Не показывать ни на одном сайте" },
        "Nur noch auf dem Hush-Startbildschirm": { en: "Only on the Hush start screen", ru: "Только на стартовом экране Hush" },
        "Empfindlichkeit": { en: "Sensitivity", ru: "Чувствительность" },
        "Wie stark die Effekte auf die Musik reagieren – höher macht leise Musik sichtbarer": { en: "How strongly the effects react to the music – higher makes quiet music more visible", ru: "Насколько сильно эффекты реагируют на музыку – выше делает тихую музыку заметнее" },
        "Auf anderen Websites": { en: "On other websites", ru: "На других сайтах" },
        "Effekt auf anderen Websites zeigen": { en: "Show the effect on other websites", ru: "Показывать эффект на других сайтах" },
        "Durchsichtig über jeder Website – Klicks gehen hindurch": { en: "See-through over every website – clicks pass through", ru: "Полупрозрачно поверх любого сайта – клики проходят насквозь" },
        "Deckkraft dort": { en: "Opacity there", ru: "Непрозрачность там" },
        "Deckkraft auf anderen Websites": { en: "Opacity on other websites", ru: "Непрозрачность на других сайтах" },
        "Player ist aus": { en: "Player is off", ru: "Плеер выключен" },
        "Tippe auf Play, um ihn einzuschalten": { en: "Tap play to turn it on", ru: "Нажмите «Play», чтобы включить его" },
        "Keine Musik": { en: "No music", ru: "Нет музыки" },
        "Tippe auf Play und füge einen Link ein": { en: "Tap play and paste a link", ru: "Нажмите «Play» и вставьте ссылку" },
        "Zu Favoriten": { en: "Add to favorites", ru: "В избранное" },
        "Aus Favoriten entfernen": { en: "Remove from favorites", ru: "Удалить из избранного" },
        "Klicken: Ton aus/an · Scrollen: lauter/leiser": { en: "Click: mute/unmute · Scroll: louder/quieter", ru: "Клик: звук выкл./вкл. · Прокрутка: громче/тише" },
        "Noch keine Favoriten – tippe beim Hören auf das Herz.": { en: "No favorites yet – tap the heart while listening.", ru: "Пока нет избранного – нажмите на сердечко во время прослушивания." },
        "Musik, Notizen, Aufgaben, Timer, Kalender und Weltuhren auf dem Desktop": { en: "Music, notes, tasks, timers, calendar and world clocks on the desktop", ru: "Музыка, заметки, задачи, таймеры, календарь и мировое время на рабочем столе" },
        "Musik, Notiz, Aufgaben, Timer, Kalender und Weltuhr": { en: "Music, note, tasks, timer, calendar and world clock", ru: "Музыка, заметка, задачи, таймер, календарь и мировое время" },
        "Musik hinzufügen": { en: "Add music", ru: "Добавить музыку" },
        "Sechs Widget-Typen verwalten": { en: "Manage six widget types", ru: "Управлять шестью типами виджетов" },
        "Plattenspieler": { en: "Turntable", ru: "Проигрыватель" },
        "Einfach": { en: "Simple", ru: "Простой" },
        "Gedanken & Ideen": { en: "Thoughts & ideas", ru: "Мысли и идеи" },
        "Zum Abhaken": { en: "To tick off", ru: "Чтобы отмечать" },
        "Fokus-Zeit": { en: "Focus time", ru: "Время фокуса" },
        "Monatsansicht": { en: "Month view", ru: "Вид месяца" },
        "Andere Zeitzone": { en: "Another time zone", ru: "Другой часовой пояс" },
        "Titel": { en: "tracks", ru: "треков" },
        "Widget-Galerie": { en: "Widget gallery", ru: "Галерея виджетов" },
        "Ziehe ein Widget auf den Desktop – oder klicke darauf": { en: "Drag a widget onto the desktop – or click it", ru: "Перетащите виджет на рабочий стол – или нажмите на него" },
        "Widgets aktiv. Verschieben: ziehen. Größe: unten rechts. Entfernen und weitere Optionen: Rechtsklick auf das Widget.": { en: "Widgets on. Move: drag. Size: bottom right. Remove and more options: right-click the widget.", ru: "Виджеты включены. Перемещение: перетаскивание. Размер: справа внизу. Удаление и другие действия: правый клик по виджету." },
        "Symbole vom Desktop entfernen": { en: "Remove icons from desktop", ru: "Убрать значки с рабочего стола" },
        "von": { en: "of", ru: "из" },
        "erledigt": { en: "done", ru: "выполнено" },
        "Alles erledigt": { en: "All done", ru: "Всё сделано" },
        "Noch nichts zu tun.": { en: "Nothing to do yet.", ru: "Пока нечего делать." },
        "Wort": { en: "word", ru: "слово" },
        "Wörter": { en: "words", ru: "слов" },
        "Vorheriger Monat": { en: "Previous month", ru: "Предыдущий месяц" },
        "Nächster Monat": { en: "Next month", ru: "Следующий месяц" },
        "Heute": { en: "Today", ru: "Сегодня" },
        "Morgen": { en: "Tomorrow", ru: "Завтра" },
        "Gestern": { en: "Yesterday", ru: "Вчера" },
        "gleiche Zeit": { en: "same time", ru: "то же время" },
        "Std.": { en: "h", ru: "ч" },
        "Läuft": { en: "Running", ru: "Идёт" },
        "Pausiert": { en: "Paused", ru: "Пауза" },
        "Bereit": { en: "Ready", ru: "Готов" },
        "Plattenspieler-Ansicht": { en: "Turntable view", ru: "Вид проигрывателя" },
        "Einfache Ansicht": { en: "Simple view", ru: "Простой вид" },
        "Standardgröße": { en: "Default size", ru: "Стандартный размер" },
        "Widgets …": { en: "Widgets …", ru: "Виджеты …" },
        "Ideen fürs Wochenende:\n– Bücher zurückbringen\n– Neue Platte anhören": { en: "Weekend ideas:\n– Return the books\n– Listen to the new record", ru: "Идеи на выходные:\n– Вернуть книги\n– Послушать новую пластинку" },
        "Einkaufen": { en: "Groceries", ru: "Покупки" },
        "Mails beantworten": { en: "Answer emails", ru: "Ответить на письма" },
        "Laufen gehen": { en: "Go for a run", ru: "Сходить на пробежку" },
        "Lieblingssong": { en: "Favorite song", ru: "Любимая песня" },
        "Künstler": { en: "Artist", ru: "Исполнитель" },
        "auf den Desktop ziehen oder klicken": { en: "drag onto the desktop or click", ru: "перетащите на рабочий стол или нажмите" },
        "hinzugefügt": { en: "added", ru: "добавлен" },
        "Uhr-Stil": { en: "Clock style", ru: "Стиль часов" },
        "Klassisch mit eigener Schrift oder wie auf dem iPhone-Sperrbildschirm": { en: "Classic with your own font, or like the iPhone lock screen", ru: "Классический со своим шрифтом или как на экране блокировки iPhone" },
        "Klassisch": { en: "Classic", ru: "Классический" },
        "iPhone": { en: "iPhone", ru: "iPhone" },
        "Material": { en: "Material", ru: "Материал" },
        "Liquid Glass bricht den Hintergrund wie echtes Glas": { en: "Liquid Glass refracts the wallpaper like real glass", ru: "Liquid Glass преломляет фон, как настоящее стекло" },
        "Liquid Glass": { en: "Liquid Glass", ru: "Liquid Glass" },
        "Milchglas": { en: "Frosted glass", ru: "Матовое стекло" },
        "Flach": { en: "Flat", ru: "Плоский" },
        "Dicke": { en: "Weight", ru: "Толщина" },
        "Uhr-Transparenz": { en: "Clock transparency", ru: "Прозрачность часов" },
        "Höhe": { en: "Height", ru: "Высота" },
        "Uhr-Höhe": { en: "Clock height", ru: "Высота часов" },
        "Ultradünn": { en: "Ultralight", ru: "Сверхтонкий" },
        "Dünn": { en: "Thin", ru: "Тонкий" },
        "Leicht": { en: "Light", ru: "Светлый" },
        "Normal": { en: "Regular", ru: "Обычный" },
        "Mittel": { en: "Medium", ru: "Средний" },
        "Halbfett": { en: "Semibold", ru: "Полужирный" },
        "Fett": { en: "Bold", ru: "Жирный" },
        "Extrafett": { en: "Heavy", ru: "Сверхжирный" },
        "Schwarz": { en: "Black", ru: "Чёрный" },
        "Größe": { en: "Size", ru: "Размер" },
        "Zuletzt gespielt": { en: "Recently played", ru: "Недавно прослушанные" },
        "Im Musik-Widget (wenn nichts läuft) und im Player im Dock": { en: "In the music widget (when nothing is playing) and in the dock player", ru: "В музыкальном виджете (когда ничего не играет) и в плеере в доке" },
        "Verlauf löschen": { en: "Clear history", ru: "Очистить историю" },
        "Ziehe das Dock an eine Kante. Ziehe die Uhr frei; mit dem Griff unten rechts änderst du ihre Größe. Beim iPhone-Stil: rechter Griff = Breite, unterer Griff = Höhe.": { en: "Drag the dock to an edge. Drag the clock anywhere; the handle at the bottom right changes its size. In iPhone style: right handle = width, bottom handle = height.", ru: "Перетащите док к краю. Часы можно двигать свободно; ручка справа внизу меняет размер. В стиле iPhone: правая ручка – ширина, нижняя – высота." },
        "Breite ändern": { en: "Change width", ru: "Изменить ширину" },
        "Höhe ändern": { en: "Change height", ru: "Изменить высоту" },
        "Vorherige": { en: "Previous", ru: "Предыдущие" },
        "Nächste": { en: "Next", ru: "Следующие" },
        "Volle Ansicht": { en: "Full view", ru: "Полный вид" },
        "Zifferblatt": { en: "Clock face", ru: "Циферблат" },
        "Digital": { en: "Digital", ru: "Цифровые" },
        "Min": { en: "min", ru: "мин" }
      };
      PATTERNS = [
        { re: /^(\d+) Apps$/, render: (lang, m) => lang === "ru" ? `${m[1]} приложений` : `${m[1]} apps` },
        { re: /^(.+) öffnen oder ziehen$/, render: (lang, m) => lang === "ru" ? `Открыть или перетащить ${m[1]}` : `Open or drag ${m[1]}` },
        { re: /^(.+) öffnen$/, render: (lang, m) => lang === "ru" ? `Открыть ${m[1]}` : `Open ${m[1]}` },
        { re: /^„(.+)“ liegt auf dem Desktop$/, render: (lang, m) => lang === "ru" ? `«${m[1]}» добавлен на рабочий стол` : `“${m[1]}” placed on Desktop` },
        { re: /^„(.+)“ angeheftet$/, render: (lang, m) => lang === "ru" ? `«${m[1]}» закреплено` : `“${m[1]}” pinned` },
        { re: /^Suche nach „(.+)“$/, render: (lang, m) => lang === "ru" ? `Поиск «${m[1]}»` : `Search for “${m[1]}”` },
        { re: /^Für „(.+)“ wurde kein Lesezeichen gefunden\.$/, render: (lang, m) => lang === "ru" ? `Закладка для «${m[1]}» не найдена.` : `No bookmark found for “${m[1]}”.` },
        { re: /^Vorschau: (.+) würde geöffnet$/, render: (lang, m) => lang === "ru" ? `Предпросмотр: открылся бы ${m[1]}` : `Preview: ${m[1]} would open` },
        { re: /^(.+) · Lesezeichen$/, render: (lang, m) => `${m[1]} · ${lang === "ru" ? "Закладка" : "Bookmark"}` },
        { re: /^(.+) · Ordner$/, render: (lang, m) => `${m[1]} · ${lang === "ru" ? "Папка" : "Folder"}` },
        { re: /^(.+) · 1 ausgewählt$/, render: (lang, m) => `${m[1]} · ${lang === "ru" ? "1 выбрано" : "1 selected"}` },
        { re: /^Mit Google suchen nach „(.+)“$/, render: (lang, m) => lang === "ru" ? `Найти в Google «${m[1]}»` : `Search Google for “${m[1]}”` },
        { re: /^„(.+)“ als Lesezeichen hinzufügen$/, render: (lang, m) => lang === "ru" ? `Добавить «${m[1]}» в закладки` : `Add “${m[1]}” as bookmark` },
        { re: /^Lesezeichen „(.+)“ hinzugefügt$/, render: (lang, m) => lang === "ru" ? `Закладка «${m[1]}» добавлена` : `Bookmark “${m[1]}” added` },
        { re: /^Im Verlauf: (.+)$/, render: (lang, m) => lang === "ru" ? `В истории: ${m[1]}` : `In history: ${m[1]}` },
        { re: /^Website öffnen: (.+)$/, render: (lang, m) => lang === "ru" ? `Открыть сайт: ${m[1]}` : `Open website: ${m[1]}` },
        { re: /^Google-Suche öffnen: (.+)$/, render: (lang, m) => lang === "ru" ? `Поиск Google: ${m[1]}` : `Google Search: ${m[1]}` },
        { re: /^(\d+) %$/, render: (lang, m) => `${m[1]} %` },
        { re: /^(\d+) px$/, render: (lang, m) => `${m[1]} px` },
        { re: /^(\d+) Titel$/, render: (lang, m) => lang === "ru" ? `${m[1]} треков` : `${m[1]} tracks` },
        { re: /^(\d+) Min$/, render: (lang, m) => lang === "ru" ? `${m[1]} мин` : `${m[1]} min` },
        { re: /^Hush 2\.1\.3 · (.+) öffnet die Suche · F2 benennt Desktop-Symbole um$/, render: (lang, m) => lang === "ru" ? `Hush 2.1.3 · ${m[1]} открывает поиск · F2 переименовывает значки` : `Hush 2.1.3 · ${m[1]} opens search · F2 renames desktop icons` }
      ];
    }
  });

  // js/util.js
  function el(tag, className = "", text2 = "") {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text2) node.textContent = text2;
    return node;
  }
  function hashString(value = "") {
    let h = 2166136261;
    for (let i = 0; i < value.length; i += 1) {
      h ^= value.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36);
  }
  function escapeXml(value = "") {
    return String(value).replace(/[<>&"']/g, (c) => ({
      "<": "&lt;",
      ">": "&gt;",
      "&": "&amp;",
      '"': "&quot;",
      "'": "&#39;"
    })[c]);
  }
  function safeUrl(raw) {
    if (!raw || typeof raw !== "string") return null;
    try {
      const url = new URL(raw);
      const allowed = /* @__PURE__ */ new Set(["http:", "https:", "file:", "ftp:", "chrome:"]);
      return allowed.has(url.protocol) ? url.href : null;
    } catch {
      return null;
    }
  }
  function hostOf(raw) {
    try {
      return new URL(raw).hostname.replace(/^www\./, "");
    } catch {
      return "";
    }
  }
  function normalizeUrl(raw) {
    const clean = safeUrl(raw);
    if (!clean) return String(raw || "").trim();
    try {
      const url = new URL(clean);
      url.hash = "";
      let result = url.href;
      if (result.endsWith("/")) result = result.slice(0, -1);
      return result;
    } catch {
      return clean;
    }
  }
  var init_util = __esm({
    "js/util.js"() {
      init_i18n();
    }
  });

  // js/platform.js
  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }
  function invoke(target, method, ...args) {
    return new Promise((resolve, reject) => {
      let settled = false;
      const finish = (error, value) => {
        if (settled) return;
        settled = true;
        if (error) reject(error instanceof Error ? error : new Error(String(error)));
        else resolve(value);
      };
      let returned;
      try {
        returned = target[method](...args, (value) => {
          const lastError = chromeApi?.runtime?.lastError;
          finish(lastError ? new Error(lastError.message) : null, value);
        });
      } catch (error) {
        finish(error);
        return;
      }
      if (returned && typeof returned.then === "function") {
        returned.then((value) => finish(null, value), (error) => finish(error));
      }
    });
  }
  function demoGet(keys) {
    const list = typeof keys === "string" ? [keys] : Array.isArray(keys) ? keys : Object.keys(keys || {});
    const result = {};
    for (const key of list) {
      try {
        const raw = localStorage.getItem(key);
        if (raw !== null) result[key] = JSON.parse(raw);
      } catch {
      }
    }
    return Promise.resolve(result);
  }
  function demoSet(object) {
    for (const [key, value] of Object.entries(object)) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
      }
    }
    return Promise.resolve();
  }
  function localDebounce(fn, wait) {
    let timer = 0;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), wait);
    };
  }
  var STORAGE_KEY, chromeApi, IS_EXTENSION, minutes, folder, bookmark, DEMO_BOOKMARKS, DEMO_HISTORY, api;
  var init_platform = __esm({
    "js/platform.js"() {
      init_util();
      STORAGE_KEY = "hush-desktop:v1";
      chromeApi = globalThis.chrome;
      IS_EXTENSION = !!(chromeApi?.runtime?.id && chromeApi?.bookmarks?.getTree && chromeApi?.history?.search && chromeApi?.storage?.local);
      minutes = (n) => Date.now() - n * 6e4;
      folder = (id, title, children, dateAdded = minutes(60 * 24 * 40)) => ({ id, title, dateAdded, children });
      bookmark = (id, title, url, dateAdded = minutes(60 * 24 * 20)) => ({ id, title, url, dateAdded });
      DEMO_BOOKMARKS = [
        folder("0", "", [
          folder("1", "Bookmarks bar", [
            bookmark("b-arena", "Arena.ai", "https://arena.ai/"),
            bookmark("b-figma", "Figma", "https://www.figma.com/"),
            bookmark("b-github", "GitHub", "https://github.com/"),
            folder("f-design", "Design", [
              bookmark("b-dribbble", "Dribbble", "https://dribbble.com/"),
              bookmark("b-behance", "Behance", "https://www.behance.net/"),
              bookmark("b-awwwards", "Awwwards", "https://www.awwwards.com/"),
              folder("f-type", "Typografie", [
                bookmark("b-fonts", "Google Fonts", "https://fonts.google.com/"),
                bookmark("b-typewolf", "Typewolf", "https://www.typewolf.com/")
              ])
            ]),
            folder("f-dev", "Entwicklung", [
              bookmark("b-mdn", "MDN Web Docs", "https://developer.mozilla.org/de/"),
              bookmark("b-chrome", "Chrome Extensions Docs", "https://developer.chrome.com/docs/extensions/"),
              bookmark("b-stack", "Stack Overflow", "https://stackoverflow.com/"),
              bookmark("b-codepen", "CodePen", "https://codepen.io/")
            ]),
            folder("f-read", "Lesen", [
              bookmark("b-wiki", "Wikipedia", "https://de.wikipedia.org/"),
              bookmark("b-gutenberg", "Project Gutenberg", "https://www.gutenberg.org/"),
              bookmark("b-zeit", "ZEIT ONLINE", "https://www.zeit.de/")
            ])
          ]),
          folder("2", "Other bookmarks", [
            bookmark("b-youtube", "YouTube", "https://www.youtube.com/"),
            bookmark("b-spotify", "Spotify", "https://open.spotify.com/"),
            bookmark("b-notion", "Notion", "https://www.notion.so/"),
            folder("f-travel", "Reisen", [
              bookmark("b-bahn", "Deutsche Bahn", "https://www.bahn.de/"),
              bookmark("b-maps", "OpenStreetMap", "https://www.openstreetmap.org/")
            ]),
            folder("f-tools", "Werkzeuge", [
              bookmark("b-deepl", "DeepL", "https://www.deepl.com/translator"),
              bookmark("b-photopea", "Photopea", "https://www.photopea.com/"),
              bookmark("b-excalidraw", "Excalidraw", "https://excalidraw.com/")
            ])
          ])
        ], minutes(60 * 24 * 400))
      ];
      DEMO_HISTORY = [
        { id: "h1", title: "Arena.ai – Agent Mode", url: "https://arena.ai/", lastVisitTime: minutes(2), visitCount: 42 },
        { id: "h2", title: "Figma", url: "https://www.figma.com/files/", lastVisitTime: minutes(14), visitCount: 88 },
        { id: "h3", title: "GitHub", url: "https://github.com/", lastVisitTime: minutes(38), visitCount: 121 },
        { id: "h4", title: "Chrome Extensions Docs", url: "https://developer.chrome.com/docs/extensions/", lastVisitTime: minutes(74), visitCount: 19 },
        { id: "h5", title: "YouTube", url: "https://www.youtube.com/", lastVisitTime: minutes(132), visitCount: 203 },
        { id: "h6", title: "Dribbble", url: "https://dribbble.com/", lastVisitTime: minutes(210), visitCount: 31 },
        { id: "h7", title: "Wikipedia", url: "https://de.wikipedia.org/wiki/Wikipedia", lastVisitTime: minutes(340), visitCount: 56 },
        { id: "h8", title: "MDN Web Docs", url: "https://developer.mozilla.org/de/", lastVisitTime: minutes(520), visitCount: 64 },
        { id: "h9", title: "Spotify", url: "https://open.spotify.com/", lastVisitTime: minutes(760), visitCount: 97 },
        { id: "h10", title: "Notion", url: "https://www.notion.so/", lastVisitTime: minutes(1100), visitCount: 73 },
        { id: "h11", title: "Excalidraw", url: "https://excalidraw.com/", lastVisitTime: minutes(1600), visitCount: 12 },
        { id: "h12", title: "DeepL Übersetzer", url: "https://www.deepl.com/translator", lastVisitTime: minutes(2200), visitCount: 28 }
      ];
      api = {
        isExtension: IS_EXTENSION,
        async bookmarksTree() {
          if (!IS_EXTENSION) return clone(DEMO_BOOKMARKS);
          return invoke(chromeApi.bookmarks, "getTree");
        },
        async recentSites(limit = 40) {
          if (!IS_EXTENSION) return clone(DEMO_HISTORY);
          return invoke(chromeApi.history, "search", {
            text: "",
            startTime: 0,
            maxResults: Math.max(100, limit * 3)
          });
        },
        async searchHistory(query, limit = 20) {
          const text2 = String(query || "").trim();
          if (!IS_EXTENSION) {
            const needle = text2.toLocaleLowerCase();
            return clone(DEMO_HISTORY).filter((entry) => !needle || `${entry.title || ""} ${entry.url || ""}`.toLocaleLowerCase().includes(needle)).slice(0, limit);
          }
          return invoke(chromeApi.history, "search", { text: text2, startTime: 0, maxResults: limit });
        },
        async createBookmark(title, url) {
          const clean = safeUrl(url);
          if (!clean) throw new Error("Ungültige Adresse");
          if (!IS_EXTENSION) return { id: `demo-${Date.now()}`, title: String(title || clean), url: clean };
          return invoke(chromeApi.bookmarks, "create", { title: String(title || clean), url: clean });
        },
        async tabs() {
          if (!IS_EXTENSION || !chromeApi.tabs?.query) return [];
          try {
            return await invoke(chromeApi.tabs, "query", {});
          } catch {
            return [];
          }
        },
        async get(keys) {
          if (!IS_EXTENSION) return demoGet(keys);
          try {
            return await invoke(chromeApi.storage.local, "get", keys);
          } catch {
            return {};
          }
        },
        async set(object) {
          if (!IS_EXTENSION) return demoSet(object);
          try {
            return await invoke(chromeApi.storage.local, "set", object);
          } catch (error) {
            if (/context invalidated/i.test(String(error?.message || error))) return;
            console.warn("Hush: Einstellungen konnten nicht gespeichert werden.", error);
          }
        },
        faviconUrl(url, size = 128) {
          if (!IS_EXTENSION || !chromeApi.runtime?.getURL) return null;
          if (globalThis.location?.protocol !== "chrome-extension:") return null;
          const clean = safeUrl(url);
          if (!clean) return null;
          try {
            const favicon = new URL(chromeApi.runtime.getURL("/_favicon/"));
            favicon.searchParams.set("pageUrl", clean);
            favicon.searchParams.set("size", String(size));
            return favicon.toString();
          } catch {
            return null;
          }
        },
        async activateTab(tabId, windowId) {
          if (!IS_EXTENSION || tabId == null || !chromeApi.tabs?.update) return false;
          try {
            if (windowId != null && chromeApi.windows?.update) {
              await invoke(chromeApi.windows, "update", windowId, { focused: true });
            }
            await invoke(chromeApi.tabs, "update", tabId, { active: true });
            return true;
          } catch {
            return false;
          }
        },
        async waitForTabComplete(tabId, url, timeout = 1800) {
          if (!IS_EXTENSION || tabId == null) return false;
          const events = chromeApi.tabs?.onUpdated;
          if (!events?.addListener) return false;
          const target = url ? normalizeUrl(url) : "";
          return new Promise((resolve) => {
            let settled = false;
            let timer = 0;
            const finish = (loaded) => {
              if (settled) return;
              settled = true;
              clearTimeout(timer);
              try {
                events.removeListener?.(listener);
              } catch {
              }
              resolve(loaded);
            };
            const listener = (id, changeInfo, tab) => {
              if (id !== tabId || settled) return;
              const candidate = changeInfo?.url || tab?.url;
              if (candidate && target && normalizeUrl(candidate) !== target) return;
              if (changeInfo?.status === "complete" || changeInfo?.url && changeInfo?.status !== "loading") finish(true);
            };
            try {
              events.addListener(listener);
            } catch {
              resolve(false);
              return;
            }
            if (chromeApi.tabs?.get) {
              invoke(chromeApi.tabs, "get", tabId).then((tab) => {
                if (settled || tab?.status !== "complete") return;
                const candidate = tab?.url;
                if (candidate && target && normalizeUrl(candidate) !== target) return;
                finish(true);
              }).catch(() => {
              });
            }
            timer = setTimeout(() => finish(false), Math.max(250, Math.min(timeout, 5e3)));
          });
        },
        async open(url, options = {}) {
          const clean = safeUrl(url);
          if (!clean) throw new Error("Diese Adresse kann aus Sicherheitsgründen nicht geöffnet werden.");
          if (!IS_EXTENSION) {
            try {
              window.open(clean, "_blank", "noopener,noreferrer");
            } catch {
            }
            return { demo: true, url: clean, tabId: null };
          }
          if (options.newTab) {
            const created = await invoke(chromeApi.tabs, "create", { url: clean, active: !options.background });
            return { url: clean, tabId: created?.id ?? null };
          }
          if (options.navigateCurrent === false) {
            const created = await invoke(chromeApi.tabs, "create", { url: clean, active: true });
            return { url: clean, tabId: created?.id ?? null };
          }
          let current2 = null;
          try {
            current2 = await invoke(chromeApi.tabs, "getCurrent");
          } catch {
          }
          if (current2?.id != null) {
            try {
              await invoke(chromeApi.tabs, "update", current2.id, { url: clean });
              return { url: clean, tabId: current2.id };
            } catch {
            }
          }
          window.location.href = clean;
          return { url: clean, tabId: null };
        },
        onChanged(handlers = {}) {
          if (!IS_EXTENSION) return;
          const bookmarks = localDebounce(() => handlers.bookmarks?.(), 220);
          const history = localDebounce(() => handlers.history?.(), 450);
          const tabs = localDebounce(() => handlers.tabs?.(), 250);
          const bm = chromeApi.bookmarks;
          ["onChanged", "onCreated", "onRemoved", "onMoved", "onChildrenReordered"].forEach((event) => {
            try {
              bm?.[event]?.addListener(bookmarks);
            } catch {
            }
          });
          try {
            chromeApi.history?.onVisited?.addListener(history);
          } catch {
          }
          try {
            chromeApi.history?.onVisitRemoved?.addListener(history);
          } catch {
          }
          try {
            chromeApi.tabs?.onUpdated?.addListener((_id, change) => {
              if (change.url || change.status === "complete" || change.favIconUrl) tabs();
            });
          } catch {
          }
          ["onCreated", "onRemoved", "onActivated"].forEach((event) => {
            try {
              chromeApi.tabs?.[event]?.addListener(tabs);
            } catch {
            }
          });
          try {
            chromeApi.storage?.onChanged?.addListener((changes, area) => {
              if (area === "local" && changes[STORAGE_KEY]?.newValue) {
                handlers.storage?.(changes[STORAGE_KEY].newValue);
              }
            });
          } catch {
          }
        }
      };
    }
  });

  // js/icons.js
  function iconEl(name = "app", className = "glyph") {
    const span = el("span", className);
    span.setAttribute("aria-hidden", "true");
    span.innerHTML = SVG[name] || SVG.app;
    return span;
  }
  function isAllowedIconUrl(value) {
    if (typeof value !== "string" || !value) return false;
    return /^(https?:\/\/|data:image\/|blob:)/i.test(value);
  }
  function monogramDataUrl(label = "", seed = "") {
    const character = escapeXml(Array.from((label || seed || "?").trim())[0]?.toUpperCase() || "?");
    const shade = 198 + Math.abs(parseInt(hashString(seed || label), 36) || 0) % 34;
    const light = Math.min(255, shade + 5);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="6" y="6" width="52" height="52" rx="14" fill="none" stroke="#ffffff" stroke-opacity=".30" stroke-width="2"/><text x="32" y="34" text-anchor="middle" dominant-baseline="central" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif" font-size="26" font-weight="600" fill="rgb(${shade},${shade},${light})">${character}</text></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }
  function isDarkMonochromeFavicon(img) {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 24;
      canvas.height = 24;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx || typeof ctx.drawImage !== "function" || typeof ctx.getImageData !== "function") return null;
      ctx.drawImage(img, 0, 0, 24, 24);
      const data = ctx.getImageData(0, 0, 24, 24).data;
      let luminance = 0;
      let count = 0;
      let colorful = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 24) continue;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        luminance += 0.2126 * r + 0.7152 * g + 0.0722 * b;
        if (Math.max(r, g, b) - Math.min(r, g, b) > 40) colorful += 1;
        count += 1;
      }
      if (!count) return false;
      return luminance / count < 92 && colorful / count < 0.12;
    } catch {
      return null;
    }
  }
  function detectDarkFavicon(img, wrap, probeUrl = "") {
    const apply = (dark) => wrap.classList.toggle("is-dark-favicon", dark === true);
    const result = isDarkMonochromeFavicon(img);
    if (result !== null || !probeUrl || probeUrl === img.currentSrc || probeUrl === img.src) {
      apply(result);
      return;
    }
    const probe = new Image();
    probe.decoding = "async";
    probe.onload = () => apply(isDarkMonochromeFavicon(probe));
    probe.onerror = () => apply(false);
    probe.src = probeUrl;
  }
  function appIcon(item = {}, size = 56) {
    const wrap = el("div", "app-icon");
    wrap.style.setProperty("--app-size", `${size}px`);
    const mono = document.createElement("img");
    mono.className = "app-icon__mono";
    mono.src = monogramDataUrl(item.title || hostOf(item.url) || "A", item.url || item.title);
    mono.alt = "";
    mono.draggable = false;
    wrap.append(mono);
    const candidates = [];
    if (isAllowedIconUrl(item.favIconUrl)) candidates.push(item.favIconUrl);
    const local = api.faviconUrl(item.url, 128);
    if (local) candidates.push(local);
    if (!candidates.length) return wrap;
    const img = document.createElement("img");
    img.className = "app-icon__favicon";
    img.alt = "";
    img.decoding = "async";
    img.referrerPolicy = "no-referrer";
    img.draggable = false;
    let index = 0;
    const next = () => {
      if (index >= candidates.length) {
        img.remove();
        return;
      }
      img.src = candidates[index];
      index += 1;
    };
    img.addEventListener("error", next);
    img.addEventListener("load", () => {
      wrap.classList.add("has-favicon");
      detectDarkFavicon(img, wrap, local || "");
    });
    wrap.append(img);
    next();
    return wrap;
  }
  function folderIcon(size = 56) {
    const wrap = el("div", "folder-icon");
    wrap.style.setProperty("--app-size", `${size}px`);
    wrap.innerHTML = SVG.folder;
    wrap.setAttribute("aria-hidden", "true");
    return wrap;
  }
  function builtinIcon(name = "app", size = 56) {
    const wrap = el("div", `builtin-icon builtin-icon--${name}`);
    wrap.style.setProperty("--app-size", `${size}px`);
    wrap.append(iconEl(SVG[name] ? name : "app", "glyph"));
    return wrap;
  }
  function itemIcon(item = {}, size = 56) {
    if (item.kind === "folder") return folderIcon(size);
    if (item.app) return builtinIcon(item.app, size);
    if (item.url) return appIcon(item, size);
    return builtinIcon("app", size);
  }
  var S, SVG;
  var init_icons = __esm({
    "js/icons.js"() {
      init_platform();
      init_util();
      S = (body, extra = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" ${extra} aria-hidden="true">${body}</svg>`;
      SVG = {
        spark: S('<path d="M12 2.6c.7 4.5 2.9 6.7 7.4 7.4-4.5.7-6.7 2.9-7.4 7.4-.7-4.5-2.9-6.7-7.4-7.4 4.5-.7 6.7-2.9 7.4-7.4Z" fill="currentColor" fill-opacity=".16"/><path d="M18.8 17.1c.25 1.55 1 2.3 2.55 2.55-1.55.25-2.3 1-2.55 2.55-.25-1.55-1-2.3-2.55-2.55 1.55-.25 2.3-1 2.55-2.55Z" fill="currentColor" fill-opacity=".48" stroke="none"/>'),
        search: S('<circle cx="10.8" cy="10.8" r="6.4"/><path d="m15.6 15.6 4.4 4.4"/>'),
        wifi: S('<path d="M2.8 8.5a13.4 13.4 0 0 1 18.4 0"/><path d="M5.7 11.7a9 9 0 0 1 12.6 0"/><path d="M8.7 14.9a4.6 4.6 0 0 1 6.6 0"/><circle cx="12" cy="18" r="1.1" fill="currentColor" stroke="none"/>'),
        hand: S('<path d="M8.6 12.2V5.7a1.6 1.6 0 0 1 3.2 0v5.1"/><path d="M11.8 10.8V4.9a1.6 1.6 0 0 1 3.2 0v5.9"/><path d="M15 10.8V6.5a1.6 1.6 0 0 1 3.2 0v6.6c0 4.2-2.5 6.9-6.5 6.9-2.4 0-4.1-1-5.4-2.8l-2.6-3.6a1.65 1.65 0 0 1 2.5-2.1l2.4 2.3"/>'),
        desktop: S('<rect x="2.5" y="3.7" width="19" height="13.2" rx="2.2"/><path d="M8 20.3h8M12 16.9v3.4"/><path d="M5.7 13.4h12.6" stroke-opacity=".35"/>'),
        pin: S('<rect x="8.1" y="3" width="7.8" height="2.5" rx="1.25"/><path class="pin-body" d="M9.7 5.5v3.7c0 .95-.5 1.8-1.3 2.3l-.9.55a1.7 1.7 0 0 0-.8 1.45v.3h10.6v-.3a1.7 1.7 0 0 0-.8-1.45l-.9-.55a2.7 2.7 0 0 1-1.3-2.3V5.5"/><path d="M12 13.8v6.7"/>'),
        pinOff: S('<rect x="8.1" y="3" width="7.8" height="2.5" rx="1.25"/><path d="M9.7 5.5v3.7c0 .95-.5 1.8-1.3 2.3l-.9.55a1.7 1.7 0 0 0-.8 1.45v.3h10.6v-.3a1.7 1.7 0 0 0-.8-1.45l-.9-.55a2.7 2.7 0 0 1-1.3-2.3V5.5"/><path d="M12 13.8v6.7"/><path d="m4.5 4 15 16" stroke="#e6a0ad"/>'),
        trash: S('<path d="M4.5 6.6h15M9.2 6.6V4.4h5.6v2.2"/><path d="M6.6 6.6 7.5 20h9l.9-13.4"/><path d="M10.2 10v6M13.8 10v6"/>'),
        close: S('<path d="m6.5 6.5 11 11M17.5 6.5l-11 11"/>'),
        image: S('<rect x="3" y="4.5" width="18" height="15" rx="2.4"/><circle cx="8.4" cy="9.5" r="1.6"/><path d="m4.2 17 4.8-4.6 3.4 3 2.7-2.4 5 4"/>'),
        refresh: S('<path d="M20 11.5a8 8 0 1 0-2.2 6"/><path d="M20 5.6v5.9h-5.9"/>'),
        grid: S('<rect x="3.5" y="3.5" width="7" height="7" rx="1.7"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.7"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.7"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.7"/>'),
        list: S('<path d="M8.5 6.5h11M8.5 12h11M8.5 17.5h11"/><circle cx="4.7" cy="6.5" r="1" fill="currentColor" stroke="none"/><circle cx="4.7" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="4.7" cy="17.5" r="1" fill="currentColor" stroke="none"/>'),
        back: S('<path d="m14.5 5.5-6 6.5 6 6.5"/>'),
        forward: S('<path d="m9.5 5.5 6 6.5-6 6.5"/>'),
        chevron: S('<path d="m8.5 10 3.5 3.5 3.5-3.5"/>'),
        finder: S('<rect x="3" y="3.2" width="18" height="17.6" rx="3.6" fill="currentColor" fill-opacity=".07"/><path d="M9 3.2v17.6" stroke-opacity=".55"/><circle cx="6" cy="8" r=".9" fill="currentColor" stroke="none"/><circle cx="6" cy="12" r=".9" fill="currentColor" fill-opacity=".55" stroke="none"/><path d="M12.4 8h5M12.4 12h5M12.4 16h3" stroke-opacity=".75"/>'),
        folder: S('<path d="M3.2 6.6A2.2 2.2 0 0 1 5.4 4.4h3.5l1.9 2.2h7.8a2.2 2.2 0 0 1 2.2 2.2v8a2.2 2.2 0 0 1-2.2 2.2H5.4A2.2 2.2 0 0 1 3.2 16.8V6.6Z" fill="currentColor" fill-opacity=".07"/><path d="M3.2 9.2h17.6v7.6a2.2 2.2 0 0 1-2.2 2.2H5.4a2.2 2.2 0 0 1-2.2-2.2V9.2Z" fill="currentColor" fill-opacity=".045" stroke="none"/><path d="M3.2 6.6A2.2 2.2 0 0 1 5.4 4.4h3.5l1.9 2.2h7.8a2.2 2.2 0 0 1 2.2 2.2v8a2.2 2.2 0 0 1-2.2 2.2H5.4A2.2 2.2 0 0 1 3.2 16.8V6.6Z" fill="none" stroke="currentColor" stroke-width="1.05" stroke-opacity=".98"/><path d="M3.2 9.2h17.6" stroke-width="1.05" stroke-opacity=".78"/>'),
        history: S('<path d="M3.6 12a8.4 8.4 0 1 0 2.6-6.1L3.4 8.7"/><path d="M3.4 4.5v4.2h4.2"/><path d="M12 7.5V12l3.2 2"/>'),
        bookmarks: S('<path d="M6 3.8h12v16.4l-6-4.1-6 4.1V3.8Z"/><path d="M9.2 8.1h5.6" stroke-opacity=".5"/>'),
        dock: S('<rect x="2.5" y="9.5" width="19" height="10" rx="3.2"/><rect x="5.3" y="12.4" width="3" height="3" rx=".8" fill="currentColor" fill-opacity=".45" stroke="none"/><rect x="10.5" y="12.4" width="3" height="3" rx=".8" fill="currentColor" fill-opacity=".45" stroke="none"/><rect x="15.7" y="12.4" width="3" height="3" rx=".8" fill="currentColor" fill-opacity=".45" stroke="none"/>'),
        settings: S('<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h7M15 17h5"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="13" cy="17" r="2"/>'),
        external: S('<path d="M13.5 4.5H19.5V10.5"/><path d="M19.5 4.5 10.8 13.2"/><path d="M18 14.5v4a1.8 1.8 0 0 1-1.8 1.8H5.8A1.8 1.8 0 0 1 4 18.5V8.2a1.8 1.8 0 0 1 1.8-1.8h4"/>'),
        copy: S('<rect x="8" y="8" width="11.5" height="11.5" rx="2.2"/><path d="M16 8V6.2A2.2 2.2 0 0 0 13.8 4H6.2A2.2 2.2 0 0 0 4 6.2v7.6A2.2 2.2 0 0 0 6.2 16H8"/>'),
        clock: S('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.2V12l3.2 2"/>'),
        globe: S('<circle cx="12" cy="12" r="8.5"/><path d="M3.6 12h16.8M12 3.5c2.2 2.4 3.3 5.3 3.3 8.5S14.2 18.1 12 20.5c-2.2-2.4-3.3-5.3-3.3-8.5S9.8 5.9 12 3.5Z"/>'),
        app: S('<rect x="3.5" y="3.5" width="17" height="17" rx="4.2"/><circle cx="12" cy="12" r="3.4"/><path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2"/>'),
        eye: S('<path d="M2.6 12S6 6.6 12 6.6 21.4 12 21.4 12 18 17.4 12 17.4 2.6 12 2.6 12Z"/><circle cx="12" cy="12" r="2.5"/>'),
        more: S('<circle cx="5.5" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="18.5" cy="12" r="1.2" fill="currentColor" stroke="none"/>'),
        check: S('<path d="m5 12.5 4.5 4.5L19 7"/>'),
        plus: S('<path d="M12 5v14M5 12h14"/>'),
        arrowUpRight: S('<path d="M7 17 17 7M8 7h9v9"/>'),
        command: S('<path d="M9 6.5a2.5 2.5 0 1 0-2.5 2.5H9m0 0v6m0-6h6M9 17.5A2.5 2.5 0 1 1 6.5 15H9m6-8.5a2.5 2.5 0 1 1 2.5 2.5H15m0 0v6m0-6H9m6 6a2.5 2.5 0 1 0 2.5-2.5H15"/>'),
        stack: S('<rect x="4" y="4" width="12" height="12" rx="2.2"/><path d="M8 20h10a2 2 0 0 0 2-2V8"/>'),
        window: S('<rect x="3" y="4.5" width="18" height="15" rx="2.4"/><path d="M3 9h18"/><circle cx="6.2" cy="6.8" r=".8" fill="currentColor" stroke="none"/><circle cx="8.8" cy="6.8" r=".8" fill="currentColor" stroke="none"/>'),
        player: S('<path d="M9 17.5V5.8l10-2.3v11.7"/><circle cx="6.6" cy="17.6" r="2.4"/><circle cx="16.6" cy="15.3" r="2.4"/><path d="M9 9.3l10-2.3" stroke-opacity=".5"/>'),
        widgets: S('<rect x="3.2" y="3.2" width="7.4" height="7.4" rx="2"/><rect x="13.4" y="3.2" width="7.4" height="7.4" rx="2"/><rect x="3.2" y="13.4" width="7.4" height="7.4" rx="2"/><rect x="13.4" y="13.4" width="7.4" height="7.4" rx="2"/><path d="M6.9 6.9h.1M17.1 6.9h.1M6.9 17.1h.1M17.1 17.1h.1" stroke-width="2.4"/>'),
        spaces: S('<rect x="3" y="3.5" width="8" height="7" rx="1.7"/><rect x="13" y="3.5" width="8" height="7" rx="1.7"/><rect x="3" y="13.5" width="8" height="7" rx="1.7"/><rect x="13" y="13.5" width="8" height="7" rx="1.7"/><path d="M7 7h.1M17 7h.1M7 17h.1M17 17h.1" stroke-width="2.2"/>')
      };
    }
  });

  // js/player/links.js
  function toUrl(raw) {
    const text2 = String(raw || "").trim();
    if (!text2 || text2.length > 2048) return null;
    try {
      return new URL(/^[a-z][a-z0-9+.-]*:/i.test(text2) ? text2 : `https://${text2}`);
    } catch {
      return null;
    }
  }
  function parseStart(value) {
    if (!value) return 0;
    if (/^\d+$/.test(value)) return Number(value);
    const match = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/.exec(value);
    if (!match) return 0;
    return Number(match[1] || 0) * 3600 + Number(match[2] || 0) * 60 + Number(match[3] || 0);
  }
  function parseYouTube(url) {
    const host2 = url.hostname.replace(/^(www|m)\./, "");
    const music = host2 === "music.youtube.com";
    let video = "";
    if (host2 === "youtu.be") {
      video = url.pathname.split("/")[1] || "";
    } else if (["youtube.com", "music.youtube.com", "youtube-nocookie.com"].includes(host2)) {
      const parts = url.pathname.split("/").filter(Boolean);
      if (parts[0] === "watch") video = url.searchParams.get("v") || "";
      else if (["shorts", "embed", "live", "v"].includes(parts[0])) video = parts[1] || "";
      else if (parts[0] !== "playlist") return null;
    } else {
      return null;
    }
    const list = url.searchParams.get("list") || "";
    const cleanVideo = YT_ID.test(video) ? video : "";
    const cleanList = YT_LIST.test(list) ? list : "";
    if (!cleanVideo && !cleanList) return null;
    const start2 = parseStart(url.searchParams.get("t") || url.searchParams.get("start") || "");
    const canonical = new URL(music ? "https://music.youtube.com/" : "https://www.youtube.com/");
    if (cleanVideo) {
      canonical.pathname = "/watch";
      canonical.searchParams.set("v", cleanVideo);
      if (cleanList) canonical.searchParams.set("list", cleanList);
    } else {
      canonical.pathname = "/playlist";
      canonical.searchParams.set("list", cleanList);
    }
    return {
      source: "youtube",
      label: music ? PLAYER_SOURCES.ytmusic : PLAYER_SOURCES.youtube,
      kind: cleanList ? "playlist" : "video",
      id: cleanVideo,
      list: cleanList,
      start: start2,
      url: canonical.toString(),
      key: `yt:${cleanVideo || cleanList}`
    };
  }
  function parseSpotify(url) {
    let type = "";
    let id = "";
    if (url.protocol === "spotify:") {
      [type, id] = url.pathname.split(":");
    } else {
      if (url.hostname !== "open.spotify.com" && url.hostname !== "play.spotify.com") return null;
      const parts = url.pathname.split("/").filter(Boolean).filter((part) => !/^intl-[a-z]{2}/i.test(part));
      if (parts[0] === "embed") parts.shift();
      [type, id] = parts;
    }
    if (!SPOTIFY_TYPES.has(type) || !SPOTIFY_ID.test(id || "")) return null;
    return {
      source: "spotify",
      label: PLAYER_SOURCES.spotify,
      kind: ["track", "episode"].includes(type) ? "track" : "playlist",
      type,
      id,
      url: `https://open.spotify.com/${type}/${id}`,
      key: `sp:${type}:${id}`
    };
  }
  function parseSoundCloud(url) {
    const host2 = url.hostname.replace(/^(www|m)\./, "");
    if (host2 === "on.soundcloud.com") return { error: "shortlink" };
    if (host2 !== "soundcloud.com") return null;
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts.length < 2) return null;
    const reserved = /* @__PURE__ */ new Set(["discover", "search", "stream", "upload", "you", "charts", "pages", "settings", "messages", "notifications"]);
    if (reserved.has(parts[0])) return null;
    const isSet = parts[1] === "sets" && parts.length >= 3;
    const clean = `https://soundcloud.com/${parts.slice(0, isSet ? 3 : 2).map(encodeURIComponent).join("/")}`;
    return {
      source: "soundcloud",
      label: PLAYER_SOURCES.soundcloud,
      kind: isSet ? "playlist" : "track",
      url: clean,
      key: `sc:${clean.slice(23)}`
    };
  }
  function parseAudio(url) {
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (!AUDIO_EXT.test(url.pathname)) return null;
    const name = decodeURIComponent(url.pathname.split("/").pop() || "Audio").replace(AUDIO_EXT, "");
    return {
      source: "audio",
      label: PLAYER_SOURCES.audio,
      kind: "track",
      title: name.slice(0, 120),
      url: url.toString(),
      key: `au:${url.host}${url.pathname}`
    };
  }
  function parsePlayerLink(raw) {
    if (!String(raw || "").trim()) return { ok: false, error: "empty" };
    const url = toUrl(raw);
    if (!url) return { ok: false, error: "unsupported" };
    const link = parseYouTube(url) || parseSpotify(url) || parseSoundCloud(url) || parseAudio(url);
    if (!link) return { ok: false, error: "unsupported" };
    if (link.error) return { ok: false, error: link.error };
    return { ok: true, link };
  }
  function embedUrl(link, { origin = "", autoplay = false, startAt = 0 } = {}) {
    if (link.source === "youtube") {
      const query = new URLSearchParams({
        enablejsapi: "1",
        playsinline: "1",
        rel: "0",
        controls: "0",
        iv_load_policy: "3",
        autoplay: autoplay ? "1" : "0"
      });
      if (origin) query.set("origin", origin);
      if (link.list) query.set("list", link.list);
      const start2 = Math.floor((startAt || 0) / 1e3) || link.start || 0;
      if (start2 && link.id) query.set("start", String(start2));
      return `${EMBED_ORIGINS.youtube}/embed/${link.id || "videoseries"}?${query}`;
    }
    if (link.source === "spotify") {
      return `${EMBED_ORIGINS.spotify}/embed/${link.type}/${link.id}?utm_source=generator&theme=0`;
    }
    if (link.source === "soundcloud") {
      const query = new URLSearchParams({
        url: link.url,
        auto_play: autoplay ? "true" : "false",
        visual: "false",
        show_artwork: "false",
        hide_related: "true",
        show_comments: "false",
        show_user: "true",
        show_reposts: "false",
        show_teaser: "false",
        single_active: "false"
      });
      return `${EMBED_ORIGINS.soundcloud}/player/?${query}`;
    }
    return link.url;
  }
  function trackKeyFor(state) {
    const key = String(state?.key || "");
    if (!key) return "";
    if (state.kind !== "playlist") return key;
    const track = String(state.trackId || state.title || "").slice(0, 80);
    return track ? `${key}#${track}` : key;
  }
  var PLAYER_SOURCES, EMBED_ORIGINS, YT_ID, YT_LIST, SPOTIFY_ID, SPOTIFY_TYPES, AUDIO_EXT;
  var init_links = __esm({
    "js/player/links.js"() {
      PLAYER_SOURCES = Object.freeze({
        youtube: "YouTube",
        ytmusic: "YouTube Music",
        spotify: "Spotify",
        soundcloud: "SoundCloud",
        audio: "Audio"
      });
      EMBED_ORIGINS = Object.freeze({
        youtube: "https://www.youtube-nocookie.com",
        spotify: "https://open.spotify.com",
        soundcloud: "https://w.soundcloud.com"
      });
      YT_ID = /^[\w-]{11}$/;
      YT_LIST = /^[\w-]{10,64}$/;
      SPOTIFY_ID = /^[A-Za-z0-9]{22}$/;
      SPOTIFY_TYPES = /* @__PURE__ */ new Set(["track", "album", "playlist", "artist", "episode", "show"]);
      AUDIO_EXT = /\.(mp3|m4a|aac|ogg|oga|opus|wav|flac|webm)$/i;
    }
  });

  // js/player/engine.js
  function finite(value) {
    return typeof value === "number" && Number.isFinite(value) && value >= 0;
  }
  function text(value) {
    return typeof value === "string" && value ? value.slice(0, 200) : "";
  }
  function createPlayerHost(container, emit, options = {}) {
    const origin = options.origin || globalThis.location?.origin || "";
    let engine = null;
    let state = blankState();
    function blankState() {
      return {
        url: "",
        source: "",
        label: "",
        kind: "",
        key: "",
        status: "idle",
        position: 0,
        duration: 0,
        title: "",
        artist: "",
        trackId: "",
        index: -1,
        count: 0,
        caps: { volume: false, seek: false, skip: false, loop: false },
        error: "",
        preview: false,
        volume: 70,
        loop: false
      };
    }
    function update(patch, force = false) {
      const before = state;
      state = { ...state, ...patch };
      if (patch.position !== void 0) state.positionAt = patch.positionAt || Date.now();
      else if (before.status !== "playing" || !before.positionAt) state.positionAt = Date.now();
      const important = force || before.status !== state.status || before.title !== state.title || before.trackId !== state.trackId || before.artist !== state.artist || before.error !== state.error || before.index !== state.index || before.preview !== state.preview || Math.abs((before.duration || 0) - (state.duration || 0)) > 1500 || Math.abs((before.position || 0) - (state.position || 0)) > 4e3;
      emit?.({ ...state }, important);
    }
    function destroy() {
      engine?.destroy();
      engine = null;
      container.textContent = "";
    }
    function load(rawUrl, opts = {}) {
      const parsed = parsePlayerLink(rawUrl);
      if (!parsed.ok) {
        update({ error: parsed.error }, true);
        return { ok: false, error: parsed.error };
      }
      destroy();
      const link = parsed.link;
      const volume = Math.round(Math.min(100, Math.max(0, Number(opts.volume ?? state.volume ?? 70))));
      const loop = !!(opts.loop ?? state.loop);
      state = {
        ...blankState(),
        url: link.url,
        source: link.source,
        label: link.label,
        kind: link.kind,
        key: link.key,
        title: link.title || "",
        caps: { ...CAPS[link.source] },
        status: "loading",
        volume,
        loop
      };
      const ctx = {
        link,
        origin,
        container,
        volume,
        loop,
        autoplay: opts.autoplay !== false,
        startAt: Math.max(0, Number(opts.startAt) || 0),
        update,
        get state() {
          return state;
        }
      };
      if (link.source === "youtube") engine = youtubeEngine(ctx);
      else if (link.source === "soundcloud") engine = soundcloudEngine(ctx);
      else if (link.source === "spotify") engine = spotifyEngine(ctx);
      else engine = audioEngine(ctx);
      update({}, true);
      return { ok: true };
    }
    function command(cmd, payload = {}) {
      if (cmd === "load") return load(payload.url, payload);
      if (cmd === "stop") {
        destroy();
        state = { ...blankState(), volume: state.volume, loop: state.loop };
        update({}, true);
        return { ok: true };
      }
      if (cmd === "volume") {
        const volume = Math.round(Math.min(100, Math.max(0, Number(payload.value) || 0)));
        state.volume = volume;
        engine?.volume(volume);
        update({ volume }, true);
        return { ok: true };
      }
      if (cmd === "loop") {
        state.loop = !!payload.value;
        engine?.loop(state.loop);
        update({ loop: state.loop }, true);
        return { ok: true };
      }
      if (!engine) return { ok: false, error: "empty" };
      if (cmd === "play") engine.play();
      else if (cmd === "pause") engine.pause();
      else if (cmd === "toggle") state.status === "playing" || state.status === "buffering" ? engine.pause() : engine.play();
      else if (cmd === "next") engine.next();
      else if (cmd === "prev") engine.prev();
      else if (cmd === "seek") engine.seek(Math.max(0, Number(payload.ms) || 0));
      else return { ok: false, error: "unknown" };
      return { ok: true };
    }
    return {
      command,
      getState: () => ({ ...state, positionAt: state.positionAt || Date.now() }),
      hasTrack: () => !!engine,
      destroy
    };
  }
  function makeFrame(ctx, src) {
    const frame = document.createElement("iframe");
    frame.allow = "autoplay; encrypted-media";
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.title = "Hush Player";
    frame.width = "480";
    frame.height = "270";
    frame.src = src;
    frame._hushLoaded = false;
    frame.addEventListener("load", () => {
      frame._hushLoaded = true;
    });
    ctx.container.append(frame);
    return frame;
  }
  function sender(frame, embedOrigin) {
    return (message) => {
      if (!frame._hushLoaded || !frame.contentWindow) return;
      try {
        frame.contentWindow.postMessage(message, embedOrigin);
      } catch {
      }
    };
  }
  function listen(frame, embedOrigin, onMessage) {
    const handler = (event) => {
      if (event.source !== frame.contentWindow || event.origin !== embedOrigin) return;
      onMessage(event.data);
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }
  function watchAutoplay(ctx, isPlaying, retry, mutedStart) {
    let seconds = 0;
    const timer = setInterval(() => {
      if (isPlaying()) {
        clearInterval(timer);
        return;
      }
      seconds += 1;
      if (mutedStart && seconds === AUTOPLAY_MUTED_AT) mutedStart();
      else if (AUTOPLAY_RETRIES.includes(seconds)) retry();
      if (seconds >= AUTOPLAY_GIVE_UP && !(ctx.state.status === "buffering" && seconds < 30)) {
        clearInterval(timer);
        if (!isPlaying() && ctx.state.status !== "error") ctx.update({ status: "paused", error: "autoplay" }, true);
      }
    }, 1e3);
    return () => clearInterval(timer);
  }
  function youtubeEngine(ctx) {
    const embedOrigin = EMBED_ORIGINS.youtube;
    const frame = makeFrame(ctx, embedUrl(ctx.link, { origin: ctx.origin, autoplay: ctx.autoplay, startAt: ctx.startAt }));
    const isList = !!ctx.link.list;
    let heard = false;
    let wantPlay = ctx.autoplay;
    let skipTimer = 0;
    let stopAutoplay = () => {
    };
    let mutedStart = false;
    let muted = null;
    let soundCheck = 0;
    const send2 = sender(frame, embedOrigin);
    const post = (func, args = []) => send2(JSON.stringify({ event: "command", func, args, id: 1, channel: "widget" }));
    const startMuted = () => {
      mutedStart = true;
      post("mute");
      post("playVideo");
    };
    const soundOn = () => {
      if (!mutedStart) return;
      mutedStart = false;
      post("unMute");
      post("setVolume", [ctx.volume]);
      clearTimeout(soundCheck);
      soundCheck = setTimeout(() => {
        if (muted === true || !["playing", "buffering"].includes(ctx.state.status)) {
          post("pauseVideo");
          ctx.update({ status: "paused", error: "autoplay" }, true);
        }
      }, 2500);
    };
    const hello = () => send2(JSON.stringify({ event: "listening", id: 1, channel: "widget" }));
    let helloTimer = 0;
    frame.addEventListener("load", () => {
      heard = false;
      let tries = 0;
      clearInterval(helloTimer);
      helloTimer = setInterval(() => {
        if (heard || ++tries > 60) {
          clearInterval(helloTimer);
          return;
        }
        hello();
      }, 250);
    });
    function settle() {
      heard = true;
      post("unMute");
      post("setVolume", [ctx.volume]);
      if (isList) post("setLoop", [ctx.state.loop]);
      if (wantPlay) {
        post("playVideo");
        stopAutoplay = watchAutoplay(ctx, () => ctx.state.status === "playing", () => post("playVideo"), startMuted);
      }
    }
    const unlisten = listen(frame, embedOrigin, (raw) => {
      if (typeof raw !== "string" || raw.length > 2e5) return;
      let msg;
      try {
        msg = JSON.parse(raw);
      } catch {
        return;
      }
      if (!heard && (msg.event === "initialDelivery" || msg.event === "infoDelivery" || msg.event === "onReady")) settle();
      if (msg.event === "onError") {
        const code = Number(msg.info);
        ctx.update({ status: "error", error: YT_EMBED_BLOCKED.has(code) ? "embed" : "gone" });
        clearTimeout(skipTimer);
        if (isList) skipTimer = setTimeout(() => post("nextVideo"), 3e3);
        return;
      }
      if (msg.event !== "infoDelivery" && msg.event !== "initialDelivery") return;
      const info = msg.info && typeof msg.info === "object" ? msg.info : {};
      const patch = {};
      if (finite(info.currentTime)) {
        patch.position = Math.round(info.currentTime * 1e3);
        const sampled = Number(info.currentTimeLastUpdated_) * 1e3;
        if (finite(sampled) && sampled > 0 && Math.abs(Date.now() - sampled) < 2e3) patch.positionAt = Math.round(sampled);
      }
      if (finite(info.duration) && info.duration > 0) patch.duration = Math.round(info.duration * 1e3);
      if (typeof info.muted === "boolean") muted = info.muted;
      if (typeof info.playerState === "number" && YT_STATES[info.playerState]) {
        patch.status = YT_STATES[info.playerState];
        if (patch.status === "playing") {
          patch.error = "";
          stopAutoplay();
          soundOn();
        }
      }
      const data = info.videoData && typeof info.videoData === "object" ? info.videoData : null;
      if (data) {
        if (text(data.title)) patch.title = text(data.title);
        if (text(data.author)) patch.artist = text(data.author);
        if (typeof data.video_id === "string" && /^[\w-]{6,20}$/.test(data.video_id)) patch.trackId = data.video_id;
      }
      if (Array.isArray(info.playlist)) patch.count = info.playlist.length;
      if (typeof info.playlistIndex === "number") patch.index = info.playlistIndex;
      if (patch.status === "ended" && ctx.state.loop && !isList) {
        post("seekTo", [0, true]);
        post("playVideo");
        patch.status = "buffering";
      }
      if (Object.keys(patch).length) ctx.update(patch);
    });
    return {
      play() {
        wantPlay = true;
        if (muted) post("unMute");
        post("playVideo");
        if (ctx.state.error === "autoplay") {
          stopAutoplay();
          stopAutoplay = watchAutoplay(ctx, () => ctx.state.status === "playing", () => post("playVideo"), startMuted);
        }
      },
      pause() {
        wantPlay = false;
        mutedStart = false;
        stopAutoplay();
        clearTimeout(soundCheck);
        post("pauseVideo");
      },
      next() {
        if (isList) post("nextVideo");
        else post("seekTo", [(ctx.state.position + 3e4) / 1e3, true]);
      },
      prev() {
        if (isList && ctx.state.position < 3e3) post("previousVideo");
        else post("seekTo", [0, true]);
      },
      seek(ms) {
        post("seekTo", [ms / 1e3, true]);
        ctx.update({ position: ms });
      },
      volume(v) {
        ctx.volume = v;
        post("setVolume", [v]);
      },
      loop(on) {
        if (isList) post("setLoop", [on]);
      },
      destroy() {
        clearInterval(helloTimer);
        clearTimeout(skipTimer);
        clearTimeout(soundCheck);
        stopAutoplay();
        unlisten();
        frame.remove();
      }
    };
  }
  function soundcloudEngine(ctx) {
    const embedOrigin = EMBED_ORIGINS.soundcloud;
    const frame = makeFrame(ctx, embedUrl(ctx.link, { autoplay: ctx.autoplay }));
    const isSet = ctx.link.kind === "playlist";
    let wantPlay = ctx.autoplay;
    let ready = false;
    let finishTimer = 0;
    let stopAutoplay = () => {
    };
    const send2 = sender(frame, embedOrigin);
    const post = (method, value) => send2(JSON.stringify(value === void 0 ? { method } : { method, value }));
    frame.addEventListener("load", () => {
      post("addEventListener", "ready");
    });
    function settle() {
      if (ready) return;
      ready = true;
      ["playProgress", "play", "pause", "finish", "error"].forEach((name) => post("addEventListener", name));
      post("setVolume", ctx.volume);
      post("getCurrentSound");
      if (wantPlay) {
        post("play");
        if (ctx.startAt > 1e3) setTimeout(() => post("seekTo", ctx.startAt), 600);
        stopAutoplay = watchAutoplay(ctx, () => ctx.state.status === "playing", () => post("play"));
      } else {
        ctx.update({ status: "paused" });
      }
    }
    const unlisten = listen(frame, embedOrigin, (raw) => {
      if (typeof raw !== "string" || raw.length > 2e5) return;
      let msg;
      try {
        msg = JSON.parse(raw);
      } catch {
        return;
      }
      const value = msg.value && typeof msg.value === "object" ? msg.value : {};
      if (msg.method === "ready") {
        settle();
        return;
      }
      if (msg.method === "playProgress") {
        if (finite(value.currentPosition)) ctx.update({ position: Math.round(value.currentPosition), status: "playing" });
        return;
      }
      if (msg.method === "play") {
        stopAutoplay();
        ctx.update({ status: "playing", error: "" });
        post("getCurrentSound");
        post("getCurrentSoundIndex");
        if (isSet) post("getSounds");
        return;
      }
      if (msg.method === "pause") {
        ctx.update({ status: "paused" });
        return;
      }
      if (msg.method === "error") {
        ctx.update({ status: "error", error: "gone" });
        return;
      }
      if (msg.method === "finish") {
        clearTimeout(finishTimer);
        finishTimer = setTimeout(() => {
          if (ctx.state.status === "playing") return;
          if (ctx.state.loop) {
            if (isSet) post("skip", 0);
            else post("seekTo", 0);
            post("play");
          } else {
            ctx.update({ status: "ended" });
          }
        }, 1200);
        return;
      }
      if (msg.method === "getCurrentSound") {
        const user = value.user && typeof value.user === "object" ? value.user : {};
        const patch = {};
        if (text(value.title)) patch.title = text(value.title);
        if (text(user.username)) patch.artist = text(user.username);
        if (finite(value.duration) && value.duration > 0) patch.duration = Math.round(value.duration);
        if (finite(value.id)) patch.trackId = String(value.id);
        ctx.update(patch);
        return;
      }
      if (msg.method === "getCurrentSoundIndex" && finite(msg.value)) ctx.update({ index: msg.value });
      if (msg.method === "getSounds" && Array.isArray(msg.value)) ctx.update({ count: msg.value.length });
    });
    return {
      play() {
        wantPlay = true;
        post("play");
      },
      pause() {
        wantPlay = false;
        stopAutoplay();
        post("pause");
      },
      next() {
        post("next");
      },
      prev() {
        if (ctx.state.position > 3e3 || !isSet) post("seekTo", 0);
        else post("prev");
      },
      seek(ms) {
        post("seekTo", ms);
        ctx.update({ position: ms });
      },
      volume(v) {
        ctx.volume = v;
        post("setVolume", v);
      },
      loop() {
      },
      destroy() {
        clearTimeout(finishTimer);
        stopAutoplay();
        unlisten();
        frame.remove();
      }
    };
  }
  function spotifyEngine(ctx) {
    const embedOrigin = EMBED_ORIGINS.spotify;
    const frame = makeFrame(ctx, embedUrl(ctx.link));
    let wantPlay = ctx.autoplay;
    let started = false;
    let lastPosition = 0;
    let wasPlaying = false;
    let stopAutoplay = () => {
    };
    const post = sender(frame, embedOrigin);
    const unlisten = listen(frame, embedOrigin, (msg) => {
      if (!msg || typeof msg !== "object") return;
      if (msg.type === "ready") {
        post({ command: "load_complete_ack" });
        if (wantPlay) {
          post({ command: "play" });
          started = true;
          if (ctx.startAt > 1e3) setTimeout(() => post({ command: "seek", timestamp: Math.round(ctx.startAt / 1e3) }), 700);
          stopAutoplay = watchAutoplay(ctx, () => ctx.state.status === "playing", () => post({ command: "play" }));
        } else {
          ctx.update({ status: "paused" });
        }
        return;
      }
      if (msg.type === "error") {
        ctx.update({ status: "error", error: "gone" });
        return;
      }
      if (msg.type !== "playback_update" || !msg.payload || typeof msg.payload !== "object") return;
      const p = msg.payload;
      const patch = {};
      if (finite(p.duration) && p.duration > 0) patch.duration = Math.round(p.duration);
      if (finite(p.position)) patch.position = Math.round(p.position);
      const paused = p.isPaused === true;
      patch.status = paused ? "paused" : p.isBuffering === true ? "buffering" : "playing";
      if (patch.status === "playing") {
        patch.error = "";
        stopAutoplay();
      }
      const duration = patch.duration || ctx.state.duration;
      if (duration) patch.preview = duration >= 29e3 && duration <= 31e3;
      const position = patch.position ?? lastPosition;
      const reachedEnd = wasPlaying && paused && duration > 0 && lastPosition >= duration - 2500 && (position <= 1e3 || position >= duration - 1e3);
      if (reachedEnd) {
        if (ctx.state.loop) {
          post({ command: "seek", timestamp: 0 });
          post({ command: "play" });
          patch.status = "buffering";
        } else {
          patch.status = "ended";
        }
      }
      wasPlaying = patch.status === "playing" || patch.status === "buffering";
      lastPosition = position;
      ctx.update(patch);
    });
    return {
      play() {
        wantPlay = true;
        post({ command: started ? "resume" : "play" });
        started = true;
      },
      pause() {
        wantPlay = false;
        stopAutoplay();
        post({ command: "pause" });
      },
      next() {
      },
      prev() {
        post({ command: "seek", timestamp: 0 });
      },
      seek(ms) {
        post({ command: "seek", timestamp: Math.round(ms / 1e3) });
        ctx.update({ position: ms });
      },
      volume() {
      },
      loop() {
      },
      destroy() {
        stopAutoplay();
        unlisten();
        frame.remove();
      }
    };
  }
  function audioEngine(ctx) {
    const audio = document.createElement("audio");
    audio.preload = "auto";
    audio.src = ctx.link.url;
    audio.volume = ctx.volume / 100;
    audio.loop = ctx.state.loop;
    ctx.container.append(audio);
    const report = () => ctx.update({
      position: Math.round((audio.currentTime || 0) * 1e3),
      duration: Number.isFinite(audio.duration) ? Math.round(audio.duration * 1e3) : 0
    });
    audio.addEventListener("loadedmetadata", () => {
      if (ctx.startAt > 1e3) audio.currentTime = ctx.startAt / 1e3;
      report();
    });
    audio.addEventListener("playing", () => ctx.update({ status: "playing", error: "" }));
    audio.addEventListener("waiting", () => ctx.update({ status: "buffering" }));
    audio.addEventListener("pause", () => {
      if (!audio.ended) ctx.update({ status: "paused" });
    });
    audio.addEventListener("ended", () => ctx.update({ status: "ended" }));
    audio.addEventListener("error", () => ctx.update({ status: "error", error: "gone" }));
    audio.addEventListener("timeupdate", report);
    let retryTimer = 0;
    const tryPlay = (attempt = 0) => {
      clearTimeout(retryTimer);
      const started = audio.play();
      started?.catch?.((error) => {
        if (!audio.paused) return;
        if (attempt < 3) {
          retryTimer = setTimeout(() => tryPlay(attempt + 1), 1500 * (attempt + 1));
          return;
        }
        ctx.update({ status: "paused", error: error?.name === "NotAllowedError" ? "autoplay" : "" }, true);
      });
    };
    if (ctx.autoplay) tryPlay();
    else ctx.update({ status: "paused" });
    return {
      play: () => tryPlay(),
      pause() {
        clearTimeout(retryTimer);
        audio.pause();
      },
      next() {
      },
      prev() {
        audio.currentTime = 0;
      },
      seek(ms) {
        audio.currentTime = ms / 1e3;
        report();
      },
      volume(v) {
        audio.volume = v / 100;
      },
      loop(on) {
        audio.loop = on;
      },
      destroy() {
        clearTimeout(retryTimer);
        audio.pause();
        audio.removeAttribute("src");
        audio.load?.();
        audio.remove();
      }
    };
  }
  var CAPS, YT_STATES, YT_EMBED_BLOCKED, AUTOPLAY_RETRIES, AUTOPLAY_MUTED_AT, AUTOPLAY_GIVE_UP;
  var init_engine = __esm({
    "js/player/engine.js"() {
      init_links();
      CAPS = Object.freeze({
        youtube: { volume: true, seek: true, skip: true, loop: true },
        soundcloud: { volume: true, seek: true, skip: true, loop: true },
        spotify: { volume: false, seek: true, skip: false, loop: true },
        audio: { volume: true, seek: true, skip: false, loop: true }
      });
      YT_STATES = { [-1]: "loading", 0: "ended", 1: "playing", 2: "paused", 3: "buffering", 5: "paused" };
      YT_EMBED_BLOCKED = /* @__PURE__ */ new Set([101, 150, 153]);
      AUTOPLAY_RETRIES = [2, 4, 10, 13];
      AUTOPLAY_MUTED_AT = 7;
      AUTOPLAY_GIVE_UP = 16;
    }
  });

  // js/player/palette.js
  function rgbToHsl(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    if (max === min) return [0, 0, l];
    const d = max - min;
    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    let h;
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    return [h * 60, s, l];
  }
  function hueDistance(a, b) {
    const d = Math.abs(a - b) % 360;
    return d > 180 ? 360 - d : d;
  }
  function paletteFromPixels(data) {
    const buckets = Array.from({ length: 36 }, () => ({ weight: 0, h: 0, hx: 0, hy: 0, s: 0, l: 0 }));
    let total = 0;
    let greyLight = 0;
    let greyCount = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 128) continue;
      const [h, s, l] = rgbToHsl(data[i], data[i + 1], data[i + 2]);
      total += 1;
      if (s < 0.18 || l < 0.08 || l > 0.94) {
        greyLight += l;
        greyCount += 1;
        continue;
      }
      const weight = s * (1 - Math.abs(l - 0.52) * 1.4);
      if (weight <= 0) continue;
      const bucket = buckets[Math.floor(h / 10) % 36];
      bucket.weight += weight;
      bucket.hx += Math.cos(h * Math.PI / 180) * weight;
      bucket.hy += Math.sin(h * Math.PI / 180) * weight;
      bucket.s += s * weight;
      bucket.l += l * weight;
    }
    if (!total) return null;
    const scored = buckets.map((bucket, index) => {
      const prev = buckets[(index + 35) % 36];
      const next = buckets[(index + 1) % 36];
      return { index, score: bucket.weight + (prev.weight + next.weight) * 0.5, bucket };
    }).filter((entry) => entry.bucket.weight > 0).sort((a, b) => b.score - a.score);
    const picked = [];
    for (const entry of scored) {
      const { bucket } = entry;
      const h = (Math.atan2(bucket.hy, bucket.hx) * 180 / Math.PI + 360) % 360;
      if (picked.some((color) => hueDistance(color.h, h) < 28)) continue;
      if (picked.length && entry.score < picked[0].score * 0.12) break;
      picked.push({ h, s: bucket.s / bucket.weight, l: bucket.l / bucket.weight, score: entry.score });
      if (picked.length === 3) break;
    }
    const vividShare = scored.reduce((sum, entry) => sum + entry.bucket.weight, 0) / total;
    if (!picked.length || vividShare < 0.04) {
      const hue2 = picked[0]?.h ?? 220;
      const light = greyCount ? greyLight / greyCount : 0.5;
      return [
        { h: hue2, s: 0.12, l: Math.min(0.82, Math.max(0.62, light + 0.2)) },
        { h: hue2 + 20, s: 0.18, l: 0.7 },
        { h: hue2 - 20, s: 0.1, l: 0.78 }
      ].map(normalise);
    }
    while (picked.length < 3) {
      const base = picked[picked.length - 1];
      picked.push({ h: base.h + (picked.length === 1 ? 32 : -32), s: base.s * 0.85, l: base.l });
    }
    return picked.map(normalise);
  }
  function normalise(color) {
    return {
      h: Math.round((color.h % 360 + 360) % 360),
      s: Math.round(Math.min(0.92, Math.max(color.s < 0.2 ? color.s : 0.55, color.s)) * 100) / 100,
      l: Math.round(Math.min(0.74, Math.max(0.56, color.l)) * 100) / 100
    };
  }
  function paletteFromImage(image, makeCanvas) {
    const canvas = makeCanvas(SIZE, SIZE);
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const w = image.width || image.naturalWidth || SIZE;
    const h = image.height || image.naturalHeight || SIZE;
    const crop = w / h > 1.2 ? 0 : 0.125;
    ctx.drawImage(image, 0, h * crop, w, h * (1 - crop * 2), 0, 0, SIZE, SIZE);
    return paletteFromPixels(ctx.getImageData(0, 0, SIZE, SIZE).data);
  }
  var SIZE;
  var init_palette = __esm({
    "js/player/palette.js"() {
      SIZE = 40;
    }
  });

  // js/player/bpm.js
  var init_bpm = __esm({
    "js/player/bpm.js"() {
    }
  });

  // js/player/beats.js
  function unpackBeats(text2) {
    if (typeof text2 !== "string" || !text2) return [];
    const out = [];
    let sum = 0;
    for (const part of text2.split(".")) {
      const n = parseInt(part, 36);
      if (!Number.isFinite(n)) return [];
      sum += n;
      out.push(sum);
    }
    return out;
  }
  var BEATS_KEY;
  var init_beats = __esm({
    "js/player/beats.js"() {
      init_bpm();
      BEATS_KEY = "hush-player:beats";
    }
  });

  // js/player/client.js
  function extensionClient() {
    let config = { ...DEFAULT_CONFIG };
    let live = null;
    let beats = {};
    const listeners = /* @__PURE__ */ new Set();
    const notify = () => listeners.forEach((fn) => fn(snapshot2()));
    const snapshot2 = () => ({ config, live, beats });
    const alive2 = () => {
      try {
        return !!chromeApi2.runtime?.id;
      } catch {
        return false;
      }
    };
    const ready = (async () => {
      if (!alive2()) throw new Error("context");
      return Promise.all([
        chromeApi2.storage.local.get([PLAYER_CONFIG_KEY, BEATS_KEY]),
        chromeApi2.storage.session.get(PLAYER_LIVE_KEY)
      ]);
    })().then(([local, session]) => {
      config = { ...DEFAULT_CONFIG, ...local[PLAYER_CONFIG_KEY] || {} };
      beats = local[BEATS_KEY] || {};
      live = session[PLAYER_LIVE_KEY] || null;
      notify();
    }).catch(() => {
    });
    const onStorage = (changes, area) => {
      if (!alive2()) {
        try {
          chromeApi2.storage.onChanged.removeListener(onStorage);
        } catch {
        }
        return;
      }
      if (area === "local" && changes[PLAYER_CONFIG_KEY]) {
        config = { ...DEFAULT_CONFIG, ...changes[PLAYER_CONFIG_KEY].newValue || {} };
        notify();
      }
      if (area === "local" && changes[BEATS_KEY]) {
        beats = changes[BEATS_KEY].newValue || {};
        notify();
      }
      if (area === "session" && changes[PLAYER_LIVE_KEY]) {
        live = changes[PLAYER_LIVE_KEY].newValue || null;
        notify();
      }
    };
    try {
      chromeApi2.storage.onChanged.addListener(onStorage);
    } catch {
    }
    return {
      available: true,
      ready,
      snapshot: snapshot2,
      subscribe(fn) {
        listeners.add(fn);
        return () => listeners.delete(fn);
      },
      async send(cmd, payload = {}) {
        if (cmd === "load") {
          const parsed = parsePlayerLink(payload.url);
          if (!parsed.ok) return { ok: false, error: parsed.error };
        }
        if (!alive2()) return { ok: false, error: "context" };
        try {
          return await chromeApi2.runtime.sendMessage({ type: "hush-player:cmd", cmd, payload }) || { ok: false };
        } catch (error) {
          return { ok: false, error: String(error?.message || error) };
        }
      }
    };
  }
  function pageClient() {
    let config = { ...DEFAULT_CONFIG };
    let live = null;
    const listeners = /* @__PURE__ */ new Set();
    const notify = () => listeners.forEach((fn) => fn(snapshot2()));
    const snapshot2 = () => ({ config, live });
    try {
      config = { ...DEFAULT_CONFIG, ...JSON.parse(localStorage.getItem(PLAYER_CONFIG_KEY) || "{}") };
    } catch {
    }
    const saveConfig = (patch) => {
      config = { ...config, ...patch };
      try {
        localStorage.setItem(PLAYER_CONFIG_KEY, JSON.stringify(config));
      } catch {
      }
    };
    let host2 = null;
    let paletteUrl = "";
    const pagePalette = () => {
      const thumb = playerView(snapshot2()).thumbnail;
      if (!thumb || thumb === paletteUrl) return;
      paletteUrl = thumb;
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        try {
          const palette = paletteFromImage(img, (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h }));
          if (palette && paletteUrl === thumb) {
            live = { ...live || {}, palette, paletteFor: thumb };
            notify();
          }
        } catch {
        }
      };
      img.src = thumb;
    };
    const ensureHost = () => {
      if (host2) return host2;
      const box = document.createElement("div");
      box.className = "hush-player-host";
      box.setAttribute("aria-hidden", "true");
      document.body.append(box);
      host2 = createPlayerHost(box, (state) => {
        live = { ...live || {}, ...state, playing: state.status === "playing" || state.status === "buffering" };
        pagePalette();
        if (state.url && ["paused", "ended"].includes(state.status)) saveConfig({ position: state.status === "ended" ? 0 : state.position });
        notify();
      });
      return host2;
    };
    return {
      available: true,
      ready: Promise.resolve(),
      snapshot: snapshot2,
      subscribe(fn) {
        listeners.add(fn);
        return () => listeners.delete(fn);
      },
      async send(cmd, payload = {}) {
        if (cmd === "load") {
          const parsed = parsePlayerLink(payload.url);
          if (!parsed.ok) return { ok: false, error: parsed.error };
          saveConfig({ url: parsed.link.url, position: 0, meta: null });
          live = null;
          const result2 = ensureHost().command("load", { url: parsed.link.url, autoplay: true, volume: config.volume, loop: config.loop });
          notify();
          return result2;
        }
        if (cmd === "play" && (!host2 || !host2.hasTrack())) {
          if (!config.url) return { ok: false, error: "empty" };
          return ensureHost().command("load", { url: config.url, autoplay: true, startAt: config.position, volume: config.volume, loop: config.loop });
        }
        if (cmd === "toggle") return this.send(live?.playing ? "pause" : "play");
        if (cmd === "volume") saveConfig({ volume: Math.round(Number(payload.value) || 0) });
        if (cmd === "loop") saveConfig({ loop: !!payload.value });
        if (cmd === "tempo") {
          const tempo = { ...config.tempo || {} };
          tempo[payload.key] = { bpm: payload.bpm, at: payload.at, source: "tap" };
          saveConfig({ tempo });
          notify();
          return { ok: true };
        }
        if (cmd === "clear") {
          host2?.command("stop");
          saveConfig({ url: "", position: 0, meta: null });
          live = null;
          notify();
          return { ok: true };
        }
        if (cmd === "stop") {
          host2?.command("stop");
          if (live) live = { ...live, status: "idle", playing: false };
          notify();
          return { ok: true };
        }
        if (cmd === "meta") return { ok: true };
        if (cmd === "autotempo") {
          saveConfig({ autoTempo: payload.value !== false });
          notify();
          return { ok: true };
        }
        if (!host2) {
          notify();
          return { ok: cmd === "volume" || cmd === "loop" };
        }
        const result = host2.command(cmd, payload);
        notify();
        return result;
      }
    };
  }
  function createPlayerClient() {
    return HAS_EXTENSION ? extensionClient() : pageClient();
  }
  function gridFor(entry, key) {
    if (!entry?.beats) return null;
    const cached = gridCache.get(key);
    if (cached && cached.packed === entry.beats) return cached.grid;
    const list = unpackBeats(entry.beats);
    if (list.length < 16) return null;
    const grid = Object.freeze({
      beats: list,
      bpm: Number(entry.bpm) || 0,
      intensity: Number(entry.intensity) || 0.85,
      busy: !!entry.busy,
      length: Number(entry.length) || 0
    });
    gridCache.set(key, { packed: entry.beats, grid });
    if (gridCache.size > 6) gridCache.delete(gridCache.keys().next().value);
    return grid;
  }
  function playerView(snapshot2) {
    const { config = DEFAULT_CONFIG, live = null, beats = {} } = snapshot2 || {};
    const url = live?.url || config.url || "";
    const parsed = url ? parsePlayerLink(url) : null;
    const link = parsed?.ok ? parsed.link : null;
    const meta = config.meta && config.meta.url === url ? config.meta : null;
    const sameLive = live?.url === url;
    const trackKey = link ? trackKeyFor({ key: link.key, kind: link.kind, trackId: sameLive ? live.trackId : "", title: sameLive ? live.title : "" }) : "";
    const tempoEntry = (config.tempo?.[trackKey]?.bpm ? config.tempo[trackKey] : null) || (config.tempo?.[link?.key]?.bpm ? config.tempo[link.key] : null);
    const thumbnail = live?.thumbnail || meta?.thumbnail || youtubeThumb(link);
    const status = live?.url === url ? live.status || "idle" : url ? "idle" : "empty";
    const playing = status === "playing" || status === "buffering";
    const now = Date.now();
    let position = live?.url === url ? Number(live.position) || 0 : Number(config.position) || 0;
    if (playing && live?.positionAt) position += now - live.positionAt;
    const duration = live?.url === url ? Number(live.duration) || 0 : 0;
    if (duration) position = Math.min(position, duration);
    return {
      url,
      link,
      key: link?.key || "",
      source: link?.source || "",
      label: link?.label || "",
      title: live?.title || live?.metaTitle || meta?.title || link?.title || "",
      artist: live?.artist || live?.metaArtist || meta?.artist || "",
      thumbnail,
      palette: sameLive && Array.isArray(live.palette) && live.paletteFor === thumbnail ? live.palette : null,
      trackKey,
      status,
      playing,
      position,
      duration,
      index: live?.index ?? -1,
      count: live?.count ?? 0,
      caps: live?.caps || defaultCaps(link?.source),
      error: live?.url === url ? live.error || "" : "",
      preview: !!live?.preview,
      volume: Number.isFinite(Number(config.volume)) ? Number(config.volume) : 70,
      loop: !!config.loop,
      tempo: link ? tempoEntry : null,
      grid: link && config.autoTempo !== false ? gridFor(beats?.[trackKey], trackKey) : null,
      autoTempo: config.autoTempo !== false
    };
  }
  function youtubeThumb(link) {
    if (link?.source !== "youtube" || !/^[\w-]{6,20}$/.test(link.id || "")) return "";
    return `https://i.ytimg.com/vi/${link.id}/hqdefault.jpg`;
  }
  function defaultCaps(source) {
    if (source === "spotify") return { volume: false, seek: true, skip: false, loop: true };
    if (source === "audio") return { volume: true, seek: true, skip: false, loop: true };
    if (source) return { volume: true, seek: true, skip: true, loop: true };
    return { volume: true, seek: false, skip: false, loop: true };
  }
  var PLAYER_CONFIG_KEY, PLAYER_LIVE_KEY, chromeApi2, HAS_EXTENSION, DEFAULT_CONFIG, gridCache;
  var init_client = __esm({
    "js/player/client.js"() {
      init_engine();
      init_links();
      init_palette();
      init_beats();
      PLAYER_CONFIG_KEY = "hush-player:v1";
      PLAYER_LIVE_KEY = "hush-player:live";
      chromeApi2 = globalThis.chrome;
      HAS_EXTENSION = !!(chromeApi2?.runtime?.id && chromeApi2?.storage?.session && chromeApi2?.storage?.local);
      DEFAULT_CONFIG = Object.freeze({ url: "", loop: false, volume: 70, position: 0, tempo: {}, meta: null, autoTempo: true });
      gridCache = /* @__PURE__ */ new Map();
    }
  });

  // js/player/tempo.js
  function createTapTempo({ maxGap = 2e3, minTaps = 3 } = {}) {
    let taps = [];
    return {
      // Returns { bpm, at } once enough taps are in, else null.
      tap(now = performance.now(), wall = Date.now()) {
        if (taps.length && now - taps[taps.length - 1].now > maxGap) taps = [];
        taps.push({ now, wall });
        if (taps.length > 8) taps.shift();
        if (taps.length < minTaps) return null;
        const intervals = [];
        for (let i = 1; i < taps.length; i += 1) intervals.push(taps[i].now - taps[i - 1].now);
        intervals.sort((a, b) => a - b);
        const median = intervals[Math.floor(intervals.length / 2)];
        const bpm = Math.round(Math.min(200, Math.max(40, 6e4 / median)));
        return { bpm, at: wall };
      },
      count: () => taps.length,
      reset() {
        taps = [];
      }
    };
  }
  var init_tempo = __esm({
    "js/player/tempo.js"() {
    }
  });

  // js/player/recent.js
  function clampRecentLimit(value) {
    const n = Math.round(Number(value));
    return Number.isFinite(n) ? Math.min(RECENT_MAX, Math.max(RECENT_MIN, n)) : RECENT_DEFAULT;
  }
  function cleanEntry(entry) {
    const url = cleanUrl(entry?.url);
    if (!url) return null;
    return {
      url,
      title: String(entry.title || "").slice(0, 140),
      artist: String(entry.artist || "").slice(0, 100),
      thumb: cleanUrl(entry.thumb),
      at: Number.isFinite(Number(entry.at)) ? Number(entry.at) : 0
    };
  }
  function sanitizeRecent(raw) {
    const limit = clampRecentLimit(raw?.limit ?? RECENT_DEFAULT);
    const seen = /* @__PURE__ */ new Set();
    const items = [];
    for (const entry of Array.isArray(raw?.items) ? raw.items : []) {
      const clean = cleanEntry(entry);
      if (!clean || seen.has(clean.url)) continue;
      seen.add(clean.url);
      items.push(clean);
      if (items.length >= limit) break;
    }
    return { limit, items };
  }
  function pushRecent(store, entry, now = Date.now()) {
    const current2 = sanitizeRecent(store);
    const clean = cleanEntry({ ...entry, at: now });
    if (!clean) return current2;
    const old = current2.items.find((item) => item.url === clean.url);
    const merged = {
      ...clean,
      title: clean.title || old?.title || "",
      artist: clean.artist || old?.artist || "",
      thumb: clean.thumb || old?.thumb || ""
    };
    const items = [merged, ...current2.items.filter((item) => item.url !== clean.url)].slice(0, current2.limit);
    return { limit: current2.limit, items };
  }
  function createRecentStore() {
    const ext2 = (() => {
      try {
        return !!(chromeApi3?.runtime?.id && chromeApi3.storage?.local);
      } catch {
        return false;
      }
    })();
    const alive2 = () => {
      try {
        return !!chromeApi3.runtime?.id;
      } catch {
        return false;
      }
    };
    let current2 = sanitizeRecent(null);
    const listeners = /* @__PURE__ */ new Set();
    const notify = () => listeners.forEach((fn) => {
      try {
        fn(current2);
      } catch {
      }
    });
    const ready = (async () => {
      try {
        if (ext2) {
          const stored = await chromeApi3.storage.local.get(RECENT_KEY);
          current2 = sanitizeRecent(stored[RECENT_KEY]);
        } else {
          current2 = sanitizeRecent(JSON.parse(localStorage.getItem(RECENT_KEY) || "null"));
        }
      } catch {
      }
      notify();
    })();
    if (ext2) {
      const onChanged = (changes, area) => {
        if (!alive2()) {
          try {
            chromeApi3.storage.onChanged.removeListener(onChanged);
          } catch {
          }
          return;
        }
        if (area !== "local" || !changes[RECENT_KEY]) return;
        current2 = sanitizeRecent(changes[RECENT_KEY].newValue);
        notify();
      };
      try {
        chromeApi3.storage.onChanged.addListener(onChanged);
      } catch {
      }
    } else {
      try {
        window.addEventListener("storage", (event) => {
          if (event.key !== RECENT_KEY) return;
          try {
            current2 = sanitizeRecent(JSON.parse(event.newValue || "null"));
          } catch {
          }
          notify();
        });
      } catch {
      }
    }
    async function write(next) {
      current2 = sanitizeRecent(next);
      notify();
      try {
        if (ext2) {
          if (alive2()) await chromeApi3.storage.local.set({ [RECENT_KEY]: current2 });
        } else {
          localStorage.setItem(RECENT_KEY, JSON.stringify(current2));
        }
      } catch {
      }
    }
    return {
      ready,
      /** True when this page itself has to record what plays (no extension). */
      recordsHere: !ext2,
      get: () => current2,
      subscribe(fn) {
        listeners.add(fn);
        return () => listeners.delete(fn);
      },
      setLimit(limit) {
        const value = clampRecentLimit(limit);
        return write({ limit: value, items: current2.items.slice(0, value) });
      },
      record(entry) {
        const next = pushRecent(current2, entry);
        if (next.items[0] && current2.items[0] && JSON.stringify({ ...next.items[0], at: 0 }) === JSON.stringify({ ...current2.items[0], at: 0 })) return Promise.resolve();
        return write(next);
      },
      remove(url) {
        return write({ ...current2, items: current2.items.filter((item) => item.url !== url) });
      },
      clear() {
        return write({ ...current2, items: [] });
      }
    };
  }
  var RECENT_KEY, RECENT_MAX, RECENT_MIN, RECENT_DEFAULT, chromeApi3, cleanUrl;
  var init_recent = __esm({
    "js/player/recent.js"() {
      RECENT_KEY = "hush-player:recent";
      RECENT_MAX = 40;
      RECENT_MIN = 3;
      RECENT_DEFAULT = 10;
      chromeApi3 = globalThis.chrome;
      cleanUrl = (value) => {
        try {
          const url = new URL(String(value || ""));
          return /^https?:$/.test(url.protocol) ? url.href.slice(0, 2e3) : "";
        } catch {
          return "";
        }
      };
    }
  });

  // js/player/recent-strip.js
  function hue(text2) {
    let h = 0;
    for (let i = 0; i < text2.length; i += 1) h = (h * 31 + text2.charCodeAt(i)) % 360;
    return h;
  }
  function createRecentStrip(options) {
    const t2 = options.t || ((s) => s);
    const root = document.createElement("div");
    root.className = `rs rs--${options.size || "md"}`;
    root.innerHTML = `
    ${options.heading ? '<div class="rs-head"><span class="rs-heading"></span><span class="rs-count"></span></div>' : ""}
    <div class="rs-row">
      <button type="button" class="rs-nav" data-rs="prev">${ICON_PREV}</button>
      <div class="rs-viewport"><div class="rs-track"></div></div>
      <button type="button" class="rs-nav" data-rs="next">${ICON_NEXT}</button>
    </div>`;
    const track = root.querySelector(".rs-track");
    const prev = root.querySelector('[data-rs="prev"]');
    const next = root.querySelector('[data-rs="next"]');
    const heading = root.querySelector(".rs-heading");
    const count = root.querySelector(".rs-count");
    let items = [];
    let page = 0;
    let signature = "";
    const pages = () => Math.max(1, Math.ceil(items.length / RECENT_PER_PAGE));
    function place() {
      page = Math.min(Math.max(0, page), pages() - 1);
      track.style.setProperty("--rs-page", String(page));
      prev.disabled = page <= 0;
      next.disabled = page >= pages() - 1;
      root.classList.toggle("is-single", pages() <= 1);
      if (count) count.textContent = pages() > 1 ? `${page + 1} / ${pages()}` : "";
      Array.from(track.children).forEach((tile2, index) => {
        const visible = Math.floor(index / RECENT_PER_PAGE) === page;
        tile2.tabIndex = visible ? 0 : -1;
        tile2.setAttribute("aria-hidden", visible ? "false" : "true");
      });
    }
    function tile(entry) {
      const node = document.createElement("button");
      node.type = "button";
      node.className = "rs-tile";
      node.dataset.rsUrl = entry.url;
      const art = document.createElement("span");
      art.className = "rs-art";
      art.style.setProperty("--rs-hue", String(hue(entry.title || entry.url)));
      art.innerHTML = `<span class="rs-art-icon">${ICON_NOTE}</span><span class="rs-play">${ICON_PLAY}</span>`;
      if (entry.thumb) {
        const img = document.createElement("img");
        img.alt = "";
        img.referrerPolicy = "no-referrer";
        img.loading = "lazy";
        img.decoding = "async";
        img.src = entry.thumb;
        img.onerror = () => img.remove();
        art.prepend(img);
      }
      const title = document.createElement("span");
      title.className = "rs-title";
      title.textContent = entry.title || entry.url.replace(/^https?:\/\/(www\.)?/, "");
      const artist = document.createElement("span");
      artist.className = "rs-artist";
      artist.textContent = entry.artist || "";
      node.append(art, title, artist);
      const label = [entry.title, entry.artist].filter(Boolean).join(" – ") || entry.url;
      node.title = `${t2("Abspielen")}: ${label}`;
      node.setAttribute("aria-label", node.title);
      return node;
    }
    function relabel() {
      if (heading) heading.textContent = t2("Zuletzt gespielt");
      prev.title = t2("Vorherige");
      next.title = t2("Nächste");
      prev.setAttribute("aria-label", prev.title);
      next.setAttribute("aria-label", next.title);
      root.setAttribute("role", "group");
      root.setAttribute("aria-label", t2("Zuletzt gespielt"));
    }
    root.addEventListener("click", (event) => {
      const nav = event.target.closest("[data-rs]");
      if (nav) {
        event.stopPropagation();
        page += nav.dataset.rs === "next" ? 1 : -1;
        place();
        return;
      }
      const target = event.target.closest(".rs-tile");
      if (target) {
        event.stopPropagation();
        options.onPlay?.(target.dataset.rsUrl);
      }
    });
    let wheelLock = 0;
    root.addEventListener("wheel", (event) => {
      const dx = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.shiftKey ? event.deltaY : 0;
      if (!dx || pages() <= 1) return;
      event.preventDefault();
      const now = performance.now();
      if (now < wheelLock || Math.abs(dx) < 8) return;
      wheelLock = now + 380;
      page += dx > 0 ? 1 : -1;
      place();
    }, { passive: false });
    relabel();
    return {
      element: root,
      /** @param {Array<{url,title,artist,thumb}>} list */
      update(list) {
        const next2 = Array.isArray(list) ? list : [];
        const sig = JSON.stringify(next2.map((e) => [e.url, e.title, e.artist, e.thumb]));
        if (sig === signature) return;
        const keepFirst = items[page * RECENT_PER_PAGE]?.url;
        signature = sig;
        items = next2;
        track.replaceChildren(...items.map(tile));
        const index = keepFirst ? items.findIndex((e) => e.url === keepFirst) : -1;
        page = index >= 0 ? Math.floor(index / RECENT_PER_PAGE) : 0;
        place();
      },
      count: () => items.length,
      relocalize() {
        relabel();
        signature = "";
        this.update(items);
      },
      reset() {
        page = 0;
        place();
      }
    };
  }
  var S2, ICON_PREV, ICON_NEXT, ICON_NOTE, ICON_PLAY, RECENT_PER_PAGE;
  var init_recent_strip = __esm({
    "js/player/recent-strip.js"() {
      S2 = (body) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
      ICON_PREV = S2('<path d="m14.5 6-6 6 6 6"/>');
      ICON_NEXT = S2('<path d="m9.5 6 6 6-6 6"/>');
      ICON_NOTE = S2('<path d="M9 17.5V5.8l10-2.3v11.7"/><circle cx="6.6" cy="17.6" r="2.4"/><circle cx="16.6" cy="15.3" r="2.4"/>');
      ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.6v12.8a.8.8 0 0 0 1.2.7l10.2-6.4a.8.8 0 0 0 0-1.4L9.2 4.9A.8.8 0 0 0 8 5.6Z" fill="currentColor"/></svg>';
      RECENT_PER_PAGE = 3;
    }
  });

  // js/player/panel.js
  function formatTime(ms) {
    const total = Math.max(0, Math.floor((Number(ms) || 0) / 1e3));
    const h = Math.floor(total / 3600);
    const m = Math.floor(total % 3600 / 60);
    const s = String(total % 60).padStart(2, "0");
    return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
  }
  function button(className, icon, label) {
    const node = document.createElement("button");
    node.type = "button";
    node.className = className;
    node.innerHTML = PLAYER_ICONS[icon];
    node.dataset.label = label;
    return node;
  }
  function createPlayerPanel(options) {
    const { mount: mount2, client: client2, effects = null, fx: fx2 = null } = options;
    const t2 = options.t || ((s) => s);
    const tapper = createTapTempo();
    let open = false;
    let view = playerView(client2.snapshot());
    let ticker = 0;
    let seeking = false;
    let hint = "";
    let hintTimer = 0;
    let lastVolume = view.volume || 70;
    let pendingTempo = null;
    const root = document.createElement("div");
    root.className = "hush-player glass";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-hidden", "true");
    root.innerHTML = `
    <div class="hush-player__now">
      <div class="hush-player__art">
        <img class="hush-player__thumb" alt="" referrerpolicy="no-referrer" hidden>
        <span class="hush-player__art-icon">${PLAYER_ICONS.note}</span>
        <span class="hush-player__eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
      </div>
      <div class="hush-player__meta">
        <strong class="hush-player__title"></strong>
        <small class="hush-player__sub"></small>
      </div>
    </div>
    <div class="hush-player__progress">
      <input class="hush-player__seek" type="range" min="0" max="1000" step="1" value="0">
      <div class="hush-player__times"><span data-role="elapsed">0:00</span><span data-role="total">0:00</span></div>
    </div>
    <div class="hush-player__controls">
      <div class="hush-player__transport"></div>
      <div class="hush-player__volume">
        <input class="hush-player__volume-range" type="range" min="0" max="100" step="1">
      </div>
    </div>
    <div class="hush-player__recent" hidden></div>
    <form class="hush-player__form" autocomplete="off">
      <input class="hush-player__input" type="text" inputmode="url" spellcheck="false">
      <button class="hush-player__submit" type="submit"></button>
    </form>
    <div class="hush-player__effects" hidden>
      <div class="hush-player__effects-row" role="radiogroup"></div>
      <button class="hush-player__tempo" type="button"></button>
    </div>
    <div class="hush-player__fx" hidden>
      <label class="hush-player__fx-row">
        <span class="hush-player__fx-label" data-text="Empfindlichkeit"></span>
        <input class="hush-player__fx-range" data-fx="sensitivity" type="range" min="25" max="250" step="5">
        <output class="hush-player__fx-value" data-fx-out="sensitivity"></output>
      </label>
      <div class="hush-player__fx-row">
        <span class="hush-player__fx-label" data-text="Auf anderen Websites"></span>
        <button class="hush-player__switch" type="button" role="switch" data-fx="overlay"><i></i></button>
      </div>
      <label class="hush-player__fx-row" data-fx-row="opacity">
        <span class="hush-player__fx-label" data-text="Deckkraft dort"></span>
        <input class="hush-player__fx-range" data-fx="overlayOpacity" type="range" min="10" max="90" step="5">
        <output class="hush-player__fx-value" data-fx-out="overlayOpacity"></output>
      </label>
    </div>
    <p class="hush-player__hint" aria-live="polite"></p>`;
    const $ = (selector) => root.querySelector(selector);
    const refs2 = {
      thumb: $(".hush-player__thumb"),
      title: $(".hush-player__title"),
      sub: $(".hush-player__sub"),
      seek: $(".hush-player__seek"),
      elapsed: $('[data-role="elapsed"]'),
      total: $('[data-role="total"]'),
      transport: $(".hush-player__transport"),
      volumeWrap: $(".hush-player__volume"),
      volume: $(".hush-player__volume-range"),
      form: $(".hush-player__form"),
      input: $(".hush-player__input"),
      submit: $(".hush-player__submit"),
      effects: $(".hush-player__effects"),
      effectsRow: $(".hush-player__effects-row"),
      tempo: $(".hush-player__tempo"),
      hint: $(".hush-player__hint"),
      fx: $(".hush-player__fx"),
      sensitivity: $('[data-fx="sensitivity"]'),
      sensitivityOut: $('[data-fx-out="sensitivity"]'),
      overlay: $('[data-fx="overlay"]'),
      opacityRow: $('[data-fx-row="opacity"]'),
      opacity: $('[data-fx="overlayOpacity"]'),
      opacityOut: $('[data-fx-out="overlayOpacity"]')
    };
    function syncFx() {
      if (!fx2) return;
      const value = fx2.get();
      const active = root.getRootNode().activeElement;
      if (active !== refs2.sensitivity) refs2.sensitivity.value = String(Math.round(value.sensitivity * 100));
      if (active !== refs2.opacity) refs2.opacity.value = String(Math.round(value.overlayOpacity * 100));
      refs2.sensitivityOut.textContent = `${Math.round(Number(refs2.sensitivity.value))} %`;
      refs2.opacityOut.textContent = `${Math.round(Number(refs2.opacity.value))} %`;
      refs2.overlay.setAttribute("aria-checked", value.overlay ? "true" : "false");
      refs2.overlay.classList.toggle("is-on", value.overlay);
      refs2.opacityRow.classList.toggle("is-disabled", !value.overlay);
      refs2.opacity.disabled = !value.overlay;
    }
    if (fx2) {
      refs2.fx.hidden = false;
      refs2.sensitivity.addEventListener("input", () => {
        refs2.sensitivityOut.textContent = `${refs2.sensitivity.value} %`;
        fx2.set({ sensitivity: Number(refs2.sensitivity.value) / 100 });
      });
      refs2.opacity.addEventListener("input", () => {
        refs2.opacityOut.textContent = `${refs2.opacity.value} %`;
        fx2.set({ overlayOpacity: Number(refs2.opacity.value) / 100 });
      });
      refs2.overlay.addEventListener("click", () => {
        fx2.set({ overlay: !fx2.get().overlay }).then(syncFx);
        syncFx();
      });
      fx2.subscribe(syncFx);
      fx2.ready?.then?.(syncFx);
    }
    const recentStore = options.recent || createRecentStore();
    const recentWrap = root.querySelector(".hush-player__recent");
    const recentStrip = createRecentStrip({
      size: "xs",
      heading: true,
      t: t2,
      onPlay: (url) => {
        send2("load", { url });
      }
    });
    recentWrap.append(recentStrip.element);
    function renderRecent() {
      const list = (recentStore.get().items || []).filter((entry) => entry.url !== view.url);
      recentStrip.update(list);
      recentWrap.hidden = !list.length;
    }
    const unsubscribeRecent = recentStore.subscribe(() => {
      renderRecent();
      if (open) place();
    });
    const loopBtn = button("hush-player__btn hush-player__btn--loop", "loop", "Wiederholen");
    const prevBtn = button("hush-player__btn", "prev", "Zurück");
    const playBtn = button("hush-player__btn hush-player__btn--play", "play", "Abspielen");
    const nextBtn = button("hush-player__btn", "next", "Weiter");
    const ejectBtn = button("hush-player__btn hush-player__btn--eject", "eject", "Entfernen");
    refs2.transport.append(loopBtn, prevBtn, playBtn, nextBtn, ejectBtn);
    const muteBtn = button("hush-player__btn hush-player__btn--mute", "volume", "Ton aus");
    refs2.volumeWrap.prepend(muteBtn);
    const effectButtons = [];
    if (effects) {
      refs2.effects.hidden = false;
      effects.modes.forEach((mode) => {
        const node = document.createElement("button");
        node.type = "button";
        node.className = "hush-player__effect";
        node.dataset.effect = mode.id;
        node.dataset.label = mode.label;
        node.setAttribute("role", "radio");
        node.addEventListener("click", () => {
          effects.set(mode.id);
          syncEffects();
        });
        refs2.effectsRow.append(node);
        effectButtons.push(node);
      });
    }
    function flash(text2, ms = 6e3) {
      hint = text2 ? t2(text2) : "";
      clearTimeout(hintTimer);
      if (hint && ms) hintTimer = setTimeout(() => {
        hint = "";
        render2();
      }, ms);
      render2();
    }
    async function send2(cmd, payload) {
      const result = await client2.send(cmd, payload);
      if (result && result.ok === false && ERROR_TEXT[result.error]) flash(ERROR_TEXT[result.error]);
      return result;
    }
    refs2.form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const url = refs2.input.value.trim();
      if (!url) {
        flash(ERROR_TEXT.empty);
        refs2.input.focus();
        return;
      }
      refs2.submit.disabled = true;
      const result = await send2("load", { url });
      refs2.submit.disabled = false;
      if (result?.ok !== false) {
        refs2.input.value = "";
        flash("");
      }
    });
    playBtn.addEventListener("click", () => send2(view.playing ? "pause" : "play"));
    prevBtn.addEventListener("click", () => send2("prev"));
    nextBtn.addEventListener("click", () => send2("next"));
    loopBtn.addEventListener("click", () => send2("loop", { value: !view.loop }));
    ejectBtn.addEventListener("click", () => send2("clear"));
    refs2.volume.addEventListener("input", () => {
      const value = Number(refs2.volume.value);
      if (value > 0) lastVolume = value;
      send2("volume", { value });
    });
    muteBtn.addEventListener("click", () => {
      if (view.volume > 0) {
        lastVolume = view.volume;
        send2("volume", { value: 0 });
      } else {
        send2("volume", { value: lastVolume || 70 });
      }
    });
    refs2.seek.addEventListener("input", () => {
      seeking = true;
      const ms = Number(refs2.seek.value) / 1e3 * (view.duration || 0);
      refs2.elapsed.textContent = formatTime(ms);
    });
    refs2.seek.addEventListener("change", () => {
      const ms = Number(refs2.seek.value) / 1e3 * (view.duration || 0);
      seeking = false;
      send2("seek", { ms });
    });
    let tapTimer = 0;
    let lastTapAt = 0;
    refs2.tempo.addEventListener("click", () => {
      const key = view.trackKey || view.key;
      if (!key) return;
      lastTapAt = Math.round(playerView(client2.snapshot()).position);
      const result = tapper.tap();
      if (result) {
        pendingTempo = { key, bpm: result.bpm, at: lastTapAt };
        send2("tempo", { key, bpm: result.bpm, at: lastTapAt });
      }
      clearTimeout(tapTimer);
      tapTimer = setTimeout(() => {
        const count = tapper.count();
        tapper.reset();
        const bpm = currentBpm();
        if (count > 0 && count < 3 && bpm) {
          pendingTempo = { key, bpm, at: lastTapAt };
          send2("tempo", { key, bpm, at: lastTapAt });
          flash("Takt angeglichen.", 2500);
        }
        renderTempo();
      }, 2100);
      renderTempo();
    });
    function onKey(event) {
      if (!open) return;
      if (event.key === "Escape") {
        event.stopPropagation();
        close();
      }
    }
    function shadowHost() {
      const node = root.getRootNode();
      return typeof ShadowRoot !== "undefined" && node instanceof ShadowRoot ? node : null;
    }
    function onPointerDown(event) {
      if (!open) return;
      const path = event.composedPath?.() || [];
      if (path.includes(root)) return;
      const shadow2 = shadowHost();
      if (shadow2 && event.currentTarget !== shadow2 && path.includes(shadow2.host)) return;
      if (options.isToggle?.(path)) return;
      close();
    }
    function syncEffects() {
      if (!effects) return;
      const active = effects.get();
      effectButtons.forEach((node) => {
        const on = node.dataset.effect === active;
        node.classList.toggle("is-active", on);
        node.setAttribute("aria-checked", on ? "true" : "false");
      });
    }
    function currentBpm() {
      if (pendingTempo && pendingTempo.key === (view.trackKey || view.key)) return pendingTempo.bpm;
      if (view.grid?.bpm && view.tempo?.source !== "tap") return view.grid.bpm;
      return view.tempo?.bpm || view.grid?.bpm || 0;
    }
    function renderTempo() {
      if (!effects) return;
      const taps = tapper.count();
      const bpm = currentBpm();
      refs2.tempo.disabled = !view.key;
      let label;
      if (taps > 0 && taps < 3) label = t2(bpm ? "Tippen …" : "Weiter tippen …");
      else if (bpm) label = `${Math.round(bpm)} BPM`;
      else label = t2("Takt tippen");
      refs2.tempo.innerHTML = `${PLAYER_ICONS.tap}<span></span>`;
      refs2.tempo.querySelector("span").textContent = label;
      const onGrid = !!view.grid && !(view.tempo?.source === "tap" && pendingTempo == null && view.tempo.bpm && view.grid.bpm && ![1, 2, 0.5].some((k) => Math.abs(view.tempo.bpm / (view.grid.bpm * k) - 1) < 0.04));
      refs2.tempo.classList.toggle("is-grid", onGrid);
      refs2.tempo.classList.toggle("is-auto", !onGrid && !!bpm && view.tempo?.source === "auto" && !pendingTempo);
      refs2.tempo.classList.toggle("is-missing", !bpm);
      refs2.tempo.title = onGrid ? t2("Tempo dieser Aufnahme – nur zur Anzeige, die Effekte folgen dem echten Klang") : t2(bpm ? "Mehrmals im Takt tippen, um das Tempo neu zu messen – nur zur Anzeige" : "Im Takt tippen, um das Tempo zu messen");
      refs2.tempo.setAttribute("aria-label", refs2.tempo.title);
    }
    function relabel() {
      root.setAttribute("aria-label", t2("Player"));
      [loopBtn, prevBtn, playBtn, nextBtn, ejectBtn, muteBtn, ...effectButtons].forEach((node) => {
        node.title = t2(node.dataset.label);
        if (node.classList.contains("hush-player__effect")) node.textContent = t2(node.dataset.label);
        else node.setAttribute("aria-label", t2(node.dataset.label));
      });
      refs2.input.placeholder = t2("Link von YouTube, Spotify, SoundCloud …");
      refs2.input.setAttribute("aria-label", t2("Musik-Link"));
      refs2.submit.textContent = t2("Abspielen");
      refs2.seek.setAttribute("aria-label", t2("Position"));
      refs2.volume.setAttribute("aria-label", t2("Lautstärke"));
      refs2.effectsRow.setAttribute("aria-label", t2("Visuelle Effekte"));
      root.querySelectorAll("[data-text]").forEach((node) => {
        node.textContent = t2(node.dataset.text);
      });
      refs2.sensitivity.setAttribute("aria-label", t2("Empfindlichkeit"));
      refs2.sensitivity.title = t2("Wie stark die Effekte auf die Musik reagieren – höher macht leise Musik sichtbarer");
      refs2.overlay.setAttribute("aria-label", t2("Effekt auf anderen Websites zeigen"));
      refs2.overlay.title = t2("Durchsichtig über jeder Website – Klicks gehen hindurch");
      refs2.opacity.setAttribute("aria-label", t2("Deckkraft auf anderen Websites"));
    }
    function render2() {
      view = playerView(client2.snapshot());
      const has = !!view.url;
      root.classList.toggle("is-playing", view.playing);
      root.classList.toggle("is-empty", !has);
      refs2.title.textContent = has ? view.title || view.label || t2("Wird geladen …") : t2("Nichts ausgewählt");
      const parts = [];
      if (has) {
        if (view.artist) parts.push(view.artist);
        parts.push(view.label);
        if (view.count > 1 && view.index >= 0) parts.push(`${view.index + 1}/${view.count}`);
      }
      refs2.sub.textContent = has ? parts.join(" · ") : t2("Füge unten einen Link ein");
      if (view.thumbnail && refs2.thumb.getAttribute("src") !== view.thumbnail) {
        refs2.thumb.hidden = true;
        refs2.thumb.onload = () => {
          refs2.thumb.hidden = false;
        };
        refs2.thumb.onerror = () => {
          refs2.thumb.hidden = true;
        };
        refs2.thumb.src = view.thumbnail;
      } else if (!view.thumbnail) {
        refs2.thumb.hidden = true;
        refs2.thumb.removeAttribute("src");
      }
      playBtn.innerHTML = PLAYER_ICONS[view.playing ? "pause" : "play"];
      playBtn.dataset.label = view.playing ? "Pause" : "Abspielen";
      playBtn.title = t2(playBtn.dataset.label);
      playBtn.setAttribute("aria-label", playBtn.title);
      playBtn.disabled = !has;
      const caps = view.caps || {};
      prevBtn.disabled = !has || !caps.seek;
      nextBtn.disabled = !has || !caps.skip;
      ejectBtn.disabled = !has;
      loopBtn.classList.toggle("is-active", view.loop);
      loopBtn.setAttribute("aria-pressed", view.loop ? "true" : "false");
      const volumeLocked = has && caps.volume === false;
      refs2.volume.disabled = volumeLocked;
      muteBtn.disabled = volumeLocked;
      if (root.getRootNode().activeElement !== refs2.volume) refs2.volume.value = String(view.volume);
      muteBtn.innerHTML = PLAYER_ICONS[view.volume > 0 ? "volume" : "mute"];
      refs2.volumeWrap.title = volumeLocked ? t2("Spotify erlaubt keine Lautstärkeregelung im eingebetteten Player.") : "";
      renderProgress();
      renderTempo();
      syncEffects();
      syncFx();
      renderRecent();
      let message = hint;
      if (!message && view.error && ERROR_TEXT[view.error]) message = t2(ERROR_TEXT[view.error]);
      if (!message && view.preview) message = t2("Spotify spielt nur 30-Sekunden-Vorschauen. Melde dich im Browser bei Spotify an.");
      refs2.hint.textContent = message;
      refs2.hint.hidden = !message;
    }
    function renderProgress() {
      if (seeking) return;
      view = playerView(client2.snapshot());
      const duration = view.duration || 0;
      refs2.seek.disabled = !duration || !view.caps?.seek;
      refs2.seek.value = String(duration ? Math.round(view.position / duration * 1e3) : 0);
      refs2.seek.style.setProperty("--progress", `${duration ? view.position / duration * 100 : 0}%`);
      refs2.elapsed.textContent = formatTime(view.position);
      refs2.total.textContent = duration ? formatTime(duration) : "–:––";
    }
    function place() {
      const rect = options.anchor?.();
      const side = options.side?.() || "bottom";
      const width = root.offsetWidth || 340;
      const height = root.offsetHeight || 300;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      let left;
      let top;
      if (!rect) {
        left = (vw - width) / 2;
        top = vh - height - 110;
      } else if (side === "top") {
        left = rect.left + rect.width / 2 - width / 2;
        top = rect.bottom + 14;
      } else if (side === "left") {
        left = rect.right + 14;
        top = rect.top + rect.height / 2 - height / 2;
      } else if (side === "right") {
        left = rect.left - width - 14;
        top = rect.top + rect.height / 2 - height / 2;
      } else {
        left = rect.left + rect.width / 2 - width / 2;
        top = rect.top - height - 14;
      }
      root.style.left = `${Math.round(Math.min(Math.max(10, left), vw - width - 10))}px`;
      root.style.top = `${Math.round(Math.min(Math.max(10, top), vh - height - 10))}px`;
      root.dataset.side = side;
    }
    function show() {
      if (open) {
        place();
        return;
      }
      open = true;
      render2();
      root.classList.remove("is-leaving");
      root.classList.add("is-open");
      root.setAttribute("aria-hidden", "false");
      place();
      requestAnimationFrame(place);
      clearInterval(ticker);
      ticker = setInterval(() => {
        if (view.playing) renderProgress();
      }, 500);
      document.addEventListener("keydown", onKey, true);
      document.addEventListener("pointerdown", onPointerDown, true);
      shadowHost()?.addEventListener("pointerdown", onPointerDown, true);
      if (!view.url) setTimeout(() => refs2.input.focus(), 60);
      if (view.url && !view.thumbnail) client2.send("meta").catch?.(() => {
      });
    }
    function close() {
      if (!open) return;
      open = false;
      clearInterval(ticker);
      tapper.reset();
      root.classList.add("is-leaving");
      root.classList.remove("is-open");
      root.setAttribute("aria-hidden", "true");
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("pointerdown", onPointerDown, true);
      shadowHost()?.removeEventListener("pointerdown", onPointerDown, true);
      setTimeout(() => {
        if (!open) root.classList.remove("is-leaving");
      }, 260);
      options.onClose?.();
    }
    const unsubscribe = client2.subscribe(() => {
      if (pendingTempo && view.tempo?.bpm === pendingTempo.bpm && view.tempo?.at === pendingTempo.at) pendingTempo = null;
      if (open) render2();
      options.onChange?.(playerView(client2.snapshot()));
    });
    mount2.append(root);
    relabel();
    render2();
    return {
      element: root,
      open: show,
      close,
      toggle() {
        if (open) close();
        else show();
      },
      isOpen: () => open,
      reposition() {
        if (open) place();
      },
      relocalize() {
        relabel();
        recentStrip.relocalize();
        render2();
      },
      refresh() {
        if (open) render2();
        syncEffects();
      },
      destroy() {
        close();
        unsubscribe();
        unsubscribeRecent();
        root.remove();
      }
    };
  }
  var S3, PLAYER_ICONS, ERROR_TEXT;
  var init_panel = __esm({
    "js/player/panel.js"() {
      init_client();
      init_tempo();
      init_recent();
      init_recent_strip();
      S3 = (body) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
      PLAYER_ICONS = Object.freeze({
        note: S3('<path d="M9 17.5V5.8l10-2.3v11.7"/><circle cx="6.6" cy="17.6" r="2.4"/><circle cx="16.6" cy="15.3" r="2.4"/><path d="M9 9.3l10-2.3" stroke-opacity=".5"/>'),
        play: S3('<path d="M8 5.6v12.8a.8.8 0 0 0 1.2.7l10.2-6.4a.8.8 0 0 0 0-1.4L9.2 4.9A.8.8 0 0 0 8 5.6Z" fill="currentColor" stroke="none"/>'),
        pause: S3('<rect x="6.8" y="5" width="3.6" height="14" rx="1.1" fill="currentColor" stroke="none"/><rect x="13.6" y="5" width="3.6" height="14" rx="1.1" fill="currentColor" stroke="none"/>'),
        prev: S3('<path d="M6.5 5.5v13"/><path d="M18 6.2v11.6a.7.7 0 0 1-1.1.6L9 12.6a.7.7 0 0 1 0-1.2l7.9-5.8a.7.7 0 0 1 1.1.6Z" fill="currentColor" stroke="none"/>'),
        next: S3('<path d="M17.5 5.5v13"/><path d="M6 6.2v11.6a.7.7 0 0 0 1.1.6l7.9-5.8a.7.7 0 0 0 0-1.2L7.1 5.6A.7.7 0 0 0 6 6.2Z" fill="currentColor" stroke="none"/>'),
        loop: S3('<path d="M17 3.8 20 6.8l-3 3"/><path d="M4 11.5V10a3.2 3.2 0 0 1 3.2-3.2H20"/><path d="M7 20.2 4 17.2l3-3"/><path d="M20 12.5V14a3.2 3.2 0 0 1-3.2 3.2H4"/>'),
        volume: S3('<path d="M4.5 9.5h3l4.5-3.8v12.6l-4.5-3.8h-3a.8.8 0 0 1-.8-.8V10.3a.8.8 0 0 1 .8-.8Z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6"/><path d="M18 6.6a7.6 7.6 0 0 1 0 10.8"/>'),
        mute: S3('<path d="M4.5 9.5h3l4.5-3.8v12.6l-4.5-3.8h-3a.8.8 0 0 1-.8-.8V10.3a.8.8 0 0 1 .8-.8Z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>'),
        close: S3('<path d="m6.5 6.5 11 11M17.5 6.5l-11 11"/>'),
        eject: S3('<path d="M12 5.5 5.8 13h12.4L12 5.5Z" fill="currentColor" stroke="none"/><path d="M6 17.5h12"/>'),
        tap: S3('<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2" stroke-opacity=".55"/>')
      });
      ERROR_TEXT = {
        unsupported: "Dieser Link wird nicht unterstützt. Versuche YouTube, YouTube Music, Spotify, SoundCloud oder eine Audiodatei.",
        shortlink: "SoundCloud-Kurzlinks gehen nicht. Öffne den Link und kopiere die volle Adresse.",
        embed: "Der Urheber erlaubt das Abspielen nur auf der Originalseite.",
        gone: "Dieser Titel ist nicht verfügbar oder privat.",
        autoplay: "Der Browser hat den Start blockiert. Drücke Play.",
        host: "Der Player konnte nicht gestartet werden.",
        empty: "Füge zuerst einen Link ein."
      };
    }
  });

  // js/webdock/bridge.js
  function sanitizeWebDockPrefs(raw) {
    const blocked2 = Array.isArray(raw?.blocked) ? [...new Set(raw.blocked.map((host2) => String(host2 || "").trim().toLowerCase()).filter((host2) => /^[a-z0-9.-]{1,253}$/.test(host2)))].slice(0, 500) : [];
    return { disabled: raw?.disabled === true, autoHide: raw?.autoHide !== false, blocked: blocked2 };
  }
  var WEB_DOCK_SNAPSHOT_KEY, WEB_DOCK_PREFS_KEY, chromeApi4, HAS_STORAGE;
  var init_bridge = __esm({
    "js/webdock/bridge.js"() {
      init_platform();
      WEB_DOCK_SNAPSHOT_KEY = "hush-webdock:snapshot";
      WEB_DOCK_PREFS_KEY = "hush-webdock:prefs";
      chromeApi4 = globalThis.chrome;
      HAS_STORAGE = !!(chromeApi4?.runtime?.id && chromeApi4?.storage?.local);
    }
  });

  // js/player/fx.js
  function sanitizeFx(raw) {
    const value = raw && typeof raw === "object" ? raw : {};
    return {
      sensitivity: Math.round(num(value.sensitivity, FX_DEFAULTS.sensitivity, 0.25, 2.5) * 100) / 100,
      overlay: value.overlay === true,
      overlayOpacity: Math.round(num(value.overlayOpacity, FX_DEFAULTS.overlayOpacity, 0.1, 0.9) * 100) / 100,
      mode: FX_MODES.includes(value.mode) ? value.mode : FX_DEFAULTS.mode
    };
  }
  function createFxStore() {
    const chromeApi6 = globalThis.chrome;
    const useChrome = (() => {
      try {
        return !!(chromeApi6?.runtime?.id && chromeApi6.storage?.local);
      } catch {
        return false;
      }
    })();
    let current2 = sanitizeFx(null);
    const listeners = /* @__PURE__ */ new Set();
    const emit = () => listeners.forEach((fn) => {
      try {
        fn(current2);
      } catch {
      }
    });
    const apply = (raw) => {
      const next = sanitizeFx(raw);
      if (JSON.stringify(next) === JSON.stringify(current2)) return;
      current2 = next;
      emit();
    };
    let ready;
    if (useChrome) {
      ready = chromeApi6.storage.local.get(FX_KEY).then((stored) => apply(stored?.[FX_KEY])).catch(() => {
      });
      try {
        chromeApi6.storage.onChanged.addListener((changes, area) => {
          if (area === "local" && changes[FX_KEY]) apply(changes[FX_KEY].newValue);
        });
      } catch {
      }
    } else {
      try {
        apply(JSON.parse(localStorage.getItem(FX_KEY) || "null"));
      } catch {
      }
      window.addEventListener("storage", (event) => {
        if (event.key !== FX_KEY) return;
        try {
          apply(JSON.parse(event.newValue || "null"));
        } catch {
        }
      });
      ready = Promise.resolve();
    }
    return {
      ready,
      get: () => current2,
      async set(patch) {
        const next = sanitizeFx({ ...current2, ...patch });
        if (JSON.stringify(next) === JSON.stringify(current2)) return current2;
        current2 = next;
        emit();
        try {
          if (useChrome) {
            if (!chromeApi6.runtime?.id) return current2;
            await chromeApi6.storage.local.set({ [FX_KEY]: current2 });
          } else {
            localStorage.setItem(FX_KEY, JSON.stringify(current2));
          }
        } catch {
        }
        return current2;
      },
      subscribe(fn) {
        listeners.add(fn);
        return () => listeners.delete(fn);
      }
    };
  }
  var FX_KEY, FX_MODES, FX_DEFAULTS, num;
  var init_fx = __esm({
    "js/player/fx.js"() {
      FX_KEY = "hush-music:fx";
      FX_MODES = Object.freeze(["horizon", "strings", "spectrum", "ring", "edge", "pulsar", "tunnel", "off"]);
      FX_DEFAULTS = Object.freeze({
        sensitivity: 1,
        // 0.25 … 2.5 – multiplies the measured sound
        overlay: false,
        // show the effect on other websites too
        overlayOpacity: 0.45,
        // 0.1 … 0.9
        mode: "horizon"
        // mirrored from Hush's effect choice
      });
      num = (value, fallback, min, max) => {
        const n = Number(value);
        return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
      };
    }
  });

  // js/player/visuals.js
  function hashString2(text2 = "") {
    let h = 2166136261;
    for (let i = 0; i < text2.length; i += 1) {
      h ^= text2.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function fallbackPalette(key) {
    const families = [[188, 214, 262], [158, 186, 228], [326, 284, 214], [34, 12, 330], [204, 168, 120]];
    const base = families[hashString2(key || "hush") % families.length];
    return base.map((h) => ({ h, s: 0.7, l: 0.66 }));
  }
  function mixHue(a, b, k) {
    const d = ((b - a) % 360 + 540) % 360 - 180;
    return (a + d * k + 360) % 360;
  }
  function createListener() {
    const s = {
      level: 0,
      bands: new Array(7).fill(0),
      spec: new Array(SPEC_BINS).fill(0),
      kick: 0,
      snare: 0,
      hat: 0,
      motion: 0
      // accumulated movement – advances only while there is sound
    };
    let lastSerial = -1;
    const follow = (current2, target, dt, attack, release) => {
      const tau = target > current2 ? attack : release;
      return current2 + (target - current2) * (1 - Math.exp(-dt / tau));
    };
    return {
      signals: s,
      /**
       * @param {null|object} frame newest frame or null
       * @param {number} serial frame counter (new onsets only once per frame)
       * @param {number} dt ms since last step
       * @param {number} scale 1, or less for reduced motion
       */
      step(frame, serial, dt, scale = 1) {
        const target = frame || null;
        const sc = (v) => Math.min(1, (v || 0) * scale);
        s.level = follow(s.level, sc(target?.level), dt, 18, 160);
        for (let i = 0; i < 7; i += 1) s.bands[i] = follow(s.bands[i], sc(target?.bands[i]), dt, 15, 140);
        for (let i = 0; i < SPEC_BINS; i += 1) s.spec[i] = follow(s.spec[i], sc(target?.spec[i]), dt, 12, 120);
        const fresh = target && serial !== lastSerial;
        lastSerial = serial;
        s.kick *= Math.exp(-dt / 130);
        s.snare *= Math.exp(-dt / 110);
        s.hat *= Math.exp(-dt / 60);
        if (fresh) {
          s.kick = Math.max(s.kick, sc(target.kick));
          s.snare = Math.max(s.snare, sc(target.snare));
          s.hat = Math.max(s.hat, sc(target.hat));
        }
        s.motion += dt / 1e3 * (s.level * 1.2 + s.kick * 2.2 + s.bands[4] * 0.6);
        return s;
      },
      /** True while anything is still visible. */
      active() {
        return s.level > 4e-3 || s.kick > 0.01 || s.snare > 0.01 || s.spec.some((v) => v > 0.01);
      },
      reset() {
        s.level = 0;
        s.kick = 0;
        s.snare = 0;
        s.hat = 0;
        s.motion = 0;
        s.bands.fill(0);
        s.spec.fill(0);
        lastSerial = -1;
      }
    };
  }
  function createMusicVisuals(options) {
    const { canvas, feed } = options;
    const ctx = canvas?.getContext?.("2d", { alpha: true }) || null;
    if (!ctx || !feed) {
      return { update() {
      }, setMode() {
      }, setReducedMotion() {
      }, setSensitivity() {
      }, mode: () => "off", destroy() {
      } };
    }
    const listener = createListener();
    const sig = listener.signals;
    let mode = "horizon";
    let reduce = false;
    let sensitivity = 1;
    let view = null;
    let raf = 0;
    let last = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let paletteKey = null;
    let colors = fallbackPalette("");
    let fromColors = colors;
    let toColors = colors;
    let colorMix = 1;
    let lastKick = 0;
    let ripples = [];
    let plucks = [];
    let echoes = [];
    let peaks = new Array(SPEC_BINS).fill(0);
    let ridges = [];
    let ridgeMotion = 0;
    let waves = [];
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    }
    let waitStart = 0;
    let waitKey = "";
    function syncPalette(now) {
      const palette = Array.isArray(view?.palette) && view.palette.length >= 3 ? view.palette : null;
      let key;
      if (palette) {
        key = JSON.stringify(palette);
      } else {
        const trackKey = view?.trackKey || view?.key || "";
        if (trackKey !== waitKey) {
          waitKey = trackKey;
          waitStart = now;
        }
        if (paletteKey && view?.thumbnail && now - waitStart < 4e3) return;
        key = `fallback:${view?.key || ""}`;
      }
      if (key === paletteKey) return;
      paletteKey = key;
      fromColors = currentColors();
      toColors = palette ? palette.slice(0, 3) : fallbackPalette(view?.key || "");
      colorMix = 0;
    }
    function currentColors() {
      return fromColors.map((from, i) => {
        const to = toColors[i];
        return { h: mixHue(from.h, to.h, colorMix), s: lerp(from.s, to.s, colorMix), l: lerp(from.l, to.l, colorMix) };
      });
    }
    function color(i, alpha, lightShift = 0) {
      const c = colors[(i % 3 + 3) % 3];
      return `hsla(${c.h.toFixed(1)}, ${Math.round(c.s * 100)}%, ${Math.round(clamp(c.l + lightShift, 0, 1) * 100)}%, ${clamp(alpha, 0, 1).toFixed(3)})`;
    }
    function specAt(u) {
      const x = clamp(u, 0, 1) * (SPEC_BINS - 1);
      const i = Math.floor(x);
      const k = x - i;
      return lerp(sig.spec[i], sig.spec[Math.min(SPEC_BINS - 1, i + 1)], k);
    }
    function drawGlowLine(points, colorIndex, alpha, lineWidth) {
      if (points.length < 2 || alpha < 4e-3) return;
      const stroke = (a, w) => {
        ctx.beginPath();
        ctx.moveTo(points[0][0], points[0][1]);
        for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
        const g = ctx.createLinearGradient(points[0][0], 0, points[points.length - 1][0], 0);
        g.addColorStop(0, color(colorIndex, 0));
        g.addColorStop(0.18, color(colorIndex, a * 0.8));
        g.addColorStop(0.5, color(colorIndex + 1, a, 0.06));
        g.addColorStop(0.82, color(colorIndex + 2, a * 0.8));
        g.addColorStop(1, color(colorIndex + 2, 0));
        ctx.strokeStyle = g;
        ctx.lineWidth = w;
        ctx.stroke();
      };
      stroke(alpha * 0.16, lineWidth * 7);
      stroke(alpha * 0.32, lineWidth * 2.8);
      stroke(Math.min(1, alpha * 1.1), lineWidth);
    }
    function roundRect(x, y, w, h, r) {
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(x, y, w, h, r);
        return;
      }
      ctx.rect(x, y, w, h);
    }
    function horizonBase() {
      const origin = options.origin?.();
      return origin ? clamp(origin.y - 74, height * 0.5, height - 48) : height - 124;
    }
    function drawHorizon(now) {
      const baseY = horizonBase();
      const origin = options.origin?.();
      const cx = origin?.x ?? width / 2;
      if (sig.kick > 0.25 && now - lastKick > 140) {
        lastKick = now;
        ripples.push({ born: now, strength: sig.kick, x: cx });
        if (ripples.length > 8) ripples.shift();
      }
      ripples = ripples.filter((r) => now - r.born < 900);
      const speed = width * 1.2;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let k = 0; k < 3; k += 1) {
        const scale = [1, 0.62, 0.38][k];
        const points = [];
        for (let x = 0; x <= width + 4; x += 4) {
          const half = Math.abs(x - cx) / Math.max(cx, width - cx);
          const env = Math.pow(Math.sin(Math.PI * clamp(x / width, 0, 1)), 1.2);
          const amp = specAt(half * 0.95 + k * 0.02) * 70 + sig.bands[1] * 16 * (1 - half);
          const wave = 0.65 + 0.35 * Math.sin(half * 26 + sig.motion * (2 + k) + k * 1.9);
          let y = -amp * wave;
          for (const r of ripples) {
            const age = now - r.born;
            const d = Math.abs(x - r.x) - age / 1e3 * speed;
            y -= r.strength * 34 * Math.exp(-(d * d) / 5200) * Math.exp(-age / 380) * (k === 0 ? 1 : 0.55);
          }
          points.push([x, baseY + y * env * scale]);
        }
        const alpha = (sig.level * 0.55 + sig.kick * 0.45) * (1 - k * 0.24);
        drawGlowLine(points, k, alpha, 1.2 + (k === 0 ? sig.kick * 2 : 0));
      }
      const glowA = sig.level * 0.08 + sig.kick * 0.12;
      if (glowA > 3e-3) {
        const glow = ctx.createLinearGradient(0, baseY - 20, 0, height);
        glow.addColorStop(0, color(0, 0));
        glow.addColorStop(0.12, color(0, glowA));
        glow.addColorStop(1, color(1, 0));
        ctx.fillStyle = glow;
        ctx.fillRect(0, baseY - 20, width, height - baseY + 20);
      }
      ctx.restore();
    }
    function drawStrings(now) {
      const count = 6;
      const top = height * 0.5;
      const gap = height * 0.36 / (count - 1);
      const hits = [[sig.kick, 5, 1], [sig.snare, 2, 3], [sig.hat, 0, 4]];
      hits.forEach(([value, s, n]) => {
        const lastP = plucks.filter((p) => p.s === s).pop();
        if (value > 0.3 && (!lastP || now - lastP.born > 120)) plucks.push({ s, born: now, amp: 30 * value, n, f: 5 + n * 1.5 });
      });
      plucks = plucks.filter((p) => now - p.born < 1200).slice(-24);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      for (let s = 0; s < count; s += 1) {
        const band = sig.bands[count - s];
        const y0 = top + s * gap;
        const mine = plucks.filter((p) => p.s === s);
        let energy = band;
        const points = [];
        for (let x = 0; x <= width + 6; x += 6) {
          const nx = x / width;
          let y = Math.sin(nx * Math.PI) * Math.sin(nx * TAU * (2 + s) + sig.motion * (3 + s)) * band * 14;
          for (const p of mine) {
            const age = (now - p.born) / 1e3;
            const damp = Math.exp(-age / 0.35);
            y += p.amp * damp * Math.sin(Math.PI * p.n * nx) * Math.cos(TAU * p.f * age);
            if (x === 0) energy += damp * (p.amp / 30);
          }
          points.push([x, y0 + y]);
        }
        drawGlowLine(points, s, Math.min(0.9, 0.08 * sig.level + energy * 0.6), 1 + Math.min(1.2, energy));
      }
      ctx.restore();
    }
    function drawSpectrum(dt) {
      const half = SPEC_BINS;
      const maxH = height * 0.24;
      for (let b = 0; b < half; b += 1) {
        peaks[b] = sig.spec[b] > peaks[b] ? sig.spec[b] : Math.max(sig.spec[b], peaks[b] - dt / 1400);
      }
      const slot = width / (half * 2);
      const barW = Math.max(3, slot * 0.5);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let side = -1; side <= 1; side += 2) {
        for (let b = 0; b < half; b += 1) {
          const v = sig.spec[b];
          if (v < 0.01 && peaks[b] < 0.01) continue;
          const x = width / 2 + side * (b + 0.5) * slot - barW / 2;
          const h = v * maxH;
          const grad = ctx.createLinearGradient(0, height, 0, height - h);
          grad.addColorStop(0, color(0, 0));
          grad.addColorStop(0.25, color(0, 0.25 + v * 0.4));
          grad.addColorStop(1, color(1, 0.45 + v * 0.45, 0.08));
          ctx.fillStyle = grad;
          roundRect(x, height - h, barW, h + barW, barW / 2);
          ctx.fill();
          const py = height - peaks[b] * maxH - 6;
          ctx.fillStyle = color(2, peaks[b] * 0.7, 0.12);
          roundRect(x, py, barW, 2.5, 1.25);
          ctx.fill();
        }
      }
      ctx.restore();
    }
    function drawRing(now) {
      const cx = width / 2;
      const cy = height * 0.5;
      const base = Math.min(width, height) * 0.17;
      if (sig.kick > 0.3 && now - lastKick > 160) {
        lastKick = now;
        echoes.push({ born: now, strength: sig.kick });
        if (echoes.length > 6) echoes.shift();
      }
      echoes = echoes.filter((e) => now - e.born < 1e3);
      const R = base * (1 + sig.bands[1] * 0.06 + sig.kick * 0.05);
      const turn = sig.motion * 0.35;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.lineJoin = "round";
      for (const e of echoes) {
        const p = (now - e.born) / 1e3;
        ctx.beginPath();
        ctx.arc(cx, cy, R * (1 + p * 0.7), 0, TAU);
        ctx.strokeStyle = color(1, e.strength * Math.pow(1 - p, 2) * 0.45);
        ctx.lineWidth = 1 + (1 - p) * 3;
        ctx.stroke();
      }
      for (let k = 0; k < 2; k += 1) {
        const points = [];
        const steps = 192;
        for (let i = 0; i <= steps; i += 1) {
          const th = i / steps * TAU;
          const mirrored = Math.abs(i / steps * 2 % 2 - 1);
          const r = R * (1 - k * 0.06) + specAt(mirrored) * (36 - k * 12);
          points.push([cx + Math.cos(th + turn) * r, cy + Math.sin(th + turn) * r]);
        }
        const alpha = (sig.level * 0.6 + sig.kick * 0.35) * (k ? 0.5 : 1);
        if (alpha < 4e-3) continue;
        ctx.beginPath();
        points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
        ctx.closePath();
        [[alpha * 0.14, 9], [alpha * 0.3, 3.5], [alpha, 1.3 + sig.kick * 1.4]].forEach(([a, w]) => {
          ctx.strokeStyle = color(k, a, 0.04);
          ctx.lineWidth = w;
          ctx.stroke();
        });
      }
      ctx.restore();
    }
    function drawEdge() {
      const bass = Math.max(sig.bands[0], sig.bands[1]);
      const mid = Math.max(sig.bands[3], sig.bands[4]);
      const high = Math.max(sig.bands[5], sig.bands[6]);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const bottomH = 40 + bass * 110 + sig.kick * 60;
      let g = ctx.createLinearGradient(0, height, 0, height - bottomH);
      g.addColorStop(0, color(0, bass * 0.3 + sig.kick * 0.3));
      g.addColorStop(1, color(0, 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, height - bottomH, width, bottomH);
      const sideW = 30 + mid * 90 + sig.snare * 40;
      [[0, sideW], [width, width - sideW]].forEach(([x0, x1]) => {
        g = ctx.createLinearGradient(x0, 0, x1, 0);
        g.addColorStop(0, color(1, mid * 0.26 + sig.snare * 0.25));
        g.addColorStop(1, color(1, 0));
        ctx.fillStyle = g;
        ctx.fillRect(Math.min(x0, x1), 0, sideW, height);
      });
      const topH = 24 + high * 46;
      g = ctx.createLinearGradient(0, 0, 0, topH);
      g.addColorStop(0, color(2, high * 0.2 + sig.hat * 0.15));
      g.addColorStop(1, color(2, 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, topH);
      ctx.restore();
    }
    const RIDGE_ROWS = 26;
    const RIDGE_POINTS = 72;
    function drawPulsar() {
      if (!ridges.length || sig.motion - ridgeMotion > 0.05) {
        ridgeMotion = sig.motion;
        const row = new Float32Array(RIDGE_POINTS + 1);
        for (let i = 0; i <= RIDGE_POINTS; i += 1) {
          const u = i / RIDGE_POINTS * 2 - 1;
          const a = Math.abs(u);
          const v = specAt(a * 0.9) * 0.7 + specAt(Math.min(1, a * 0.9 + 0.08)) * 0.3 + sig.kick * 0.25 * Math.exp(-a * a * 30);
          row[i] = v;
        }
        ridges.unshift(row);
        if (ridges.length > RIDGE_ROWS) ridges.length = RIDGE_ROWS;
      }
      const cx = width / 2;
      const span = Math.min(width * 0.62, 820);
      const baseY = horizonBase() + 24;
      const gap = Math.min(17, height * 0.024);
      const live = clamp(sig.level * 1.1 + sig.kick * 0.4, 0, 1);
      if (live < 4e-3) return;
      ctx.save();
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      for (let r = ridges.length - 1; r >= 0; r -= 1) {
        const row = ridges[r];
        const depth = r / RIDGE_ROWS;
        const w = span * (1 - depth * 0.38);
        const y0 = baseY - r * gap * (1 - depth * 0.3);
        const amp = (92 + (r === 0 ? sig.kick * 30 : 0)) * (1 - depth * 0.45);
        const points = [];
        for (let i = 0; i <= RIDGE_POINTS; i += 1) {
          const u = i / RIDGE_POINTS * 2 - 1;
          const env = Math.exp(-(u * u) / 0.26);
          points.push([cx + u * w / 2, y0 - row[i] * amp * env]);
        }
        ctx.globalCompositeOperation = "destination-out";
        ctx.beginPath();
        ctx.moveTo(points[0][0], y0 + gap);
        points.forEach(([x, y]) => ctx.lineTo(x, y));
        ctx.lineTo(points[points.length - 1][0], y0 + gap);
        ctx.closePath();
        ctx.fillStyle = "rgba(0,0,0,1)";
        ctx.fill();
        ctx.globalCompositeOperation = "lighter";
        const alpha = live * Math.pow(1 - depth, 1.35) * (r === 0 ? 1 : 0.78);
        ctx.beginPath();
        points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
        [[alpha * 0.14, 6], [alpha * 0.32, 2.6], [Math.min(1, alpha), r === 0 ? 1.5 + sig.kick : 1.1]].forEach(([a, lw]) => {
          const g = ctx.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
          g.addColorStop(0, color(r, 0));
          g.addColorStop(0.2, color(r, a * 0.7));
          g.addColorStop(0.5, color(r + 1, a, 0.08));
          g.addColorStop(0.8, color(r + 2, a * 0.7));
          g.addColorStop(1, color(r + 2, 0));
          ctx.strokeStyle = g;
          ctx.lineWidth = lw;
          ctx.stroke();
        });
      }
      ctx.restore();
    }
    function framePath(scale, bend = null) {
      const cx = width / 2;
      const cy = height / 2;
      const w = width * scale;
      const h = height * scale;
      const r = Math.min(w, h) * 0.08;
      if (!bend) {
        roundRect(cx - w / 2, cy - h / 2, w, h, r);
        return;
      }
      const steps = 160;
      ctx.beginPath();
      for (let i = 0; i <= steps; i += 1) {
        const t2 = i / steps;
        const th = t2 * TAU;
        const c = Math.cos(th);
        const sn = Math.sin(th);
        const ex = Math.sign(c) * Math.pow(Math.abs(c), 0.18);
        const ey = Math.sign(sn) * Math.pow(Math.abs(sn), 0.18);
        const u = 1 - (Math.asin(clamp(sn, -1, 1)) / Math.PI + 0.5);
        const push = 1 + bend * specAt(1 - u) * 0.07;
        const x = cx + ex * (w / 2) * push;
        const y = cy + ey * (h / 2) * push;
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.closePath();
    }
    function strokeFrame(colorIndex, alpha, lineWidth) {
      if (alpha < 4e-3) return;
      [[alpha * 0.12, lineWidth * 7], [alpha * 0.3, lineWidth * 2.6], [Math.min(1, alpha), lineWidth]].forEach(([a, w]) => {
        ctx.strokeStyle = color(colorIndex, a, 0.05);
        ctx.lineWidth = w;
        ctx.stroke();
      });
    }
    function drawTunnel(now) {
      if (sig.kick > 0.3 && now - lastKick > 150) {
        lastKick = now;
        waves.push({ born: now, strength: sig.kick });
        if (waves.length > 7) waves.shift();
      }
      waves = waves.filter((wave) => now - wave.born < 1100);
      const depthScale = (z) => 0.94 / (1 + z * 2.6);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.lineJoin = "round";
      for (let b = 0; b < 7; b += 1) {
        const z = (b + 0.4) / 7;
        const energy = sig.bands[b];
        framePath(depthScale(z) * (1 + energy * 0.012));
        strokeFrame(b, energy * 0.55 * (1 - z * 0.35) + sig.snare * 0.12, 1 + energy * 1.2);
      }
      framePath(depthScale(0.02) * (1 + sig.kick * 0.01), 1 + sig.kick * 0.6);
      strokeFrame(0, sig.level * 0.7 + sig.kick * 0.3, 1.3 + sig.kick * 1.6);
      for (const wave of waves) {
        const p = (now - wave.born) / 1100;
        const z = Math.pow(p, 0.7);
        framePath(depthScale(z));
        strokeFrame(1, wave.strength * Math.pow(1 - p, 1.6) * 0.75, 1 + (1 - p) * 2.2);
      }
      const bass = Math.max(sig.bands[0], sig.bands[1]);
      const glowA = bass * 0.1 + sig.kick * 0.1;
      if (glowA > 3e-3) {
        const rad = Math.min(width, height) * 0.22;
        const g = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, rad);
        g.addColorStop(0, color(2, glowA, 0.1));
        g.addColorStop(1, color(2, 0));
        ctx.fillStyle = g;
        ctx.fillRect(width / 2 - rad, height / 2 - rad, rad * 2, rad * 2);
      }
      ctx.restore();
    }
    function frame(now) {
      raf = 0;
      const dt = clamp(last ? now - last : 16, 0, 100);
      last = now;
      syncPalette(now);
      if (colorMix < 1) colorMix = Math.min(1, colorMix + dt / 1400);
      colors = currentColors();
      const data = view?.playing ? feed.latest(now) : null;
      listener.step(data, feed.serial(), dt, sensitivity * (reduce ? 0.4 : 1));
      options.onSignal?.({
        beat: clamp(sig.kick, 0, 1),
        energy: sig.level,
        eq: [sig.bands[1], sig.bands[3], sig.bands[4], sig.bands[5]]
      });
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      if (mode === "horizon") drawHorizon(now);
      else if (mode === "strings") drawStrings(now);
      else if (mode === "spectrum") drawSpectrum(dt);
      else if (mode === "ring") drawRing(now);
      else if (mode === "edge") drawEdge();
      else if (mode === "pulsar") drawPulsar();
      else if (mode === "tunnel") drawTunnel(now);
      if (mode === "off" || document.hidden || !data && !listener.active() && !ripples.length && !plucks.length && !echoes.length && !waves.length) {
        stop();
        return;
      }
      raf = requestAnimationFrame(frame);
    }
    function start2() {
      if (raf || mode === "off" || document.hidden) return;
      if (!width) resize();
      last = 0;
      raf = requestAnimationFrame(frame);
    }
    function stop() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      listener.reset();
      options.onSignal?.({ beat: 0, energy: 0, eq: [0, 0, 0, 0] });
      ripples = [];
      plucks = [];
      echoes = [];
      waves = [];
      ridges = [];
      peaks.fill(0);
    }
    const unsubscribe = feed.subscribe(() => {
      if (view?.playing) start2();
    });
    const onResize = () => resize();
    const onVisibility = () => {
      if (document.hidden) stop();
      else if (view?.playing && feed.latest()) start2();
    };
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    canvas.style.opacity = "1";
    resize();
    return {
      update(nextView) {
        view = nextView;
        if (view?.playing && feed.latest()) start2();
      },
      setMode(next) {
        mode = VISUAL_MODES.includes(next) ? next : "horizon";
        ripples = [];
        plucks = [];
        echoes = [];
        waves = [];
        ridges = [];
        if (mode === "off") stop();
        else if (view?.playing && feed.latest()) start2();
      },
      setReducedMotion(value) {
        reduce = !!value;
      },
      setSensitivity(value) {
        const n = Number(value);
        sensitivity = Number.isFinite(n) ? Math.min(2.5, Math.max(0.25, n)) : 1;
      },
      mode: () => mode,
      destroy() {
        stop();
        unsubscribe();
        window.removeEventListener("resize", onResize);
        document.removeEventListener("visibilitychange", onVisibility);
      }
    };
  }
  var VISUAL_MODES, TAU, SPEC_BINS, clamp, lerp;
  var init_visuals = __esm({
    "js/player/visuals.js"() {
      VISUAL_MODES = Object.freeze(["horizon", "strings", "spectrum", "ring", "edge", "pulsar", "tunnel", "off"]);
      TAU = Math.PI * 2;
      SPEC_BINS = 32;
      clamp = (v, a, b) => Math.min(b, Math.max(a, v));
      lerp = (a, b, k) => a + (b - a) * k;
    }
  });

  // js/player/audio-feed.js
  function sanitizeAudioFrame(raw) {
    if (!raw || typeof raw !== "object" || raw.v !== 1) return null;
    const bands = Array.isArray(raw.bands) ? raw.bands.slice(0, 7).map(unit) : [];
    while (bands.length < 7) bands.push(0);
    const spec = Array.isArray(raw.spec) ? raw.spec.slice(0, SPEC_BINS2).map((v) => unit(Number(v) / 255)) : [];
    while (spec.length < SPEC_BINS2) spec.push(0);
    return {
      at: Number(raw.at) || Date.now(),
      level: unit(raw.level),
      bands,
      kick: unit(raw.kick),
      snare: unit(raw.snare),
      hat: unit(raw.hat),
      spec
    };
  }
  function createAudioFeed(options = {}) {
    const chromeApi6 = globalThis.chrome;
    let frame = null;
    let receivedAt = -Infinity;
    let serial = 0;
    const listeners = /* @__PURE__ */ new Set();
    let available = false;
    try {
      available = options.listen !== false && !!(chromeApi6?.runtime?.id && chromeApi6.runtime.onMessage);
    } catch {
    }
    function push(raw) {
      const clean = sanitizeAudioFrame(raw);
      if (!clean) return;
      frame = clean;
      receivedAt = performance.now();
      serial += 1;
      listeners.forEach((fn) => fn(frame));
    }
    if (available) {
      chromeApi6.runtime.onMessage.addListener((message, sender2) => {
        if (message?.type !== "hush-audio:frame" || sender2?.id !== chromeApi6.runtime.id) return false;
        push(message.frame);
        return false;
      });
    }
    return {
      available,
      /** Newest frame, or null when nothing arrived lately (no music, no data). */
      latest(now = performance.now()) {
        return frame && now - receivedAt < STALE_MS ? frame : null;
      },
      /** Increases with every frame, to spot new onsets. */
      serial: () => serial,
      subscribe(fn) {
        listeners.add(fn);
        return () => listeners.delete(fn);
      },
      push
    };
  }
  var SPEC_BINS2, STALE_MS, unit;
  var init_audio_feed = __esm({
    "js/player/audio-feed.js"() {
      SPEC_BINS2 = 32;
      STALE_MS = 260;
      unit = (value) => {
        const n = Number(value);
        return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0;
      };
    }
  });

  // js/webdock/overlay.js
  function createMusicOverlay(options) {
    const chromeApi6 = globalThis.chrome;
    const feed = createAudioFeed({ listen: false });
    let host2 = null;
    let layer = null;
    let visuals = null;
    let port = null;
    let retryTimer = 0;
    let destroyed = false;
    const reduced = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");
    function wanted() {
      const fx2 = options.fx.get();
      const view = options.view();
      return !destroyed && fx2.overlay && fx2.mode !== "off" && !!view?.playing && !document.hidden && options.alive();
    }
    const aura = { x: 0, y: 0, tx: 0, ty: 0, s: 0, target: 0, raf: 0, last: 0, known: false };
    const AURA_FOLLOW_MS = 70;
    const AURA_FADE_IN_MS = 260;
    const AURA_FADE_OUT_MS = 420;
    function auraFrame(now) {
      aura.raf = 0;
      if (!layer) return;
      const dt = aura.last ? Math.min(64, now - aura.last) : 16;
      aura.last = now;
      const instant = !!reduced?.matches;
      const follow = instant ? 1 : 1 - Math.exp(-dt / AURA_FOLLOW_MS);
      aura.x += (aura.tx - aura.x) * follow;
      aura.y += (aura.ty - aura.y) * follow;
      const fade = 1 - Math.exp(-dt / (aura.target > aura.s ? AURA_FADE_IN_MS : AURA_FADE_OUT_MS));
      aura.s += (aura.target - aura.s) * (instant ? 1 : fade);
      const settled = Math.abs(aura.tx - aura.x) < 0.3 && Math.abs(aura.ty - aura.y) < 0.3 && Math.abs(aura.target - aura.s) < 0.01;
      if (settled) {
        aura.x = aura.tx;
        aura.y = aura.ty;
        aura.s = aura.target;
      }
      layer.style.setProperty("--aura-x", `${aura.x.toFixed(1)}px`);
      layer.style.setProperty("--aura-y", `${aura.y.toFixed(1)}px`);
      layer.style.setProperty("--aura-s", aura.s.toFixed(3));
      layer.classList.toggle("has-aura", aura.s > 1e-3);
      if (settled) aura.last = 0;
      else aura.raf = requestAnimationFrame(auraFrame);
    }
    function kickAura() {
      if (!aura.raf && layer) aura.raf = requestAnimationFrame(auraFrame);
    }
    function onPointerMove2(event) {
      if (event.pointerType === "touch") return;
      aura.tx = event.clientX;
      aura.ty = event.clientY;
      if (!aura.known) {
        aura.x = aura.tx;
        aura.y = aura.ty;
        aura.known = true;
      }
      aura.target = 1;
      kickAura();
    }
    function onPointerGone(event) {
      if (event.type === "mouseout" && event.relatedTarget) return;
      aura.target = 0;
      aura.known = false;
      kickAura();
    }
    const auraListeners = [
      [window, "pointermove", onPointerMove2],
      [window, "pointerdown", onPointerMove2],
      [document, "mouseout", onPointerGone],
      [window, "blur", onPointerGone]
    ];
    function listenAura(on) {
      auraListeners.forEach(([target, type, fn]) => {
        if (on) target.addEventListener(type, fn, { capture: true, passive: true });
        else target.removeEventListener(type, fn, { capture: true });
      });
      if (!on) {
        cancelAnimationFrame(aura.raf);
        Object.assign(aura, { raf: 0, last: 0, s: 0, target: 0, known: false });
      }
    }
    function mount2() {
      if (host2) return;
      host2 = document.createElement("hush-music-overlay");
      host2.setAttribute("aria-hidden", "true");
      const shadow2 = host2.attachShadow({ mode: "closed" });
      const style = document.createElement("style");
      style.textContent = OVERLAY_CSS;
      layer = document.createElement("div");
      layer.className = "layer";
      const canvas = document.createElement("canvas");
      layer.append(canvas);
      shadow2.append(style, layer);
      (document.documentElement || document.body).append(host2);
      visuals = createMusicVisuals({ canvas, feed });
      listenAura(true);
    }
    function unmount2() {
      if (host2) listenAura(false);
      visuals?.destroy();
      visuals = null;
      host2?.remove();
      host2 = null;
      layer = null;
    }
    function connect() {
      if (port || destroyed) return;
      clearTimeout(retryTimer);
      try {
        port = chromeApi6.runtime.connect({ name: "hush-audio" });
      } catch {
        port = null;
        return;
      }
      port.onMessage.addListener((frame) => feed.push(frame));
      port.onDisconnect.addListener(() => {
        void chromeApi6.runtime?.lastError;
        port = null;
        if (wanted()) retryTimer = setTimeout(sync, 1e3);
      });
    }
    function disconnect() {
      clearTimeout(retryTimer);
      try {
        port?.disconnect();
      } catch {
      }
      port = null;
    }
    function sync() {
      if (!wanted()) {
        disconnect();
        unmount2();
        return;
      }
      const fx2 = options.fx.get();
      mount2();
      connect();
      layer.style.opacity = String(fx2.overlayOpacity);
      visuals.setReducedMotion(!!reduced?.matches);
      visuals.setSensitivity(fx2.sensitivity);
      visuals.setMode(fx2.mode);
      visuals.update(options.view());
    }
    const unsubscribe = options.fx.subscribe(sync);
    return {
      sync,
      destroy() {
        destroyed = true;
        unsubscribe();
        disconnect();
        unmount2();
      }
    };
  }
  var OVERLAY_CSS;
  var init_overlay = __esm({
    "js/webdock/overlay.js"() {
      init_visuals();
      init_audio_feed();
      OVERLAY_CSS = `
:host { all: initial; position: fixed; inset: 0; z-index: 2147483646; pointer-events: none; contain: strict; }
.layer { position: absolute; inset: 0; pointer-events: none; transition: opacity .35s ease; --aura-x: -999px; --aura-y: -999px; --aura-r: 190px; --aura-s: 0; }
.layer.has-aura { -webkit-mask-image: radial-gradient(circle var(--aura-r) at var(--aura-x) var(--aura-y), rgba(0, 0, 0, calc(1 - var(--aura-s) * 0.820)) calc(var(--aura-r) * 0), rgba(0, 0, 0, calc(1 - var(--aura-s) * 0.791)) calc(var(--aura-r) * 0.12), rgba(0, 0, 0, calc(1 - var(--aura-s) * 0.700)) calc(var(--aura-r) * 0.25), rgba(0, 0, 0, calc(1 - var(--aura-s) * 0.561)) calc(var(--aura-r) * 0.38), rgba(0, 0, 0, calc(1 - var(--aura-s) * 0.410)) calc(var(--aura-r) * 0.5), rgba(0, 0, 0, calc(1 - var(--aura-s) * 0.259)) calc(var(--aura-r) * 0.62), rgba(0, 0, 0, calc(1 - var(--aura-s) * 0.120)) calc(var(--aura-r) * 0.75), rgba(0, 0, 0, calc(1 - var(--aura-s) * 0.029)) calc(var(--aura-r) * 0.88), rgba(0, 0, 0, 1) calc(var(--aura-r) * 1)); mask-image: radial-gradient(circle var(--aura-r) at var(--aura-x) var(--aura-y), rgba(0, 0, 0, calc(1 - var(--aura-s) * 0.820)) calc(var(--aura-r) * 0), rgba(0, 0, 0, calc(1 - var(--aura-s) * 0.791)) calc(var(--aura-r) * 0.12), rgba(0, 0, 0, calc(1 - var(--aura-s) * 0.700)) calc(var(--aura-r) * 0.25), rgba(0, 0, 0, calc(1 - var(--aura-s) * 0.561)) calc(var(--aura-r) * 0.38), rgba(0, 0, 0, calc(1 - var(--aura-s) * 0.410)) calc(var(--aura-r) * 0.5), rgba(0, 0, 0, calc(1 - var(--aura-s) * 0.259)) calc(var(--aura-r) * 0.62), rgba(0, 0, 0, calc(1 - var(--aura-s) * 0.120)) calc(var(--aura-r) * 0.75), rgba(0, 0, 0, calc(1 - var(--aura-s) * 0.029)) calc(var(--aura-r) * 0.88), rgba(0, 0, 0, 1) calc(var(--aura-r) * 1)); }
canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
`;
    }
  });

  // js/webdock/content.js
  var content_exports = {};
  __export(content_exports, {
    REVEAL_LEVELS: () => REVEAL_LEVELS,
    SHIELDED_EVENTS: () => SHIELDED_EVENTS,
    WEB_HIDE_DELAY: () => WEB_HIDE_DELAY,
    createRevealGuard: () => createRevealGuard,
    embedUrl: () => embedUrl2,
    shieldHost: () => shieldHost
  });
  function scopeCss(text2) {
    return text2.replace(/\/\*[\s\S]*?\*\//g, "").replace(/@font-face\s*\{[^}]*\}/g, "").replace(/url\((?:'[^']*'|"[^"]*"|[^)]*)\)/g, "none").replace(/:root\b/g, ".hush-root").replace(/(^|[\s,{}>+~(])(?:html|body)(?=[\s.,:{>[#)])/g, "$1.hush-root");
  }
  async function loadStyles() {
    let text2 = "";
    const reply = await send({ type: "hush:webdock-css" });
    if (shutDownDone) return;
    if (typeof reply?.css === "string") text2 = scopeCss(reply.css);
    const css = `${text2}
${OWN_CSS}`;
    try {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(css);
      shadow.adoptedStyleSheets = [sheet];
    } catch {
      const style = document.createElement("style");
      style.textContent = css;
      shadow.prepend(style);
    }
  }
  function shieldHost(target, { onPress } = {}) {
    const stop = (event) => {
      event.stopPropagation();
      if (event.type === "pointerdown") onPress?.(event);
      const inField = event.composedPath().some((node) => node?.matches?.(FORM_FIELD));
      if (!inField && (event.type === "mousedown" || event.type === "dragstart" || event.type === "selectstart") && event.cancelable) event.preventDefault();
    };
    SHIELDED_EVENTS.forEach((type) => target.addEventListener(type, stop));
  }
  function mount() {
    if (mounted) return;
    mounted = true;
    host = document.createElement("hush-dock");
    shadow = host.attachShadow({ mode: "closed" });
    shieldHost(host, {
      // A press while the dock is fading out keeps it.
      onPress: () => {
        if (refs.root?.classList.contains("dock-leaving")) setDockVisible(true);
      }
    });
    const root = document.createElement("div");
    root.className = "hush-root";
    root.innerHTML = `
    <div class="dock-wrap" id="dockWrap">
      <div class="dock glass" id="dock" role="toolbar"></div>
      <button class="webdock-gear" type="button" aria-haspopup="menu" aria-expanded="false">${GEAR}</button>
    </div>
    <div class="dock-tooltip" id="dockTooltip" aria-hidden="true"></div>
    <div class="context-menu glass webdock-menu" id="contextMenu" role="menu" aria-hidden="true"></div>`;
    shadow.append(root);
    refs = {
      root,
      wrap: root.querySelector(".dock-wrap"),
      dock: root.querySelector(".dock"),
      gear: root.querySelector(".webdock-gear"),
      tip: root.querySelector(".dock-tooltip"),
      menu: root.querySelector(".context-menu")
    };
    bindDock();
    loadStyles().then(() => {
      (document.documentElement || document.body).append(host);
      render();
    });
  }
  function unmount() {
    if (!mounted) return;
    panel?.destroy();
    panel = null;
    host?.remove();
    host = null;
    shadow = null;
    refs = {};
    mounted = false;
  }
  function applyLook() {
    const root = refs.root;
    root.className = ["hush-root", ...(snapshot.classes || []).filter((name) => /^[a-z0-9-]+$/.test(name))].join(" ");
    if (!snapshot.magnify) root.classList.add("no-magnify");
    Object.entries(snapshot.dataset || {}).forEach(([key, value]) => {
      if (/^[a-zA-Z]+$/.test(key)) root.dataset[key] = String(value);
    });
    root.dataset.dockSide = "bottom";
    root.removeAttribute("style");
    Object.entries(snapshot.vars || {}).forEach(([name, value]) => {
      if (/^--[a-z0-9-]+$/i.test(name) && !/url\(/i.test(String(value))) root.style.setProperty(name, String(value));
    });
    root.classList.toggle("dock-autohide", autoHideOn());
    root.classList.toggle("dock-visible", dockVisible);
    root.classList.toggle("is-fullscreen", !!document.fullscreenElement);
  }
  function itemLabel(item) {
    if (item.app === "player") {
      const view = playerViewState;
      return view?.url && (view.title || view.label) ? `${t("Player")} · ${view.title || view.label}` : `${t("Player")} · ${t("Musik")}`;
    }
    if (item.app) return t(APP_LABELS[item.app] || item.title || "");
    if (item.kind === "folder") return `${item.title} · ${t("Ordner")}`;
    let site = "";
    try {
      site = new URL(item.url).hostname.replace(/^www\./, "");
    } catch {
    }
    return `${item.title} · ${site || t("Lesezeichen")}`;
  }
  function iconFor(item, size) {
    if (item.kind === "link") {
      const wrap = itemIcon({ title: item.title, url: item.url, favIconUrl: item.favicon || "" }, size);
      if (item.darkFavicon) wrap.classList.add("is-dark-favicon");
      return wrap;
    }
    if (item.kind === "folder") return itemIcon({ kind: "folder" }, size);
    return itemIcon({ app: item.app }, size);
  }
  function render() {
    if (!refs.dock) return;
    useLanguage(snapshot.language);
    applyLook();
    const size = Number(snapshot.iconSize) || 46;
    refs.dock.innerHTML = "";
    refs.dock.style.setProperty("--dock-icon", `${size}px`);
    refs.dock.setAttribute("aria-label", "Dock");
    const groups = (snapshot.groups || []).map((group) => group.filter((item) => item.app !== "player" || snapshot.playerEnabled !== false)).filter((group) => group.length);
    groups.forEach((group) => {
      group.filter((item) => item.app !== "widgets").forEach((item) => {
        const button2 = document.createElement("button");
        button2.type = "button";
        button2.className = "dock-item";
        button2.dataset.id = item.id;
        if (item.source === "dock-pinned") button2.classList.add("is-pinned");
        if (item.kind === "link" && openHosts.has(hostKey(item.url))) button2.classList.add("is-running");
        const label = itemLabel(item);
        button2.setAttribute("aria-label", label);
        button2.dataset.tooltip = label;
        button2._item = item;
        const iconWrap = document.createElement("span");
        iconWrap.className = "dock-item__icon";
        iconWrap.append(iconFor(item, size));
        button2.append(iconWrap);
        const dot = document.createElement("span");
        dot.className = "dock-item__dot";
        button2.append(dot);
        if (item.app === "player") {
          button2.classList.add("dock-item--player");
          const eq = document.createElement("span");
          eq.className = "dock-item__eq";
          eq.setAttribute("aria-hidden", "true");
          for (let i = 0; i < 4; i += 1) eq.append(document.createElement("i"));
          button2.append(eq);
        }
        refs.dock.append(button2);
      });
    });
    appendPinButton(size);
    refs.gear.title = t("Dock-Optionen");
    refs.gear.setAttribute("aria-label", t("Dock-Optionen"));
    syncPlayerButton();
    syncVisibility();
  }
  function pageUrl(raw) {
    try {
      const url = new URL(raw);
      if (!/^https?:$/.test(url.protocol)) return "";
      url.hash = "";
      let text2 = url.href;
      if (url.pathname !== "/" && text2.endsWith("/") && !url.search) text2 = text2.slice(0, -1);
      else if (url.pathname === "/" && !url.search) text2 = `${url.origin}/`;
      return text2;
    } catch {
      return "";
    }
  }
  function pinnedHere() {
    const here = pageUrl(location.href);
    return (snapshot.groups || []).some((group) => group.some((item) => item.source === "dock-pinned" && item.url && pageUrl(item.url) === here));
  }
  function appendPinButton(size) {
    if (!pageUrl(location.href)) return;
    const button2 = document.createElement("button");
    button2.type = "button";
    button2.className = "dock-item webdock-pin";
    const iconWrap = document.createElement("span");
    iconWrap.className = "dock-item__icon";
    iconWrap.append(builtinIcon("pin", size));
    button2.append(iconWrap);
    refs.dock.append(button2);
    refs.pin = button2;
    syncPinButton();
  }
  function syncPinButton() {
    const button2 = refs.pin;
    if (!button2) return;
    const pinned = pinnedHere();
    button2.classList.toggle("is-active", pinned);
    button2.classList.toggle("is-busy", pinBusy);
    button2.setAttribute("aria-pressed", String(pinned));
    const label = pinned ? t("Diese Seite vom Dock lösen") : t("Diese Seite im Dock anheften");
    button2.dataset.tooltip = label;
    button2.setAttribute("aria-label", label);
  }
  async function togglePin() {
    if (pinBusy) return;
    const url = pageUrl(location.href);
    if (!url) return;
    pinBusy = true;
    syncPinButton();
    const type = pinnedHere() ? "hush:unpin-url" : "hush:pin-url";
    const title = String(document.title || "").replace(/\s+/g, " ").trim().slice(0, 80) || HOST;
    await send({ type, url, title });
    pinBusy = false;
    syncPinButton();
  }
  function hostKey(url) {
    try {
      return new URL(url).hostname.replace(/^www\./, "");
    } catch {
      return "";
    }
  }
  function refreshOpenHosts() {
    send({ type: "hush:tab-hosts" }).then((result) => {
      if (!result) return;
      openHosts = new Set(result.hosts || []);
      refs.dock?.querySelectorAll(".dock-item").forEach((button2) => {
        const item = button2._item;
        if (item?.kind === "link") button2.classList.toggle("is-running", openHosts.has(hostKey(item.url)));
      });
    });
  }
  function blocked() {
    return prefs.disabled || prefs.blocked.includes(HOST) || hiddenForNow;
  }
  function syncVisibility() {
    if (blocked()) {
      unmount();
      return;
    }
    if (!mounted) mount();
  }
  function createRevealGuard(now = () => performance.now()) {
    let level = 0;
    let lastSlip = 0;
    let shownAt = 0;
    let touched = false;
    let hiddenAt = -Infinity;
    let slipCounted = false;
    function relax() {
      if (level > 0 && now() - lastSlip > RELAX_MS) {
        level -= 1;
        lastSlip = now();
      }
    }
    function slip() {
      if (slipCounted) return;
      slipCounted = true;
      level = Math.min(REVEAL_LEVELS.length - 1, level + 1);
      lastSlip = now();
    }
    return {
      get level() {
        relax();
        return level;
      },
      rule() {
        relax();
        return REVEAL_LEVELS[level];
      },
      shown() {
        shownAt = now();
        touched = false;
        slipCounted = false;
      },
      /** The pointer was on an icon (not just over the glass). */
      touched() {
        touched = true;
      },
      used() {
        level = 0;
        touched = true;
      },
      hidden({ quiet = false } = {}) {
        hiddenAt = now();
        if (!quiet && !touched && hiddenAt - shownAt < QUICK_LEAVE_MS) slip();
      },
      /** A click on the page; `nearDock` = in the lower part of the window. */
      pageClick(nearDock) {
        if (nearDock && now() - hiddenAt < PAGE_CLICK_WINDOW_MS) {
          slipCounted = false;
          slip();
        }
      },
      reset() {
        level = 0;
        lastSlip = 0;
      }
    };
  }
  function autoHideOn() {
    return prefs.autoHide !== false;
  }
  function alive() {
    try {
      return !!chromeApi5?.runtime?.id;
    } catch {
      return false;
    }
  }
  function holdOpen() {
    return !!(panel?.isOpen() || refs.menu?.classList.contains("is-open"));
  }
  function setDockVisible(visible, { quiet = false } = {}) {
    if (!refs.root) return;
    clearTimeout(hideTimer);
    clearTimeout(exitTimer);
    if (visible) {
      clearTimeout(dwellTimer);
      dwellTimer = 0;
      if (!dockVisible) guard.shown();
      dockVisible = true;
      refs.root.classList.add("dock-visible");
      refs.root.classList.remove("dock-leaving");
      return;
    }
    if (!dockVisible) return;
    refs.root.classList.add("dock-leaving");
    hideTip();
    hideTimer = setTimeout(() => {
      dockVisible = false;
      refs.root?.classList.remove("dock-visible", "dock-leaving");
      resetMagnify();
      guard.hidden({ quiet });
    }, WEB_HIDE_DELAY);
  }
  function atEdge(y, edge) {
    return y >= window.innerHeight - edge;
  }
  function overDock(x, y, margin) {
    const rect = refs.wrap?.getBoundingClientRect();
    if (!rect || !rect.width) return false;
    return x >= rect.left - margin && x <= rect.right + margin && y >= rect.top - margin && y <= rect.bottom + margin;
  }
  function onPointerMove(event) {
    if (!refs.root || !autoHideOn()) return;
    if (!alive()) {
      shutDown();
      return;
    }
    lastPointer = { x: event.clientX, y: event.clientY, dy: event.clientY - lastPointer.y };
    if (holdOpen()) {
      setDockVisible(true);
      return;
    }
    if (dockVisible) {
      setDockVisible(overDock(event.clientX, event.clientY, KEEP_MARGIN) || atEdge(event.clientY, REVEAL_LEVELS[0].edge));
      return;
    }
    const rule = guard.rule();
    if (!atEdge(event.clientY, rule.edge)) {
      clearTimeout(dwellTimer);
      dwellTimer = 0;
      return;
    }
    if (!rule.dwell) {
      setDockVisible(true);
      return;
    }
    if (!dwellTimer) {
      dwellTimer = setTimeout(() => {
        dwellTimer = 0;
        if (atEdge(lastPointer.y, guard.rule().edge)) setDockVisible(true);
      }, rule.dwell);
    }
  }
  function onPageLeave(event) {
    clearTimeout(dwellTimer);
    dwellTimer = 0;
    if (!refs.root || !autoHideOn() || holdOpen()) return;
    const throughBottom = event && event.clientY >= window.innerHeight - 24 && lastPointer.dy >= 0;
    if (throughBottom && !dockVisible && guard.rule().exit) setDockVisible(true);
    if (!dockVisible) return;
    clearTimeout(exitTimer);
    exitTimer = setTimeout(() => {
      if (!overDock(lastPointer.x, lastPointer.y, KEEP_MARGIN)) setDockVisible(false, { quiet: true });
    }, throughBottom ? 1100 : 0);
  }
  function onPageClick(event) {
    if (!autoHideOn() || !refs.root) return;
    guard.pageClick(event.clientY >= window.innerHeight - 160);
  }
  function shutDown() {
    if (shutDownDone) return;
    shutDownDone = true;
    life.abort();
    clearTimeout(hideTimer);
    clearTimeout(dwellTimer);
    clearTimeout(exitTimer);
    try {
      if (storageListener) chromeApi5.storage.onChanged.removeListener(storageListener);
    } catch {
    }
    try {
      panel?.close?.();
    } catch {
    }
    try {
      closeEmbed({ instant: true });
    } catch {
    }
    try {
      overlay?.destroy();
    } catch {
    }
    try {
      unmount();
    } catch {
    }
  }
  function ext(fn, fallback = null) {
    if (shutDownDone) return fallback;
    if (!alive()) {
      shutDown();
      return fallback;
    }
    try {
      return fn();
    } catch (error) {
      if (!alive() || /context invalidated/i.test(String(error?.message || error))) shutDown();
      return fallback;
    }
  }
  function showTip(button2) {
    const text2 = button2?.dataset.tooltip;
    if (!text2 || !refs.tip) return;
    refs.tip.textContent = text2;
    refs.tip.classList.add("is-visible");
    refs.tip.setAttribute("aria-hidden", "false");
    const rect = button2.getBoundingClientRect();
    const width = refs.tip.offsetWidth || 160;
    const left = Math.min(Math.max(rect.left + rect.width / 2, width / 2 + 8), window.innerWidth - width / 2 - 8);
    refs.tip.style.left = `${left}px`;
    refs.tip.style.top = `${Math.max(48, rect.top - 12)}px`;
  }
  function hideTip() {
    refs.tip?.classList.remove("is-visible");
    refs.tip?.setAttribute("aria-hidden", "true");
  }
  function bounce(node) {
    if (!node || refs.root?.classList.contains("reduced-motion")) return;
    node.classList.remove("is-bouncing");
    void node.offsetWidth;
    node.classList.add("is-bouncing");
    setTimeout(() => node.classList.remove("is-bouncing"), 400);
  }
  function send(message) {
    return ext(() => chromeApi5.runtime.sendMessage(message).catch((error) => {
      if (/context invalidated/i.test(String(error?.message || error))) shutDown();
      return null;
    }), Promise.resolve(null));
  }
  function activate(button2, event) {
    guard.used();
    hideTip();
    bounce(button2);
    if (button2.classList.contains("webdock-pin")) {
      togglePin();
      return;
    }
    const item = button2._item;
    if (!item) return;
    if (item.app === "player") {
      togglePlayer();
      return;
    }
    const tab = event.button === 1 || event.metaKey || event.ctrlKey;
    if (item.app) {
      if (tab || !openEmbed(item.app)) send({ type: "hush:open-app", app: item.app });
      return;
    }
    if (item.kind === "folder") {
      if (tab || !openEmbed("finder", item.folderId ? { folder: item.folderId } : {})) send({ type: "hush:open-app", app: "finder" });
      return;
    }
    const newTab = event.button === 1 || event.metaKey || event.ctrlKey;
    send({ type: "hush:open-url", url: item.url, newTab });
  }
  function extensionOrigin() {
    return ext(() => new URL(chromeApi5.runtime.getURL("")).origin, "");
  }
  function embedUrl2(app, extra = {}) {
    if (!EMBED_APPS.has(app)) return "";
    const params = new URLSearchParams({ embed: app });
    Object.entries(extra).forEach(([key, value]) => {
      if (/^[a-z]+$/.test(key) && value) params.set(key, String(value).slice(0, 200));
    });
    return ext(() => chromeApi5.runtime.getURL(`newtab.html?${params}`), "");
  }
  function openEmbed(app, extra = {}) {
    if (!refs.root || shutDownDone) return false;
    const url = embedUrl2(app, extra);
    if (!url) return false;
    closeEmbed({ instant: true });
    const layer = document.createElement("div");
    layer.className = "webdock-embed";
    const frame = document.createElement("iframe");
    frame.className = "webdock-embed__frame";
    frame.title = "Hush";
    frame.setAttribute("allowtransparency", "true");
    frame.allow = "clipboard-read; clipboard-write; fullscreen";
    frame.src = url;
    layer.append(frame);
    refs.root.prepend(layer);
    const origin = extensionOrigin();
    const onMessage = (event) => {
      if (event.source !== frame.contentWindow || event.origin !== origin) return;
      const type = event.data?.type;
      if (type === "hush-embed:ready") {
        clearTimeout(embed?.timer);
        layer.classList.add("is-open");
      } else if (type === "hush-embed:close") {
        closeEmbed();
      }
    };
    const onKey = (event) => {
      if (event.key === "Escape" && !event.defaultPrevented) closeEmbed();
    };
    window.addEventListener("message", onMessage);
    window.addEventListener("keydown", onKey, true);
    const timer = setTimeout(() => {
      if (embed?.layer !== layer || layer.classList.contains("is-open")) return;
      closeEmbed({ instant: true });
      send({ type: "hush:open-app", app });
    }, EMBED_READY_TIMEOUT_MS);
    embed = { layer, frame, onMessage, onKey, timer };
    setTimeout(() => {
      try {
        frame.focus();
      } catch {
      }
    }, 60);
    return true;
  }
  function closeEmbed({ instant = false } = {}) {
    if (!embed) return;
    const { layer, onMessage, onKey, timer } = embed;
    embed = null;
    clearTimeout(timer);
    window.removeEventListener("message", onMessage);
    window.removeEventListener("keydown", onKey, true);
    if (instant || !layer.classList.contains("is-open")) {
      layer.remove();
      return;
    }
    layer.classList.remove("is-open");
    layer.classList.add("is-leaving");
    setTimeout(() => layer.remove(), 240);
  }
  function magnify(x) {
    if (!snapshot.magnify || !refs.dock) return;
    const base = Number(snapshot.iconSize) || 46;
    refs.dock.querySelectorAll(".dock-item").forEach((button2) => {
      const rect = button2.getBoundingClientRect();
      const influence = Math.exp(-Math.pow(Math.abs(x - (rect.left + rect.width / 2)) / 92, 2));
      const scale = 1 + influence * 0.16;
      button2.style.setProperty("--dock-scale", scale.toFixed(3));
      button2.style.setProperty("--dock-lift", `${(-6 * influence).toFixed(1)}px`);
      button2.style.setProperty("--dock-extra", `${((scale - 1) * base / 2).toFixed(1)}px`);
      button2.style.zIndex = String(Math.round(10 + influence * 12));
    });
  }
  function resetMagnify() {
    refs.dock?.querySelectorAll(".dock-item").forEach((button2) => {
      button2.style.setProperty("--dock-scale", "1");
      button2.style.setProperty("--dock-lift", "0px");
      button2.style.setProperty("--dock-extra", "0px");
      button2.style.zIndex = "";
    });
  }
  function closeMenu() {
    if (!refs.menu) return;
    refs.menu.classList.remove("is-open");
    refs.menu.setAttribute("aria-hidden", "true");
    refs.gear.setAttribute("aria-expanded", "false");
  }
  async function savePrefs(next) {
    prefs = sanitizeWebDockPrefs(next);
    await ext(() => chromeApi5.storage.local.set({ [WEB_DOCK_PREFS_KEY]: prefs }).catch(() => {
    }));
  }
  function openMenu() {
    const entries = [
      {
        icon: "eye",
        label: t("Auf dieser Website nie mehr anzeigen"),
        hint: HOST,
        action: () => savePrefs({ ...prefs, blocked: [...prefs.blocked, HOST] })
      },
      {
        icon: "clock",
        label: t("Vorerst ausblenden"),
        hint: t("Erscheint beim nächsten Neuladen wieder"),
        action: () => {
          hiddenForNow = true;
          syncVisibility();
        }
      },
      {
        icon: "desktop",
        label: t("Auf keiner Website anzeigen"),
        hint: t("Nur noch auf dem Hush-Startbildschirm"),
        danger: true,
        action: () => savePrefs({ ...prefs, disabled: true })
      }
    ];
    const menu = refs.menu;
    menu.innerHTML = "";
    entries.forEach((entry) => {
      const button2 = document.createElement("button");
      button2.type = "button";
      button2.className = `context-item${entry.danger ? " context-item--danger" : ""}`;
      button2.setAttribute("role", "menuitem");
      button2.append(iconEl(entry.icon, "context-item__icon"));
      const label = document.createElement("span");
      label.className = "context-item__label";
      label.textContent = entry.label;
      const hint = document.createElement("small");
      hint.className = "context-item__hint";
      hint.textContent = entry.hint;
      label.append(hint);
      button2.append(label);
      button2.addEventListener("click", (event) => {
        event.stopPropagation();
        closeMenu();
        entry.action();
      });
      menu.append(button2);
    });
    menu.classList.add("is-open");
    menu.setAttribute("aria-hidden", "false");
    refs.gear.setAttribute("aria-expanded", "true");
    menu.style.visibility = "hidden";
    requestAnimationFrame(() => {
      const gear = refs.gear.getBoundingClientRect();
      const rect = menu.getBoundingClientRect();
      menu.style.left = `${Math.min(Math.max(8, gear.right - rect.width), window.innerWidth - rect.width - 8)}px`;
      menu.style.top = `${Math.max(8, gear.top - rect.height - 8)}px`;
      menu.style.visibility = "";
      menu.querySelector("button")?.focus({ preventScroll: true });
    });
  }
  function bindDock() {
    refs.dock.addEventListener("click", (event) => {
      const button2 = event.target.closest(".dock-item");
      if (button2) activate(button2, event);
    });
    refs.dock.addEventListener("auxclick", (event) => {
      const button2 = event.target.closest(".dock-item");
      if (button2 && event.button === 1) {
        event.preventDefault();
        activate(button2, event);
      }
    });
    refs.dock.addEventListener("pointerover", (event) => {
      const button2 = event.target.closest(".dock-item");
      if (button2) showTip(button2);
    });
    refs.dock.addEventListener("pointerout", (event) => {
      if (!event.relatedTarget || !refs.dock.contains(event.relatedTarget)) hideTip();
    });
    refs.dock.addEventListener("pointermove", (event) => magnify(event.clientX));
    refs.dock.addEventListener("pointerleave", resetMagnify);
    refs.dock.addEventListener("pointerover", (event) => {
      if (event.target.closest(".dock-item")) guard.touched();
    });
    refs.gear.addEventListener("click", (event) => {
      guard.used();
      event.stopPropagation();
      hideTip();
      if (refs.menu.classList.contains("is-open")) closeMenu();
      else openMenu();
    });
    refs.root.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
  }
  function playerButton() {
    return refs.dock?.querySelector(".dock-item--player") || null;
  }
  function syncPlayerButton() {
    const button2 = playerButton();
    if (!button2) return;
    const view = playerViewState;
    button2.classList.toggle("is-playing", !!view?.playing);
    button2.classList.toggle("is-running", !!view?.url && view.status !== "idle" && view.status !== "empty");
    const label = itemLabel(button2._item);
    button2.dataset.tooltip = label;
    button2.setAttribute("aria-label", label);
    button2.style.setProperty("--beat", "0");
    button2.style.setProperty("--energy", "0");
  }
  function ensurePanel() {
    if (panel || !refs.root) return panel;
    client ||= createPlayerClient();
    panel = createPlayerPanel({
      mount: refs.root,
      client,
      t,
      fx: fxStore(),
      anchor: () => {
        const rect = playerButton()?.getBoundingClientRect();
        return rect && rect.width ? rect : null;
      },
      side: () => "bottom",
      isToggle: (path) => path.some((node) => node?.classList?.contains?.("dock-item--player")),
      onClose: () => playerButton()?.classList.remove("is-open"),
      onChange: (view) => {
        playerViewState = view;
        syncPlayerButton();
      }
    });
    return panel;
  }
  function togglePlayer() {
    const instance = ensurePanel();
    if (!instance) return;
    if (instance.isOpen()) {
      instance.close();
      return;
    }
    playerButton()?.classList.add("is-open");
    instance.open();
  }
  function fxStore() {
    fx ||= createFxStore();
    return fx;
  }
  function watchPlayer() {
    client ||= createPlayerClient();
    overlay ||= createMusicOverlay({ fx: fxStore(), view: () => playerViewState, alive: () => alive() && !shutDownDone });
    client.ready.then(() => {
      playerViewState = playerView(client.snapshot());
      syncPlayerButton();
      overlay?.sync();
    });
    client.subscribe((snap) => {
      playerViewState = playerView(snap);
      syncPlayerButton();
      overlay?.sync();
    });
    fxStore().ready.then(() => overlay?.sync());
  }
  async function start() {
    if (window.top !== window || !/^https?:$/.test(location.protocol)) return;
    const stored = await ext(() => chromeApi5.storage.local.get([WEB_DOCK_SNAPSHOT_KEY, WEB_DOCK_PREFS_KEY]).catch(() => null));
    if (!stored || shutDownDone) return;
    if (stored[WEB_DOCK_SNAPSHOT_KEY]?.groups) snapshot = stored[WEB_DOCK_SNAPSHOT_KEY];
    prefs = sanitizeWebDockPrefs(stored[WEB_DOCK_PREFS_KEY]);
    storageListener = (changes, area) => {
      if (area !== "local" || shutDownDone) return;
      if (!alive()) {
        shutDown();
        return;
      }
      if (changes[WEB_DOCK_PREFS_KEY]) {
        prefs = sanitizeWebDockPrefs(changes[WEB_DOCK_PREFS_KEY].newValue);
        syncVisibility();
        if (refs.root) applyLook();
      }
      if (changes[WEB_DOCK_SNAPSHOT_KEY]?.newValue?.groups) {
        snapshot = changes[WEB_DOCK_SNAPSHOT_KEY].newValue;
        render();
        panel?.relocalize();
      }
    };
    ext(() => chromeApi5.storage.onChanged.addListener(storageListener));
    watchPlayer();
    syncVisibility();
    refreshOpenHosts();
    const on = (target, type, fn, options = {}) => target.addEventListener(type, (event) => {
      if (shutDownDone) return;
      if (!alive()) {
        shutDown();
        return;
      }
      fn(event);
    }, { ...options, signal: life.signal });
    on(document, "visibilitychange", () => {
      overlay?.sync();
      if (!document.hidden) refreshOpenHosts();
    });
    on(document, "fullscreenchange", () => refs.root?.classList.toggle("is-fullscreen", !!document.fullscreenElement));
    on(window, "pointermove", onPointerMove, { passive: true });
    on(window, "resize", () => panel?.reposition());
    on(document, "mouseout", (event) => {
      if (!event.relatedTarget) onPageLeave(event);
    });
    on(window, "blur", () => onPageLeave(null));
    on(document, "pointerdown", (event) => {
      if (host && event.composedPath().includes(host)) return;
      onPageClick(event);
      if (refs.menu?.classList.contains("is-open")) closeMenu();
    }, { capture: true });
    on(window, "pageshow", () => {
    });
  }
  var chromeApi5, HOST, FALLBACK_SNAPSHOT, GEAR, APP_LABELS, snapshot, prefs, hiddenForNow, host, shadow, refs, panel, client, playerViewState, mounted, OWN_CSS, SHIELDED_EVENTS, FORM_FIELD, pinBusy, openHosts, WEB_HIDE_DELAY, REVEAL_LEVELS, KEEP_MARGIN, QUICK_LEAVE_MS, PAGE_CLICK_WINDOW_MS, RELAX_MS, guard, dockVisible, hideTimer, dwellTimer, exitTimer, lastPointer, shutDownDone, life, storageListener, EMBED_APPS, EMBED_READY_TIMEOUT_MS, embed, fx, overlay;
  var init_content = __esm({
    "js/webdock/content.js"() {
      init_icons();
      init_i18n();
      init_client();
      init_panel();
      init_bridge();
      init_fx();
      init_overlay();
      chromeApi5 = globalThis.chrome;
      HOST = location.hostname.replace(/^www\./, "").toLowerCase();
      FALLBACK_SNAPSHOT = Object.freeze({
        version: 1,
        language: (navigator.language || "en").slice(0, 2),
        magnify: false,
        autoHide: false,
        playerEnabled: true,
        iconSize: 46,
        vars: {},
        dataset: { dockSide: "bottom", dockAlign: "center", dockStyle: "island" },
        classes: ["no-magnify"],
        groups: [
          [{ id: "app:finder", kind: "app", app: "finder", title: "Ablage", source: "dock-app" }],
          [
            { id: "app:settings", kind: "app", app: "settings", title: "Darstellung", source: "dock-app" },
            { id: "app:player", kind: "app", app: "player", title: "Player", source: "dock-app" }
          ]
        ]
      });
      GEAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.3 3.6h3.4l.5 2.3 1.7 1 2.2-.8 1.7 3-1.7 1.5v2l1.7 1.5-1.7 3-2.2-.8-1.7 1-.5 2.3h-3.4l-.5-2.3-1.7-1-2.2.8-1.7-3L6.1 13v-2L4.4 9.5l1.7-3 2.2.8 1.7-1 .3-2.3Z"/><circle cx="12" cy="12" r="2.6"/></svg>';
      APP_LABELS = {
        finder: "Ablage · Lesezeichen",
        settings: "Darstellung · Einstellungen",
        widgets: "Widgets · Desktop",
        spaces: "Hush Spaces"
      };
      snapshot = FALLBACK_SNAPSHOT;
      prefs = sanitizeWebDockPrefs({});
      hiddenForNow = false;
      host = null;
      shadow = null;
      refs = {};
      panel = null;
      client = null;
      playerViewState = null;
      mounted = false;
      OWN_CSS = `
:host { all: initial !important; position: fixed !important; left: 0 !important; top: 0 !important; width: 0 !important; height: 0 !important; z-index: 2147483646 !important; display: block !important; }
.hush-root { position: static !important; width: 0 !important; height: 0 !important; min-height: 0 !important; overflow: visible !important; background: none !important; margin: 0 !important; padding: 0 !important; color: var(--text); font-size: 13px; line-height: normal; }
.hush-root .dock-wrap, .hush-root.dock-autohide.dock-visible .dock-wrap { pointer-events: none !important; }
.hush-root .dock, .hush-root .dock-item, .hush-root .webdock-gear { pointer-events: auto !important; }
.hush-root.dock-autohide:not(.dock-visible) .dock, .hush-root.dock-autohide:not(.dock-visible) .dock-item,
.hush-root.dock-autohide:not(.dock-visible) .webdock-gear { pointer-events: none !important; }
.hush-root.dock-autohide.dock-visible.dock-leaving .dock-wrap { opacity: 0 !important; }
.hush-root.is-hidden .dock-wrap, .hush-root.is-hidden .hush-player { display: none !important; }
.hush-root.is-fullscreen .dock-wrap { display: none !important; }
.webdock-embed { position: fixed !important; inset: 0 !important; z-index: 60 !important; pointer-events: auto !important; background: rgba(0, 0, 0, .3); -webkit-backdrop-filter: blur(10px) saturate(1.1); backdrop-filter: blur(10px) saturate(1.1); opacity: 0; transition: opacity .22s ease; }
.webdock-embed.is-open { opacity: 1; }
.webdock-embed.is-leaving { opacity: 0; pointer-events: none !important; }
.webdock-embed__frame { position: absolute !important; inset: 0 !important; width: 100% !important; height: 100% !important; border: 0 !important; margin: 0 !important; padding: 0 !important; background: transparent !important; color-scheme: dark; display: block !important; }
.hush-root.is-hidden .webdock-embed, .hush-root.is-fullscreen .webdock-embed { display: none !important; }
.webdock-gear {
  position: absolute; top: 0; right: 4px; z-index: 3;
  width: 20px; height: 20px; padding: 0; display: grid; place-items: center;
  border-radius: 50%; border: 1px solid rgba(255, 255, 255, .22);
  background: rgba(var(--dock-rgb, 13, 13, 17), .92); color: rgba(240, 240, 245, .86);
  box-shadow: 0 4px 12px rgba(0, 0, 0, .35); cursor: pointer;
  opacity: 0; transform: scale(.8); transition: opacity .18s, transform .22s var(--spring, ease);
}
.webdock-gear svg { width: 13px; height: 13px; }
.dock-wrap:hover .webdock-gear, .webdock-gear:focus-visible, .webdock-gear[aria-expanded="true"] { opacity: 1; transform: scale(1); }
.webdock-gear:hover { color: #fff; }
.hush-root.theme-light .webdock-gear { background: rgba(245, 245, 248, .96); color: #16161c; border-color: rgba(0, 0, 0, .14); }
.hush-root .dock-item.webdock-pin .builtin-icon { opacity: .78; transition: opacity .18s, transform .2s var(--spring, ease); }
.hush-root .dock-item.webdock-pin:hover .builtin-icon { opacity: 1; }
.hush-root .dock-item.webdock-pin .builtin-icon .glyph svg { transition: transform .25s var(--spring, ease); transform-origin: 50% 85%; }
.hush-root .dock-item.webdock-pin .builtin-icon .glyph svg .pin-body { fill: currentColor; fill-opacity: 0; transition: fill-opacity .2s; }
.hush-root .dock-item.webdock-pin:hover .builtin-icon .glyph svg { transform: rotate(-12deg); }
.hush-root .dock-item.webdock-pin.is-active .builtin-icon { opacity: 1; box-shadow: inset 0 0 0 1.5px rgba(255, 255, 255, .5), 0 6px 18px rgba(0, 0, 0, .3); }
.hush-root .dock-item.webdock-pin.is-active .builtin-icon .glyph svg { transform: none; }
.hush-root .dock-item.webdock-pin.is-active .builtin-icon .glyph svg .pin-body { fill-opacity: .9; }
.hush-root .dock-item.webdock-pin.is-busy { pointer-events: none; }
.context-menu.webdock-menu { position: fixed; min-width: 260px; }
.context-menu.webdock-menu .context-item__hint { display: block; font-size: 10px; opacity: .55; margin-top: 2px; white-space: normal; }
.context-menu.webdock-menu .context-item { align-items: flex-start; height: auto; padding-top: 7px; padding-bottom: 7px; }
`;
      SHIELDED_EVENTS = Object.freeze([
        "pointerdown",
        "pointerup",
        "pointercancel",
        "mousedown",
        "mouseup",
        "click",
        "dblclick",
        "auxclick",
        "contextmenu",
        "touchstart",
        "touchmove",
        "touchend",
        "touchcancel",
        "keydown",
        "keyup",
        "keypress",
        "dragstart",
        "selectstart"
      ]);
      FORM_FIELD = "input, textarea, select, [contenteditable]";
      pinBusy = false;
      openHosts = /* @__PURE__ */ new Set();
      WEB_HIDE_DELAY = 240;
      REVEAL_LEVELS = Object.freeze([
        { edge: 6, dwell: 0, exit: true },
        { edge: 4, dwell: 300, exit: false },
        { edge: 3, dwell: 700, exit: false }
      ]);
      KEEP_MARGIN = 14;
      QUICK_LEAVE_MS = 900;
      PAGE_CLICK_WINDOW_MS = 1500;
      RELAX_MS = 3e4;
      guard = createRevealGuard();
      dockVisible = false;
      hideTimer = 0;
      dwellTimer = 0;
      exitTimer = 0;
      lastPointer = { x: 0, y: 0, dy: 0 };
      shutDownDone = false;
      life = new AbortController();
      storageListener = null;
      EMBED_APPS = /* @__PURE__ */ new Set(["finder", "settings", "widgets", "spaces"]);
      EMBED_READY_TIMEOUT_MS = 6e3;
      embed = null;
      fx = null;
      overlay = null;
      if (globalThis.chrome?.runtime?.id) start().catch(() => {
      });
    }
  });

  // js/webdock/entry.js
  (() => {
    if (window.top !== window || !/^https?:$/.test(location.protocol)) return;
    if (globalThis.__hushWebDock) return;
    globalThis.__hushWebDock = true;
    const go = () => {
      Promise.resolve().then(() => (init_content(), content_exports)).catch(() => {
      });
    };
    if (document.prerendering) document.addEventListener("prerenderingchange", go, { once: true });
    else go();
  })();
})();
