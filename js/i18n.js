export const LANGUAGES = ['en', 'de', 'ru'];
export const DEFAULT_LANGUAGE = 'en';

let current = DEFAULT_LANGUAGE;
let observer = null;
let applying = false;
const originalText = new WeakMap();
const originalAttr = new WeakMap();

const TRANSLATED_ATTRS = ['title', 'placeholder', 'aria-label', 'alt', 'data-tooltip', 'data-i18n-text'];



const M = {
  'Pulsar': { en: 'Pulsar', ru: 'Пульсар' },
  'Tunnel': { en: 'Tunnel', ru: 'Туннель' },
  'Vertikal': { en: 'Vertical', ru: 'Вертикальные' },
  'Variante': { en: 'Variant', ru: 'Вариант' },
  'Stunden oben, Minuten darunter – mit Sekunden und deiner Schrift': { en: 'Hours on top, minutes below – with seconds and your font', ru: 'Часы сверху, минуты снизу – с секундами и вашим шрифтом' },
  'Gestapelt': { en: 'Stacked', ru: 'Стопкой' },
  'Kontur': { en: 'Outline', ru: 'Контур' },
  'Leiste': { en: 'Rail', ru: 'Шкала' },
  'Klassisch oder vertikal mit eigener Schrift, oder wie auf dem iPhone-Sperrbildschirm': { en: 'Classic or vertical with your own font, or like the iPhone lock screen', ru: 'Классические или вертикальные со своим шрифтом, или как на экране блокировки iPhone' },
  'Raster für Widgets': { en: 'Grid for widgets', ru: 'Сетка для виджетов' },
  'Position und Größe der Widgets am selben Raster ausrichten': { en: 'Snap widget position and size to the same grid', ru: 'Выравнивать положение и размер виджетов по той же сетке' },
  'Ablage': { en: 'Files', ru: 'Файлы' },
  'Darstellung': { en: 'Appearance', ru: 'Оформление' },
  'Ablage · Lesezeichen': { en: 'Files · Bookmarks', ru: 'Файлы · Закладки' },
  'Darstellung · Einstellungen': { en: 'Appearance · Settings', ru: 'Оформление · Настройки' },
  'Ablage – Lesezeichen': { en: 'Files – Bookmarks', ru: 'Файлы – Закладки' },
  'Hush Suche': { en: 'Hush Search', ru: 'Поиск Hush' },
  'Desktop-Symbole': { en: 'Desktop icons', ru: 'Значки рабочего стола' },
  'HEUTE': { en: 'TODAY', ru: 'СЕГОДНЯ' },
  'Öffne die': { en: 'Open', ru: 'Откройте' },
  'und ziehe Lesezeichen oder Ordner hierher.': { en: 'and drag bookmarks or folders here.', ru: 'и перетащите сюда закладки или папки.' },
  'Hush': { en: 'Hush', ru: 'Hush' },
  'Schließen': { en: 'Close', ru: 'Закрыть' },
  'Bewegung & Glas': { en: 'Motion & Glass', ru: 'Движение и стекло' },
  'Animationen': { en: 'Animations', ru: 'Анимации' },
  'Ruhige, reduzierte Übergänge': { en: 'Calm, reduced transitions', ru: 'Спокойные, сдержанные переходы' },
  'Dock-Vergrößerung': { en: 'Dock magnification', ru: 'Увеличение дока' },
  'Dezente Bewegung, standardmäßig aus': { en: 'Subtle movement, off by default', ru: 'Лёгкое движение, по умолчанию выключено' },
  'Parallax-Hintergrund': { en: 'Parallax wallpaper', ru: 'Параллакс фона' },
  'Sehr leichte Bewegung': { en: 'Very subtle movement', ru: 'Очень лёгкое движение' },
  'Abdunklung': { en: 'Dimming', ru: 'Затемнение' },
  'Glas & Unschärfe': { en: 'Glass & blur', ru: 'Стекло и размытие' },
  'Dock': { en: 'Dock', ru: 'Док' },
  'Zuletzt besuchte Websites': { en: 'Recent websites', ru: 'Недавние сайты' },
  '8 Apps': { en: '8 apps', ru: '8 приложений' },
  'Hintergrund': { en: 'Wallpaper', ru: 'Фон' },
  'Eigenes Bild': { en: 'Custom image', ru: 'Своё изображение' },
  'Nachtgarten': { en: 'Night Garden', ru: 'Ночной сад' },
  'Desktop': { en: 'Desktop', ru: 'Рабочий стол' },
  'Anordnen': { en: 'Arrange', ru: 'Упорядочить' },
  'Leeren': { en: 'Clear', ru: 'Очистить' },
  'Einstellungen, Symbole und Pins bleiben lokal. Der Orbitron-Font ist eingebettet; Favicons kommen aus dem Browser-Cache bzw. direkt von offenen Tabs.': {
    en: 'Settings, icons and pins stay local. Fonts are bundled; favicons come from the browser cache or open tabs.',
    ru: 'Настройки, значки и закрепления остаются локальными. Шрифты встроены; значки сайтов берутся из кэша браузера или открытых вкладок.'
  },
  'Einstellungen, Symbole und Pins bleiben lokal. Alle Schriften sind eingebettet; Favicons kommen aus dem Browser-Cache bzw. direkt von offenen Tabs.': {
    en: 'Settings, icons and pins stay local. All fonts are bundled; favicons come from the browser cache or open tabs.',
    ru: 'Настройки, значки и закрепления остаются локальными. Все шрифты встроены; значки сайтов берутся из кэша браузера или открытых вкладок.'
  },
  'Lesezeichen, Websites und Befehle suchen …': { en: 'Search bookmarks, websites and commands …', ru: 'Поиск закладок, сайтов и команд …' },
  'Navigieren': { en: 'Navigate', ru: 'Навигация' },
  'Öffnen': { en: 'Open', ru: 'Открыть' },
  'Esc': { en: 'Esc', ru: 'Esc' },
  'Alle Lesezeichen': { en: 'All Bookmarks', ru: 'Все закладки' },
  'Lesezeichenleiste': { en: 'Bookmarks bar', ru: 'Панель закладок' },
  'Andere Lesezeichen': { en: 'Other bookmarks', ru: 'Другие закладки' },
  'Mobile Lesezeichen': { en: 'Mobile bookmarks', ru: 'Мобильные закладки' },
  'Zuletzt besucht': { en: 'Recent', ru: 'Недавние' },
  'Favoriten': { en: 'Favorites', ru: 'Избранное' },
  'Orte': { en: 'Locations', ru: 'Места' },
  'Befehle': { en: 'Commands', ru: 'Команды' },
  'Lesezeichen': { en: 'Bookmarks', ru: 'Закладки' },
  'Ordner': { en: 'Folder', ru: 'Папка' },
  'Website': { en: 'Website', ru: 'Сайт' },
  'App': { en: 'App', ru: 'Приложение' },
  'Objekt': { en: 'object', ru: 'объект' },
  'Objekte': { en: 'objects', ru: 'объектов' },
  'Keine Treffer': { en: 'No results', ru: 'Нет результатов' },
  'Noch nichts hier': { en: 'Nothing here yet', ru: 'Здесь пока пусто' },
  'Ziehe Lesezeichen aus einem Ordner hierher oder lege sie auf dem Desktop ab.': { en: 'Drag bookmarks from a folder here or place them on the desktop.', ru: 'Перетащите закладки из папки сюда или поместите их на рабочий стол.' },
  'Keine Treffer. Versuche einen anderen Begriff.': { en: 'No results. Try another term.', ru: 'Нет результатов. Попробуйте другой запрос.' },
  'Suchergebnisse · Ziehen zum Ablegen': { en: 'Search results · Drag to place', ru: 'Результаты поиска · Перетащите, чтобы добавить' },
  'Doppelklick öffnen · Ziehen zum Ablegen': { en: 'Double-click to open · Drag to place', ru: 'Двойной клик — открыть · Перетащите, чтобы добавить' },
  '· 1 ausgewählt': { en: '· 1 selected', ru: '· 1 выбрано' },
  ' · 1 ausgewählt': { en: ' · 1 selected', ru: ' · 1 выбрано' },
  'öffnen': { en: 'open', ru: 'открыть' },
  'öffnen oder ziehen': { en: 'open or drag', ru: 'открыть или перетащить' },
  'Zurück': { en: 'Back', ru: 'Назад' },
  'Vorwärts': { en: 'Forward', ru: 'Вперёд' },
  'Symbole': { en: 'Icons', ru: 'Значки' },
  'Liste': { en: 'List', ru: 'Список' },
  'Symbolansicht': { en: 'Icon view', ru: 'Значки' },
  'Listenansicht': { en: 'List view', ru: 'Список' },
  'In Lesezeichen suchen': { en: 'Search bookmarks', ru: 'Поиск в закладках' },
  'Aktualisieren': { en: 'Refresh', ru: 'Обновить' },
  'Minimieren': { en: 'Minimize', ru: 'Свернуть' },
  'Maximieren': { en: 'Maximize', ru: 'Развернуть' },
  'Lesezeichen & Verlauf aktualisiert': { en: 'Bookmarks & history refreshed', ru: 'Закладки и история обновлены' },
  'Ordner öffnen': { en: 'Open folder', ru: 'Открыть папку' },
  'In neuem Tab öffnen': { en: 'Open in new tab', ru: 'Открыть в новой вкладке' },
  'Im Hintergrund öffnen': { en: 'Open in background', ru: 'Открыть в фоне' },
  'Auf Desktop legen': { en: 'Place on Desktop', ru: 'Поместить на рабочий стол' },
  'Im Dock anheften': { en: 'Pin to Dock', ru: 'Закрепить в доке' },
  'In Ablage zeigen': { en: 'Reveal in Files', ru: 'Показать в Файлах' },
  'Verknüpfung entfernen': { en: 'Remove shortcut', ru: 'Удалить ярлык' },
  'Adresse kopieren': { en: 'Copy address', ru: 'Копировать адрес' },
  'Adresse kopiert': { en: 'Address copied', ru: 'Адрес скопирован' },
  'Vom Desktop entfernen': { en: 'Remove from Desktop', ru: 'Удалить с рабочего стола' },
  'Nicht mehr anheften': { en: 'Unpin', ru: 'Открепить' },
  'Ablage öffnen': { en: 'Open Files', ru: 'Открыть Файлы' },
  'Suche öffnen': { en: 'Open Search', ru: 'Открыть поиск' },
  'Such-Shortcut': { en: 'Search shortcut', ru: 'Горячая клавиша поиска' },
  'Such-Shortcut ändern': { en: 'Change search shortcut', ru: 'Изменить горячую клавишу поиска' },
  'Leertaste': { en: 'Space', ru: 'Пробел' },
  'Leertaste öffnet die Suche': { en: 'Space opens search', ru: 'Пробел открывает поиск' },
  'öffnet die Suche': { en: 'opens search', ru: 'открывает поиск' },
  'Taste drücken …': { en: 'Press a key …', ru: 'Нажмите клавишу …' },
  'Esc bricht ab': { en: 'Esc cancels', ru: 'Esc отменяет' },
  'Windows 10 links, Windows 11 zentriert': { en: 'Windows 10 left, Windows 11 centered', ru: 'Windows 10 слева, Windows 11 по центру' },
  'Lokale Vorschau': { en: 'Local preview', ru: 'Локальный предпросмотр' },
  'https://': { en: 'https://', ru: 'https://' },
  'Symbole anordnen': { en: 'Arrange icons', ru: 'Упорядочить значки' },
  'Hintergrundbild ändern …': { en: 'Change wallpaper …', ru: 'Сменить фон …' },
  'Darstellung …': { en: 'Appearance …', ru: 'Оформление …' },
  'Desktop leeren': { en: 'Clear Desktop', ru: 'Очистить рабочий стол' },
  'Darstellung öffnen': { en: 'Open Appearance', ru: 'Открыть оформление' },
  'Alle Lesezeichen und Ordner durchsuchen': { en: 'Browse all bookmarks and folders', ru: 'Просмотреть все закладки и папки' },
  'Glas, Bewegung, Hintergrund und Dock': { en: 'Glass, motion, wallpaper and Dock', ru: 'Стекло, движение, фон и док' },
  'Einstellungen': { en: 'Settings', ru: 'Настройки' },
  'Hintergrundbild ändern': { en: 'Change wallpaper', ru: 'Сменить фон' },
  'Eigenes Bild auswählen': { en: 'Choose your own image', ru: 'Выбрать своё изображение' },
  'Bild': { en: 'Image', ru: 'Изображение' },
  'Desktop-Symbole anordnen': { en: 'Arrange desktop icons', ru: 'Упорядочить значки рабочего стола' },
  'Symbole wieder im Raster ausrichten': { en: 'Snap icons back to grid', ru: 'Выровнять значки по сетке' },
  'Ordnen': { en: 'Arrange', ru: 'Упорядочить' },
  'Lesezeichen aktualisieren': { en: 'Refresh bookmarks', ru: 'Обновить закладки' },
  'Bookmarks und Verlauf neu laden': { en: 'Reload bookmarks and history', ru: 'Перезагрузить закладки и историю' },
  'Laden': { en: 'Load', ru: 'Загрузить' },
  'Verschieben': { en: 'Move', ru: 'Переместить' },
  'Sanft ablegen': { en: 'Drop gently', ru: 'Аккуратно отпустите' },
  'Bereits vorhanden': { en: 'Already there', ru: 'Уже есть' },
  'Verknüpfung ablegen': { en: 'Place shortcut', ru: 'Поместить ярлык' },
  'Zum Ablegen auf Desktop, Dock oder Entfernen ziehen': { en: 'Drag to Desktop, Dock or Remove to drop', ru: 'Перетащите на рабочий стол, док или «Удалить»' },
  'Im Dock angeheftet': { en: 'Pinned to Dock', ru: 'Закреплено в доке' },
  'Liegt schon auf dem Desktop': { en: 'Already on the Desktop', ru: 'Уже на рабочем столе' },
  'Vom Desktop entfernt': { en: 'Removed from Desktop', ru: 'Удалено с рабочего стола' },
  'Ist bereits im Dock angeheftet': { en: 'Already pinned to Dock', ru: 'Уже закреплено в доке' },
  'Nicht mehr angeheftet': { en: 'Unpinned', ru: 'Откреплено' },
  'Keine Verknüpfung vorhanden': { en: 'No shortcut to remove', ru: 'Нет ярлыка для удаления' },
  'Verknüpfung entfernt': { en: 'Shortcut removed', ru: 'Ярлык удалён' },
  'Symbole angeordnet': { en: 'Icons arranged', ru: 'Значки упорядочены' },
  'Der Desktop ist bereits leer': { en: 'The Desktop is already empty', ru: 'Рабочий стол уже пуст' },
  'Desktop geleert': { en: 'Desktop cleared', ru: 'Рабочий стол очищен' },
  'Rückgängig': { en: 'Undo', ru: 'Отменить' },
  'Diese Adresse kann nicht geöffnet werden.': { en: 'This address cannot be opened.', ru: 'Этот адрес нельзя открыть.' },
  'Konnte die Seite nicht öffnen.': { en: 'Could not open the page.', ru: 'Не удалось открыть страницу.' },
  'Diese Adresse kann aus Sicherheitsgründen nicht geöffnet werden.': { en: 'This address cannot be opened for security reasons.', ru: 'Этот адрес нельзя открыть по соображениям безопасности.' },
  'Bitte eine Bilddatei auswählen.': { en: 'Please choose an image file.', ru: 'Выберите файл изображения.' },
  'Neues Hintergrundbild gespeichert': { en: 'New wallpaper saved', ru: 'Новый фон сохранён' },
  'Das Bild konnte nicht gelesen werden.': { en: 'The image could not be read.', ru: 'Не удалось прочитать изображение.' },
  'Nachtgarten-Wallpaper wiederhergestellt': { en: 'Night Garden wallpaper restored', ru: 'Фон «Ночной сад» восстановлен' },
  'Bild konnte nicht geladen werden.': { en: 'Image could not be loaded.', ru: 'Не удалось загрузить изображение.' },
  'Lesefehler': { en: 'Read error', ru: 'Ошибка чтения' },
  'Hush: Aktualisierung fehlgeschlagen.': { en: 'Hush: Refresh failed.', ru: 'Hush: не удалось обновить.' },
  'Hush: Einstellungen konnten nicht gespeichert werden.': { en: 'Hush: Settings could not be saved.', ru: 'Hush: не удалось сохранить настройки.' },
  'Hush Desktop konnte nicht starten:': { en: 'Hush Desktop could not start:', ru: 'Hush Desktop не запустился:' },
  'Hush Desktop konnte nicht vollständig starten.': { en: 'Hush Desktop could not start completely.', ru: 'Hush Desktop запустился не полностью.' },
  'Webseite': { en: 'Website', ru: 'Сайт' },
  'Ohne Titel': { en: 'Untitled', ru: 'Без названия' },
  'gerade eben': { en: 'just now', ru: 'только что' },
  'Suche nach „?“': { en: 'Search', ru: 'Поиск' },

  
  'Sprache & Uhr': { en: 'Language & Clock', ru: 'Язык и часы' },
  'Sprache': { en: 'Language', ru: 'Язык' },
  'Sprache der Oberfläche': { en: 'Interface language', ru: 'Язык интерфейса' },
  'Englisch': { en: 'English', ru: 'Английский' },
  'Deutsch': { en: 'German', ru: 'Немецкий' },
  'Russisch': { en: 'Russian', ru: 'Русский' },
  'Uhr': { en: 'Clock', ru: 'Часы' },
  'Sekunden anzeigen': { en: 'Show seconds', ru: 'Показывать секунды' },
  'Zeit mit HH:MM:SS anzeigen': { en: 'Show time as HH:MM:SS', ru: 'Показывать время как ЧЧ:ММ:СС' },
  'Schrift': { en: 'Font', ru: 'Шрифт' },
  'Schriftart der Uhr': { en: 'Clock font', ru: 'Шрифт часов' },
  'Eigene Schriftdatei': { en: 'Custom font file', ru: 'Свой файл шрифта' },
  'Eigene Schriftdatei (lokal, .woff2/.ttf)': { en: 'Custom font file (local, .woff2/.ttf)', ru: 'Свой файл шрифта (локально, .woff2/.ttf)' },
  'Datei auswählen': { en: 'Choose file', ru: 'Выбрать файл' },
  'Keine Datei ausgewählt': { en: 'No file chosen', ru: 'Файл не выбран' },
  'Bitte eine .woff2- oder .ttf-Datei auswählen.': { en: 'Please choose a .woff2 or .ttf file.', ru: 'Выберите файл .woff2 или .ttf.' },
  'Schriftdatei gespeichert': { en: 'Font file saved', ru: 'Файл шрифта сохранён' },
  'Eigene Schrift aktiv': { en: 'Custom font active', ru: 'Пользовательский шрифт активен' },
  'Schriftdatei konnte nicht gelesen werden.': { en: 'The font file could not be read.', ru: 'Не удалось прочитать файл шрифта.' },
  'Display Editor öffnen': { en: 'Open Display Editor', ru: 'Открыть редактор экрана' },
  'Dock und Uhr frei positionieren': { en: 'Position the Dock and clock freely', ru: 'Свободно размещайте док и часы' },
  'Anzeige-Editor': { en: 'Display Editor', ru: 'Редактор экрана' },
  'Display Editor': { en: 'Display Editor', ru: 'Редактор экрана' },
  'Editor öffnen': { en: 'Open editor', ru: 'Открыть редактор' },
  'Ziehe das Dock an eine Kante. Ziehe die Uhr an eine beliebige Position; mit dem Griff unten rechts änderst du ihre Größe.': {
    en: 'Drag the Dock to an edge. Drag the clock anywhere; use the bottom-right handle to resize it.',
    ru: 'Перетащите док к краю. Часы можно переместить куда угодно; правый нижний маркер меняет размер.'
  },
  'Dock-Seite': { en: 'Dock side', ru: 'Сторона дока' },
  'Oben': { en: 'Top', ru: 'Верх' },
  'Rechts': { en: 'Right', ru: 'Право' },
  'Unten': { en: 'Bottom', ru: 'Низ' },
  'Links': { en: 'Left', ru: 'Лево' },
  'Uhr-Größe': { en: 'Clock size', ru: 'Размер часов' },
  'Zurücksetzen': { en: 'Reset', ru: 'Сбросить' },
  'Fertig': { en: 'Done', ru: 'Готово' },
  'Layout zurückgesetzt': { en: 'Layout reset', ru: 'Расположение сброшено' },
  'Position gespeichert': { en: 'Position saved', ru: 'Положение сохранено' },
  'Dock ziehen': { en: 'Drag Dock', ru: 'Перетащить док' },
  'Uhr ziehen': { en: 'Drag clock', ru: 'Перетащить часы' },
  'Größe ändern': { en: 'Resize', ru: 'Изменить размер' },
  'Editor schließen': { en: 'Close editor', ru: 'Закрыть редактор' },
  'Google-Suche': { en: 'Google Search', ru: 'Поиск Google' },
  'Verlauf': { en: 'History', ru: 'История' },
  'Websuche': { en: 'Web search', ru: 'Веб-поиск' },
  'Verlauf durchsuchen': { en: 'Search history', ru: 'Поиск в истории' },
  'Im Verlauf': { en: 'In history', ru: 'В истории' },
  'Website öffnen': { en: 'Open website', ru: 'Открыть сайт' },
  'Google-Suche öffnen': { en: 'Open Google Search', ru: 'Открыть поиск Google' },
  'Suchanfrage': { en: 'Search query', ru: 'Поисковый запрос' },
  'Suchergebnisse': { en: 'Search results', ru: 'Результаты поиска' },
  'Als Lesezeichen hinzufügen': { en: 'Add as bookmark', ru: 'Добавить в закладки' },
  'Lesezeichen hinzugefügt': { en: 'Bookmark added', ru: 'Закладка добавлена' },
  'Konnte Lesezeichen nicht hinzufügen': { en: 'Could not add bookmark', ru: 'Не удалось добавить закладку' },
  'Mit Google suchen': { en: 'Search with Google', ru: 'Найти в Google' },
  'Webadresse öffnen': { en: 'Open web address', ru: 'Открыть веб-адрес' },
  'In Google suchen': { en: 'Search on Google', ru: 'Найти в Google' },
  'Nach „?“ suchen': { en: 'Search', ru: 'Поиск' },
  'Keine Web-Treffer': { en: 'No web results', ru: 'Нет веб-результатов' },
  'Google öffnet die Suche in einem neuen Tab.': { en: 'Google opens the search in a tab.', ru: 'Google откроет поиск во вкладке.' },
  'Rechtsklick: Als Lesezeichen hinzufügen': { en: 'Right-click: Add as bookmark', ru: 'Правый клик: добавить в закладки' },

  'Zeit mit HH:MM.SS anzeigen': { en: 'Show time as HH:MM.SS', ru: 'Формат времени ЧЧ:ММ.СС' },
  'Lokal, .woff2 / .ttf / .otf': { en: 'Local, .woff2 / .ttf / .otf', ru: 'Локально, .woff2 / .ttf / .otf' },
  'Layout': { en: 'Layout', ru: 'Раскладка' },
  'Dock, Uhr, Farben und Größe': { en: 'Dock, clock, colors and size', ru: 'Док, часы, цвета и размер' },
  'Rastergröße': { en: 'Grid size', ru: 'Размер сетки' },
  'Symbole am Raster ausrichten': { en: 'Snap icons to the grid', ru: 'Выравнивать значки по сетке' },
  'Raster': { en: 'Grid', ru: 'Сетка' },
  'Hintergrund & Desktop': { en: 'Wallpaper & Desktop', ru: 'Фон и рабочий стол' },
  'Ziehe das Dock an eine Kante. Ziehe die Uhr frei; mit dem Griff unten rechts änderst du ihre Größe.': {
    en: 'Drag the Dock to an edge. Drag the clock freely; use the lower-right handle to resize it.',
    ru: 'Перетащите док к краю. Часы можно двигать свободно; правый нижний маркер меняет размер.'
  },
  'Uhrfarbe': { en: 'Clock color', ru: 'Цвет часов' },
  'Dockfarbe': { en: 'Dock color', ru: 'Цвет дока' },
  'Uhrfarbe Presets': { en: 'Clock color presets', ru: 'Пресеты цвета часов' },
  'Dockfarbe Presets': { en: 'Dock color presets', ru: 'Пресеты цвета дока' },
  'Weiß': { en: 'White', ru: 'Белый' },
  'Silber': { en: 'Silver', ru: 'Серебряный' },
  'Stahlblau': { en: 'Steel blue', ru: 'Стальной синий' },
  'Mauve': { en: 'Mauve', ru: 'Мов' },
  'Salbei': { en: 'Sage', ru: 'Шалфей' },
  'Rauchschwarz': { en: 'Smoke black', ru: 'Дымный чёрный' },
  'Graphit': { en: 'Graphite', ru: 'Графит' },
  'Nachtviolett': { en: 'Night violet', ru: 'Ночной фиолетовый' },
  'Petrol': { en: 'Petrol', ru: 'Петроль' },
  'Tiefrot': { en: 'Deep red', ru: 'Тёмно-красный' },
  'Umbenennen': { en: 'Rename', ru: 'Переименовать' },
  'Neuer Name': { en: 'New name', ru: 'Новое имя' },
  'Abbrechen': { en: 'Cancel', ru: 'Отмена' },
  'Speichern': { en: 'Save', ru: 'Сохранить' },
  'Symbol umbenannt': { en: 'Icon renamed', ru: 'Значок переименован' },
  'Name darf nicht leer sein': { en: 'Name cannot be empty', ru: 'Имя не может быть пустым' },
  'Themen': { en: 'Themes', ru: 'Темы' },
  'Thema': { en: 'Theme', ru: 'Тема' },
  'Fenster-Glas': { en: 'Window glass', ru: 'Стекло окон' },
  'Hintergrund leicht sichtbar, mit sanfter Unschärfe': { en: 'Background faintly visible with soft blur', ru: 'Фон слегко виден с мягким размытием' },
  'Auto-Ausblenden': { en: 'Auto-hide', ru: 'Автоскрытие' },
  'Dock erscheint an der gewählten Kante': { en: 'Dock appears at the chosen edge', ru: 'Док появляется у выбранного края' },
  'Dock-Stil': { en: 'Dock style', ru: 'Стиль дока' },
  'Island': { en: 'Island', ru: 'Остров' },
  'Windows 10': { en: 'Windows 10', ru: 'Windows 10' },
  'Windows 11': { en: 'Windows 11', ru: 'Windows 11' },
  'Transparenz': { en: 'Transparency', ru: 'Прозрачность' },
  'Unschärfe': { en: 'Blur', ru: 'Размытие' },
  'Rundung': { en: 'Corner radius', ru: 'Скругление' },
  'Darstellung · Hush': { en: 'Appearance · Hush', ru: 'Оформление · Hush' },
  'Symbolgröße': { en: 'Icon size', ru: 'Размер значков' },
  'Video-Hintergrund': { en: 'Video wallpaper', ru: 'Видеофон' },
  'Lokale Datei oder geprüfte Adresse': { en: 'Local file or verified URL', ru: 'Локальный файл или проверенный адрес' },
  'Eigenes Video': { en: 'Custom video', ru: 'Своё видео' },
  'Video entfernen': { en: 'Remove video', ru: 'Удалить видео' },
  'Anwenden': { en: 'Apply', ru: 'Применить' },
  'Video-URL': { en: 'Video URL', ru: 'URL видео' },
  'https://…/hintergrund.mp4': { en: 'https://…/background.mp4', ru: 'https://…/fon.mp4' },
  'Kein Video aktiv': { en: 'No video active', ru: 'Видео не активно' },
  'Lokales Video aktiv': { en: 'Local video active', ru: 'Локальное видео активно' },
  'Video-URL aktiv': { en: 'Video URL active', ru: 'URL видео активен' },
  'Adresse ändern …': { en: 'Change address …', ru: 'Изменить адрес …' },
  'Adresse ändern': { en: 'Change address', ru: 'Изменить адрес' },
  'Neue Adresse': { en: 'New address', ru: 'Новый адрес' },
  'Link gespeichert': { en: 'Link saved', ru: 'Ссылка сохранена' },
  'Bitte eine Videodatei auswählen.': { en: 'Please choose a video file.', ru: 'Выберите видеофайл.' },
  'Video-Hintergrund gespeichert': { en: 'Video wallpaper saved', ru: 'Видеофон сохранён' },
  'Video konnte nicht gespeichert werden.': { en: 'The video could not be saved.', ru: 'Не удалось сохранить видео.' },
  'Video-URL übernommen': { en: 'Video URL applied', ru: 'URL видео применён' },
  'Ungültige Video-Adresse': { en: 'Invalid video address', ru: 'Недействительный адрес видео' },
  'Video-Hintergrund entfernt': { en: 'Video wallpaper removed', ru: 'Видеофон удалён' },
  'Video ist zu groß (max. 150 MB).': { en: 'Video is too large (150 MB max).', ru: 'Видео слишком большое (максимум 150 МБ).' },
  'Island, Windows 10 oder Windows 11': { en: 'Island, Windows 10 or Windows 11', ru: 'Остров, Windows 10 или Windows 11' },
  'Kante': { en: 'Edge', ru: 'Край' },
  'Oben, rechts, unten oder links': { en: 'Top, right, bottom or left', ru: 'Вверху, справа, внизу или слева' },
  'Ausrichtung': { en: 'Alignment', ru: 'Выравнивание' },
  'Position innerhalb der Kante': { en: 'Position along the edge', ru: 'Положение вдоль края' },
  'Zentriert': { en: 'Centered', ru: 'По центру' },
  'Hintergrund-Pack': { en: 'Wallpaper pack', ru: 'Набор обоев' },
  'Kein Ordner gewählt': { en: 'No folder selected', ru: 'Папка не выбрана' },
  'Ordner wählen': { en: 'Choose folder', ru: 'Выбрать папку' },
  'Pack entfernen': { en: 'Remove pack', ru: 'Удалить набор' },
  'Intervall': { en: 'Interval', ru: 'Интервал' },
  'Bei Neuladen wechseln': { en: 'Change on reload', ru: 'Менять при перезагрузке' },
  'Nächstes Bild beim Öffnen': { en: 'Next image when opening', ru: 'Следующее изображение при открытии' },
  'Links auf Domain kürzen': { en: 'Shorten links to domain', ru: 'Сокращать ссылки до домена' },
  'Nur Origin für neue Pins und Desktop-Links': { en: 'Store only the origin for new pins and desktop links', ru: 'Сохранять только домен для новых закреплений и ссылок на рабочем столе' },
  'Timer und Neuladen': { en: 'timer and reload', ru: 'таймер и перезагрузка' },
  'nur Timer': { en: 'timer only', ru: 'только таймер' },
  'Hintergrund-Pack wählen …': { en: 'Choose wallpaper pack …', ru: 'Выбрать набор обоев …' },
  'Hintergrund-Pack wählen': { en: 'Choose wallpaper pack', ru: 'Выбрать набор обоев' },
  'Ordner mit Bildern auswählen': { en: 'Choose a folder of images', ru: 'Выберите папку с изображениями' },
  'Hintergrund-Pack gespeichert': { en: 'Wallpaper pack saved', ru: 'Набор обоев сохранён' },
  'Hintergrund-Pack entfernt': { en: 'Wallpaper pack removed', ru: 'Набор обоев удалён' },
  'Hintergrund-Pack konnte nicht gespeichert werden.': { en: 'The wallpaper pack could not be saved.', ru: 'Не удалось сохранить набор обоев.' },
  'Bitte einen Ordner mit Bildern wählen.': { en: 'Please choose a folder containing images.', ru: 'Выберите папку с изображениями.' },
  'Zum Ablegen auf Desktop oder Dock ziehen': { en: 'Drag onto the desktop or Dock to place it', ru: 'Перетащите на рабочий стол или в док, чтобы разместить' },
  '5 Min': { en: '5 min', ru: '5 мин' },
  'Dunkel': { en: 'Dark', ru: 'Тёмная' },
  'Hell': { en: 'Light', ru: 'Светлая' },
  'Farbig': { en: 'Color', ru: 'Цветная' },
  'Dunkel, Hell oder transparenter Glas-Dock': { en: 'Dark, light or transparent glass Dock', ru: 'Тёмный, светлый или прозрачный стеклянный док' },
  'Bild abdunkeln': { en: 'Darken image', ru: 'Затемнять изображение' },
  'Standardmäßig aus; helle Bilder bleiben hell': { en: 'Off by default; bright images stay bright', ru: 'Выключено по умолчанию; светлые изображения остаются светлыми' },
  'Eigenes Bild aktiv': { en: 'Custom image active', ru: 'Активно своё изображение' },
  'Eigener Ordner': { en: 'Custom folder', ru: 'Своя папка' },
  'Theme-Pack': { en: 'Theme pack', ru: 'Набор темы' },
  'Widgets zurücksetzen': { en: 'Reset widgets', ru: 'Сбросить виджеты' },
  'Widgets zurückgesetzt': { en: 'Widgets reset', ru: 'Виджеты сброшены' },
  'Notizen, Aufgaben, Timer und Kalender verwalten': { en: 'Manage notes, tasks, timers and calendar', ru: 'Управлять заметками, задачами, таймерами и календарём' },
  'Alles bis auf Uhr und ein Widget ausblenden': { en: 'Hide everything except the clock and one widget', ru: 'Скрыть всё, кроме часов и одного виджета' },
  'Widgets': { en: 'Widgets', ru: 'Виджеты' },
  'Widget': { en: 'Widget', ru: 'Виджет' },
  'Notiz': { en: 'Note', ru: 'Заметка' },
  'Aufgaben': { en: 'Tasks', ru: 'Задачи' },
  'Timer': { en: 'Timer', ru: 'Таймер' },
  'Kalender': { en: 'Calendar', ru: 'Календарь' },
  'Weltuhr': { en: 'World clock', ru: 'Мировые часы' },
  'Widget hinzufügen': { en: 'Add widget', ru: 'Добавить виджет' },
  'Alle Widgets entfernen': { en: 'Remove all widgets', ru: 'Удалить все виджеты' },
  'Widgets geleert': { en: 'Widgets cleared', ru: 'Виджеты удалены' },
  'Widgets aktivieren': { en: 'Enable widgets', ru: 'Включить виджеты' },
  'Notizen, Aufgaben, Timer und Kalender auf dem Desktop': { en: 'Notes, tasks, timers and calendar on the desktop', ru: 'Заметки, задачи, таймеры и календарь на рабочем столе' },
  'Verfügbare Typen': { en: 'Available types', ru: 'Доступные типы' },
  'Widgets aktiv. Standardmäßig ist der Desktop leer. Ziehe am Kopf, ändere die Größe unten rechts.': { en: 'widgets active. The desktop is empty by default. Drag the header; resize from the bottom-right corner.', ru: 'виджетов активно. По умолчанию рабочий стол пуст. Перетаскивайте за заголовок; меняйте размер за правый нижний угол.' },
  'Ziehe am Kopf, ändere die Größe unten rechts.': { en: 'Drag the header; resize from the bottom-right corner.', ru: 'Перетаскивайте за заголовок; меняйте размер за правый нижний угол.' },
  'Lokales Backup': { en: 'Local backup', ru: 'Локальная копия' },
  'Alles lokal sichern': { en: 'Save everything locally', ru: 'Сохранить всё локально' },
  'Einstellungen, Desktop-Symbole, Dock-Pins und Widgets': { en: 'Settings, desktop icons, Dock pins and widgets', ru: 'Настройки, значки рабочего стола, закрепленные элементы Dock и виджеты' },
  'Backup exportieren': { en: 'Export backup', ru: 'Экспортировать копию' },
  'Backup importieren': { en: 'Import backup', ru: 'Импортировать копию' },
  'Noch kein Backup geladen': { en: 'No backup loaded yet', ru: 'Копия ещё не загружена' },
  'Ein Backup enthält Einstellungen, Desktop-Symbole, Dock-Pins und Widgets. Videos und selbst gewählte Hintergrund-Pack-Bilder bleiben in IndexedDB und werden nicht exportiert.': { en: 'A backup contains settings, desktop icons, Dock pins and widgets. Videos and custom wallpaper-pack images stay in IndexedDB and are not exported.', ru: 'Копия содержит настройки, значки рабочего стола, закрепленные элементы Dock и виджеты. Видео и изображения пользовательских наборов остаются в IndexedDB и не экспортируются.' },
  'Backup exportiert': { en: 'Backup exported', ru: 'Копия экспортирована' },
  'Backup wiederhergestellt': { en: 'Backup restored', ru: 'Копия восстановлена' },
  'Backup ist ungültig': { en: 'Backup is invalid', ru: 'Копия недействительна' },
  'Backup konnte nicht exportiert werden': { en: 'Backup could not be exported', ru: 'Не удалось экспортировать копию' },
  'Maximal 12 Widgets': { en: 'Maximum of 12 widgets', ru: 'Максимум 12 виджетов' },
  'Start': { en: 'Start', ru: 'Старт' },
  'Pause': { en: 'Pause', ru: 'Пауза' },
  'Minuten': { en: 'minutes', ru: 'мин' },
  'Neue Aufgabe': { en: 'New task', ru: 'Новая задача' },
  'Aufgabe hinzufügen': { en: 'Add task', ru: 'Добавить задачу' },
  'Aufgabe entfernen': { en: 'Remove task', ru: 'Удалить задачу' },
  'Aufgabe erledigt': { en: 'Task done', ru: 'Задача выполнена' },
  'Widget entfernen': { en: 'Remove widget', ru: 'Удалить виджет' },
  'Gedanken, Notizen, Ideen …': { en: 'Thoughts, notes, ideas …', ru: 'Мысли, заметки, идеи …' },
  'Widget-Typ': { en: 'Widget type', ru: 'Тип виджета' },
  'Widgets · Desktop': { en: 'Widgets · Desktop', ru: 'Виджеты · Рабочий стол' },
  'Acht Widget-Typen verwalten': { en: 'Manage eight widget types', ru: 'Управлять восемью типами виджетов' },
  'Einstellungen, Symbole und Widgets lokal sichern': { en: 'Save settings, icons and widgets locally', ru: 'Локально сохранить настройки, значки и виджеты' },
  'Widgets öffnen': { en: 'Open widgets', ru: 'Открыть виджеты' },
  'Notiz hinzufügen': { en: 'Add note', ru: 'Добавить заметку' },
  'Aufgaben hinzufügen': { en: 'Add tasks', ru: 'Добавить задачи' },
  'Timer hinzufügen': { en: 'Add timer', ru: 'Добавить таймер' },
  'Kalender hinzufügen': { en: 'Add calendar', ru: 'Добавить календарь' },
  'Weltuhr hinzufügen': { en: 'Add world clock', ru: 'Добавить мировые часы' },
  'Hush Widgets': { en: 'Hush Widgets', ru: 'Виджеты Hush' },
  'Zeitzone': { en: 'Time zone', ru: 'Часовой пояс' },

  'Hush Spaces': { en: 'Hush Spaces', ru: 'Hush Spaces' },
  'Spaces': { en: 'Spaces', ru: 'Spaces' },
  'Space': { en: 'Space', ru: 'Пространство' },
  'Hauptbereich': { en: 'Main', ru: 'Главное' },
  'Arbeit': { en: 'Work', ru: 'Работа' },
  'Privat': { en: 'Private', ru: 'Личное' },
  'Space-Name': { en: 'Space name', ru: 'Название пространства' },
  'Space-Farbe': { en: 'Space color', ru: 'Цвет пространства' },
  'Aktiv': { en: 'Active', ru: 'Активно' },
  'Wechseln': { en: 'Switch', ru: 'Переключить' },
  'Space hinzufügen': { en: 'Add Space', ru: 'Добавить пространство' },
  'Space erstellen': { en: 'Create Space', ru: 'Создать пространство' },
  'Space erstellt': { en: 'Space created', ru: 'Пространство создано' },
  'Space gelöscht': { en: 'Space deleted', ru: 'Пространство удалено' },
  'Space gewechselt': { en: 'Space switched', ru: 'Пространство переключено' },
  'Zu Space wechseln': { en: 'Switch to Space', ru: 'Переключить пространство' },
  'Maximal drei Spaces': { en: 'Up to three Spaces', ru: 'До трёх пространств' },
  'Platz frei': { en: 'slot free', ru: 'место свободно' },
  'Plätze frei': { en: 'slots free', ru: 'мест свободно' },
  'Bis zu drei lokale Arbeitsbereiche mit eigener Darstellung, eigenen Symbolen, Dock-Pins und Widgets.': { en: 'Up to three local workspaces, each with its own appearance, shortcuts, Dock pins and widgets.', ru: 'До трёх локальных рабочих пространств с собственным оформлением, ярлыками, закреплениями и виджетами.' },
  'Space öffnen': { en: 'Open Spaces', ru: 'Открыть пространства' },
  'Space umbenennen': { en: 'Rename Space', ru: 'Переименовать пространство' },
  'Space-Farbe ändern': { en: 'Change Space color', ru: 'Изменить цвет пространства' },
  'Spaces öffnen': { en: 'Open Spaces', ru: 'Открыть пространства' },
  'Lokale Arbeitsbereiche verwalten': { en: 'Manage local workspaces', ru: 'Управлять локальными пространствами' },
  'Fünf Widget-Typen verwalten': { en: 'Manage five widget types', ru: 'Управлять пятью типами виджетов' },
  'Hush Spaces öffnen': { en: 'Open Hush Spaces', ru: 'Открыть Hush Spaces' },
  'Space löschen': { en: 'Delete Space', ru: 'Удалить пространство' },
  'Ein Space muss aktiv bleiben.': { en: 'One Space must remain active.', ru: 'Одно пространство должно оставаться активным.' },
  'Aus': { en: 'Off', ru: 'Выкл.' },
  'Weiter': { en: 'Next', ru: 'Далее' },
  'Abspielen': { en: 'Play', ru: 'Воспроизвести' },
  'Entfernen': { en: 'Remove', ru: 'Убрать' },
  'Musik': { en: 'Music', ru: 'Музыка' },
  'Player': { en: 'Player', ru: 'Плеер' },
  'Position': { en: 'Position', ru: 'Позиция' },
  'Lautstärke': { en: 'Volume', ru: 'Громкость' },
  'Wiederholen': { en: 'Repeat', ru: 'Повтор' },
  'Ton aus': { en: 'Mute', ru: 'Без звука' },
  'Saiten': { en: 'Strings', ru: 'Струны' },
  'Spektrum': { en: 'Spectrum', ru: 'Спектр' },
  'Ring': { en: 'Ring', ru: 'Кольцо' },
  'Lichtkante': { en: 'Edge glow', ru: 'Светлая кромка' },
  'Tempo dieser Aufnahme – nur zur Anzeige, die Effekte folgen dem echten Klang': { en: 'Tempo of this recording – for display only, the effects follow the actual sound', ru: 'Темп этой записи – только для отображения, эффекты следуют реальному звуку' },
  'Takt tippen': { en: 'Tap the beat', ru: 'Отстучать такт' },
  'Tippen …': { en: 'Tapping …', ru: 'Нажимайте …' },
  'Takt angeglichen.': { en: 'Beat aligned.', ru: 'Такт выровнен.' },
  'Mehrmals im Takt tippen, um das Tempo neu zu messen – nur zur Anzeige': { en: 'Tap along several times to measure the tempo again – for display only', ru: 'Нажмите несколько раз в такт, чтобы заново измерить темп – только для отображения' },
  'Tempo automatisch erkennen': { en: 'Detect tempo automatically', ru: 'Определять темп автоматически' },
  'Zeigt das Tempo (BPM) des Titels an – nachgeschlagen bei Deezer und AcousticBrainz': { en: 'Shows the tempo (BPM) of the track – looked up on Deezer and AcousticBrainz', ru: 'Показывает темп (BPM) трека – по данным Deezer и AcousticBrainz' },
  'Automatisch ausblenden': { en: 'Hide automatically', ru: 'Скрывать автоматически' },
  'Erscheint erst am unteren Rand und lernt, wenn du darunter klicken willst': { en: 'Appears at the bottom edge and learns when you want to click underneath', ru: 'Появляется у нижнего края и понимает, когда вы хотите нажать под ним' },
  'Diese Seite im Dock anheften': { en: 'Pin this page to the Dock', ru: 'Закрепить эту страницу в Dock' },
  'Diese Seite vom Dock lösen': { en: 'Unpin this page from the Dock', ru: 'Открепить эту страницу от Dock' },
  'Horizont': { en: 'Horizon', ru: 'Горизонт' },
  'Visuelle Effekte': { en: 'Visual effects', ru: 'Визуальные эффекты' },
  'Weiter tippen …': { en: 'Keep tapping …', ru: 'Продолжайте нажимать …' },
  'Im Takt tippen, um das Tempo zu messen': { en: 'Tap along to the beat to measure the tempo', ru: 'Нажимайте в такт, чтобы измерить темп' },
  'Link von YouTube, Spotify, SoundCloud …': { en: 'Link from YouTube, Spotify, SoundCloud …', ru: 'Ссылка YouTube, Spotify, SoundCloud …' },
  'Musik-Link': { en: 'Music link', ru: 'Ссылка на музыку' },
  'Wird geladen …': { en: 'Loading …', ru: 'Загрузка …' },
  'Nichts ausgewählt': { en: 'Nothing selected', ru: 'Ничего не выбрано' },
  'Füge unten einen Link ein': { en: 'Paste a link below', ru: 'Вставьте ссылку ниже' },
  'Dieser Link wird nicht unterstützt. Versuche YouTube, YouTube Music, Spotify, SoundCloud oder eine Audiodatei.': { en: 'This link isn’t supported. Try YouTube, YouTube Music, Spotify, SoundCloud or an audio file.', ru: 'Эта ссылка не поддерживается. Попробуйте YouTube, YouTube Music, Spotify, SoundCloud или аудиофайл.' },
  'SoundCloud-Kurzlinks gehen nicht. Öffne den Link und kopiere die volle Adresse.': { en: 'SoundCloud short links don’t work. Open the link and copy the full address.', ru: 'Короткие ссылки SoundCloud не работают. Откройте ссылку и скопируйте полный адрес.' },
  'Der Urheber erlaubt das Abspielen nur auf der Originalseite.': { en: 'The owner only allows playback on the original site.', ru: 'Владелец разрешает воспроизведение только на исходном сайте.' },
  'Dieser Titel ist nicht verfügbar oder privat.': { en: 'This track is unavailable or private.', ru: 'Этот трек недоступен или скрыт.' },
  'Der Browser hat den Start blockiert. Drücke Play.': { en: 'The browser blocked autoplay. Press play.', ru: 'Браузер заблокировал запуск. Нажмите «Воспроизвести».' },
  'Der Player konnte nicht gestartet werden.': { en: 'The player couldn’t start.', ru: 'Не удалось запустить плеер.' },
  'Füge zuerst einen Link ein.': { en: 'Paste a link first.', ru: 'Сначала вставьте ссылку.' },
  'Spotify erlaubt keine Lautstärkeregelung im eingebetteten Player.': { en: 'Spotify doesn’t allow volume control in the embedded player.', ru: 'Spotify не позволяет менять громкость во встроенном плеере.' },
  'Spotify spielt nur 30-Sekunden-Vorschauen. Melde dich im Browser bei Spotify an.': { en: 'Spotify only plays 30-second previews. Sign in to Spotify in your browser.', ru: 'Spotify воспроизводит только 30-секундные превью. Войдите в Spotify в браузере.' },
  'Player öffnen': { en: 'Open player', ru: 'Открыть плеер' },
  'Nächster Titel': { en: 'Next track', ru: 'Следующий трек' },
  'Wiederholen aus': { en: 'Repeat off', ru: 'Повтор выкл.' },
  'Wiederholen an': { en: 'Repeat on', ru: 'Повтор вкл.' },
  'Player ausblenden': { en: 'Hide player', ru: 'Скрыть плеер' },
  'Keine ausgeblendeten Websites': { en: 'No hidden websites', ru: 'Нет скрытых сайтов' },
  'Wieder anzeigen': { en: 'Show again', ru: 'Показать снова' },
  'Player im Dock': { en: 'Player in the Dock', ru: 'Плеер в доке' },
  'YouTube, YouTube Music, Spotify, SoundCloud oder Audiodateien': { en: 'YouTube, YouTube Music, Spotify, SoundCloud or audio files', ru: 'YouTube, YouTube Music, Spotify, SoundCloud или аудиофайлы' },
  'Bewegen sich nur mit dem echten Klang – bei Spotify (geschützt) bleiben sie still': { en: 'Move only with the actual sound – they stay still for Spotify (protected)', ru: 'Двигаются только вместе с реальным звуком – для Spotify (защищён) остаются неподвижными' },
  'Dock auf Websites': { en: 'Dock on websites', ru: 'Док на сайтах' },
  'Auf allen Websites zeigen': { en: 'Show on all websites', ru: 'Показывать на всех сайтах' },
  'Das Dock erscheint unten auf jeder Seite': { en: 'The Dock appears at the bottom of every page', ru: 'Док появляется внизу каждой страницы' },
  'Ausgeblendete Websites': { en: 'Hidden websites', ru: 'Скрытые сайты' },
  'Hier wieder einblenden': { en: 'Show them again here', ru: 'Здесь можно вернуть их' },
  'Dock-Optionen': { en: 'Dock options', ru: 'Параметры дока' },
  'Auf dieser Website nie mehr anzeigen': { en: 'Never show on this website', ru: 'Больше не показывать на этом сайте' },
  'Vorerst ausblenden': { en: 'Hide for now', ru: 'Пока скрыть' },
  'Erscheint beim nächsten Neuladen wieder': { en: 'Comes back on the next reload', ru: 'Появится снова после перезагрузки' },
  'Auf keiner Website anzeigen': { en: 'Don’t show on any website', ru: 'Не показывать ни на одном сайте' },
  'Nur noch auf dem Hush-Startbildschirm': { en: 'Only on the Hush start screen', ru: 'Только на стартовом экране Hush' },
  'Empfindlichkeit': { en: 'Sensitivity', ru: 'Чувствительность' },
  'Wie stark die Effekte auf die Musik reagieren – höher macht leise Musik sichtbarer': { en: 'How strongly the effects react to the music – higher makes quiet music more visible', ru: 'Насколько сильно эффекты реагируют на музыку – выше делает тихую музыку заметнее' },
  'Auf anderen Websites': { en: 'On other websites', ru: 'На других сайтах' },
  'Effekt auf anderen Websites zeigen': { en: 'Show the effect on other websites', ru: 'Показывать эффект на других сайтах' },
  'Durchsichtig über jeder Website – Klicks gehen hindurch': { en: 'See-through over every website – clicks pass through', ru: 'Полупрозрачно поверх любого сайта – клики проходят насквозь' },
  'Deckkraft dort': { en: 'Opacity there', ru: 'Непрозрачность там' },
  'Deckkraft auf anderen Websites': { en: 'Opacity on other websites', ru: 'Непрозрачность на других сайтах' },
  'Player ist aus': { en: 'Player is off', ru: 'Плеер выключен' },
  'Tippe auf Play, um ihn einzuschalten': { en: 'Tap play to turn it on', ru: 'Нажмите «Play», чтобы включить его' },
  'Keine Musik': { en: 'No music', ru: 'Нет музыки' },
  'Tippe auf Play und füge einen Link ein': { en: 'Tap play and paste a link', ru: 'Нажмите «Play» и вставьте ссылку' },
  'Zu Favoriten': { en: 'Add to favorites', ru: 'В избранное' },
  'Aus Favoriten entfernen': { en: 'Remove from favorites', ru: 'Удалить из избранного' },
  'Klicken: Ton aus/an · Scrollen: lauter/leiser': { en: 'Click: mute/unmute · Scroll: louder/quieter', ru: 'Клик: звук выкл./вкл. · Прокрутка: громче/тише' },
  'Noch keine Favoriten – tippe beim Hören auf das Herz.': { en: 'No favorites yet – tap the heart while listening.', ru: 'Пока нет избранного – нажмите на сердечко во время прослушивания.' },
  'Musik, Notizen, Aufgaben, Timer, Kalender und Weltuhren auf dem Desktop': { en: 'Music, notes, tasks, timers, calendar and world clocks on the desktop', ru: 'Музыка, заметки, задачи, таймеры, календарь и мировое время на рабочем столе' },
  'Musik, Notiz, Aufgaben, Timer, Kalender und Weltuhr': { en: 'Music, note, tasks, timer, calendar and world clock', ru: 'Музыка, заметка, задачи, таймер, календарь и мировое время' },
  'Musik hinzufügen': { en: 'Add music', ru: 'Добавить музыку' },
  'Sechs Widget-Typen verwalten': { en: 'Manage six widget types', ru: 'Управлять шестью типами виджетов' },
  'Plattenspieler': { en: 'Turntable', ru: 'Проигрыватель' },
  'Einfach': { en: 'Simple', ru: 'Простой' },
  'Gedanken & Ideen': { en: 'Thoughts & ideas', ru: 'Мысли и идеи' },
  'Zum Abhaken': { en: 'To tick off', ru: 'Чтобы отмечать' },
  'Fokus-Zeit': { en: 'Focus time', ru: 'Время фокуса' },
  'Monatsansicht': { en: 'Month view', ru: 'Вид месяца' },
  'Andere Zeitzone': { en: 'Another time zone', ru: 'Другой часовой пояс' },
  'Titel': { en: 'tracks', ru: 'треков' },
  'Widget-Galerie': { en: 'Widget gallery', ru: 'Галерея виджетов' },
  'Ziehe ein Widget auf den Desktop – oder klicke darauf': { en: 'Drag a widget onto the desktop – or click it', ru: 'Перетащите виджет на рабочий стол – или нажмите на него' },
  'Widgets aktiv. Verschieben: ziehen. Größe: unten rechts. Entfernen und weitere Optionen: Rechtsklick auf das Widget.': { en: 'Widgets on. Move: drag. Size: bottom right. Remove and more options: right-click the widget.', ru: 'Виджеты включены. Перемещение: перетаскивание. Размер: справа внизу. Удаление и другие действия: правый клик по виджету.' },
  'Symbole vom Desktop entfernen': { en: 'Remove icons from desktop', ru: 'Убрать значки с рабочего стола' },
  'von': { en: 'of', ru: 'из' },
  'erledigt': { en: 'done', ru: 'выполнено' },
  'Alles erledigt': { en: 'All done', ru: 'Всё сделано' },
  'Noch nichts zu tun.': { en: 'Nothing to do yet.', ru: 'Пока нечего делать.' },
  'Wort': { en: 'word', ru: 'слово' },
  'Wörter': { en: 'words', ru: 'слов' },
  'Vorheriger Monat': { en: 'Previous month', ru: 'Предыдущий месяц' },
  'Nächster Monat': { en: 'Next month', ru: 'Следующий месяц' },
  'Heute': { en: 'Today', ru: 'Сегодня' },
  'Morgen': { en: 'Tomorrow', ru: 'Завтра' },
  'Gestern': { en: 'Yesterday', ru: 'Вчера' },
  'gleiche Zeit': { en: 'same time', ru: 'то же время' },
  'Std.': { en: 'h', ru: 'ч' },
  'Läuft': { en: 'Running', ru: 'Идёт' },
  'Pausiert': { en: 'Paused', ru: 'Пауза' },
  'Bereit': { en: 'Ready', ru: 'Готов' },
  'Plattenspieler-Ansicht': { en: 'Turntable view', ru: 'Вид проигрывателя' },
  'Einfache Ansicht': { en: 'Simple view', ru: 'Простой вид' },
  'Standardgröße': { en: 'Default size', ru: 'Стандартный размер' },
  'Widgets …': { en: 'Widgets …', ru: 'Виджеты …' },
  'Ideen fürs Wochenende:\n– Bücher zurückbringen\n– Neue Platte anhören': { en: 'Weekend ideas:\n– Return the books\n– Listen to the new record', ru: 'Идеи на выходные:\n– Вернуть книги\n– Послушать новую пластинку' },
  'Einkaufen': { en: 'Groceries', ru: 'Покупки' },
  'Mails beantworten': { en: 'Answer emails', ru: 'Ответить на письма' },
  'Laufen gehen': { en: 'Go for a run', ru: 'Сходить на пробежку' },
  'Lieblingssong': { en: 'Favorite song', ru: 'Любимая песня' },
  'Künstler': { en: 'Artist', ru: 'Исполнитель' },
  'auf den Desktop ziehen oder klicken': { en: 'drag onto the desktop or click', ru: 'перетащите на рабочий стол или нажмите' },
  'hinzugefügt': { en: 'added', ru: 'добавлен' },
  'Uhr-Stil': { en: 'Clock style', ru: 'Стиль часов' },
  'Klassisch mit eigener Schrift oder wie auf dem iPhone-Sperrbildschirm': { en: 'Classic with your own font, or like the iPhone lock screen', ru: 'Классический со своим шрифтом или как на экране блокировки iPhone' },
  'Klassisch': { en: 'Classic', ru: 'Классический' },
  'iPhone': { en: 'iPhone', ru: 'iPhone' },
  'Material': { en: 'Material', ru: 'Материал' },
  'Liquid Glass bricht den Hintergrund wie echtes Glas': { en: 'Liquid Glass refracts the wallpaper like real glass', ru: 'Liquid Glass преломляет фон, как настоящее стекло' },
  'Liquid Glass': { en: 'Liquid Glass', ru: 'Liquid Glass' },
  'Milchglas': { en: 'Frosted glass', ru: 'Матовое стекло' },
  'Flach': { en: 'Flat', ru: 'Плоский' },
  'Dicke': { en: 'Weight', ru: 'Толщина' },
  'Uhr-Transparenz': { en: 'Clock transparency', ru: 'Прозрачность часов' },
  'Höhe': { en: 'Height', ru: 'Высота' },
  'Uhr-Höhe': { en: 'Clock height', ru: 'Высота часов' },
  'Ultradünn': { en: 'Ultralight', ru: 'Сверхтонкий' },
  'Dünn': { en: 'Thin', ru: 'Тонкий' },
  'Leicht': { en: 'Light', ru: 'Светлый' },
  'Normal': { en: 'Regular', ru: 'Обычный' },
  'Mittel': { en: 'Medium', ru: 'Средний' },
  'Halbfett': { en: 'Semibold', ru: 'Полужирный' },
  'Fett': { en: 'Bold', ru: 'Жирный' },
  'Extrafett': { en: 'Heavy', ru: 'Сверхжирный' },
  'Schwarz': { en: 'Black', ru: 'Чёрный' },
  'Größe': { en: 'Size', ru: 'Размер' },
  'Zuletzt gespielt': { en: 'Recently played', ru: 'Недавно прослушанные' },
  'Im Musik-Widget (wenn nichts läuft) und im Player im Dock': { en: 'In the music widget (when nothing is playing) and in the dock player', ru: 'В музыкальном виджете (когда ничего не играет) и в плеере в доке' },
  'Verlauf löschen': { en: 'Clear history', ru: 'Очистить историю' },
  'Ziehe das Dock an eine Kante. Ziehe die Uhr frei; mit dem Griff unten rechts änderst du ihre Größe. Beim iPhone-Stil: rechter Griff = Breite, unterer Griff = Höhe.': { en: 'Drag the dock to an edge. Drag the clock anywhere; the handle at the bottom right changes its size. In iPhone style: right handle = width, bottom handle = height.', ru: 'Перетащите док к краю. Часы можно двигать свободно; ручка справа внизу меняет размер. В стиле iPhone: правая ручка – ширина, нижняя – высота.' },
  'Breite ändern': { en: 'Change width', ru: 'Изменить ширину' },
  'Höhe ändern': { en: 'Change height', ru: 'Изменить высоту' },
  'Vorherige': { en: 'Previous', ru: 'Предыдущие' },
  'Nächste': { en: 'Next', ru: 'Следующие' },
  'Volle Ansicht': { en: 'Full view', ru: 'Полный вид' },
  'Zifferblatt': { en: 'Clock face', ru: 'Циферблат' },
  'Digital': { en: 'Digital', ru: 'Цифровые' },
  'Min': { en: 'min', ru: 'мин' }

};

const PATTERNS = [
  { re: /^(\d+) Apps$/, render: (lang, m) => lang === 'ru' ? `${m[1]} приложений` : `${m[1]} apps` },
  { re: /^(.+) öffnen oder ziehen$/, render: (lang, m) => lang === 'ru' ? `Открыть или перетащить ${m[1]}` : `Open or drag ${m[1]}` },
  { re: /^(.+) öffnen$/, render: (lang, m) => lang === 'ru' ? `Открыть ${m[1]}` : `Open ${m[1]}` },
  { re: /^„(.+)“ liegt auf dem Desktop$/, render: (lang, m) => lang === 'ru' ? `«${m[1]}» добавлен на рабочий стол` : `“${m[1]}” placed on Desktop` },
  { re: /^„(.+)“ angeheftet$/, render: (lang, m) => lang === 'ru' ? `«${m[1]}» закреплено` : `“${m[1]}” pinned` },
  { re: /^Suche nach „(.+)“$/, render: (lang, m) => lang === 'ru' ? `Поиск «${m[1]}»` : `Search for “${m[1]}”` },
  { re: /^Für „(.+)“ wurde kein Lesezeichen gefunden\.$/, render: (lang, m) => lang === 'ru' ? `Закладка для «${m[1]}» не найдена.` : `No bookmark found for “${m[1]}”.` },
  { re: /^Vorschau: (.+) würde geöffnet$/, render: (lang, m) => lang === 'ru' ? `Предпросмотр: открылся бы ${m[1]}` : `Preview: ${m[1]} would open` },
  { re: /^(.+) · Lesezeichen$/, render: (lang, m) => `${m[1]} · ${lang === 'ru' ? 'Закладка' : 'Bookmark'}` },
  { re: /^(.+) · Ordner$/, render: (lang, m) => `${m[1]} · ${lang === 'ru' ? 'Папка' : 'Folder'}` },
  { re: /^(.+) · 1 ausgewählt$/, render: (lang, m) => `${m[1]} · ${lang === 'ru' ? '1 выбрано' : '1 selected'}` },
  { re: /^Mit Google suchen nach „(.+)“$/, render: (lang, m) => lang === 'ru' ? `Найти в Google «${m[1]}»` : `Search Google for “${m[1]}”` },
  { re: /^„(.+)“ als Lesezeichen hinzufügen$/, render: (lang, m) => lang === 'ru' ? `Добавить «${m[1]}» в закладки` : `Add “${m[1]}” as bookmark` },
  { re: /^Lesezeichen „(.+)“ hinzugefügt$/, render: (lang, m) => lang === 'ru' ? `Закладка «${m[1]}» добавлена` : `Bookmark “${m[1]}” added` },
  { re: /^Im Verlauf: (.+)$/, render: (lang, m) => lang === 'ru' ? `В истории: ${m[1]}` : `In history: ${m[1]}` },
  { re: /^Website öffnen: (.+)$/, render: (lang, m) => lang === 'ru' ? `Открыть сайт: ${m[1]}` : `Open website: ${m[1]}` },
  { re: /^Google-Suche öffnen: (.+)$/, render: (lang, m) => lang === 'ru' ? `Поиск Google: ${m[1]}` : `Google Search: ${m[1]}` },
  { re: /^(\d+) %$/, render: (lang, m) => `${m[1]} %` },
  { re: /^(\d+) px$/, render: (lang, m) => `${m[1]} px` },
  { re: /^(\d+) Titel$/, render: (lang, m) => lang === 'ru' ? `${m[1]} треков` : `${m[1]} tracks` },
  { re: /^(\d+) Min$/, render: (lang, m) => lang === 'ru' ? `${m[1]} мин` : `${m[1]} min` },
  { re: /^Hush 2\.1\.3 · (.+) öffnet die Suche · F2 benennt Desktop-Symbole um$/, render: (lang, m) => lang === 'ru' ? `Hush 2.1.3 · ${m[1]} открывает поиск · F2 переименовывает значки` : `Hush 2.1.3 · ${m[1]} opens search · F2 renames desktop icons` }
];

export function currentLanguage() {
  return current;
}

export function locale() {
  if (current === 'de') return 'de-DE';
  if (current === 'ru') return 'ru-RU';
  return 'en-US';
}

export function t(text) {
  const value = String(text ?? '');
  if (current === 'de' || !value) return value;
  const entry = M[value];
  if (entry) return entry[current] || entry.en || value;
  for (const pattern of PATTERNS) {
    const match = value.match(pattern.re);
    if (match) return pattern.render(current, match);
  }
  return value;
}

const PLURALS = {
  'Objekt': { en: ['object', 'objects'], ru: ['объект', 'объекта', 'объектов'] },
  'Bild': { en: ['image', 'images'], ru: ['изображение', 'изображения', 'изображений'] },
  'Ordner': { en: ['folder', 'folders'], ru: ['папка', 'папки', 'папок'] },
  'App': { en: ['app', 'apps'], ru: ['приложение', 'приложения', 'приложений'] }
};

export function plural(count, one = 'Objekt', many = 'Objekte') {
  const n = Number(count) || 0;
  if (current === 'de') return `${n} ${n === 1 ? one : many}`;
  const forms = PLURALS[one] || { en: [one, many], ru: [one, many, many] };
  if (current === 'ru') {
    const mod10 = n % 10;
    const mod100 = n % 100;
    let form = forms.ru[2];
    if (mod10 === 1 && mod100 !== 11) form = forms.ru[0];
    else if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) form = forms.ru[1];
    return `${n} ${form}`;
  }
  return `${n} ${n === 1 ? forms.en[0] : forms.en[1]}`;
}

function translateTextNode(node) {
  if (!node || node.nodeType !== 3) return;
  const original = originalText.get(node) ?? node.nodeValue ?? '';
  originalText.set(node, original);
  const translated = t(original.trim());
  const leading = (original.match(/^\s*/) || [''])[0];
  const trailing = (original.match(/\s*$/) || [''])[0];
  const next = `${leading}${translated}${trailing}`;
  if (node.nodeValue !== next) node.nodeValue = next;
}

function translateElement(el) {
  if (!el || el.nodeType !== 1) return;
  let attrs = originalAttr.get(el);
  if (!attrs) {
    attrs = new Map();
    originalAttr.set(el, attrs);
  }
  for (const name of TRANSLATED_ATTRS) {
    if (!el.hasAttribute(name)) continue;
    if (!attrs.has(name)) attrs.set(name, el.getAttribute(name) || '');
    const next = t(attrs.get(name));
    if (el.getAttribute(name) !== next) el.setAttribute(name, next);
  }
}

function translateTree(root) {
  if (!root) return;
  if (root.nodeType === 3) { translateTextNode(root); return; }
  if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
  if (root.nodeType === 1) translateElement(root);
  const walker = document.createTreeWalker(root, 4  | 1 );
  let node = walker.nextNode();
  while (node) {
    if (node.nodeType === 3) translateTextNode(node);
    else translateElement(node);
    node = walker.nextNode();
  }
}

export function setLanguage(language) {
  current = LANGUAGES.includes(language) ? language : DEFAULT_LANGUAGE;
  document.documentElement.lang = current;
  applying = true;
  translateTree(document.documentElement);
  applying = false;
  if (typeof CustomEvent !== 'undefined') {
    document.dispatchEvent(new CustomEvent('hush:localechange'));
  }
  return current;
}

// Switches the language for t() only, without touching the document.
// Used by the dock that Hush shows on other websites.
export function useLanguage(language) {
  current = LANGUAGES.includes(language) ? language : DEFAULT_LANGUAGE;
  return current;
}

export function startI18n() {
  setLanguage(current);
  if (observer || typeof MutationObserver === 'undefined') return () => {};
  observer = new MutationObserver((records) => {
    if (applying) return;
    applying = true;
    for (const record of records) {
      if (record.type === 'childList') {
        record.addedNodes.forEach((node) => translateTree(node));
      } else if (record.type === 'characterData') {
        translateTextNode(record.target);
      } else if (record.type === 'attributes' && record.target?.nodeType === 1) {
        translateElement(record.target);
      }
    }
    applying = false;
  });
  observer.observe(document.documentElement, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: TRANSLATED_ATTRS
  });
  return () => {
    observer?.disconnect();
    observer = null;
  };
}
