# Übergabe an die nächste Sitzung

**Stand 13.12.2026** · geschrieben in ‚AppDesign 0041 – nächstes Thema‘. Übergabe nach 0 Nr. 13, weil `messung.mjs` ‚⚠ Übergabe fällig‘ meldet (Kontext 519.278). Übergeben wird nach dem
abgeschlossenen Prüflauf. Der Bau von 5.12.0 ist **nicht fertig**: Der 1. Prüflauf war rot.

Die vorige Fassung dieser Datei (AppDesign 0040) steht im Git-Verlauf, Commit `981d2c5`.

## 1. Lagebild

| Teil | Version |
|---|---|
| Reiselogbuch | veröffentlicht **3.68.0** (Fassung 5.11.0); **3.69.0 vorbereitet** auf Zweig `vorbereitung-3.69.0` (Commit `4540d14`), nicht veröffentlicht |
| AppDesign | veröffentlicht **5.11.0**; **5.12.0 vorbereitet** auf Zweig `vorbereitung-5.12.0` (Commit `7aff935`), nicht veröffentlicht |
| ReiseLogBuch-Import | 1.4.1 (nicht geholt) |
| Zusammenarbeit allgemein | **3.26.0** (Änderung an 0 Nr. 30 freigegeben, noch nicht eingetragen – Abschnitt 6) |
| `CLAUDE.md` | AppDesign **2.18.0** · Reiselogbuch **3.12.0** |

- **Chatnummer:** Die nächste Sitzung heißt **AppDesign 0042 – Prüflauf 5.12.0 rot**, danach 0043.
- **Modell und Aufwand:** 0041 lief mit Opus 5.5, Aufwand hoch, ohne Rückfall.
- **Sitzungskette:** 0041 hat Tiefe 5 von 8.
- **Autocompact:** an, Schwelle 784.000 (`get_session`). Sie liegt über der Grenze von 500.000.
- **Nutzungsgrenze:** zuletzt ‚allowed_warning‘ für das **7-Tage-Fenster**, Zurücksetzen 17.12.2026 07:00 UTC.
  - In 0041 hat der Bau-Agent die 5-h-Grenze einmal erreicht.
  - Weiter ging es mit `SendMessage`.
- **Offene Usertests:** keine. P-139 entsteht erst mit der Veröffentlichung, siehe CHANGELOG 3.69.0 auf dem Zweig.

## 2. Ergebnisse der Sitzung 0041

- **APD-135/B-3.3 Schritt 3:** Möglichkeit c (AD-Beans statt Prüfseite), Zuschnitt c1, Wortlaut freigegeben, gebaut.
  - Die AD-Beans sind `highlight`, `longpress` und `liveregion`.
  - Dateien in `arbeit/`: `APD-135 0041 B-3.3 Schritt 3 Möglichkeiten.md`, `… Zuschnitt Beans.md`, `… Wortlaut Beans.md`.
- **Wackler APD-167 bis APD-169:** zweites Thema derselben Version, Ursachen geklärt (Hilfsagent, `arbeit/APD-167 0041 Ursachen Wackler.md`).
  - **APD-167**, Möglichkeit 1: Die Prüfung erkennt gestockte Bilder. WebKit hält unter Last die Übergangs-Animation an.
  - **APD-168**, Möglichkeit a: echter kleiner Fehler, das Fenster glitt beim Drehen mit. `ui.js` ist behoben, die Drehprüfung hat zusätzlich 100 ms Zwischenphase. Zur Frage des Nutzers, warum jedes Bild gemessen wird: `arbeit/APD-168 0041 Warum jedes Bild beim Drehen.md` und `arbeit/Drehen 0041 bisherige Fehlerursachen.md`.
  - **APD-169**, Möglichkeit 1 Umfang a, nach der Messung des Nutzers am iPhone quer (`arbeit/APD-169/messung-2026-12-13-0007.txt`, `arbeit/APD-169 0041 Auswertung Messung quer.md`):
    - Die Tastatur kommt 99–128 ms nach dem Fokus und ist 292 px hoch.
    - Das Safari-Modell hat jetzt `aufVerzug` 100 und `tastatur` 292.
- **Bau** durch einen Hilfsagenten (`arbeit/APD-135 0041 Stand Hilfsagenten.md`): Alle betroffenen Prüfungen waren in Chromium und WebKit grün, alle Gegenproben rot wie erwartet. Texte (CHANGELOG mit P-139, Backlog, Versionsgeschichte) sind geschrieben, `doku-regeln` ist grün.
- **Nebenbei behoben:** `tests/lauf-selbsttest.mjs` APD-135/E-15 war seit 5.10.0 rot. Er rechnete fest mit 10 Fällen und kannte die eigenen Zeichen von `drehen`, `speicher` und `geraet` nicht.
- **Prüflauf voll (13.12.2026):** 202 Läufe in 137:15, **rot**. Genau eine Prüfung, in beiden Browsern bestätigt rot (`arbeit/APD-135 0041 Prüflauf 5.12.0 rot.md`):
  - `ablauf-feld-rollen` · iPhone quer hell · APD-115/M-5 langer Verlauf: ‚Cursorzeile 68–105 px (mit ½ Zeile) nicht zwischen Fensterkopf (43) und Tastatur (101)‘.
  - Nichts veröffentlicht. Es ist der 1. rote Prüflauf von 5.12.0.

## 3. Nächster Schritt (für AppDesign 0042)

1. Lagebild mit `node werkzeug/lagebild.mjs 0042` (vorher `git fetch origin main`), Kachel. Es ist kein Usertest offen, der Auftrag steht im Starttext.
2. **Ursache des roten Laufs klären** (0 Nr. 1 ‚Fehlverhalten der Prüfungen‘ bzw. ‚Nicht ok‘):
   - *Vermutung:* Die gemessene Tastaturhöhe quer (292 statt 276, APD-169) lässt weniger Platz. Die App (`ui.js`, Rollen des Textfelds mit dem Cursor, APD-115) rollt die Cursorzeile dann nicht weit genug. Das wäre ein **echter Fund**, den erst das genauere Modell zeigt. Die Prüfung sollte dann nicht gelockert werden.
   - Prüfen: `ablauf-feld-rollen` gegen `main` (5.11.0, Modell alt) und mit `tastatur: 276` auf dem Zweig. Rechnen, ob die Zeile bei 292 überhaupt zwischen 43 und 101 passt (58 px Platz bei Textgröße Standard).
   - Danach Möglichkeiten mit Empfehlung, Datei und Fenster.
3. Nach der Behebung `los` derselben Version neu starten (`node werkzeug/veroeffentlichen.mjs los --app reiselogbuch`, losgelöst). Grüne Ergebnisse werden übernommen (B). Der Prüflauf ist dann der 2. für 5.12.0.
4. Nach der Veröffentlichung: Bericht mit Usertest P-139 (CHANGELOG 3.69.0), lokale Vorbereitungs-Zweige löschen.

## 4. Danach

- Die Punkte aus UEBERGABE 0040 Abschnitt 4 (Git-Verlauf `981d2c5`) gelten weiter.
- Neu aus 0041, jeweils einzeln vorschlagen (‚Ins Backlog übernehmen?‘):
  - APD-169: Die 26 px Verschiebung bei ‚Programm‘ (Messung) bildet das Modell nicht nach. Es rollt das Feld ganz über die Tastatur.
  - APD-135/T-14 (keine alte CSS-Klasse) hat keine eigene automatische Prüfung.
  - R-1.8 im Regelkatalog nennt ‚über `announce()`‘. Das stimmt noch, denn die Methode heißt `AD.liveregion.announce`. Präzisieren nur mit Wortlaut.
  - APD-135 weiter: den Baustein-Anteil der App für die Schritte 1 bis 3 mit Nachweis-Tabelle streichen, dann Schritt 4.

## 5. Arbeitsweise

Wie UEBERGABE 0040 Abschnitt 5. Dazu:
- Wächter für `los` laufen höchstens 2 h. Danach den Wächter neu starten, `los` läuft weiter.
- Läuft `los`, nichts nach `main` committen, das `BACKLOG.md` berührt. Sonst droht ein Konflikt beim Zusammenführen.

## 6. Neue Vereinbarungen

- **0 Nr. 30, freigegeben** (Nutzer 13.12.2026, im Fenster). Wortlaut in `arbeit/0041 Nr. 30 Erinnerung Rücksetzzeit Wortlaut.md`.
  - Beim Start eines Hilfsagenten kommt zusätzlich eine Erinnerung auf die nächste Rücksetzzeit plus 5 min (`rate_limit_info.resetsAt` aus `get_session`), wenn sie vor der nächsten 2-h-Erinnerung liegt.
  - **Noch nicht in der Zusammenarbeit eingetragen.** Das geht als Zusammenarbeit 3.27.0 mit der nächsten Version.
  - Am besten nach 5.12.0 ins Backlog ‚0. Nächste Version‘ eintragen (nicht während `los`).
  - Sofort anwenden.

## 7. Zuerst lesen

- Diese Datei, die ganze Zusammenarbeit 3.26.0, die Überschriften der Designrichtlinien, `node werkzeug/backlog.mjs`.
- `arbeit/APD-135 0041 Prüflauf 5.12.0 rot.md`; `tests/ablauf-feld-rollen.mjs` im Reiselogbuch (Zweig `vorbereitung-3.69.0`); APD-115/M-5; `tests/safari.mjs` iPhone quer (Zweig `vorbereitung-5.12.0`).

## 8. Starttext für die neue Sitzung

```
AppDesign 0042 – Prüflauf 5.12.0 rot

Lies im Repo g811141a/AppDesign zuerst UEBERGABE.md (Branch main), dann die GANZE Zusammenarbeit allgemein (3.26.0), die Überschriften der Designrichtlinien und die Backlog-Köpfe mit node werkzeug/backlog.mjs. Hole g811141a/ReiseLogBuch dazu und checke in beiden Repos die Vorbereitungs-Zweige aus (AppDesign vorbereitung-5.12.0, ReiseLogBuch vorbereitung-3.69.0). Gib das Lagebild mit node werkzeug/lagebild.mjs 0042 (vorher git fetch origin main), ergänzt aus get_session (Modell, Aufwand, Nutzungsgrenze, Autocompact), als Markdown-Datei und kurz am Anfang der ersten Antwort. Auftrag: Ursache des roten Prüflaufs von AppDesign 5.12.0 / Reiselogbuch 3.69.0 klären (ablauf-feld-rollen, iPhone quer, APD-115/M-5 – UEBERGABE Abschnitt 3), Möglichkeiten mit Empfehlung in Datei und Kachel; erst nach meinem Ja beheben und los derselben Version neu starten. Prioritäten: 1. Qualität, 2. Token, 3. Zeit. Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung und Erinnerung auf die nächste Rücksetzzeit + 5 min nach 0 Nr. 30 (freigegeben, UEBERGABE Abschnitt 6); Fable 5.2 vorerst nicht verwenden.
```

**Name der neuen Sitzung:** ‚AppDesign 0042 – Prüflauf 5.12.0 rot‘.
