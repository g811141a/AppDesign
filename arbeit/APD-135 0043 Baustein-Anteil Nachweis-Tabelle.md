# APD-135/B-3.3 – Baustein-Anteil der App: Nachweis-Tabelle (Schritte 1 bis 3)

**Stand 17.12.2026** · Sitzung AppDesign 0043, Hilfsagent · nur Bestandsaufnahme: nichts gestrichen, keine Regel, kein Code geändert.

**Grundlage:**
- Backlog APD-135 (`node werkzeug/backlog.mjs APD-135`).
- Zusammenarbeit 0 Nr. 1, 2, 25, 30, 31.
- `arbeit/APD-147 0035 Zählung.md` (Abschnitte 5 und 7) und `arbeit/APD-147 0036 Entscheidung B E Ausmustern.md` (Abschnitt 3).
- Die Schritte von APD-135/B-3.3: Schritt 1 (CHANGELOG 4.65.0, Teile `menue`, `sprechblase`, `fenster`), Schritt 2 (`arbeit/0149 APD-135 B-3.3 Schritt 2 Vorschlag.md`, CHANGELOG 4.69.0, Teil `felder`) und Schritt 3 (`arbeit/APD-135 0041 B-3.3 Schritt 3 Zuschnitt Beans.md`, CHANGELOG 5.12.0, AD-Beans `highlight`, `longpress`, `liveregion` im Bean-Katalog).
- Code: AppDesign `tests/pruefseite.mjs`, `tests/katalog.mjs`, `tests/ablauf.mjs`, `tests/pruefe.mjs` (`GEGENPROBEN_BEDIENUNG`) und die Prüfdateien des Reiselogbuchs (main `0180fac`, Fassung 5.12.0).

## 1. Kurz

- **Umfang:** 44 Aufrufstellen in 8 Prüfdateien der App rufen eine Prüffunktion der Bausteine aus Schritt 1 bis 3 auf. Das sind 122 Aufrufe je Browser, dazu 2 Ansagen in `ablauf-zuletzt-geloescht`. Gemessen in Chromium brauchen sie zusammen **675,0 s (11:15)**. Das ist nur die Zeit in der Prüffunktion, ohne Seitenstart und ohne die Grundregeln danach (Messung: Abschnitt 2).
- **Wirklich doppelt ist wenig.** Die meisten Aufrufe der App prüfen etwas, das Prüfseite und Katalog nicht haben:
  - Safari-Modell mit Tastatur
  - Tab-Reihenfolge der Seite und Textfelder ohne Fokus-Rahmen
  - dunkel, ‚Kontrast erhöhen‘, ‚Bewegung reduzieren‘, Textgröße 33
  - rollende Smiley-Leiste mit Entfernen nach 1 s, Kapsel
  - Listen mit 6 bis 12 Einträgen, Suchfeld, rechtsbündiges Feld
  - Logik der App: Ansagetexte, Betrag, Wischen über einen Link
- **Streichbar ohne App-eigene Option (Möglichkeit b, Empfehlung):** 24 Aufrufe an 17 Aufrufstellen. Das spart gemessen **122,8 s Chromium**. Für beide Browser sind das geschätzt **4:10 Browser-Minuten**, bei 3 Läufen gleichzeitig etwa **1:24 Wandzeit** je vollem Lauf (1,1 % von 380:00).
- **Mit Kürzen auf je einen Zusammenspiel-Fall (Möglichkeit a):** 252,3 s Chromium, geschätzt 8:33 Browser-Minuten und etwa 2:52 Wandzeit (2,2 %). Dabei fallen App-eigene Fälle weg, zum Beispiel Essen-Leiste und Fazit aus APD-76 (Testfall L6), dunkle Ansichten und Felder der App.
- **Vergleich mit der Schätzung aus 0036:** Dort stand für 6 Dateien eine obere Grenze von 31:28 Browser-Minuten. Gemessen und je Aufruf gelesen ist der doppelte Anteil fast eine Größenordnung kleiner.
- **`ablauf-bedienung` bleibt ganz.** Die Datei ist das Ziel der Gegenprobe `--gegenprobe bedienung`: 22 eingeschleuste Fehler aus `GEGENPROBEN_BEDIENUNG` in `pruefe.mjs` müssen genau dort rot werden. Außerdem prüft sie, was die Prüfseite nicht kann (Tab-Reihenfolge, Ansagen der App, ‚Nach oben‘ und Mikrofon ruhig, Blatt nach unten ziehen).
- **Empfehlung b:** Die App behält je Baustein und je App-eigener Option mindestens einen Fall. Es fallen nur Wiederholungen derselben Stelle der App in Ansichten weg, die AppDesign mit Gegenprobe schon prüft.
- **Befunde nebenbei:**
  - Die Gegenproben `PRUEF_V=alt` in `regeln-ablauf` (APD-124/B-11) und `ablauf-feld-cursor` (APD-126/B-13) treffen keine Datei mehr. Ihre Route gilt nur für `fassung/4.57.0`, die App lädt 5.12.0.
  - Seit 4.65.0 ruft keine Prüfung der App mehr `checkMehrKnopf` oder `checkWachsen` auf.
  - APD-147 hat 0036 entschieden: ‚kein Ausmustern, nach B neu bewerten‘. B läuft seit 5.9.0, die Neubewertung ist also fällig. Diese Tabelle kann sie sein.

## 2. Messung

- **Verfahren:** Eine Zeitmess-Hülle im Notizordner hängt sich über `node --import` als Lade-Hook ein. Sie ersetzt beim Laden `fassung/5.12.0/tests/ablauf.mjs` und `kontextmenue.mjs` durch eine Hülle. Die Hülle misst jeden Aufruf der Prüffunktionen und schreibt die aufrufende Zeile der App-Prüfung dazu. An den Repos ist nichts geändert.
- **Läufe:** Chromium, je Prüfdatei ein ganzer Lauf, höchstens 3 gleichzeitig, am 17.12.2026. Alle waren grün, mit diesen Dateizeiten:

  | Prüfdatei | Dateizeit |
  |---|---:|
  | `regeln-ablauf` | 232 s |
  | `ablauf-beruehren` | 128 s |
  | `kontextmenue-regeln` | 184 s |
  | `ablauf-bedienung` | 66 s |
  | `ablauf-feld-cursor` | 120 s |
  | `ablauf-smiley-leiste` | 117 s |
  | `ablauf-backup-kachel` | 207 s |

  Zum Vergleich der Lauf 5.8.0 (`arbeit/APD-147 0034 Prüflauf 5.8.0.log`): `regeln-ablauf` 4:04, `ablauf-beruehren` 2:09, `ablauf-bedienung` 1:09.
- **WebKit nicht gemessen.** Die Schätzung für beide Browser rechnet mit dem Verhältnis WebKit zu Chromium je Datei aus 0035 Abschnitt 7:

  | Prüfdatei | Faktor |
  |---|---:|
  | `regeln-ablauf` | 1,029 |
  | `ablauf-beruehren` | 1,023 |
  | `kontextmenue-regeln` | 1,074 |
  | `ablauf-smiley-leiste` | 1,017 |
  | `ablauf-feld-cursor` | 1,117 |

  Die Wandzeit ist Browser-Minuten ÷ 2,98 (im Mittel gleichzeitig, 0035).
- **Nicht mitgezählt:** Fällt ein ganzer Schritt (`t.schritt`) weg, fallen auch seine Grundregeln weg. *Vermutung:* unter 1 s je Schritt. In `ablauf-beruehren` bleiben neben 107,2 s Prüffunktion 21 s für 4 Seitenstarts und 32 Schritte.

## 3. Nachweis-Tabelle

Lesehilfe:
- **Ansichten:** `iPq` iPad quer, `iPh` iPad hoch, `Ph` iPhone hoch, `Pq` iPhone quer, ohne Zusatz hell.
- **Zeit:** Chromium gemessen, Summe aller Aufrufe der Stelle.
- **Empfehlung:** zuerst für b, die Empfehlung. Weicht a ab, steht ‚a: …‘ dahinter.
- **Gegenprobe:** Name in `GEGENPROBEN_PRUEFSEITE` bzw. `GEGENPROBEN_KATALOG`, jeweils mit `lauf.mjs --gegenprobe pruefseite` bzw. `katalog`.

### 3.1 Schritt 2 – Felder (`regeln-ablauf`)

`regeln-ablauf` läuft in 6 Ansichten: `iPq`, `Ph`, `iPq` dunkel, `Ph` dunkel, `iPh`, `Pq`. Die Zeilen 56 bis 107 laufen nur in `iPq` und `Ph` hell, also genau in den Ansichten des Teils `felder`. Die Ansicht `Ph` bleibt in jedem Fall, denn dort laufen auch `checkSearch`, `checkFab`, `checkPrint` und der Abgleichbericht.

| Stelle | Funktion | Fälle, Optionen | Abdeckung in AppDesign | zusätzlich in der App | Zeit | Empfehlung |
|---|---|---|---|---|---:|---|
| `regeln-ablauf:41` | `checkClear` | Fenster Tag, `#fProgram` mehrzeilig; `iPq` dunkel, `Ph` dunkel, `iPh`, `Pq` | `felder` APD-135/F-2 mehrzeilig `#fText`, nur hell, `iPq` und `Ph`; Gegenprobe `keinX` | dunkel (Farbe des ⓧ wie im Suchfeld, APD-81/C12), `iPh` und `Pq`; der alte Grund für diese Lagen (Sprechblase ganz zu sehen) entfällt seit 4.57.0 | 4× 26,7 s | **behalten** – dunkel und diese Lagen hat AppDesign nicht · a: auf `Ph` dunkel kürzen (−20,0 s), Gegenprobe für dunkel fehlt |
| `regeln-ablauf:56` | `checkDialogHead` | ‚Reiselogbuch einstellen‘, Änderung an `#fTitle`; `iPq`, `Ph` | `fenster` APD-135/Q-6 in 4 Ansichten; Gegenprobe `haekchenGrau` | `dlgDirty` der App für dieses Fenster (Zusammenspiel) | 2× 8,1 s | **`Ph` streichen** (−4,1 s): das Zusammenspiel bleibt in `iPq`, `Ph` deckt die Prüfseite mit Gegenprobe |
| `regeln-ablauf:57` | `checkFieldErrors` | ‚Reiselogbuch einstellen‘, Pflichtfeld `#fTitle`; `iPq`, `Ph` | `felder` APD-135/F-4 `#fTitle` in `iPq` und `Ph`; Gegenprobe `ohneInvalid` | nichts: dasselbe Fenster und Feld prüft `ablauf-bedienung:57` (mit Gegenprobe `bedienung:beschreibung`) | 2× 4,7 s | **streichen** (−4,7 s): reine Doppelung, die Einbindung bleibt in `ablauf-bedienung:57` |
| `regeln-ablauf:59` | `checkEnterDone` | ‚Reiselogbuch einstellen‘, `#fTitle`, `#fPeople`; `iPq`, `Ph` | `felder` APD-135/F-8 einzeilig `#fTitle`; Gegenprobe `enterBleibt` | `enterkeyhint` der Felder dieses App-Fensters (ui.js setzt es nur, wenn ein Feld keins hat) | 2× 2,9 s | **`Ph` streichen** (−1,5 s) |
| `regeln-ablauf:61` | `checkClear` | ‚Reiselogbuch einstellen‘, `#fTitle` (Pflichtfeld), `#fPeople`, `ohne: #fStart, #fEnd`; `iPq`, `Ph` | `felder` APD-135/F-2 einzeilig, Pflichtfeld `#fTitle`; Gegenprobe `keinX`; `ohne` (Datum ohne ⓧ, APD-81/C14) nicht geprüft | `ohne`, Pflichtfeld der App | 2× 19,3 s | **`Ph` streichen** (−9,7 s): `ohne` und das Pflichtfeld bleiben in `iPq` |
| `regeln-ablauf:85` | `checkCapital` | Fenster Tag, `#fProgram`; `iPq`, `Ph` | `felder` APD-135/F-5; Gegenprobe `kleinAmAnfang` | Verlaufsfeld mit eigenen Hörern der App (Vorschläge) – *Vermutung* | 2× 1,5 s | **`Ph` streichen** (−0,7 s): `iPq` bleibt als Einbindung (sonst prüft kein App-Fall die Großschreibung) |
| `regeln-ablauf:86` | `checkSpaces` | Fenster Tag, `#fProgram`, dazu Suchfeld `#search`; `iPq`, `Ph` | `felder` APD-135/F-6, ohne Suchfeld; Gegenprobe `doppelLeer` | Suchfeld (kein Fall in AppDesign, keine Gegenprobe) | 2× 4,7 s | **`Ph` streichen** (−2,6 s): das Suchfeld bleibt in `iPq` |
| `regeln-ablauf:90` | `checkEnterDone` | Fenster Tag, `#fQuarter`, `#fPlace`, mehrzeilig `#fProgram`; `iPq`, `Ph` | `felder` APD-135/F-8 ein- und mehrzeilig; Gegenprobe `enterBleibt` | Hauptfenster der App | 2× 2,2 s | **`Ph` streichen** (−1,1 s): Einbindung bleibt in `iPq` |
| `regeln-ablauf:92` | `checkClear` | Fenster Tag, `#fQuarter`, `#fPlace` (einzeilig, kein Pflichtfeld); `iPq`, `Ph` | `felder` APD-135/F-2 einzeilig nur als Pflichtfeld; Gegenprobe `keinX` | Felder der App mit Verlaufs-Vorschlägen – *Vermutung* | 2× 17,7 s | **`Ph` streichen** (−8,9 s) · a: auch `iPq` (−8,8 s), weil `#fPeople` in Zeile 61 dasselbe einzeilige Feld ohne Pflicht prüft |
| `regeln-ablauf:95` | `checkClear` | Fenster Tag, `#fProgram`, `#fComment`, `#fFoodText` (mehrzeilig); `iPq`, `Ph` | `felder` APD-135/F-2 mehrzeilig `#fText`; Gegenprobe `keinX` | drei Felder der App (Smiley- bzw. Essen-Leiste darüber, Vorschlag unter `#fProgram`) | 2× 37,9 s | **`Ph` streichen** (−19,0 s) · a: in `iPq` nur `#fProgram` (*Schätzung* −12,6 s, anteilig je Feld) |
| `regeln-ablauf:98` | `checkClear` | Fazit, `#fFazit` (langer Text); `iPq`, `Ph` | wie Zeile 95 | eigenes Fenster der App, langer Text | 2× 13,0 s | **`Ph` streichen** (−6,5 s) · a: auch `iPq` (−6,5 s) |
| `regeln-ablauf:104` | `checkEnterDone` | `#kosten` (Feld auf der Seite); `iPq`, `Ph` | `felder` APD-135/F-8 | löst die Logik der App aus: der Betrag wird formatiert und gespeichert (Zeile 105–106) | 2× 0,4 s | **behalten** – Logik der App |
| `regeln-ablauf:107` | `checkClear` | `#kosten`, rechtsbündig (APD-63/X-5); `iPq`, `Ph` | kein rechtsbündiges Feld in AppDesign | rechtsbündiges Feld | 2× 8,3 s | **`Ph` streichen** (−4,1 s): das rechtsbündige Feld bleibt in `iPq` |

### 3.2 Schritt 1 – Menü, Sprechblase, Fenster (`ablauf-bedienung`, `kontextmenue-regeln`, `ablauf-backup-kachel`)

`ablauf-bedienung` läuft in `iPq`, `iPh` und `Ph`, alle mit ‚Kontrast erhöhen‘ und ‚Bewegung reduzieren‘. Es gibt keine Gegenprobe der Prüfseite für Fokus, Fokus zurück und ruhig. Diese Fälle stehen in `GEGENPROBEN_BEDIENUNG` und laufen nur gegen `ablauf-bedienung` (`lauf.mjs`: `bedienung = 'ablauf-bedienung'`).

| Stelle | Funktion | Fälle, Optionen | Abdeckung in AppDesign | zusätzlich in der App | Zeit | Empfehlung |
|---|---|---|---|---|---:|---|
| `ablauf-bedienung:49` | `checkFokus` | Menü `#sideMore` mit Untermenü ‚Darstellung‘, Fenster ‚Reiselogbuch einstellen‘, `tab: true`; `iPq` | `menue` APD-135/Q-3 und `fenster` APD-135/Q-7, beide mit `tab: false`; keine Gegenprobe der Prüfseite | Tab-Reihenfolge der Seite (Leiste → Suche → Inhalt → Kapsel), Kontrast; Ziel der Gegenproben `bedienung:` esc, rot, tab, ring, zurueck | 1× 11,6 s | **behalten** |
| `ablauf-bedienung:53` | `checkFokus` | `felder: #fTitle, #fPeople` – Textfeld ohne Fokus-Rahmen (APD-43 K9) | Option `felder` nirgends in AppDesign | Ziel der Gegenprobe `bedienung:feldrahmen` | 1× 0,4 s | **behalten** |
| `ablauf-bedienung:57` | `checkFieldErrors` | ‚Reiselogbuch einstellen‘ `#fTitle`; `iPq` | `felder` APD-135/F-4; Gegenprobe `ohneInvalid` | Kontrast; Ziel der Gegenprobe `bedienung:beschreibung`; die Einbindung, wenn `regeln-ablauf:57` entfällt | 1× 2,1 s | **behalten** |
| `ablauf-bedienung:62, 66, 69, 75, 80, 84` (6 Zeilen) | `ansage` | Ansagen der Suche, der Seitenleiste, offline und online, auch bei offenem Fenster | Katalog `liveregion` APD-135/T-8; Gegenprobe `ansage` | Texte der App (‚N Treffer‘, ‚1 von 2 Reiselogbüchern‘, ‚Wieder online‘); Ziel der Gegenprobe `bedienung:ansage` | 6× 4,0 s | **behalten** – Logik der App |
| `ablauf-bedienung:93` | `checkRuhig` | `fab: true, mic: true`; `iPq` | `sprechblase` APD-135/Q-5 nur mit `fab: false` und Fenster | ‚Nach oben‘ in einem Schritt, Mikrofon pulsiert nicht; Ziel der Gegenproben `bedienung:` sanft, pulsieren | 1× 1,8 s | **behalten** |
| `ablauf-bedienung:100` | `checkFokusZurueck` | 7 Fälle (APD-112): Tastatur und angetippt, Neuaufbau der App, Drehen, gelöschte Quelle, Häkchen; `iPq` | `fenster` APD-135/Q-7 mit 3 Fällen; keine Gegenprobe der Prüfseite | Neuaufbau und Logik der App (F-3, F-6, F-8, F-12); Ziel der Gegenprobe `bedienung:schliessen` | 1× 10,1 s | **behalten** |
| `ablauf-bedienung:134` | `checkRuhig` | Fenster als Blatt; `Ph` | `sprechblase` APD-135/Q-5 in `Ph` mit ‚Bewegung reduzieren‘ (Fenster ‚Eintrag bearbeiten‘) | einzige Einbindung von APD-43 M5 in der App | 1× 1,0 s | **behalten** – kostet 1 s und ist die Einbindung |
| `ablauf-bedienung:140` | `checkFokusZurueck` | Blatt nach unten ziehen (APD-112 F-7); `Ph` | Blatt ziehen fehlt in AppDesign | Blatt ziehen | 1× 4,0 s | **behalten** |
| `kontextmenue-regeln:23` | `checkContextMenus` | 4 Ansichten × Listen mit 3, 6, 8, 9 und 12 Einträgen (Testfall-Liste APD-5) | `menue` (APD-143) mit 3 Einträgen in 4 Ansichten und in `iPq` mit ‚Bewegung reduzieren‘; Gegenprobe `listeRueckt` | Kacheln der App; Listen mit 6 bis 12 Einträgen (Liste rollt, Kachel am Rand) – die hat AppDesign nicht | 20× 173,6 s, davon 3 Einträge 4× 23,3 s | **die 4 Fälle mit 3 Einträgen streichen** (−23,3 s): die Kacheln der App bleiben in den Fällen mit 6 bis 12 Einträgen |
| `ablauf-backup-kachel:75` | `checkContextMenus` | ohne Kachel, nach offline (14 Einträge, RLB-105 B20); `iPq`, `Ph` | `menue` ohne Backup-Kachel und Offline-Zeile | Zusammenspiel mit der Offline-Zeile | 2× 22,9 s | **behalten** |
| `ablauf-backup-kachel:88` | `checkContextMenus` | mit Backup-Kachel (RLB-105 B19); `iPq`, `Ph` | Katalog `backup` APD-142/T-22 zeigt die Kachel, aber ohne `checkContextMenus` | Zusammenspiel von zwei Beans (Backup-Kachel und Kontextmenü) | 2× 20,0 s | **behalten** |

### 3.3 Schritt 3 – Berühren, Klicksperre, Langes Drücken, Ansage (`ablauf-beruehren`, `ablauf-smiley-leiste`, `ablauf-zuletzt-geloescht`)

`ablauf-beruehren` läuft in 4 Ansichten: V1 `iPq`, V2 `iPq` dunkel, V3 `Ph`, V4 `Ph` dunkel mit ‚Bewegung reduzieren‘. Der Katalog prüft `highlight` und `longpress` nur in `iPq` und `Ph`, hell.

| Stelle | Funktion | Fälle, Optionen | Abdeckung in AppDesign | zusätzlich in der App | Zeit | Empfehlung |
|---|---|---|---|---|---:|---|
| `ablauf-beruehren:47` | `checkBeruehren` | Mehr der Kopfzeile, Tageszeile bzw. Tageskasten im Rollbereich; V1–V4 | Katalog APD-135/T-2 (Schaltfläche) und T-3 (Zeile im Rollbereich); Gegenprobe `beruehren` (Zeichen T-2; *Vermutung:* T-3 wird mit derselben Stelle `an` in `v5/ui.js` Zeile 1331 ebenfalls rot) | echte Leiste mit Kapsel (‚liegt zuoberst‘), Tabellenzeile, dunkel (V2, V4), ‚Bewegung reduzieren‘ ohne Wachsen (APD-107/S-12, nur V4) | 4× 31,2 s | **V1 und V3 streichen** (−15,6 s): dieselben Elemente bleiben in V2 und V4 |
| `ablauf-beruehren:50` | `checkBeruehren` | Mehr der Seitenleiste, Zeile ‚Toskana‘; V1, V2 | wie Zeile 47 | Seitenleiste der App, dunkel | 2× 14,1 s | **V1 streichen** (−7,1 s) |
| `ablauf-beruehren:54` | `checkBeruehren` | ‚Nach oben‘ (`#toTop`, schwebend); V3, V4 | Katalog APD-135/T-2; Gegenprobe `beruehren` | schwebende Schaltfläche in der Leiste `.fab` | 2× 8,4 s | **V3 streichen** (−4,2 s): bleibt in V4; das Wachsen prüfen der Katalog und Zeile 47 in V2 |
| `ablauf-beruehren:59` | `wischKlick` | über den 📍-Link wischen, dann antippen (APD-108/W-5, W-7); V1–V4 | Katalog APD-135/T-7; Gegenprobe `klicksperre` | Link in der Tageszeile, kein Fenster des Tages (Logik der App) | 4× 0,9 s | **behalten** – Logik der App, kostet unter 1 s |
| `ablauf-beruehren:67` | `checkBeruehren` | gesperrte Schaltfläche `#sprev` (AD-Bean `searchfield`); V1–V4 | Katalog APD-135/T-4; **keine Gegenprobe** | nichts aus der App (Schaltfläche einer AD-Bean) | 4× 2,4 s | **V1 und V3 streichen** (−1,2 s), vorher Gegenprobe ‚gesperrt‘ im Katalog anlegen (APD-135/T-24) · a: alle 4 (−2,4 s) |
| `ablauf-beruehren:71` | `checkBeruehren` | x im Fenster eines Tages, `kapsel: #wx button` (Wetter); V1–V4 | Katalog APD-135/T-2 für x; **`kapsel` nirgends in AppDesign** | Kapsel im Rollbereich (nach 80 ms blass) | 4× 19,3 s | **behalten** · a: auf V2 und V4 kürzen (−9,7 s), Gegenprobe für Kapsel fehlt |
| `ablauf-beruehren:74` | `checkBeruehren` | Vorschlag ‚Weiterfahrt nach …‘ (außerhalb der Leisten, P-118/F-1); V1–V4 | Katalog APD-135/T-2 `#bkHlKnopf` (Textschaltfläche außerhalb der Leisten); Gegenprobe `beruehren` | dunkel, ruhig | 4× 16,9 s | **V1 und V3 streichen** (−8,4 s) |
| `ablauf-beruehren:75` | `checkAnheben` | Smiley, `entfernen: true`, Feld `#fComment`; V1–V4 | Katalog APD-135/T-5, T-6 ohne `entfernen` (keine Kapsel, kein Kreis `.lift-layer`, keine Frist von 1 s) | Entfernen nach 1 s, Kreis über der Leiste in hell und dunkel | 4× 14,0 s | **behalten** |
| `ablauf-smiley-leiste:33` | `checkLangDruecken` | Smileys, Essen, Fazit × `Ph`, `Pq`, `iPq`; `dauer: 1000` | Katalog APD-135/T-5 an Kacheln, die nicht rollen, `dauer` 600; Gegenprobe `langdruecken` | rollende Leiste: der Fall ‚Safari übernimmt den Finger‘ läuft nur, wenn die Fläche rollen kann (Designrichtlinie 13, `allowableMovement`), Frist 1 s | 9× 96,2 s | **behalten** · a: nur ‚Erfassen · Smileys‘ in 3 Ansichten (−64,7 s). Essen und Fazit nutzen dieselbe Funktion der App (`index.html` Zeile 1391–1405), aber sie sind Testfall L6 aus APD-76 |
| `ablauf-zuletzt-geloescht:100` | `ansage` (2×) | Ansage nach dem Löschen (RLB-126/T-1) | Katalog APD-135/T-8; Gegenprobe `ansage` | Text der App | nicht gemessen (wartet 200 ms) | **behalten** |

### 3.4 Schritt 2 – Cursor und Textfeld wächst (`ablauf-feld-cursor`)

Alle Fälle laufen im Safari-Modell mit Tastatur, in allen 4 Lagen. Der Teil `felder` läuft ohne Safari-Modell, nur in `iPq` und `Ph`, mit `checkCursorEnde` ohne `tab` und `checkFeldCursor` nur mit `leer` und `drehen: false`.

| Stelle | Funktion | Fälle, Optionen | Abdeckung in AppDesign | zusätzlich in der App | Zeit | Empfehlung |
|---|---|---|---|---|---:|---|
| `ablauf-feld-cursor:52` | `checkFeldCursor` | Fenster Tag: `felder`, `tab`, `leer`, `einzeilig`, `mehrzeilig`, `vorschlag` | `felder` APD-135/F-3 und F-7; Gegenproben `cursorVorn`, `waechstNicht` | Zeile über der Tastatur (APD-126/B-10), Tab (B-3), Vorschlag (B-8), 4 Lagen | 4× 38,5 s | **behalten** |
| `ablauf-feld-cursor:58` | `checkFeldCursor` | ‚Reiselogbuch einstellen‘ `#fTitle`, nur `felder` (B-1, B-2) | `felder` APD-135/F-3 `#fTitle` (ohne Safari-Modell); Gegenprobe `cursorVorn` | anderes Fenster der App; B-1 und B-2 im Safari-Modell prüft schon Zeile 52 | 4× 6,0 s | **behalten** · a: streichen (−6,0 s) |
| `ablauf-feld-cursor:61` | `checkFeldCursor` | Fazit, langer Text, `mehrzeilig` | – (AppDesign hat keinen langen Text) | Daten ‚lang‘ (0 Nr. 1): ganz zu sehen | 4× 6,6 s | **behalten** |
| `ablauf-feld-cursor:71` | `checkFeldCursor` | Drehen mit Cursor in der Mitte (B-9) | `felder` mit `drehen: false` | Drehen | 4× 7,4 s | **behalten** |
| `ablauf-feld-cursor:80` | `checkFeldCursor` | dunkel, Textgröße 33 (B-11) | nur hell, Standardgröße | dunkel, Textgröße | 4× 14,2 s | **behalten** |

### 3.5 Summe der Ersparnis (Chromium gemessen, beide Browser geschätzt)

| Prüfdatei | b Chromium | a Chromium | b beide Browser | a beide Browser |
|---|---:|---:|---:|---:|
| `regeln-ablauf` | 62,9 s | 110,8 s | 127,5 s | 224,8 s |
| `ablauf-beruehren` | 36,6 s | 47,4 s | 74,0 s | 95,9 s |
| `kontextmenue-regeln` | 23,3 s | 23,3 s | 48,4 s | 48,4 s |
| `ablauf-smiley-leiste` | – | 64,7 s | – | 130,6 s |
| `ablauf-feld-cursor` | – | 6,0 s | – | 12,7 s |
| **zusammen** | **122,8 s** | **252,3 s** | **249,9 s = 4:10** | **512,5 s = 8:33** |
| Wandzeit bei 3 gleichzeitig | | | **≈ 1:24** | **≈ 2:52** |

Der Anteil von a in `regeln-ablauf` enthält die *Schätzung* −12,6 s für Zeile 95.

## 4. Außerhalb von Schritt 1 bis 3 (nur genannt)

- **Suche** (Teil `suche`, APD-142/Q-9):
  - `checkSearch` in `regeln-ablauf:46` und `ablauf-suche-woerter`
  - `checkListSearch` in `ablauf-suche-liste` und `ablauf-suche-woerter`
  - `checkSearchWords` in `ablauf-suche-woerter`
  - `checkCmdF` und `checkSucheBeenden` in `ablauf-suche-menue`
- **Backup:** `checkBackup`, `checkBackupGeraet`, `checkSpeicherVoll` in `backup-regeln` (Katalog `backup`, Teil `werte`).
- **Abgleich:** `checkSync` in `abgleich-regeln` (Teil `werte`).
- **Blatt und Gleiten** (Katalog `presentation`): `checkGleiten` in `ablauf-blatt`, `ablauf-feld-tastatur`, `ablauf-navigation`, `ablauf-seitenleiste-position`; `checkSheet` in `ablauf-blatt`, `ablauf-fenster`.
- **APD-135/B-3.2:** `checkTitelBlase`, `checkTitelOben`, `checkSchichtOben` und `finger` in `ablauf-bausteine` – das ist schon der kurze Fall für das Zusammenspiel (0035 Abschnitt 5: ‚bewusst, behalten‘).
- **Ohne Gegenstück auf Prüfseite oder Katalog:** `checkKontrast` (`ablauf-bedienung:88`, 3,7 s), `checkPreview`, `checkSearchTop`, `checkFab`, `checkPrint` (`regeln-ablauf`).

## 5. Regeln

### 5.1 Bleibt je Bean bzw. Baustein ein Fall in der App? (0 Nr. 2: ‚der Prüflauf einer App-Version prüft das Ergebnis in der App‘)

| Baustein (Schritt) | bleibt bei b | bleibt bei a |
|---|---|---|
| ⓧ R-5.6 (2) | `regeln-ablauf:41` (4×), `:61`, `:92`, `:95`, `:98`, `:107` je `iPq` | `:41` `Ph` dunkel, `:61`, `:95` (nur `#fProgram`), `:107` je `iPq` |
| Feldfehler R-5.3 (2) | `ablauf-bedienung:57` | dasselbe |
| Großschreibung, Leerzeichen R-5.2 (2) | `regeln-ablauf:85`, `:86` je `iPq` | dasselbe |
| Eingabetaste R-5.5 (2) | `regeln-ablauf:59`, `:90`, `:104` | dasselbe |
| Cursor R-5.11, Textfeld wächst R-5.2 (2) | `ablauf-feld-cursor` ganz | ohne `:58` |
| Fenster-Kopfzeile R-4.4 (1) | `regeln-ablauf:56` `iPq` | dasselbe |
| Fokus, Fokus zurück, ruhig (1) | `ablauf-bedienung` ganz | dasselbe |
| Kontextmenü R-4.2 (1) | `kontextmenue-regeln` mit 6 bis 12 Einträgen, `ablauf-backup-kachel` | dasselbe |
| Mehr-Schaltfläche, Menü wächst, Sprechblase wächst (1) | **kein Aufruf von `checkMehrKnopf` oder `checkWachsen` in der App seit 4.65.0** (APD-135/Q-10). Die Menüs öffnen nur noch `ablauf-markierung-menues` und `hig` mit den Grundregeln. | dasselbe |
| `highlight` (3) | `ablauf-beruehren` V2 und V4, `:59` (Klicksperre), `:71`, `:75` | dazu `:71` nur V2 und V4 |
| `longpress` (3) | `ablauf-beruehren:75`, `ablauf-smiley-leiste` ganz, langes Drücken auf Kacheln in `kontextmenue-regeln` | `ablauf-smiley-leiste` nur ‚Erfassen · Smileys‘ |
| `liveregion` (3) | `ablauf-bedienung` (Ansagen), `ablauf-zuletzt-geloescht:100` | dasselbe |

Ergebnis:
- Bei b und bei a bleibt je Baustein mindestens ein Fall.
- Ausnahme ist die Lücke bei Mehr-Schaltfläche und Wachsen. Sie besteht seit 4.65.0 und hat mit dieser Tabelle nichts zu tun. Ob sie gegen 0 Nr. 2 verstößt, ist offen: Der Satz gilt laut Wortlaut ‚sobald APD-147 das Werkzeug dafür gebaut hat‘.

### 5.2 Regelstellen, die sich ändern müssten (nur benannt)

- **Zusammenarbeit 0 Nr. 2**, Satz ‚Eine Bean wird einmal geprüft (gilt, sobald APD-147 das Werkzeug dafür gebaut hat) … der Prüflauf einer App-Version prüft das Ergebnis in der App‘.
  - Der Satz sagt nicht, wann eine Baustein-Prüfung in der App entfallen darf und was als ‚Ergebnis in der App‘ mindestens bleiben muss.
  - Den Entwurf dafür gibt es schon: 0036 Abschnitt 3, Möglichkeit b, ‚ausmustern nur, wenn dieselbe Prüffunktion auf Prüfseite oder Katalog läuft, die App je Bean einen Fall behält und eine Gegenprobe zeigt …‘. Er wurde 0036 zurückgestellt.
  - Ohne Regel ist das Streichen nur durch den Backlog-Eintrag APD-135 (‚mit Nachweis-Tabelle streichen‘) und die Entscheidung des Nutzers gedeckt.
- **Backlog APD-147**, Entscheidung 0036: ‚kein Ausmustern doppelter App-Prüfungen, nach B neu bewerten‘. Bei b oder a wäre das die Neubewertung. Der Eintrag bräuchte einen Nachtrag (Backlog, keine Regel).
- **Keine Änderung nötig** im Regelkatalog (Designrichtlinie 17). Die Spalte ‚Prüfung‘ nennt bei R-3.5, R-3.6, R-4.2, R-5.2 und R-5.6 Prüffunktionen, keine Prüfdateien der App, und die Funktionen bleiben.
  - Auffällig, aber nicht Teil dieses Schritts: R-3.5 nennt den Katalog (`katalog.mjs`, APD-135/T-5, T-6) nicht, R-3.6 nennt nur APD-140/Z-7.
- **Doku, keine Regel:** Reiselogbuch `tests/README.md` (Zeilen zu `regeln-ablauf`, `ablauf-beruehren`, `kontextmenue-regeln`) und die Köpfe dieser Prüfdateien.

## 6. Möglichkeiten (0 Nr. 25)

### b) Nur reine Doppelungen streichen (Empfohlen)

- **Was:** Es fallen nur Wiederholungen derselben Stelle der App in Ansichten weg, die AppDesign mit Gegenprobe prüft. Jede Stelle der App behält mindestens eine Ansicht mit allen ihren Feldern und Optionen.
  - `regeln-ablauf`: Zeile 57 ganz, die Zeilen 56, 59, 61, 85, 86, 90, 92, 95, 98 und 107 in `Ph`.
  - `ablauf-beruehren`: die Zeilen 47, 50, 54, 67 und 74 in den hellen Ansichten, die der Katalog hat.
  - `kontextmenue-regeln`: die 4 Fälle mit 3 Einträgen.
  - Zusammen 24 Aufrufe an 17 Aufrufstellen.
- **Qualität:** praktisch gleich. Jede Option, jedes Feld und jedes Fenster der App bleibt geprüft. *Restrisiko (Vermutung, kein Fall bekannt):* ein Fehler, der nur im CSS der App und nur in der gestrichenen Ansicht auftritt, zum Beispiel ⓧ und eigener Innenabstand nur am iPhone im Blatt.
- **Token:** gering bis mittel. 3 Prüfdateien der App ändern, 1 neue Gegenprobe im Katalog (gesperrte Schaltfläche), dazu Gegenproben-Läufe (Abschnitt 8).
- **Zeit:** −122,8 s Chromium, geschätzt **−4:10 Browser-Minuten, ≈ −1:24 Wandzeit** je vollem Lauf (1,1 %).
- **Neue Testfälle (automatisch):** APD-135/T-17 bis T-27, davon eine neue Gegenprobe (APD-135/T-24). Alle übrigen nutzen vorhandene Gegenproben.
- **Grund für die Empfehlung:** Das ist das Ziel von APD-135 (Mehrgleisigkeit entfernen, Gegenprobe vor dem Entfernen, die Fehlerwahrscheinlichkeit steigt nicht) mit dem kleinsten Risiko. Die Zeitersparnis ist klein. Lohnend wird b, wenn es mit APD-135/T-14 und Schritt 4 in derselben Version und mit demselben Hilfsagenten läuft.

### a) Alles mit Abdeckung streichen bis auf je einen Zusammenspiel-Fall

- **Was:** b, dazu:
  - `regeln-ablauf:41` nur noch in `Ph` dunkel, `:92` und `:98` ganz weg, `:95` nur `#fProgram`
  - `ablauf-beruehren:67` ganz weg, `:71` nur V2 und V4
  - `ablauf-smiley-leiste` nur ‚Erfassen · Smileys‘
  - `ablauf-feld-cursor:58` weg
- **Qualität:** etwas geringer. Es fallen Fälle weg, für die AppDesign keine Gegenprobe hat: dunkel beim ⓧ, Kapsel, rollende Leiste in Essen und Fazit (APD-76 Testfall L6), Felder und Fenster der App.
  - Das widerspricht 0 Nr. 31 (die Fehlerwahrscheinlichkeit darf nicht steigen).
  - Vorher müsste AppDesign diese Fälle selbst bekommen (Teil `felder` dunkel, Kapsel im Katalog `highlight`, rollende Leiste im Katalog `longpress`).
- **Token:** mittel bis hoch. 5 Prüfdateien der App, mindestens 3 neue Fälle samt Gegenprobe in AppDesign.
- **Zeit:** −252,3 s Chromium, geschätzt **−8:33 Browser-Minuten, ≈ −2:52 Wandzeit** (2,2 %).
- **Neue Testfälle:** wie b, dazu APD-135/T-28 bis T-32.

### c) Nichts streichen

- **Qualität:** gleich. **Token:** keine. **Zeit:** keine Ersparnis.
- **Abwägung:** Nach 0 Nr. 31 allein (schneller nur, wenn es nicht mehr Token kostet) wäre c vertretbar, denn b kostet einmal Token für 1 % Zeit.
- APD-135 nennt Einsparungen aber ausdrücklich als Ziel, und die Gegenproben sind schon fast alle da.
- Bei c bleibt der Schritt im Backlog als ‚geprüft, nichts zu streichen‘ stehen. Danach folgt Schritt 4.

## 7. Testfall-Liste (Entwurf)

APD-135/T-1 bis T-16 sind vergeben. Jeder Testfall ist automatisch. Bei jeder Streichung muss der Fehler, den die gestrichene App-Prüfung fand, in der Prüfseite bzw. im Katalog rot werden, in Chromium und WebKit.

| Nr. | Testfall | Gegenprobe | gibt es schon? |
|---|---|---|---|
| APD-135/T-14 | Nachtrag des Nutzers (17.12.2026, `arbeit/0043 Vorschlag 2 Prüfung alte CSS-Klassen.md`): `schnittstelle-regeln` (R-1.14) bekommt `ALTE_KLASSEN` (`.beruehrt`, `.beruehrt-aus`, `.tippziel`, `.hebt`, `.schwebt`, `.ansage`). Gemeldet werden sie in Selektoren, `class` und `classList`, Kommentare ausgenommen. | eingeschleuste `.tippziel` → rot (`--gegenprobe schnittstelle`) | nein, neu |
| APD-135/T-17 | `regeln-ablauf:57` entfällt: Feldfehler bleibt in `ablauf-bedienung:57` und im Teil `felder` | `pruefseite:ohneInvalid` rot im Teil `felder` (`iPq`, `Ph`); `bedienung:beschreibung` rot in `ablauf-bedienung` | ja, beide |
| APD-135/T-18 | `regeln-ablauf:56` nur noch `iPq` | `pruefseite:haekchenGrau` rot im Teil `fenster`, auch in `Ph` | ja |
| APD-135/T-19 | `regeln-ablauf:59`, `:90` nur noch `iPq` | `pruefseite:enterBleibt` rot im Teil `felder` in `Ph` | ja |
| APD-135/T-20 | `regeln-ablauf:61`, `:92`, `:95`, `:98`, `:107` nur noch `iPq` | `pruefseite:keinX` rot im Teil `felder` in `Ph` (ein- und mehrzeilig) | ja |
| APD-135/T-21 | `regeln-ablauf:85` nur noch `iPq` | `pruefseite:kleinAmAnfang` rot in `Ph` | ja |
| APD-135/T-22 | `regeln-ablauf:86` nur noch `iPq` (das Suchfeld bleibt dort) | `pruefseite:doppelLeer` rot in `Ph`; für das Suchfeld gibt es keine Gegenprobe – *Vermutung*, beim Bau prüfen | Feld ja, Suchfeld nein |
| APD-135/T-23 | `ablauf-beruehren:47`, `:50`, `:54`, `:74` nur noch dunkel (V2, V4) | `katalog:beruehren` rot: APD-135/T-2 laut Zeichen; dass T-3 (Zeile im Rollbereich) ebenfalls rot wird, mit einem Lauf belegen | T-2 ja, T-3 zu belegen |
| APD-135/T-24 | `ablauf-beruehren:67` nur noch V2, V4 | neu `katalog:gesperrt` – die gesperrte Schaltfläche zeigt eine Rückmeldung → APD-135/T-4 rot | nein, neu |
| APD-135/T-25 | `kontextmenue-regeln` ohne die Liste mit 3 Einträgen | `pruefseite:listeRueckt` rot im Teil `menue` in allen 4 Ansichten | ja |
| APD-135/T-26 | Reiselogbuch: alle verbliebenen Aufrufe grün in Chromium und WebKit; je Baustein bleibt ein Fall in der App (Abschnitt 5.1, Nachweis-Tabelle im CHANGELOG); voller Prüflauf | – | – |
| APD-135/T-27 | `ablauf-bedienung` unverändert: `--gegenprobe bedienung` – alle 22 Fälle werden weiterhin rot | vorhandene Gegenprobe | ja |
| APD-135/T-28 | nur bei a: `regeln-ablauf:41` nur `Ph` dunkel | fehlt – vorher Teil `felder` dunkel mit `keinX` | nein |
| APD-135/T-29 | nur bei a: `regeln-ablauf:92`, `:98` weg, `:95` nur `#fProgram` | `pruefseite:keinX` (Mechanik); die Felder der App deckt nichts | teilweise |
| APD-135/T-30 | nur bei a: `ablauf-beruehren:71` nur V2, V4 | fehlt – Kapsel im Katalog `highlight` mit Gegenprobe | nein |
| APD-135/T-31 | nur bei a: `ablauf-smiley-leiste` nur ‚Erfassen · Smileys‘ | fehlt – rollende Leiste im Katalog `longpress`, `katalog:langdruecken` müsste dort rot werden | nein |
| APD-135/T-32 | nur bei a: `ablauf-feld-cursor:58` weg | `pruefseite:cursorVorn` (ohne Safari-Modell) | ja |

Usertest: keiner nötig, nichts Sichtbares ändert sich. Es gilt nur /0 ‚Version prüfen‘ der Version, die es mitnimmt.

## 8. Wer setzt um (0 Nr. 30)

- **Hilfsagent** mit Stand-Datei `arbeit/APD-135 <Chatnummer> Stand Hilfsagenten.md`. Die Hauptsitzung schreibt CHANGELOG (mit der Nachweis-Tabelle alt → neu, Gegenprobe), Backlog (APD-135, Nachtrag APD-147) und `tests/README.md`.
- **Dateien bei b (Schätzung):**
  - Reiselogbuch: `tests/regeln-ablauf.mjs`, `tests/ablauf-beruehren.mjs`, `tests/kontextmenue-regeln.mjs`, `tests/README.md`
  - AppDesign: `tests/katalog.mjs` (Gegenprobe ‚gesperrt‘), `tests/schnittstelle.mjs` (APD-135/T-14), `tests/README.md`
  - Zusammen 7 Dateien, dazu `veroeffentlichen.mjs fassung`.
- **Dauer bei b (Schätzung):** etwa 1 bis 1,5 h Hilfsagent.
  - Ändern etwa 20 min.
  - Gegenproben: `felder` (7 Fälle), `fenster` (1), `menue` (1) und Katalog (2) in Chromium und WebKit, etwa 15 min bei 3 gleichzeitig. Einzelzeiten aus 5.8.0: `felder` 1:25 bzw. 1:32, `fenster` 1:20 bzw. 1:25, `menue` 2:45 bzw. 2:54.
  - Die 3 geänderten Prüfdateien in beiden Browsern, etwa 7 min.
  - Danach der volle Prüflauf der Version über `los` (Hauptsitzung).
- **Dauer bei a (Schätzung):** dazu etwa 1 bis 2 h für die neuen Fälle in AppDesign (`felder` dunkel, Kapsel, rollende Leiste) samt Gegenproben, 2 Dateien mehr in der App.

## 9. Offene Unsicherheiten

- WebKit-Zeiten sind über den Faktor aus 0035 geschätzt, nicht gemessen. Die Grundregeln gestrichener Schritte sind nicht mitgezählt.
- Ob `katalog:beruehren` auch APD-135/T-3 rot macht, ist eine Vermutung. Sie stützt sich auf eine einzige Stelle in `v5/ui.js` und muss mit einem Lauf belegt werden.
- Für die Leerzeichen im Suchfeld ist mir keine Gegenprobe bekannt. Ich habe nur `GEGENPROBEN_PRUEFSEITE` und `GEGENPROBEN_KATALOG` gelesen.
- Die Vermutung, dass App-eigene Hörer am Verlaufsfeld (Vorschläge) mit Großschreibung bzw. ⓧ zusammenspielen, ist nicht im Code nachgelesen.
- Lücke seit 4.65.0: kein App-Aufruf von `checkMehrKnopf` und `checkWachsen`. Ob sie gegen 0 Nr. 2 verstößt, entscheidet der Nutzer.
- Die Gegenproben `PRUEF_V=alt` in `regeln-ablauf` und `ablauf-feld-cursor` sind ohne Wirkung (Route nur für `fassung/4.57.0`). Das ist ein Fehlverhalten der Prüfungen nach 0 Nr. 1, Vorschlag: Backlog-Punkt.
