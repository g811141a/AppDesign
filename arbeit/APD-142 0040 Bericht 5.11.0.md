# Bericht AppDesign 5.11.0 mit Reiselogbuch 3.68.0

Sitzung AppDesign 0040 · 12.12.2026 · APD-142 Schritt 4 mit APD-148

Beide Versionen sind veröffentlicht. Der volle Prüflauf war ganz grün: 202 Läufe in Chromium und WebKit, 126:35, ohne Wackler. Danach liefen beide Pages-Läufe mit ‚success‘ (AppDesign 89fcb01, Reiselogbuch 1676e81). Speichern und Backup macht jetzt AppDesign mit zwei neuen AD-Beans, `storage` und `backup`. Das Reiselogbuch ruft sie nur noch auf, statt rund 100 Zeilen eigenen Code zu führen. Am Gerät soll alles so bleiben wie in 3.67.0.

## Änderungen

**AppDesign 5.11.0**
- **AD-Bean `storage` (neu):** `AD.createStorage({ key, formerKeys, normalize, sync, title })`.
  - Lädt und speichert die Daten und übernimmt einen alten Schlüssel.
  - Meldet ‚Speichern fehlgeschlagen‘.
  - Fordert den dauerhaften Speicher an.
  - Liefert den Satz zum Speicher im Mehr-Menü.
- **AD-Bean `backup` (neu):** `AD.createBackup({ app, sync, list, perDevice, … })`.
  - Erstellt und lädt Backups (Abgleichen oder Ersetzen), mit Werten je Gerät.
  - Zeigt die gelbe Kachel und die Erinnerung nach einer Ausgabe.
  - Meldet `change` und `load`.
- **`createSync`:** bekommt `stamps` und `restoreStamps` für ‚Änderungen verwerfen‘ (RLB-118).
- **`ui.js`:** liest Darstellung und Glas aus `AD.storage`; die globalen `db` und `save()` der App braucht es nicht mehr.
- **Schnittstelle:** die alten `backup…`-Namen sind aus dem Teil `app` entfernt; drei davon dürfen nur noch die Prüfungen nutzen.
- **Vorlage:** nutzt beide Beans und hat neu die Backup-Erinnerung nach der Ausgabe ‚HTML‘.
- **Bean-Katalog:** neu ‚Ausprobieren‘ für `storage` und `backup`. Der Katalog fordert jetzt auch dauerhaften Speicher an.
- **Designrichtlinie 5.11.0** im freigegebenen Wortlaut: Abschnitte 1, 14, Liste 15, 15.4, 15.18, 15.19 und 15.20.
- **Neue Prüfungen:** APD-142/T-21, T-22, T-27, T-32, T-34, T-35 und T-36, jeweils mit Gegenproben.

**Reiselogbuch 3.68.0**
- **`index.html`:** eigenes Laden, Speichern, Backup, Erinnerung, Dateiauswahl und Zeitstempel sind entfernt. Die App legt `storage` und `backup` an und baut nach den Ereignissen nur ihre Ansicht neu.
- **Neue Prüfungen:** APD-142/T-27, T-28, T-32, T-33 und T-34. Acht Prüfdateien nutzen jetzt die Schnittstelle.
- **Fassung:** 5.10.0 → 5.11.0.
- **`CLAUDE.md` 3.12.0:** ‚Bedienung im Code‘ nennt die beiden Beans.

## HIG und Apple-Prüfung

An der Oberfläche ändert sich nichts. Gleich bleiben Kachel, Teilen-Menü, Sprechblase ‚Backup laden‘, Fenster und Texte, und die Fehlermeldung bleibt ein Hinweis in der App. Alle `hig`-Varianten sind grün, in Chromium und WebKit: hell, dunkel, Bedienungshilfen sowie Text 14, 23, 33 und 53. Für die Apple-Prüfung gilt weiter: die Daten bleiben auf dem Gerät, die App sendet nichts, und Backups gehen nur über das Teilen-Menü in einen Ordner, den du wählst. Neu ist nur die Anfrage nach dauerhaftem Speicher im Bean-Katalog; die macht Safari ohne Rückfrage.

## Wackler

Keine. Alle 202 Läufe waren beim ersten Mal grün.

## Usertest P-138 (offen)

Bitte zuerst die App am iPhone und am iPad ganz schließen und neu öffnen (App vom Home-Bildschirm).

Testfälle P-138 (Schritt für Schritt, Zusammenarbeit allgemein 3.26.0). Link der App: https://g811141a.github.io/ReiseLogBuch/ – bitte in der **App vom Home-Bildschirm**,
zuerst die App ganz schließen und neu öffnen. Am Gerät soll alles so bleiben wie in 3.67.0 – Speichern und Backup macht jetzt AppDesign. Reihenfolge einhalten: P-138/2
braucht ein iPad, auf dem heute noch kein Backup erstellt wurde, P-138/3 das Backup aus P-138/1.

**P-138/0 – Version prüfen**
1. Auf iPhone und iPad die App ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und mit Netz neu öffnen; steht danach noch die alte Version da,
   die App noch einmal ganz schließen und neu öffnen.
2. In der Startliste (iPhone) bzw. Seitenleiste (iPad) ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
3. Erwartet auf beiden Geräten: unten grau ‚Reiselogbuch · Version 3.68.0 · erstellt am … · AppDesign 5.11.0‘, darunter ‚Die Daten bleiben in Safari gespeichert, solange
   das Reiselogbuch auf dem Home-Bildschirm nicht entfernt wird.‘, und kein Fenster ‚Neue Version wird geladen‘. Automatisch geprüft in `version-regeln`,
   `ablauf-markierung-menues` und `ablauf-seitenleiste-kontextmenue`.

**P-138/1 – Backup über die Kachel sichern (iPhone)**
1. iPhone hochkant, hell; in der Startliste steht unten die gelbe Kachel mit ‚Letztes Backup erstellt am …‘ bzw. ‚Noch kein Backup erstellt.‘ und ‚Backup erstellen‘.
2. ‚Backup erstellen‘ antippen. Erwartet: das Teilen-Menü öffnet sich.
3. ‚In Dateien sichern‘ wählen, iCloud Drive als Ort, ‚Sichern‘. Erwartet: kleines Fenster ‚Backup‘ mit ‚✅ Teilen-Menü abgeschlossen für‘, darunter allein in einer Zeile der
   Dateiname ‚Ω Backup Reiselogbuch JJJJ.MM.TT hh.mm.json‘ und grau ‚Wenn du ‚In Dateien sichern‘ gewählt hast, liegt die Datei im gewählten Ordner.‘
4. ‚OK‘ antippen. Erwartet: die gelbe Kachel ist weg, ohne dass die Liste springt.
5. Oben auf ‚…‘ (Mehr) tippen. Erwartet: unter ‚Backup erstellen‘ grau ‚Letztes Backup erstellt am <heute> um <jetzt>‘. Automatisch geprüft in `backup-regeln` und
   `ablauf-backup-kachel`.

**P-138/2 – Erinnerung nach einem PDF, Backup aus der Erinnerung (iPad)**
1. iPad quer, hell; auf diesem iPad wurde heute noch kein Backup erstellt (unten in der Seitenleiste steht die gelbe Kachel). Ein Reiselogbuch ist geöffnet.
2. Oben das PDF des Reiselogbuchs ausgeben und das Drucken-Menü schließen. Erwartet: Fenster ‚Ausgabe V…‘ mit ‚✅ Drucken-Menü geöffnet für‘ und dem Dateinamen, darunter
   ein Kasten ‚💾 Denk daran, auch ein Backup zu erstellen.‘ mit ‚Letztes Backup …‘ und der Schaltfläche ‚Backup erstellen‘.
3. Im Kasten ‚Backup erstellen‘ antippen, ‚In Dateien sichern‘, iCloud Drive, ‚Sichern‘. Erwartet: im Kasten steht jetzt statt der Erinnerung ‚✅ Teilen-Menü abgeschlossen für‘
   mit dem Dateinamen, das Fenster bleibt offen.
4. Das Fenster schließen. Erwartet: die gelbe Kachel unten in der Seitenleiste ist weg. Automatisch geprüft in `ablauf-p120`.

**P-138/3 – Backup des iPhones am iPad abgleichen (iPad)**
1. iPad quer, hell; in der Seitenleiste oben auf ‚…‘ (Mehr) tippen, ‚Backup laden‘.
2. In iCloud Drive die Datei aus P-138/1 wählen. Erwartet: Sprechblase an ‚…‘ mit grau ‚Backup vom <Datum> um <Uhrzeit> (iPhone) mit … Reiselogbüchern.‘ und ob es neuer
   oder älter ist; darunter die Kachel ‚Abgleichen‘ (blau) und die Kachel ‚Ersetzen‘ (rote Schrift), unten ‚Abbrechen‘.
3. ‚Abgleichen‘ antippen. Erwartet: das Reiselogbuch bleibt geöffnet, die Seitenleiste bleibt stehen; Fenster ‚Abgleichen‘ mit ‚✅ Abgeglichen mit dem Backup vom iPhone (…)‘
   und – je nach Stand – ‚Alles war schon auf dem gleichen Stand.‘ oder dem Hinweis auf den Abgleichbericht.
4. Das Fenster schließen; oben auf ‚…‘ (Mehr) tippen. Erwartet: unter ‚Backup erstellen‘ steht weiter das Backup dieses iPads aus P-138/2 (das Laden zählt nicht als
   Backup). Automatisch geprüft in `backup-regeln` (APD-142/T-27, APD-142/T-28) und `ablauf-abgleich-ui`.


Bitte zuerst alle Testfälle des Usertests prüfen – neue Punkte setze ich erst um, wenn der Usertest erledigt und gefundene Fehler beseitigt sind.

Nächste Version: keine Punkte bereit · Usertest offen: P-138 · Offen im Backlog AppDesign: APD-135, APD-136, APD-142, APD-147, APD-149 (Priorität 1), APD-171 und weitere; Reiselogbuch: RLB-134, RLB-6
