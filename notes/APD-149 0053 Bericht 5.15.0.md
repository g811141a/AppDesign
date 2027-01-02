# Bericht – AppDesign 5.15.0 mit Reiselogbuch 3.72.0 (Sitzung AppDesign 0053)

**Stand 21.12.2026** · veröffentlicht mit `veroeffentlichen.mjs los --app reiselogbuch` (Stufe voll)

## Bericht

AppDesign 5.15.0 und Reiselogbuch 3.72.0 sind veröffentlicht: AppDesign `main` `665c508` (Pages ‚success‘, 94 s), Reiselogbuch `main` `c3e6111` (Pages ‚success‘, 62 s). Prüflauf voll: **alle 202 Läufe grün** in 121:52, davon **1 Wackler** (`offline-regeln` in WebKit, rot unter Last, allein grün – Netzprozess der Prüfumgebung zweimal abgestürzt). Die Version bringt APD-149 Stufe 1 (neue Eigenschaften der AD-Beans `commands` und `presentation`) und behebt RLB-137 (P-142/4): Teilen bleibt blau, solange das Teilen-Menü offen ist. Für dich sichtbar neu ist sonst nur: bei offenem Mehr-Menü genügt ein Tipp auf Teilen. **Bitte die App vor dem Test ganz schließen und neu öffnen.**

## Alle Änderungen

**AppDesign 5.15.0**
- **`commands`:** `subtitle` (grau unter dem Namen im Menü), Lieferanten `{ items }` (Einträge anderer Beans, graue Zeile), `toolbar` mit Gruppe in einer Kapsel, `title`, `prominent`, `id`, `align: 'left'`; Durchlass in der Kopfzeile (APD-149/L-1 bis L-6).
- **`presentation`:** `replace` (Inhalt ohne Gleiten ersetzen), Standardfrage bei `dirty` ohne `shouldDismiss`, `returnValue`, Griff `el`, `wide` nachgetragen (APD-149/L-7, L-8, L-10 bis L-12).
- **Teilen als laufende Aktion:** Abgleichbericht › Teilen und ‚Messung beenden und teilen‘.
- **Während des Baus gefunden und behoben** (nur auf dem neuen Weg, nicht in 5.14.0): Seite beim Schließen gleich frei, Menüeintrag darf den Fokus setzen, Tipp im Loch der Ebene, Reihenfolge in `sourcehighlight.refresh`, Fenster ohne Rückfrage schließt sofort, Fokus nach Untermenü.
- **`design.css`:** `.ad-commands-toolbar` nur außerhalb von Kopfzeilen gestaltet.
- **Katalog:** `presentation.js`, `commands.js`.
- **Prüfungen:** APD-149/S-26 bis S-34 (`tests/presentation.mjs`), APD-149/T-7 (`tests/ablauf.mjs`), APD-149/T-16 (`tests/schnittstelle.mjs`, APD-178), APD-149/T-17 (`tests/messung.mjs`, APD-179).
- **Werkzeug:** `messung.mjs` mit Arbeitsgrenze (APD-179).
- **Zusammenarbeit 3.28.0:** APD-177 (0 Nr. 25 Bean-Katalog zuerst), APD-179 (Vorarbeit und Übergabe an der Arbeitsgrenze), APD-180 (0 Nr. 30 Erinnerung auf die Rücksetzzeit).
- **Designrichtlinie 5.15.0:** Liste 15, Zeilen `presentation` und `commands`.

**Reiselogbuch 3.72.0**
- **RLB-137:** Teilen-Menü als laufende Aktion – Teilen bleibt blau, solange das Teilen-Menü und die Meldung danach offen sind.
- **`index.html` ganz über `commands` und `presentation`:** Befehle, Menüs, Kopfzeilen (`toolbar`), Fenster und Sprechblasen (`present`), Tag-Fenster blättert mit `replace`; keine alten Wege mehr (`openMenu`, `openDialog`, `confirmPop`, `AD.inform`, `sourcehighlight`, `onDialogOpen`, `dlg.onclose`, `dlgDirty`).
- **Durchlass:** bei offenem Mehr-Menü wirkt Teilen beim ersten Tipp.
- **Prüfungen:** APD-149/T-1 bis T-6, T-8 bis T-15 in `ablauf-markierung-menues`, `ablauf-abgleich`, `ablauf-fenster`, `schnittstelle-regeln`.
- **Fassung 5.14.0 → 5.15.0.**

## Fehlverhalten der Prüfungen (0 Nr. 1, 0 Nr. 2)

- **Gegenprobe `pruefseite:tauschVergessen` ohne Wirkung:** Die Stelle passte nach dem Umbau von `refresh` nicht mehr. Dass eine Stelle fehlte, meldete nur der Teil ‚werte‘, die anderen Teile blieben ohne Meldung grün. **Behoben in 5.15.0:** neue Stelle, und jeder Teil meldet jetzt eine fehlende Stelle.
- **Gegenprobe `pruefseite:hoererWindow` seit 5.11.0 ohne Wirkung:** Der Klick-Hörer der Kachel ‚Backup‘ am `document` (APD-142/W-27) ließ das Safari-Modell jeden Klick auf den Titel durch. **Behoben:** Die Gegenprobe verlegt diesen Hörer mit ans window. Beide Fälle jetzt rot in Chromium und WebKit mit passender Meldung.
- **Wackler `offline-regeln` in WebKit** (neu, 1-mal in 3.72.0): Der Netzprozess des Browsers verlor unter Last zweimal den Speicher des Service Workers, die Prüfung meldet dann ‚nicht prüfbar‘. Allein war sie grün. Steht noch in keinem Backlog-Punkt → Frage im Fenster (Vorschlag: neuer Punkt APD-181, Priorität 3).
- Durchgerutscht ist kein Fehler.

## Apple-Review (2.3)

- Teilen blau, solange das Teilen-Menü offen ist – **entspricht HIG** (Quelle eines Popovers bleibt hervorgehoben, wie in Notizen, Dateien).
- Durchlass in der Kopfzeile (ein Tipp auf Teilen bei offenem Menü) – **entspricht HIG** (UIKit: Tipp auf ein anderes Bar-Button-Item der Leiste schließt das Menü und wirkt).
- Tag-Fenster blättern ohne Gleiten, x fragt bei Änderungen – **entspricht HIG**, wie vorher.
- **HIG- und Regel-Prüfskript:** `hig` in allen 8 Teilen und `kontextmenue-regeln` grün in Chromium und WebKit (Prüflauf voll).

## Offene Usertests (vollständig)

Link der App: https://g811141a.github.io/ReiseLogBuch/

Testfälle P-143 (Schritt für Schritt, Zusammenarbeit allgemein 3.28.0). Link der App: https://g811141a.github.io/ReiseLogBuch/ – bitte in der **App vom Home-Bildschirm**,
zuerst die App ganz schließen und neu öffnen.

**P-143/0 – Version prüfen**
1. Auf iPhone und iPad die App ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und mit Netz neu öffnen; steht danach noch die alte Version da,
   die App noch einmal ganz schließen und neu öffnen.
2. In der Startliste (iPhone) bzw. Seitenleiste (iPad) ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
3. Erwartet auf beiden Geräten: unten grau ‚Reiselogbuch · Version 3.72.0 · erstellt am … · AppDesign 5.15.0‘ und kein Fenster ‚Neue Version wird geladen‘. Automatisch geprüft in
   `version-regeln`.

**P-143/1 – Teilen bleibt blau, solange das Teilen-Menü offen ist (iPad, P-142/4 noch einmal)**
1. iPad quer; ein Reiselogbuch öffnen; oben auf Teilen und dann auf ‚HTML‘ tippen.
2. Erwartet: Das Menü ist zu, das Teilen-Menü des Systems ist offen, und Teilen ist blau hinterlegt, solange es offen ist.
3. Im Teilen-Menü ‚In Dateien sichern‘ wählen und sichern. Erwartet: Die Meldung ‚Ausgabe V…‘ erscheint; Teilen bleibt blau hinterlegt, solange die Meldung offen ist.
4. Die Meldung schließen. Erwartet: Teilen ist nicht mehr blau hinterlegt. Automatisch geprüft in `ablauf-markierung-menues` (APD-149/T-1).

**P-143/2 – Abgleichbericht › Teilen (iPhone)**
1. iPhone hoch; in der Startliste oben auf ‚…‘ (Mehr) und dann auf ‚Backup laden‘ tippen, ein Backup wählen und ‚Abgleichen‘ tippen.
2. ‚Abgleichbericht anzeigen‘ tippen, im Abgleichbericht auf Teilen tippen.
3. Erwartet: Das Teilen-Menü des Systems ist offen, Teilen im Abgleichbericht ist blau hinterlegt, solange es offen ist; nach dem Sichern bleibt es blau, solange die Meldung danach
   offen ist; nach dem Schließen der Meldung ist es nicht mehr blau hinterlegt. Automatisch geprüft in `ablauf-abgleich` (APD-149/T-5).

**P-143/3 – Mehr offen, ein Tipp auf Teilen genügt (iPad)**
1. iPad quer; ein Reiselogbuch öffnen; oben rechts auf ‚…‘ (Mehr) tippen.
2. Bei offenem Mehr-Menü einmal auf Teilen tippen.
3. Erwartet: Das Mehr-Menü ist zu und das Menü von Teilen (‚Vorschau‘, ‚HTML‘, ‚PDF …‘, ‚Teilen‘) ist offen – mit **einem** Tipp. Automatisch geprüft in
   `ablauf-markierung-menues` (APD-149/T-8).

**P-143/4 – Tag-Fenster blättern (iPad)**
1. iPad quer; ein Reiselogbuch öffnen und einen Tag antippen (das Fenster des Tages öffnet sich, die Zeile des Tages ist blau hinterlegt).
2. Oben im Fenster auf den Pfeil nach rechts (nächster Tag) tippen, dann auf den Pfeil nach links (Vortag).
3. Erwartet: Das Fenster bleibt stehen (kein Gleiten), Titel und Inhalt wechseln zum nächsten Tag bzw. zurück; blau hinterlegt ist jeweils die Zeile des gezeigten Tages – wie
   vorher. Automatisch geprüft in `ablauf-fenster` (APD-149/T-11).

**P-143/5 – Fenster ändern und x: es fragt (iPad)**
1. iPad quer; einen Tag antippen und im Fenster etwas am Programm ändern.
2. Oben links auf x tippen. Erwartet: Eine Sprechblase am x fragt ‚Die Änderungen in diesem Fenster gehen verloren.‘ mit ‚Änderungen verwerfen‘ und ‚Weiter bearbeiten‘.
3. ‚Weiter bearbeiten‘ tippen. Erwartet: Das Fenster bleibt offen mit der Änderung.
4. Noch einmal x und dann ‚Änderungen verwerfen‘ tippen. Erwartet: Das Fenster ist zu, der Tag steht da wie vor dem Öffnen. Automatisch geprüft in `ablauf-fenster` (APD-149/T-12).

**P-142** (Reiselogbuch 3.71.0) ist erledigt: /0 bis /3 und /5 ok, /4 nicht ok → RLB-137, behoben in 3.72.0, noch einmal geprüft mit P-143/1.

## Backlog

Nächste Version AppDesign 5.16.0: 0 Punkte bereit · Reiselogbuch: 0 Punkte bereit. Offen im Backlog (Priorität 1): APD-135, APD-136, APD-142, APD-147, APD-149 (Stufe 2 `quicklook`); selbständig vorzubereiten: APD-173, APD-174, APD-175, APD-161, APD-165, APD-166, APD-171, APD-176.

Bitte zuerst alle Testfälle des Usertests prüfen – neue Punkte setze ich erst um, wenn der Usertest erledigt und gefundene Fehler beseitigt sind.
