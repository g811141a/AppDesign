# APD-147: Entscheidung über B, E und Ausmustern (AppDesign 0036)

**Stand 10.12.2026** · Grundlage: `arbeit/APD-147 0035 Zählung.md` (Kurz, 5, 6) und `node werkzeug/backlog.mjs APD-147`. Keine Regeländerung, kein Bau.

## Die Zahlen, auf die es ankommt

- Ein voller Lauf: 202 Läufe, **380:00 Browser-Minuten**, gemessen 127:23 Wand (im Mittel 2,98 gleichzeitig, also Wand ≈ Browser-Minuten ÷ 3).
- **AppDesign-Seiten** (Katalog, Prüfseite), unabhängig von der App: 26 Läufe, **35:58**. Nur sie kann E überspringen.
- **Gleiche Fassung:** nur 2 der letzten 24 App-Versionen. Bean-Teile ohne echte Änderung (nur Versionszeilen, Prüfdateien gleich): 5 der letzten
  14 AppDesign-Versionen.
- **Abbrüche kosten am meisten:** 5.6.0/3.64.0 brauchte vier volle Läufe (52, 66, 88, 129 min), drei davon rot an Wacklern (Backlog APD-147, 0031).
  4.70.1: rot nach 52:23 an zwei nicht angepassten Prüfungen, die einzeln in ≈ 4 min liefen (Backlog APD-147, 0161).
- **Doppelte App-Prüfungen:** 6 starke Kandidaten, zusammen höchstens **31:28** (≈ 10 min Wand) – obere Grenze, sie prüfen auch Teile der App.
- Den größten Block (`hig`, 66:52) trifft keiner der drei Vorschläge.

## 1. B – grüne Ergebnisse wiederverwenden

**Was es tut:** `lauf.mjs` merkt sich je Prüfung und Browser eine Prüfsumme über alles, was der Lauf liest. Startet `los` dieselbe Prüfung noch einmal
mit gleicher Prüfsumme und war sie beim ersten Versuch grün, übernimmt es das Ergebnis, statt sie neu laufen zu lassen.

**In die Prüfsumme:** die Prüfdatei mit allen Modulen, die sie lädt · alle ausgelieferten Dateien der App (`index.html`, `sw.js`, `manifest.json`, Icons) ·
die ganze Fassung `fassung/X.Y.Z/` · `katalog/` (Arbeitsstand – `bean-katalog` liest ihn, nicht die Fassung) · Playwright-Version · Browser mit Revision.

**Schutz für die Qualität:** Wackler (rot, dann grün) laufen immer neu · der Bericht nennt jede übernommene Prüfung · Gegenprobe: eine Änderung an
jeder Art von Eingabe lässt die Prüfung neu laufen.

| Variante | Wann übernommen | Qualität | Token | Zeit |
|---|---|---|---|---|
| **a) innerhalb einer Version** (Empfohlen) | nur aus einem früheren `los` derselben Version – nach Rot oder Abbruch (Nutzungsgrenze, Neustart) | gleich: dieselben Eingaben, Prüfsumme deckt Änderungen ab; ist der Fehler in `index.html` behoben, laufen alle App-Prüfungen neu (richtig so) | einmal bauen (Hilfsagent, `lauf.mjs` mit Selbsttest), danach weniger Lesen langer Läufe | normaler grüner Lauf: nichts · nach Wacklern oder Abbruch: fast alles gespart (bei 5.6.0 wären die Läufe 2–4 nur noch die roten gewesen – Vermutung, nicht nachgerechnet) · Fehler in einer Prüfdatei: nur diese läuft neu (4.70.1: ≈ 4 statt 52 min – Vermutung) |
| b) auch über Versionen | dazu aus der vorigen Version, wenn sich nur Versionszeilen geändert haben | Risiko: das Werkzeug muss Versionszeilen herausrechnen – ein Fehler dabei übernimmt ein Ergebnis zu Unrecht | mehr Bau und Gegenproben | dazu höchstens 35:58 Browser-min (≈ 12 min Wand), nur etwa bei jeder 3. AppDesign-Version |
| c) kein B | – | gleich | nichts | nichts |

**Regel:** berührt 0 Nr. 2 (‚voll – **alle**‘). Entwurf, der nach deiner Wahl zur Freigabe käme (0 Nr. 29) – angehängt hinter ‚… alle automatisch
prüfbaren Regeln des Katalogs).‘:

> **Grüne Ergebnisse gelten weiter:** Startet `los` dieselbe Version noch einmal (nach Rot oder Abbruch), läuft eine Prüfung nicht neu, wenn sie in
> einem früheren Lauf dieser Version beim ersten Versuch grün war und ihre Prüfsumme gleich ist (Prüfdatei mit allen geladenen Modulen,
> ausgelieferte Dateien der App, Fassung, `katalog/`, Playwright und Browser mit Revision); Wackler laufen immer neu; der Bericht nennt die
> übernommenen Prüfungen. Prüfung: `lauf.mjs` (Selbsttest, Gegenprobe).

## 2. E – Bean einmal prüfen

- In 0 Nr. 2 schon freigegeben (‚gilt, sobald APD-147 das Werkzeug dafür gebaut hat‘); es fehlt nur das Werkzeug.
- Wirkt nur auf die AppDesign-Seiten (35:58) und nur, wenn sich die Bean-Teile nicht geändert haben – fast jede App-Version kommt mit neuer Fassung.
- Dasselbe leistet B Variante b; ein eigenes Werkzeug neben B wäre doppelt.

| Möglichkeit | Qualität | Token | Zeit |
|---|---|---|---|
| **a) zurückstellen, bis B läuft; dann über B Variante b entscheiden** (Empfohlen) | gleich | nichts jetzt | nichts jetzt |
| b) E jetzt eigens bauen (erkennt unveränderte Bean-Teile) | gleich, wenn die Erkennung sicher ist | eigener Bau neben B | im Mittel ≈ 4 min Wand je Lauf (Vermutung aus jeder 3. Version) |

Keine Regeländerung nötig: der Satz in 0 Nr. 2 bleibt, bis ein Werkzeug gebaut ist.

## 3. Ausmustern doppelter App-Prüfungen

- Kandidaten: `regeln-ablauf` 8:15 · `ablauf-suche-woerter` 7:53 · `kontextmenue-regeln` 6:30 · `ablauf-feld-cursor` 4:31 · `ablauf-bedienung` 2:20 ·
  `ablauf-suche-menue` 1:59 (Einschätzung nur aus den Dateiköpfen).
- Spart in jedem Lauf, auch bei neuer Fassung – aber höchstens ≈ 10 min Wand, realistisch weniger.
- **Größtes Risiko für die Qualität:** Fehler im Zusammenspiel von App und Bean sieht die Bean-Prüfung auf der Prüfseite nicht.
- 0 Nr. 31: schneller nur, wenn die Qualität nicht sinkt und es nicht mehr Token kostet – hier kostet jeder Kandidat Lesen, Gegenprobe und Wortlaut.

| Möglichkeit | Qualität | Token | Zeit |
|---|---|---|---|
| **a) jetzt keine Regel; nach B neu bewerten** (Empfohlen) | bleibt | nichts | nichts |
| b) Regel jetzt: ausmustern nur, wenn dieselbe Prüffunktion auf Prüfseite oder Katalog läuft, die App je Bean einen Fall behält und eine Gegenprobe zeigt, dass die Bean-Prüfung den Fehler rot zeigt; je Kandidat mit deinem Ja | leicht geringer möglich (Zusammenspiel nur noch als Stichprobe) | Wortlaut, dann je Kandidat lesen und Gegenprobe | ≤ 10 min Wand je vollem Lauf |

## Meine Empfehlung

**B Variante a** bauen (nächster Schritt: Wortlaut zur Freigabe, dann Möglichkeiten der Umsetzung mit Testfall-Liste, dann Bau-Frage) · **E zurückstellen** ·
**kein Ausmustern jetzt**. Grund: B a senkt die Qualität nicht, kostet nur einen Bau und spart genau dort, wo bisher am meisten Zeit verloren ging
(Wiederholungen nach Rot und Abbruch). E und Ausmustern sparen wenig und tragen mehr Risiko.
