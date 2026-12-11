# Bericht AppDesign 5.10.0 · Reiselogbuch 3.67.0

Sitzung AppDesign 0039 · 11.12.2026

## Bericht

AppDesign 5.10.0 und Reiselogbuch 3.67.0 sind veröffentlicht: AppDesign Commit b569c7e, Reiselogbuch Commit fe8dd6d, beide Pages-Läufe ‚success‘.
Im ersten Thema (APD-142 Schritt 3) hält jetzt die AD-Bean `scrollanchor` aus AppDesign die Lage der Liste in der Seitenleiste. Bisher tat das ein eigener Block
im Reiselogbuch. Am Gerät soll alles so bleiben wie in 3.66.0. Das zweite Thema (APD-170) ist die neue Fassung der Zusammenarbeit 3.26.0: Übergabe nach dem Thema,
Grenze 500.000 und das neue Werkzeug `werkzeug/lagebild.mjs`. Die App ändert sich dadurch nicht.
Der volle Prüflauf: 202 Läufe in Chromium und WebKit, alle grün, in 137:43 min. Zwei davon waren unter Last rot und allein grün. Beide sind bekannte Wackler aus dem Backlog,
nicht neu (Abschnitt ‚Wackler‘ unten).

## Alle Änderungen

**AppDesign 5.10.0 – APD-142 Schritt 3, AD-Bean `scrollanchor`**

- `v5/ui.js`:
  - Neue AD-Bean `scrollanchor` mit `AD.createScrollanchor(list, { rows, current, insetBottom })`.
  - Nur lesen: `top` und `turning`. Methoden: `hold(change)`, `restore()`, `reset()` und `reveal(row)`.
  - Eigener `resize`-Hörer und ein `ResizeObserver`, der nur während des Drehens zurückstellt.
- `v5/ui.js`, eine Erkennung des Drehens: `KEEP_TURN_MS` = 600, `keepTurnEnd`, `keepTurnedFrom(w, h)` mit der einzigen 150-px-Grenze, `keepTurned` und `keepTurning`.
  Der Abbruch des Ziehens beim Drehen nutzt jetzt `keepTurnedFrom`. Das Verhalten bleibt gleich.
- `v5/schnittstelle.json`: neuer Eintrag `createScrollanchor`.
- `katalog/scrollanchor.js` ist neu: Ausprobieren mit 30 Kacheln. `katalog/index.html` lädt die Datei.
- Vorlage `vorlage/index.html`: legt die Bean an und ruft `restore()`, `reset()` und `hold(render)` auf.
- Designrichtlinie allgemein 5.10.0 im freigegebenen Wortlaut APD-142/W-1 bis W-5:
  - Zeile `scrollanchor` in der Liste der AD-Beans (15).
  - 15.4 ‚Technisch‘ und ein neuer Absatz ‚Lage der Liste‘.
  - In 13: der Eintrag ‚Feste Elemente …‘ nennt jetzt die Bean, und der Eintrag ‚Ein Drehen meldet mehrere `resize`‘ ist neu.
- Prüfungen:
  - APD-142/T-1 in `tests/katalog.mjs`.
  - APD-142/T-9 und APD-142/T-11 in `tests/schnittstelle.mjs`.
  - APD-142/T-10 in `tests/pruefseite.mjs`: die Vorlage drehen.
  - Die Gegenprobe `drehen:springt` ist nach `tests/hig.mjs` umgezogen.
  - `tests/doku.mjs` prüft 0 Nr. 15 am neuen Wortlaut.

**AppDesign 5.10.0 – APD-170, Sitzungen und Token**

- Zusammenarbeit allgemein 3.26.0 im freigegebenen Wortlaut APD-170/J-2, J-3 und J-5:
  - 0 Nr. 13: ‚Übergabe nach dem Thema‘.
  - 2.2: Grenze 500.000.
  - 0 Nr. 15: Mit einem Auftrag und ohne offenen Usertest beginnt die Arbeit sofort.
  - 0 Nr. 25: ‚Kleines Thema in einem Fenster‘.
  - 2.5: Nutzungsgrenze und Autocompact im Lagebild, und ein neuer Absatz ‚Lagebild per Werkzeug‘.
- `werkzeug/messung.mjs`: `GRENZE = 500000`. `tests/messung.mjs` prüft 499.999 und 500.000.
- `werkzeug/lagebild.mjs` ist neu, mit der Prüfung `tests/lagebild.mjs` (APD-170/L-1 bis L-10, Gegenprobe rot). Der Test läuft in `los` als Selbsttest mit.
- `README.md` und `tests/README.md`: neue Zeilen für `lagebild.mjs`. Die Zeile zu `messung.mjs` nennt jetzt 500.000.

**Reiselogbuch 3.67.0**

- `index.html`:
  - Der eigene Block für die Lage der Liste ist entfernt, ebenso die eigene Erkennung des Drehens.
  - Neu: `sideListAnchor = AD.createScrollanchor('#side .side-list', { insetBottom: '.side-foot .bhint' })`.
  - Aufrufe: `hold` an 4 Stellen, `reset()` an 5 Stellen, `restore()` nach jedem Aufbau.
- `tests/hig.mjs`: `SPRUNG` und das Umleiten von `index.html` sind entfernt. Die Gegenprobe kommt jetzt aus AppDesign.
- Fassung 5.8.0 → 5.10.0: alle Dateien laden `../AppDesign/fassung/5.10.0/`.
- `PROMPT.md` und `README.md` nennen jetzt Zusammenarbeit 3.26.0.

**Nach dem Veröffentlichen**

- Backlog AppDesign: Bei APD-167 und APD-168 steht jetzt, dass sie im Prüflauf 5.10.0 wieder vorkamen (0 Nr. 2).

## Apple-Review (HIG)

- `scrollanchor` im Reiselogbuch: entspricht HIG. Beim Drehen bleibt der Nutzer an derselben Stelle der Liste, und ein offenes Kontextmenü bleibt an seiner Kachel.
- Die Erkennung des Drehens an einer Stelle: entspricht HIG. Am Gerät ändert sich nichts.
- Bean in Vorlage und Katalog: entspricht HIG, gleiches Verhalten wie in der App.
- APD-170 (Zusammenarbeit, Werkzeuge): nicht betroffen, keine Oberfläche.
- HIG-Prüfskript und Regel-Prüfskript:
  - `hig` in Chromium und WebKit grün, in den Ansichten hell, dunkel, Bedienungshilfen und Textgröße 14, 23, 33 und 53.
  - grün: `start-regeln`, `backup-regeln`, `kontextmenue-regeln`, `version-regeln`, `schnittstelle-regeln` und `offline-regeln`.
- Kein Fehler ist durchgerutscht.

## Wackler (0 Nr. 2)

- `ablauf-drehen-iphone` · Chromium: ‚APD-129/M-12 Blatt: Bild 1/41 Kopf 12 statt 10‘ bei iPhone hoch hell. Allein ist der Lauf grün. Das ist der offene Punkt APD-168,
  den es schon vor 5.7.0 gab. Er betrifft das Blatt, nicht die Liste der Seitenleiste.
- `ablauf-blatt (iPhone)` · WebKit: APD-151/M-9, ein Sprung von 71 px beim Schließen der Tastatur. Allein ist der Lauf grün. Das ist der offene Punkt APD-167.
- Bei beiden Punkten steht jetzt im Backlog, dass sie in 5.10.0 wieder vorkamen. Das nächste `vorbereiten` erkennt sie dort.

## Hinweise des Hilfsagenten

1. **APD-142/W-4 ist nicht ganz genau.** Eine geänderte Textgröße löst ein künstliches `resize` aus, ohne dass `turning` gesetzt ist. Das Ergebnis ist trotzdem dasselbe.
   Der Wortlaut bleibt, wie er freigegeben ist. Wer ihn schärfen will, macht daraus einen eigenen Punkt.
2. **0 Nr. 25:** Nach ‚die Empfehlung zuerst‘ steht ein Punkt, der im freigegebenen Wortlaut fehlte. Das ist nur ein Satzzeichen, am Inhalt ändert sich nichts.
3. **Gegenprobe RLB-129/T-1:** Ohne die Bedingung für das Merken blieb RLB-129/T-1 grün, nicht rot wie in Sitzung 0037 erwartet. Rot wurde stattdessen RLB-129/T-6. Die Bedingung
   ist also geprüft, nur von einem anderen Testfall.

## Backlog

Nächste Version AppDesign: 0 Punkte bereit. Offen im Backlog: 18 Punkte in Klärung, davon 6 mit Priorität 1, und 20 für später. Reiselogbuch: 0 Punkte bereit,
RLB-134 in Klärung.

## Usertest P-137 (offen, der einzige offene Usertest)

Bitte die App neu starten: in der **App vom Home-Bildschirm**, vorher ganz schließen und neu öffnen. Link der App: https://g811141a.github.io/ReiseLogBuch/

**P-137/0 – Version prüfen**
1. Auf iPhone und iPad die App ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und mit Netz neu öffnen. Steht danach noch die alte Version da,
   die App noch einmal ganz schließen und neu öffnen.
2. In der Startliste (iPhone) bzw. Seitenleiste (iPad) ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
3. Erwartet auf beiden Geräten: unten grau ‚Reiselogbuch · Version 3.67.0 · erstellt am … · AppDesign 5.10.0‘ und kein Fenster ‚Neue Version wird geladen‘.

**P-137/1 – Liste der Reiselogbücher: quer rollen, hoch, wieder quer (iPad)**
1. iPad quer, hell. Die Seitenleiste ‚Reiselogbücher‘ ist eingeblendet und hat so viele Einträge, dass sie quer rollt.
2. Die Liste etwas nach unten rollen. Merken, welches Reiselogbuch jetzt ganz oben steht.
3. Das iPad hochkant drehen. Erwartet: Oben steht dasselbe Reiselogbuch. Ist die Liste dafür zu kurz, ist wenigstens das vorige oberste Reiselogbuch sichtbar.
   Passen alle Einträge, beginnt die Liste oben.
4. Das iPad wieder quer drehen. Erwartet: Oben steht wieder dasselbe Reiselogbuch wie in Schritt 2.
5. Schritte 3 und 4 noch einmal. Erwartet: wie in Schritt 3 und 4.

**P-137/2 – dasselbe in ‚Zuletzt gelöscht‘, mit offenem Kontextmenü (iPad)**
1. iPad quer, hell. In der Seitenleiste ganz unten die Kachel ‚Zuletzt gelöscht‘ antippen. Dort stehen so viele Einträge, dass die Liste quer rollt.
2. Die Liste etwas nach unten rollen. Merken, welcher Eintrag ganz oben steht.
3. Das iPad hochkant drehen. Erwartet: Oben steht derselbe Eintrag. Ist die Liste dafür zu kurz, ist wenigstens der vorige oberste Eintrag sichtbar.
4. Das iPad wieder quer drehen. Erwartet: Oben steht wieder derselbe Eintrag wie in Schritt 2.
5. Die unterste ganz sichtbare Kachel lange drücken. Erwartet: Das Menü ‚Wiederherstellen‘ · Strich · ‚Endgültig löschen‘ (rot) steht daneben, die Kachel ist blau.
6. Das iPad hochkant drehen, dann wieder quer. Erwartet: Nach jedem Drehen bleibt das Menü offen neben seiner Kachel, und die Kachel bleibt blau und ganz sichtbar.
   Zurück quer steht oben wieder derselbe Eintrag wie in Schritt 2.
7. Neben das Menü tippen. Erwartet: Das Menü schließt, nichts wird ausgelöst.

**P-137/3 – Startliste drehen (iPhone)**
1. iPhone hochkant, hell. Die Startliste ‚Reiselogbücher‘ hat so viele Einträge, dass sie rollt.
2. Die Liste etwas nach unten rollen. Merken, welches Reiselogbuch jetzt ganz oben steht.
3. Das iPhone quer drehen, dann wieder hochkant. Erwartet: Zurück hochkant steht oben wieder dasselbe Reiselogbuch wie in Schritt 2.

Bitte zuerst alle Testfälle des Usertests prüfen – neue Punkte setze ich erst um, wenn der Usertest erledigt und gefundene Fehler beseitigt sind.
