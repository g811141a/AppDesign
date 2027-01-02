# Bericht AppDesign 5.14.0 mit Reiselogbuch 3.71.0

**Sitzung AppDesign 0049 · 19.12.2026** · Bericht nach 0 Nr. 11 und 2.3

## Bericht

AppDesign 5.14.0 und Reiselogbuch 3.71.0 sind veröffentlicht (Commits `937effd` und `859105f`). Beide Pages-Läufe meldeten ‚success‘ (94 s und 63 s).
Auf `main` stehen `AD_VERSION` 5.14.0, `APP_VERSION` 3.71.0, `AD_NEEDED` 5.14.0 und `fassung/5.14.0/`. Der volle Prüflauf hatte 202 Läufe in Chromium und
WebKit, alle grün in 124:45 min. **Ein Wackler:** `ablauf-navigation (Text 53) · webkit` war unter Last rot und allein grün (unten). APD-149 Schritt 1 ist damit fertig,
APD-150 ist mit gelöst. Für dich sieht die App aus wie vorher.

Der erste Start von `los` brach vor dem Prüflauf ab, ohne etwas hochzuladen: Beim fett gesetzten Hinweis im CHANGELOG fehlte die Zeile ‚AD-Bean‘. Ich habe sie ergänzt
und `los` neu gestartet.

## Was geändert wurde

**AppDesign 5.14.0 – APD-149 Schritt 1, ein Stapel für alles**

1. **`v5/ui.js`:** `openMenu` (mit Untermenü), `confirmPop`/`choosePop`, `openDialog`, `alert.showModal`/`inform`, die Dateiauswahl der AD-Bean `backup` und das
   Wischen in `recentlydeleted` legen ihren Eintrag auf `AD.presentation`. Getönt und freigegeben wird nur noch dort, vorher an 15 Stellen von Hand. Namen, Signaturen
   und Rückgabewerte bleiben gleich.
2. **Neu im Stapel** (bisher nur in `openMenu`): langes Drücken auf die Versionszeile → ‚Messung starten‘, Neuausrichten des Kontextmenüs nach dem Loslassen,
   Mitrollen eines langen Menüs mit den Pfeiltasten, Schalter im Untermenü, die Quelle nach einem Neuaufbau neu suchen.
3. **APD-150 gelöst:** nach einem Neuaufbau bei offenem Menü trägt die neue Schaltfläche `aria-expanded="true"` und das gekippte Mehr-Icon.
4. **Fund, mit behoben:** Halten zwei Einträge dieselbe Quelle, bleibt sie getönt, bis der letzte schließt. Beim Backup laden ging die Tönung bis 5.13.0 während der Abfrage verloren.
5. **Neue Option** `sourceItem` für `AD.inform` und `AD.alert.showModal`.
6. **Prüfungen:** `tests/presentation.mjs` mit APD-149/S-19 und S-24, Gegenprobe `presentation:alte-wege` (APD-149/S-25); `tests/lauf.mjs` und `tests/pruefseite.mjs` angepasst.
7. **Katalog** `presentation` und `alert`; **Designrichtlinie allgemein 5.14.0**, Liste 15 mit den Zeilen `presentation` und `alert`.
8. **Hinweis zu 5.13.0 (APD-135/T-35):** ‚das Menü bleibt offen‘ gilt nur für den Schalter ‚Glas‘ (Rückmeldung P-141/1).

**Reiselogbuch 3.71.0**

1. **`index.html`:** `outputSource` tönt nicht mehr von Hand; die Meldung zur Ausgabe bekommt die Quelle über `AD.inform(…, { sourceItem })`.
2. **Neu richtig:** `aria-expanded="true"` nach einem Neuaufbau bei offenem Mehr-Menü; beim Backup laden bleibt die Schaltfläche während der Abfrage getönt.
3. **Prüfungen:** `ablauf-markierung-menues` mit APD-149/S-20 bis S-22, `ablauf-smiley-leiste` mit APD-149/S-23.
4. **Fassung 5.13.0 → 5.14.0** in `index.html`, `sw.js` und allen Prüfdateien.
5. **Hinweis zu 3.70.0 (P-141/1):** die Erwartung im Testfall war falsch formuliert.

## HIG und Apple-Review

| Punkt | Apple | Ergebnis |
|---|---|---|
| Ein Stapel für alle Menüs, Fenster und Meldungen | UIKit zeigt immer nur eine Darstellung über einer Quelle (`present`, `UIMenu`), wie in Notizen und Dateien | passt, keine Abweichung |
| Getönte Quelle, solange etwas aus ihr offen ist | Notizen, Dateien: die Schaltfläche bleibt hervorgehoben, solange ihr Menü bzw. Popover offen ist | passt; die Lücke beim Backup laden ist geschlossen |
| `aria-expanded` und Mehr-Icon nach Neuaufbau | HIG Bedienungshilfen: VoiceOver nennt den Zustand ‚erweitert‘ | passt; `hig` in beiden Browsern ohne Abweichung |
| Option `sourceItem` | gleicher Name wie `UIPopoverPresentationController.sourceItem` | passt |
| Sichtbare Änderung | keine | – |

## Wackler (Meldepflicht 0 Nr. 2)

- **`ablauf-navigation (Text 53) · webkit`** im Reiselogbuch, Prüflauf 5.14.0 / 3.71.0 (19.12.2026). Unter Last nach 43 s rot, allein in 4:11 min grün.
  Fehler: `locator.click` auf die Zeile der Seitenleiste (`#side .side-row[data-id="a"]`) nach 30 s abgebrochen, weil die Zeile ‚not visible‘ war
  (`fassung/5.14.0/tests/ablauf.mjs:1724`, `oeffne` in `checkNavigation`). Ausgabe: `ReiseLogBuch/tests/out/wackelt-ablauf-navigation-Text_53-webkit.txt` (nicht im Repo).
- Für diese Prüfung gibt es noch keinen offenen Backlog-Punkt. Ob sie ein neuer Punkt wird (Nr. 24), fragt die nächste Sitzung, **vor dem nächsten `vorbereiten`**;
  bis dahin bricht `vorbereiten` ab.

## Offener Usertest P-142 – Schritt für Schritt

Link der App: https://g811141a.github.io/ReiseLogBuch/ – bitte in der **App vom Home-Bildschirm**, zuerst die App ganz schließen und neu öffnen.

**P-142/0 – Version prüfen**
1. Auf iPhone und iPad die App ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und mit Netz neu öffnen; steht danach noch die alte Version da,
   die App noch einmal ganz schließen und neu öffnen.
2. In der Startliste (iPhone) bzw. Seitenleiste (iPad) ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
3. Erwartet auf beiden Geräten: unten grau ‚Reiselogbuch · Version 3.71.0 · erstellt am … · AppDesign 5.14.0‘ und kein Fenster ‚Neue Version wird geladen‘.

**P-142/1 – Mehr-Menü der Seitenleiste (iPad)**
1. iPad quer; in der Seitenleiste ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
2. Erwartet: Das Menü wächst aus der Schaltfläche, ‚…‘ ist blau hinterlegt; der Rest der Seite reagiert nicht.
3. Neben das Menü tippen. Erwartet: Das Menü schrumpft zur Schaltfläche zurück und ist zu, ‚…‘ ist nicht mehr blau hinterlegt.

**P-142/2 – Fenster aus dem Menü (iPad und iPhone)**
1. Ein Reiselogbuch öffnen; oben rechts auf ‚…‘ (Mehr) und dann auf ‚Reiselogbuch einstellen‘ tippen.
2. Erwartet auf beiden Geräten: Das Menü ist zu, das Fenster ist offen, ‚…‘ bleibt blau hinterlegt, solange das Fenster offen ist.
3. Das Fenster mit x schließen. Erwartet: ‚…‘ ist nicht mehr blau hinterlegt.

**P-142/3 – Kontextmenü an einem Reiselogbuch (iPad)**
1. iPad quer; in der Seitenleiste lange auf ein Reiselogbuch drücken und loslassen.
2. Erwartet: Das Kontextmenü steht neben der Kachel, die Kachel ist hervorgehoben; nach dem Loslassen bleibt das Menü an seinem Platz neben der Kachel.
3. Neben das Menü tippen. Erwartet: Menü zu, die Kachel sieht wieder aus wie vorher.

**P-142/4 – Meldung nach dem Teilen (iPad)**
1. Ein Reiselogbuch öffnen; oben auf Teilen und dann auf ‚HTML‘ tippen; im Teilen-Menü ‚In Dateien sichern‘ wählen und sichern.
2. Erwartet: Die Meldung ‚Ausgabe V…‘ erscheint; die Schaltfläche Teilen bleibt blau hinterlegt, solange die Meldung offen ist.
3. Die Meldung schließen. Erwartet: Teilen ist nicht mehr blau hinterlegt.

**P-142/5 – Messmodus über die Versionszeile (iPhone)**
1. In der Startliste ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
2. Lange auf die graue Zeile ‚Reiselogbuch · Version 3.71.0 …‘ drücken.
3. Erwartet: Das Menü bleibt offen, an der Stelle steht ‚Messung starten‘. Menü schließen, ohne die Messung zu starten.

Deine Rückmeldung zu P-142 fragt die neue Sitzung ‚AppDesign 0050 – Usertest P-142‘ zuerst ab (0 Nr. 13).

Bitte zuerst alle Testfälle des Usertests prüfen – neue Punkte setze ich erst um, wenn der Usertest erledigt und gefundene Fehler beseitigt sind.

Nächste Version AppDesign: keine Punkte bereit · Offen im Backlog: APD-135, APD-136, APD-142, APD-147, APD-149 (Schritt 2) (Prio 1), APD-139, APD-141, APD-155, APD-161, APD-173, APD-174, APD-175 (Prio 2), Priorität 3 danach.
