# APD-149 Schritt 1 – Stand nach der Umsetzung und Nachtrag zum Wortlaut (Sitzung AppDesign 0049)

**Stand 19.12.2026** · AppDesign 5.14.0 / Reiselogbuch 3.71.0 vorbereitet, noch **nicht** veröffentlicht.

## Umsetzung (Hilfsagent, Bericht in dieser Sitzung)

- Die alten Wege `openMenu`, `confirmPop`/`choosePop`, `openDialog`, `inform`/`alert.showModal`, die Dateiauswahl von `backup` und das Wischen in
  `recentlydeleted` legen ihren Eintrag auf `AD.presentation`. Außerhalb des Stapels tönt oder gibt nichts mehr frei (vorher 15 Zeilen). Messmodus,
  Kontextmenü neu ausrichten und Mitrollen sind jetzt im Stapel.
- **Vorprüfung knapp (Chromium):** S-19, S-20 und S-24 waren rot gegen 5.13.0/3.70.0; nach der Änderung sind S-19 bis S-24 grün. Die Gegenprobe
  `presentation:alte-wege` (S-25) ist rot wie verlangt. Ebenfalls grün: `ablauf-seitenleiste-drehen`, `ablauf-zuletzt-geloescht` und `hig` (ohne Abweichung).
  WebKit und den vollen Lauf macht `los`.
- **Reiselogbuch:** `outputSource` tönt nicht mehr von Hand; die Meldung zur Ausgabe bekommt ihre Quelle über `AD.inform(…, { sourceItem })`.
- **Fund, mit behoben:** Beim Backup laden blieb die Schaltfläche während der Abfrage nicht getönt (zwei Einträge hielten dieselbe Quelle, der erste gab
  sie frei). Jetzt bleibt sie getönt, bis der letzte Eintrag schließt (R-3.3). Steht im CHANGELOG.
- **Mein Fehler in der Testfall-Liste:** S-22 hieß dort ‚Abgleichbericht‘. Die Zeilen 2063–2064 betreffen aber die **Meldung zur Ausgabe** (Teilen › HTML,
  Vorschau › Teilen). Die Prüfung testet diese Meldung. Der Abgleichbericht (`openReport`) war schon vorher nicht getönt und bleibt so; das wäre bei Bedarf
  ein eigener Punkt.
- **Stufe:** `stufe` schlägt **voll** vor. Commits: AppDesign `vorbereitung-5.14.0`, Reiselogbuch `vorbereitung-3.71.0`; `doku-regeln` grün.

## Nachtrag zum Wortlaut (0 Nr. 29) – Designrichtlinie 15, Liste der AD-Beans, Zeile `alert`, Spalte Methoden

Grund: Für die Meldung zur Ausgabe braucht `alert.showModal` die neue Option `sourceItem`, damit die App die Quelle nicht mehr selbst tönt.

**Alt:**
> `showModal(title, message, { wide, action })` · `close()`

**Neu:**
> `showModal(title, message, { wide, action, sourceItem })` · `close()`

Ist der Nachtrag freigegeben, starte ich `los` (Prüflauf voll, rund 135 min) im Hintergrund.
