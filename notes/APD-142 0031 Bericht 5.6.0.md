# Bericht – AppDesign 5.6.0 · Reiselogbuch 3.64.0 (APD-142 Schritt 2, AD-Bean `searchfield`)

Stand 10.12.2026, 11:34 UTC · Sitzung AppDesign 0031

## Bericht

AppDesign 5.6.0 und Reiselogbuch 3.64.0 sind veröffentlicht: Prüflauf voll, **alle 202 Läufe grün in 129:01 min** (3 gleichzeitig), AppDesign `080ddc9`
(Pages 78 s), Reiselogbuch `3bbf98a` (Pages 47 s), beide ‚success‘. Die Suche im Reiselogbuch und die Suche in allen sind jetzt zwei Exemplare der neuen
AD-Bean `searchfield`. Aussehen und Verhalten bleiben gleich (16 von 16 Bildpaaren ohne abweichendes Pixel, Bau 0030). Vorher waren drei volle Läufe an Wacklern
unter Volllast rot. Keiner davon lag an 5.6.0/3.64.0, denn `hig (Text 23)` wird unter Last auch bei 3.63.0 rot. Analyse und Maßnahmen:
`arbeit/APD-147 0031 Prüflauf Analyse und Maßnahmen.md`.

**Bitte die App auf iPhone und iPad ganz schließen und neu öffnen (vom Home-Bildschirm).**

## Alle Änderungen

**AppDesign 5.6.0**
- `v5/ui.js`: neu `AD.createSearchfield(root, { … })` – Suchzeile mit Trefferführung (‚1 von N‘, ⌃ ⌄), Tipp-Pause 500 ms, rollt beim Öffnen, bei ⓧ und beim
  Beenden ganz nach oben, nach x ‚Suche beenden‘ Fokus auf ‚Mehr‘ (APD-142/F-1 a).
- `v5/design.css`: CSS der Bean nur unter `.ad-searchfield…` (APD-142/F-2 a), Werte gleich; `mark` (gelb) aus App und Vorlage in `design.css`; neu `small mark` in Textfarbe.
- Vorlage: zwei Exemplare, 527 → 453 Zeilen; ‚N Treffer‘ je Kachel und ‚beide Suchfelder offen = 1:1‘.
- Designrichtlinie allgemein 5.6.0: `searchfield` in der Liste der AD-Beans; 15.2, 15.4, 15.5; R-2.3 Spalte Prüfung.
- Prüfungen: neue Klassen in den Prüfdateien; neu APD-142/Q-9 bis Q-13 (Prüfseite Teil `suche`, Katalog, Schnittstelle `sucheNurBean`, Gegenprobe `suche:sprung`).

**Reiselogbuch 3.64.0**
- Lädt Fassung 5.6.0 (`AD_NEEDED` = 5.6.0); `tripSearch` und `listSearch` über die AD-Bean; eigene Suchfunktionen und `mark`-CSS entfallen (2441 → 2315 Zeilen);
  RLB-92 (beide Suchfelder offen = 1:1) bleibt in der App.
- Prüfungen nutzen `tripSearch`/`listSearch` und die neuen Klassennamen.

## Apple-Review

- ‚1 von N‘ mit ⌃ ⌄: **entspricht HIG** (Apples Suchleiste `UIFindInteraction`).
- Liste filtert ohne Pfeile wie Notizen und Mail: **entspricht HIG**.
- ‚Suchen‘ im Mehr-Menü statt eines festen Felds: **weicht ab, weil** du es so entschieden hast (Designrichtlinie 16), bleibt.
- Fokus nach ‚Suche beenden‘ auf ‚Mehr‘: **entspricht HIG** (Fokus zurück zum Auslöser).
- HIG- und Regel-Prüfskript: `hig` in allen 14 Teilen (hell, dunkel, Bedienungshilfen, Text 14/23/33/53) in Chromium und WebKit **grün** (Lauf 4).

## Usertest P-134 (Reiselogbuch 3.64.0 · AppDesign 5.6.0)

Link der App: https://g811141a.github.io/ReiseLogBuch/ – bitte in der **App vom Home-Bildschirm**, zuerst die App ganz schließen und neu öffnen.

**P-134/0 – Version prüfen**
1. Auf iPhone und iPad die App ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und mit Netz neu öffnen; steht danach noch die alte Version da,
   die App noch einmal ganz schließen und neu öffnen.
2. In der Startliste (iPhone) bzw. Seitenleiste (iPad) ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
3. Erwartet auf beiden Geräten: unten grau ‚Reiselogbuch · Version 3.64.0 · erstellt am … · AppDesign 5.6.0‘ und kein Fenster ‚Neue Version wird geladen‘.

**P-134/1 – Suche im Reiselogbuch beim Tippen (iPhone)**
1. iPhone hoch, hell: ein Reiselogbuch mit mehreren Tagen öffnen.
2. Oben auf ‚…‘ (Mehr) tippen, ‚Suchen‘ wählen und langsam ein Wort tippen, das mehrmals vorkommt (z. B. einen Ort).
3. Erwartet: die Tastatur bleibt beim Tippen offen, Kopf- und Suchzeile zittern nicht; rechts im Feld ‚1 von N‘; nach einer kurzen Pause steht der erste Treffer
   hellorange direkt unter der Suchzeile.

**P-134/2 – Beide Suchfelder offen (iPad quer)**
1. iPad quer, hell: ein Reiselogbuch öffnen; im Inhalt über ‚…‘ (Mehr) ‚Suchen‘ öffnen.
2. In der Seitenleiste über ‚…‘ (Mehr) ‚Suchen‘ öffnen und im Feld ‚In allen suchen‘ ein Wort tippen, das in mehreren Reiselogbüchern vorkommt.
3. Erwartet: die Seitenleiste zeigt unter der Überschrift ‚N von M Reiselogbüchern‘ und je Kachel ‚N Treffer‘; das Suchfeld im Inhalt zeigt denselben Begriff und ‚1 von N‘;
   ⓧ in der Seitenleiste leert beide Felder.

**P-134/3 – ⌘F und Suche beenden mit Hardware-Tastatur (iPad)**
1. iPad quer mit Hardware-Tastatur: ein Reiselogbuch öffnen.
2. ⌘F drücken, ein Wort tippen, dann rechts in der Suchzeile auf das runde x ‚Suche beenden‘ tippen.
3. Erwartet: ⌘F öffnet die Suchzeile mit dem Cursor im Feld; nach x ist die Suchzeile weg, der Inhalt steht ganz oben und ‚…‘ (Mehr) hat den Fokus.

Weitere offene Usertests: keine.

**Bitte zuerst alle Testfälle des Usertests prüfen – neue Punkte setze ich erst um, wenn der Usertest erledigt und gefundene Fehler beseitigt sind.**

## Backlog

Nächste Version AppDesign: noch keine Punkte bereit (F an den Wacklern mit APD-147/W-1 bis W-5 ist entschieden, Testfall-Liste und Bau-Frage folgen) · Offen im Backlog:
APD-157 (F, als Erstes), APD-147 (A, B, E, G, D2), APD-142 Schritt 3 `scrollanchor`, APD-166 (Priorität fragen), RLB-134.
