# APD-147 Zählung: Bean oder App (AppDesign 0035)

**Stand 10.12.2026** · Messung, keine Regeländerung, kein Bau.

**Quellen:**
- Zeiten aus dem vollen Prüflauf von Reiselogbuch 3.66.0 mit AppDesign 5.8.0: `arbeit/APD-147 0034 Prüflauf 5.8.0.log`, alle 202 Läufe grün in 127:23.
- Einordnung nach den Dateiköpfen und den Importen der Prüfdateien in `ReiseLogBuch/tests/` und nach den Prüffunktionen in
  `AppDesign/tests/pruefseite.mjs`, `katalog.mjs` und `presentation.mjs`.
- Versionen aus dem Reiselogbuch-`CHANGELOG.md` und `AppDesign/fassung/`.
- Skript dazu: im Notizordner `zaehle.mjs`.

## Kurz

- **Browserzeit:** Die 202 Läufe brauchen zusammen **380:00 Browser-Minuten**. Gemessen wurden 127:23, im Mittel liefen also 2,98 Läufe gleichzeitig.
- **Bean gegen App:** Nach der Einteilung aus 0034 sind es **Bean 62 Läufe mit 132:53 (35,0 %)** und **App 140 Läufe mit 247:07 (65,0 %)**.
- **AppDesign-Seiten:** Nur die Läufe auf Seiten von AppDesign (Katalog und Prüfseite) hängen gar nicht von der App ab. Das sind **26 Läufe mit 35:58
  (9,5 %)**. Nur sie kann ‚Bean einmal prüfen‘ (E) überspringen.
- **Größter Block:** `hig` mit 66:52 (17,6 %). Er prüft zentrale Regeln an den Ansichten der App und muss daher bei jeder App-Änderung laufen.
- **Allgemeine Themen in der App:** Von der App-Zeit prüfen **135:40 (35,7 % der ganzen Zeit)** ein allgemeines Thema (APD) mit Code im App-Repo.
  Reine Reiselogik (RLB) sind nur **34:30 (9,1 %)**. Das beantwortet die Frage aus 0034, warum es trotz Beans mehr wird: Das Allgemeine wird zum
  großen Teil weiter in der App geprüft.
- **Doppelte Prüfungen:** 17 Prüfdateien außerhalb der AppDesign-Seiten rufen dieselbe Prüffunktion auf wie Prüfseite oder Katalog (zusammen 120:12).
  Wirklich zum großen Teil doppelt sind nach den Dateiköpfen **6 Dateien mit 31:28**. Das ist eine obere Grenze, denn auch diese Dateien prüfen Teile
  der App mit.

## 1. Einordnung

| Gruppe | Bedeutung | Zählt als |
|---|---|---|
| **B1 · AppDesign-Seite** | läuft auf einer Seite von AppDesign (Bean-Katalog, Prüfseite mit der Vorlage der Fassung) und lädt die App nicht | Bean |
| **B2 · zentrale Regel** | Hülle um eine Prüfung aus AppDesign (z. B. `hig`, `kontextmenue`, `backup`, `offline`, `doku`, `version`), angewandt auf die App | Bean |
| **A1 · App mit AD-Prüffunktion** | eigener Ablauf in der App, der eine Prüffunktion aus AppDesign aufruft (z. B. `checkWischen`, `checkSheet`): Einbindung einer Bean | App |
| **A2 · App mit eigener Prüflogik** | Ablauf und Prüfung ganz im App-Repo (nur der Grundregel-Wächter `createCheck` aus AppDesign) | App |

- **B1/B2 und A1/A2** sind eindeutig: Sie folgen aus dem Ort der Prüflogik und den Importen der Prüfdateien.
- **Thema** (APD = allgemeines Thema, RLB = Thema der App, beide) habe ich aus dem Kopf jeder Prüfdatei gelesen. Das ist eine Einschätzung von mir:
  Mehrere Dateien nennen beide Themen.
- **Nicht trennbar:** Fast jede Prüfung ruft nach jedem Schritt den Grundregel-Wächter `createCheck` aus AppDesign auf. Dieser Anteil steckt in
  allen Gruppen und lässt sich aus dem Log nicht herausrechnen.

## 2. Anzahl und Minuten je Gruppe

| Gruppe | Prüfdateien | Läufe | Browser-Minuten | Anteil | Chromium | WebKit |
|---|---:|---:|---:|---:|---:|---:|
| B1 · AppDesign-Seite | 2 | 26 | 35:58 | 9,5 % | 17:23 | 18:35 |
| B2 · zentrale Regel | 11 | 36 | 96:55 | 25,5 % | 46:21 | 50:34 |
| **Bean zusammen** | **13** | **62** | **132:53** | **35,0 %** | 63:44 | 69:09 |
| A1 · App mit AD-Prüffunktion | 29 | 82 | 204:35 | 53,8 % | 99:36 | 104:59 |
| A2 · App mit eigener Prüflogik | 22 | 58 | 42:32 | 11,2 % | 20:15 | 22:17 |
| **App zusammen** | **51** | **140** | **247:07** | **65,0 %** | 119:51 | 127:16 |
| **Alle** | **64** | **202** | **380:00** | 100 % | 183:35 | 196:25 |

**App nach Thema:**

| Thema | Läufe | Browser-Minuten | Anteil an allen |
|---|---:|---:|---:|
| APD (allgemeines Thema, geprüft mit Code im App-Repo) | 64 (A1 48 · A2 16) | 135:40 (A1 120:58 · A2 14:42) | 35,7 % |
| beide | 26 (A1 24 · A2 2) | 76:57 (A1 75:39 · A2 1:18) | 20,2 % |
| RLB (nur Reiselogik) | 50 (A1 10 · A2 40) | 34:30 (A1 7:58 · A2 26:32) | 9,1 % |

## 3. Je Browser

| Browser | Läufe | Browser-Minuten |
|---|---:|---:|
| Chromium | 102 (dazu `doku-regeln` und `schnittstelle-regeln` nur hier) | 183:35 |
| WebKit | 100 | 196:25 |

WebKit braucht für dieselben Prüfungen etwa 7 % länger.

## 4. Die größten Blöcke

| # | Prüfdatei | Läufe | Browser-Minuten | Anteil | Gruppe |
|---:|---|---:|---:|---:|---|
| 1 | `hig` | 16 | 66:52 | 17,6 % | B2 |
| 2 | `ablauf-wischen` | 6 | 29:30 | 7,8 % | A1 (AD-Bean `swipeactions`) |
| 3 | `bausteine-pruefseite` | 22 | 28:11 | 7,4 % | B1 |
| 4 | `ablauf-navigation` | 6 | 25:19 | 6,7 % | A1 |
| 5 | `ablauf-blatt` | 4 | 24:19 | 6,4 % | A1 |
| 6 | `oeffnen-position` | 4 | 12:29 | 3,3 % | A1 |
| 7 | `ablauf-fenster` | 6 | 12:10 | 3,2 % | A1 |
| 8 | `ablauf-suche-liste` | 6 | 9:51 | 2,6 % | A1 |
| 9 | `regeln-ablauf` | 2 | 8:15 | 2,2 % | B2 |
| 10 | `ablauf-suche-woerter` | 2 | 7:53 | 2,1 % | A1 |

Die ersten 5 brauchen zusammen 174:11 (45,8 %).

## 5. Doppelte Prüfungen (Kandidaten)

Als Kandidat zählt eine Prüfung der App, die dieselbe Prüffunktion aus AppDesign aufruft wie die Prüfseite oder der Katalog. Wie stark sie sich
überschneiden, habe ich aus dem Dateikopf eingeschätzt. Bewiesen wäre ‚prüft nur die Bean noch einmal‘ erst mit einer Gegenprobe.

| Einschätzung | Prüfdatei | Browser-Minuten | gleiche Prüffunktion | was die App-Prüfung darüber hinaus prüft |
|---|---|---:|---|---|
| **stark** | `regeln-ablauf` | 8:15 | 7 von 11: `checkSearch`, `checkDialogHead`, `checkFieldErrors`, `checkCapital`, `checkSpaces`, `checkEnterDone`, `checkClear` | `checkPreview`, `checkSearchTop`, `checkFab`, `checkPrint` |
| **stark** | `ablauf-suche-woerter` | 7:53 | 3 von 4: `checkSearch`, `checkListSearch`, `checkSearchWords` | Einheit = Reiselogbuch (Entscheidung zur App) |
| **stark** | `kontextmenue-regeln` | 6:30 | 1 von 1: `checkContextMenus` | die Listen der App |
| **stark** | `ablauf-feld-cursor` | 4:31 | 1 von 1: `checkFeldCursor` | die Felder des Fensters ‚Tag‘ |
| **stark** | `ablauf-bedienung` | 2:20 | 4 von 5: `checkFokus`, `checkFokusZurueck`, `checkRuhig`, `checkFieldErrors` | `checkKontrast`, Ansagen |
| **stark** | `ablauf-suche-menue` | 1:59 | 2 von 3: `checkSucheBeenden`, `checkCmdF` | `checkSearchPlace` |
| | **zusammen stark** | **31:28** | | |
| teilweise | `ablauf-blatt` | 24:19 | `checkSheet`, `checkGleiten` (Katalog: `presentation`) | jedes Fenster der App als Blatt, Frage bei Änderungen |
| teilweise | `ablauf-suche-liste` | 9:51 | `checkListSearch` | Fälle der App, 3 Teile |
| teilweise | `ablauf-beruehren` | 4:21 | `checkBeruehren` | `checkAnheben` |
| | **zusammen teilweise** | **38:31** | | |
| schwach | `ablauf-navigation` 25:19 · `ablauf-fenster` 12:10 · `ablauf-backup-kachel` 7:38 · `ablauf-seitenleiste-position` 1:48 · `ablauf-feld-tastatur` 0:54 · `doku-regeln` 0:02 · `abgleich-regeln` 0:02 | 47:53 | nur eine Hilfsprüfung (`checkGleiten`, `checkSheet`, `checkContextMenus`, `checkBeans`, `checkSync`) | der eigentliche Ablauf |
| bewusst | `ablauf-bausteine` | 2:20 | `checkTitelBlase`, `checkTitelOben`, `checkSchichtOben` | ist schon die kurze Prüfung des Zusammenspiels (APD-135/B-3.2) – behalten |

## 6. Was das für B, E und das Ausmustern heißt

**Wie oft bleibt die Fassung gleich?**
- **Ganze Fassung:** Von den letzten 24 Versionen des Reiselogbuchs blieben nur 2 auf derselben AppDesign-Fassung (3.59.1 und 3.59.2 auf 4.71.0). Fast jede
  App-Version kommt also mit einer neuen Fassung.
- **Nur die Bausteine:** In 7 der letzten 14 AppDesign-Versionen änderten sich in `ui.js` und `design.css` nur die Versionszeilen (je 4 geänderte
  Zeilen). In 5 davon blieben auch die Prüfdateien der Bean-Seiten unverändert (`pruefseite`, `katalog`, `presentation`, `hig`, `pruefe`). Das war bei
  4.71.1 der Fall (dort änderte sich `safari.mjs`), dazu bei 5.1.0, 5.2.0, 5.3.0 und 5.8.0.
- **Vorbehalt:** Diese Zählung ist grob, nach ganzen Dateien. Je Bean ginge es nur mit einer Zuordnung zu den Funktionen in `ui.js`, denn alle Beans
  liegen in dieser einen Datei.

| Vorschlag | Was er spart (Browser-Minuten je vollem Lauf, Wand ≈ ÷ 3) | Qualität | Token | Zeit |
|---|---|---|---|---|
| **E – Bean einmal prüfen** (0 Nr. 2, schon freigegeben, es fehlt das Werkzeug) | höchstens B1 = 35:58 (≈ 12 min Wand), nur wenn sich die Bean-Teile nicht geändert haben (zuletzt etwa jede 3. AppDesign-Version) | gleich, wenn das Werkzeug die Änderung sicher erkennt; Gegenprobe: Bean geändert → läuft | einmal bauen (Hilfsagent), danach nichts | im Mittel klein, etwa 4 min je Lauf (Vermutung aus jeder 3. Version) |
| **B – grüne Ergebnisse wiederverwenden** (Prüfsumme je Lauf über alles, was der Lauf liest) | dasselbe wie E für B1, dazu alles Unveränderte bei einer Wiederholung nach Rot oder Abbruch | gleich, wenn die Prüfsumme alle Eingaben erfasst (App, Fassung, Prüfdateien, Playwright, Browser); Gegenprobe nötig | einmal bauen; Regel ‚voll = alle‘ (0 Nr. 2) braucht neuen Wortlaut | klein im normalen Lauf, groß nach einem Abbruch |
| **Ausmustern** doppelter App-Prüfungen (nur mit Gegenprobe, Stichprobe bleibt) | höchstens 31:28 (≈ 10 min Wand) bei den 6 starken Kandidaten, realistisch weniger | Risiko: Fehler im Zusammenspiel sieht die Bean-Prüfung nicht – darum bleibt je Bean ein Fall in der App, und eine Gegenprobe muss die Bean-Prüfung rot machen | je Kandidat lesen, Gegenprobe, Wortlaut (0 Nr. 29) | spart bei jedem Lauf, auch bei neuer Fassung |
| *Zum Vergleich:* allgemeine Themen aus der App auf die Prüfseite ziehen (APD-135/APD-142) | Teile von 135:40 – wandern aber nur, laufen weiter bei jeder Fassung | gleich, wenn die App eine kurze Prüfung des Zusammenspiels behält | groß (Umbau je Thema) | erst mit E wirksam |

**Meine Einschätzung:**
- **E allein bringt wenig**, weil sich die Fassung fast immer ändert. Es lohnt sich erst, wenn das Werkzeug erkennt, dass die Bean-Teile unverändert sind
  (nicht nur die Versionsnummer), oder wenn es als B gebaut wird.
- **B mit Prüfsumme je Lauf** deckt E für die AppDesign-Seiten mit ab und hilft zusätzlich nach Abbrüchen. Dafür braucht es den neuen Wortlaut für 0 Nr. 2.
- **Ausmustern** spart in jedem Lauf. Es hat aber das größte Risiko für die Qualität und braucht eine Regel mit Gegenprobe.
- Den größten Block (`hig`, 66:52) trifft keiner der drei Vorschläge.

## 7. Alle Prüfdateien

Spalten: Läufe = Teile × Browser, Minuten = Summe der Dauern beider Browser.

| Prüfdatei | Läufe | Minuten | Chromium | WebKit | Gruppe | Thema | gleiche Prüffunktion wie Prüfseite/Katalog |
|---|---:|---:|---:|---:|---|---|---|
| `hig` | 16 | 66:52 | 32:07 | 34:45 | Bean · zentrale Regel | APD | – |
| `ablauf-wischen` | 6 | 29:30 | 14:07 | 15:23 | App · mit AD-Prüffunktion | APD | – |
| `bausteine-pruefseite` | 22 | 28:11 | 13:37 | 14:34 | Bean · AppDesign-Seite | APD | – |
| `ablauf-navigation` | 6 | 25:19 | 12:43 | 12:36 | App · mit AD-Prüffunktion | APD | `checkGleiten` |
| `ablauf-blatt` | 4 | 24:19 | 12:11 | 12:08 | App · mit AD-Prüffunktion | beide | `checkSheet`, `checkGleiten` |
| `oeffnen-position` | 4 | 12:29 | 5:49 | 6:40 | App · mit AD-Prüffunktion | beide | – |
| `ablauf-fenster` | 6 | 12:10 | 5:56 | 6:14 | App · mit AD-Prüffunktion | APD | `checkSheet` |
| `ablauf-suche-liste` | 6 | 9:51 | 4:48 | 5:03 | App · mit AD-Prüffunktion | beide | `checkListSearch` |
| `regeln-ablauf` | 2 | 8:15 | 4:04 | 4:11 | Bean · zentrale Regel | APD | `checkSearch`, `checkDialogHead`, `checkFieldErrors`, `checkCapital`, `checkSpaces`, `checkEnterDone`, `checkClear` |
| `ablauf-suche-woerter` | 2 | 7:53 | 3:47 | 4:06 | App · mit AD-Prüffunktion | beide | `checkSearch`, `checkListSearch`, `checkSearchWords` |
| `bean-katalog` | 4 | 7:47 | 3:46 | 4:01 | Bean · AppDesign-Seite | APD | – |
| `ablauf-feld-rollen` | 2 | 7:44 | 3:38 | 4:06 | App · mit AD-Prüffunktion | APD | – |
| `ablauf-backup-kachel` | 2 | 7:38 | 3:35 | 4:03 | App · mit AD-Prüffunktion | beide | `checkContextMenus` |
| `kontextmenue-regeln` | 4 | 6:30 | 3:08 | 3:22 | Bean · zentrale Regel | APD | `checkContextMenus` |
| `ablauf-seitenleiste-drehen` | 2 | 6:29 | 3:07 | 3:22 | App · eigene Prüflogik | RLB | – |
| `ablauf-tastatur-still` | 2 | 6:26 | 3:13 | 3:13 | App · mit AD-Prüffunktion | APD | – |
| `ablauf-zuletzt-geloescht` | 2 | 6:24 | 3:09 | 3:15 | App · mit AD-Prüffunktion | beide | – |
| `ablauf-liste-still` | 2 | 6:22 | 3:04 | 3:18 | App · mit AD-Prüffunktion | APD | – |
| `kapsel-iphone` | 2 | 6:22 | 3:31 | 2:51 | App · mit AD-Prüffunktion | APD | – |
| `ablauf-gesamt` | 2 | 5:12 | 2:28 | 2:44 | App · mit AD-Prüffunktion | RLB | – |
| `offline-regeln` | 2 | 4:45 | 2:00 | 2:45 | Bean · zentrale Regel | APD | – |
| `ablauf-p120` | 12 | 4:44 | 2:15 | 2:29 | App · eigene Prüflogik | RLB | – |
| `ablauf-preis-km` | 2 | 4:35 | 2:10 | 2:25 | App · mit AD-Prüffunktion | beide | – |
| `ablauf-feld-cursor` | 2 | 4:31 | 2:08 | 2:23 | App · mit AD-Prüffunktion | APD | `checkFeldCursor` |
| `backup-regeln` | 2 | 4:30 | 2:10 | 2:20 | Bean · zentrale Regel | APD | – |
| `ablauf-beruehren` | 2 | 4:21 | 2:09 | 2:12 | App · mit AD-Prüffunktion | APD | `checkBeruehren` |
| `ablauf-smiley-leiste` | 2 | 3:58 | 1:58 | 2:00 | App · mit AD-Prüffunktion | APD | – |
| `ablauf-leer` | 2 | 3:50 | 1:52 | 1:58 | App · eigene Prüflogik | APD | – |
| `ablauf-sperre` | 2 | 3:24 | 1:40 | 1:44 | App · eigene Prüflogik | RLB | – |
| `ablauf-iphone` | 6 | 3:19 | 1:35 | 1:44 | App · eigene Prüflogik | RLB | – |
| `start-regeln` | 2 | 3:12 | 1:31 | 1:41 | Bean · zentrale Regel | APD | – |
| `ablauf-suche-iphone` | 2 | 3:12 | 1:33 | 1:39 | App · eigene Prüflogik | APD | – |
| `ablauf-markierung-menues` | 2 | 2:30 | 1:01 | 1:29 | App · mit AD-Prüffunktion | APD | – |
| `ablauf-kapsel-pfeile` | 2 | 2:30 | 1:14 | 1:16 | App · mit AD-Prüffunktion | beide | – |
| `text-regeln` | 2 | 2:28 | 1:14 | 1:14 | Bean · zentrale Regel | APD | – |
| `ablauf-bedienung` | 2 | 2:20 | 1:09 | 1:11 | App · mit AD-Prüffunktion | APD | `checkFokus`, `checkFokusZurueck`, `checkRuhig`, `checkFieldErrors` |
| `ablauf-bausteine` | 2 | 2:20 | 1:09 | 1:11 | App · mit AD-Prüffunktion | APD | `checkTitelBlase`, `checkTitelOben`, `checkSchichtOben` |
| `ablauf-abspielen` | 2 | 2:11 | 1:03 | 1:08 | App · eigene Prüflogik | APD | – |
| `ablauf-texte-ablaeufe` | 2 | 2:04 | 0:59 | 1:05 | App · mit AD-Prüffunktion | APD | – |
| `ablauf-suche-menue` | 2 | 1:59 | 0:56 | 1:03 | App · mit AD-Prüffunktion | APD | `checkSucheBeenden`, `checkCmdF` |
| `ablauf-abgleich-ui` | 2 | 1:48 | 0:50 | 0:58 | App · eigene Prüflogik | RLB | – |
| `ablauf-seitenleiste-position` | 6 | 1:48 | 0:49 | 0:59 | App · mit AD-Prüffunktion | RLB | `checkGleiten` |
| `ablauf-seitenleiste-hoch` | 2 | 1:38 | 0:48 | 0:50 | App · eigene Prüflogik | APD | – |
| `ablauf-einstellen` | 2 | 1:37 | 0:47 | 0:50 | App · eigene Prüflogik | RLB | – |
| `ablauf-fremdtext` | 2 | 1:29 | 0:44 | 0:45 | App · eigene Prüflogik | APD | – |
| `ablauf-fenster-breite` | 2 | 1:26 | 0:42 | 0:44 | App · eigene Prüflogik | RLB | – |
| `tastatur` | 2 | 1:21 | 0:35 | 0:46 | App · eigene Prüflogik | APD | – |
| `ablauf-glas` | 2 | 1:21 | 0:39 | 0:42 | App · mit AD-Prüffunktion | APD | – |
| `ablauf-jahre` | 2 | 1:18 | 0:36 | 0:42 | App · eigene Prüflogik | beide | – |
| `ablauf-seitenleiste-kontextmenue` | 2 | 1:00 | 0:28 | 0:32 | App · eigene Prüflogik | RLB | – |
| `ablauf-abgleich` | 2 | 0:58 | 0:28 | 0:30 | App · mit AD-Prüffunktion | RLB | – |
| `ablauf-feld-tastatur` | 2 | 0:54 | 0:26 | 0:28 | App · mit AD-Prüffunktion | APD | `checkGleiten` |
| `ablauf-reisemittel-zeile` | 2 | 0:47 | 0:22 | 0:25 | App · mit AD-Prüffunktion | APD | – |
| `ablauf-verwerfen-abgleich` | 2 | 0:45 | 0:19 | 0:26 | App · eigene Prüflogik | RLB | – |
| `ablauf-drehen-luecke` | 2 | 0:40 | 0:19 | 0:21 | App · eigene Prüflogik | APD | – |
| `verlauf-vorschlaege` | 2 | 0:34 | 0:15 | 0:19 | App · eigene Prüflogik | RLB | – |
| `ablauf-abgleich-faelle` | 2 | 0:32 | 0:12 | 0:20 | App · eigene Prüflogik | RLB | – |
| `link-name` | 2 | 0:28 | 0:13 | 0:15 | App · eigene Prüflogik | RLB | – |
| `ablauf-suche-tabelle` | 2 | 0:26 | 0:12 | 0:14 | App · eigene Prüflogik | RLB | – |
| `ablauf-drehen-iphone` | 2 | 0:21 | 0:10 | 0:11 | App · eigene Prüflogik | APD | – |
| `version-regeln` | 2 | 0:18 | 0:03 | 0:15 | Bean · zentrale Regel | APD | – |
| `doku-regeln` | 1 | 0:02 | 0:02 | 0:00 | Bean · zentrale Regel | APD | `checkBeans` |
| `abgleich-regeln` | 2 | 0:02 | 0:01 | 0:01 | Bean · zentrale Regel | APD | `checkSync` |
| `schnittstelle-regeln` | 1 | 0:01 | 0:01 | 0:00 | Bean · zentrale Regel | APD | – |
