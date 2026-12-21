# Übergabe an die nächste Sitzung

**Stand 21.12.2026** · geschrieben in ‚AppDesign 0055 – Bau 5.16.0‘. Übergabe nach dem fertigen Bau, auf Wahl des Nutzers im Fenster (0 Nr. 13); Kontext rund 282.000 (`messung.mjs`), Arbeitsgrenze 331.200.

**⚠ Diese Datei liegt nur auf dem Zweig `vorbereitung-5.16.0`.** Auf `main` steht noch die Übergabe aus 0054 (Commit `7b00269`); sie ist überholt.

## 1. Lagebild

| Teil | auf `main` (veröffentlicht) | fertig auf dem Vorbereitungs-Zweig |
|---|---|---|
| AppDesign | **5.15.0** (`7b00269`) | **5.16.0** – `vorbereitung-5.16.0` |
| Reiselogbuch | **3.72.0**, Fassung 5.15.0 (`0a6b1c7`) | **3.73.0**, Fassung 5.16.0 – `vorbereitung-3.73.0` |
| Zusammenarbeit allgemein | **3.28.0** | **3.29.0** (0 Nr. 2 und 2.2) |
| `CLAUDE.md` | AppDesign 2.18.0 · Reiselogbuch 3.13.0 | AppDesign 2.19.0 · Reiselogbuch 3.13.0 |

- **Chatnummer:** nächste Sitzung **AppDesign 0056 – Veröffentlichung 5.16.0**, danach 0057.
- **Modell und Aufwand (get_session):** `claude-opus-5-6`, Aufwand hoch, kein Rückfall. Umgebung ‚anthropic_cloud‘ mit WebKit.
- **Autocompact:** an, Fenster 400.000, 92 % → Arbeitsgrenze **331.200**.
- **Sitzungskette:** 0055 hatte Tiefe 0 von 8 – die nächsten Sitzungen lassen sich wieder selbst starten.
- **Nutzungsgrenze (zu Beginn von 0055):** Fünf-Stunden-Grenze ‚allowed‘, Rücksetzung 22.12.2026 03:50 MEZ. Aus 0053: Sieben-Tage-Grenze ‚allowed_warning‘, Rücksetzung 24.12.2026 08:00 MEZ.
- **Offene Usertests:** keine. P-144 (nur ‚Version prüfen‘) ist angelegt, gilt aber erst **nach** der Veröffentlichung von 3.73.0.

## 2. Ergebnisse der Sitzung 0055

- **Gebaut, nicht veröffentlicht:** APD-174 (‚nicht messbar‘) und APD-171 (`lagebild.mjs` holt `main`) durch einen Hilfsagenten; APD-173 (Ausgabe roter Läufe sofort in `tests/out/rot-….txt`) und APD-181 (`offline.mjs` bis zu drei Versuche je Ansicht) in der Hauptsitzung. Reiselogbuch 3.73.0: nur die Fassung 5.16.0. Bericht: `arbeit/0055 Bericht 5.16.0 mit V1.md`.
- **Vorprüfung (knapp) grün:** 13 neue Testfälle, Gegenproben, `lauf-selbsttest`, `messung`, `lagebild`, `doku-regeln`, `version-regeln` in Chromium und WebKit. Der Speicherverlust ist nur in Chromium nachgestellt (5.15.0 rot, 5.16.0 grün). **Der volle Prüflauf lief noch nicht.**
- **Entscheidungen (Nutzer 21.12.2026, im Fenster):**
  1. Die Veröffentlichung hat der Nutzer dreimal mit **‚Nein‘** beantwortet: in der ersten Bau-Frage, nach dem Bau von APD-174/APD-171 und nach dem Bau mit V1. Einen Grund hat er nicht genannt.
  2. Gebaut werden durfte nur auf den Vorbereitungs-Zweigen. Für `main` gibt es in beiden Repos **kein** ‚Ja‘.
  3. V1 (APD-173, APD-181) kommt mit in die 5.16.0: vier Themen statt höchstens zwei (Ausnahme von 0 Nr. 8), ein voller Prüflauf statt zwei.
  4. Wortlaut `CLAUDE.md` 2.19.0 (‚bis zu zweimal neu‘) freigegeben. Der Wortlaut 0 Nr. 2 und 2.2 war es schon seit 0054.
  5. Backlog: APD-182 neu (Priorität 3); APD-165 um den Selbsttest zu `tests/offline.mjs` ergänzt.

## 3. Nächster Schritt (für AppDesign 0056)

1. **Zweige auschecken:** AppDesign `vorbereitung-5.16.0`, Reiselogbuch `vorbereitung-3.73.0`; `node werkzeug/lagebild.mjs 0056`.
2. **Erste Frage im Fenster:** ‚Soll ich AppDesign 5.16.0 und Reiselogbuch 3.73.0 auf `main` veröffentlichen (Prüflauf Stufe voll)?‘ – Datei davor: der Bericht aus 0055. Nach drei ‚Nein‘ auch ‚Etwas ändern‘ und ‚Später‘ anbieten.
3. **Nur nach ‚Ja‘:** Prüfumgebung einrichten (AppDesign-`CLAUDE.md` ‚Tests einrichten‘: Playwright 1.56.1, Verweise auf Chromium 1243), dann `node werkzeug/veroeffentlichen.mjs los --app reiselogbuch` losgelöst mit Wächter; Stufe voll, zuletzt 121:52 min (5.15.0). Danach Bericht und Usertest P-144.
4. **Bei ‚Nein‘ oder ‚Später‘:** Die Zweige bleiben liegen. Neues erst nach Rückfrage beginnen, denn es müsste auf 5.16.0 aufsetzen.

## 4. Danach

- **V3** APD-175 + APD-165 (mit dem Selbsttest zu `offline.mjs`), **V4** APD-176 + APD-161 (Reiselogbuch, Testfall (User)); APD-166 mit dem nächsten Vorlage-Thema; APD-182 mit einem Werkzeug-Thema. Vorlagen: `arbeit/<Thema> 0054 Entscheidungsvorlage.md`.
- APD-149 Stufe 2 (`quicklook`) bis 5, APD-142, APD-139, APD-141, APD-155, APD-136, APD-147; RLB-Themen erst nach den APD-Themen.
- Auffällig, nur genannt: R-3.3 nennt noch `setOpener(selector)`; toter Code `sideOver` im Reiselogbuch.

## 5. Arbeitsweise

- **Sparsam lesen:** gezielt Zeilen; nie `grep` auf `BACKLOG.md` ohne `cut -c`; `stufe` mit `head` oder `tail -c`.
- Testfall-Nummern auch in Kommentaren von `tests/` immer mit Themennummer (`APD-n/T-m`), auch am Zeilenanfang nach einem Umbruch, sonst meldet `doku-regeln` APD-78/S-2.
- Nach Änderungen an `tests/`, Zusammenarbeit oder Designrichtlinie `node werkzeug/veroeffentlichen.mjs fassung` – erlaubt, solange 5.16.0 nicht veröffentlicht ist.
- Kommt eine App nachträglich zu einer schon vorbereiteten, unveröffentlichten AppDesign-Version, lehnt `vorbereiten` ab (Fassung gibt es schon). In 0055 gelöst: `AD_VERSION` in `v5/ui.js` kurz zurücksetzen, `fassung/X.Y.Z/` entfernen, dann `vorbereiten --ad X.Y.Z --app …`.
- `doku-regeln` vor jedem Push von Backlog, `arbeit/`, `UEBERGABE.md`.

## 6. Neue Vereinbarungen

- Keine außer den freigegebenen Wortlauten; sie stehen auf dem Zweig in der Zusammenarbeit 3.29.0 und der `CLAUDE.md` 2.19.0.

## 7. Zuerst lesen

- Diese Datei (Zweig `vorbereitung-5.16.0`), die ganze Zusammenarbeit (3.29.0, derselbe Zweig), die Überschriften der Designrichtlinien, `node werkzeug/backlog.mjs`; dann `arbeit/0055 Bericht 5.16.0 mit V1.md`.

## 8. Starttext für die neue Sitzung

```
AppDesign 0056 – Veröffentlichung 5.16.0

Checke im Repo g811141a/AppDesign den Zweig vorbereitung-5.16.0 aus und lies dort zuerst UEBERGABE.md (auf main steht noch die alte), dann die GANZE Zusammenarbeit allgemein (3.29.0), die Überschriften der Designrichtlinien und die Backlog-Köpfe mit node werkzeug/backlog.mjs. Hole g811141a/ReiseLogBuch dazu (Zweig vorbereitung-3.73.0). Stand: AppDesign 5.16.0 (APD-171, APD-173, APD-174, APD-181) und Reiselogbuch 3.73.0 sind fertig gebaut und vorgeprüft, aber nicht veröffentlicht; für main gibt es kein Ja. Erste Frage im Fenster: ob du beide Versionen auf main veröffentlichen sollst (Prüflauf Stufe voll) – UEBERGABE Abschnitt 3. Ohne mein Ja nichts auf main hochladen und los nicht starten. Sparsam lesen. An der Arbeitsgrenze selbst übergeben. Prioritäten: 1. Qualität, 2. Token, 3. Zeit.
```

**Name der neuen Sitzung:** ‚AppDesign 0056 – Veröffentlichung 5.16.0‘. **Umgebung:** dieselbe wie 0055 (mit WebKit), Modell `claude-opus-5-6`, Aufwand hoch.
