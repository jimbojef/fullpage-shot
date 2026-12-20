# fullpage-shot

A Chromium extension (Brave, Chrome, Edge): one click saves the page you are looking at as a single PNG, from top to bottom.

No address to type, no copy and paste. It works in your own browser, so pages behind a login and pages that block bots are captured as you see them.

*Deutsch: siehe unten.*

## Install (once)
1. Download or clone this repository.
2. Open `brave://extensions` (Chrome: `chrome://extensions`, Edge: `edge://extensions`).
3. Turn on **Developer mode**.
4. Click **Load unpacked** and choose the repository folder.
5. Pin the extension to the toolbar.

## Use
Click the toolbar button or press **Alt+Shift+S**. The page is scrolled once (so lazy-loaded images appear) and saved to `Downloads\Screenshots\<site>_<date>_<time>.png`. The icon shows `OK` or `ERR` for a few seconds.

You can change the shortcut at `brave://extensions/shortcuts`.

## Notes
- The browser briefly shows "started debugging this browser". That is expected: the extension uses the Chrome DevTools protocol to capture beyond the visible area.
- It does not work while the DevTools (F12) of that tab are open, and not on internal pages such as `brave://`.
- Very tall pages are captured in tiles and joined. Above about 30,000 pixels the result is split into `_part1`, `_part2`, ...
- Nothing is uploaded or stored. All work happens locally.

## Files
- `manifest.json`: permissions (`activeTab`, `debugger`, `scripting`, `downloads`, `offscreen`)
- `background.js`: scrolls, captures tiles, saves the file
- `offscreen.html`, `offscreen.js`: join the tiles into one image

## License
MIT, see [LICENSE](LICENSE). Issues and pull requests are welcome.

---

# fullpage-shot (Deutsch)

Eine Chromium-Erweiterung (Brave, Chrome, Edge): Ein Klick speichert die geöffnete Seite von oben bis unten als ein PNG.

Keine Adresse eintippen, nichts kopieren. Sie arbeitet im eigenen Browser, deshalb werden auch Seiten hinter einer Anmeldung und Seiten mit Bot-Schutz so erfasst, wie man sie sieht.

## Einrichten (einmalig)
1. Repository herunterladen oder klonen.
2. `brave://extensions` öffnen (Chrome: `chrome://extensions`, Edge: `edge://extensions`).
3. **Entwicklermodus** einschalten.
4. **Entpackte Erweiterung laden** klicken und den Repository-Ordner wählen.
5. Die Erweiterung an die Symbolleiste anheften.

## Benutzen
Auf das Symbol klicken oder **Alt+Umschalt+S** drücken. Die Seite wird einmal durchgescrollt (damit nachladende Bilder erscheinen) und unter `Downloads\Screenshots\<Seite>_<Datum>_<Uhrzeit>.png` gespeichert. Das Symbol zeigt kurz `OK` oder `ERR`.

Das Tastenkürzel lässt sich unter `brave://extensions/shortcuts` ändern.

## Hinweise
- Kurz erscheint "Browser wird debuggt". Das ist normal, die Erweiterung nutzt das DevTools-Protokoll, um über den sichtbaren Bereich hinaus aufzunehmen.
- Geht nicht, solange die Entwicklertools (F12) des Tabs offen sind, und nicht auf internen Seiten wie `brave://`.
- Sehr lange Seiten werden in Teilen aufgenommen und zusammengesetzt. Ab etwa 30.000 Pixeln wird in `_part1`, `_part2`, ... geteilt.
- Es wird nichts hochgeladen oder gespeichert. Alles läuft lokal.

## Lizenz
MIT, siehe [LICENSE](LICENSE).
