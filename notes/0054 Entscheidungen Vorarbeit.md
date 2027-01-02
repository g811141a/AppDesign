# Entscheidungen der Vorarbeit – Sitzung AppDesign 0054

**Stand 21.12.2026** · Vorarbeit nach 0 Nr. 25: neun Themen vorbereitet, je eine Entscheidungsvorlage `arbeit/<Thema> 0054 Entscheidungsvorlage.md`. Gebaut ist nichts (0 Nr. 21).

## Lagebild kurz

- Reiselogbuch **3.72.0** (Fassung 5.15.0), AppDesign **5.15.0**, Zusammenarbeit **3.28.0**, `CLAUDE.md` AppDesign 2.18.0 · Reiselogbuch 3.13.0 (`arbeit/Lagebild 0054.md`).
- Offene Usertests: **keine**. Nächste Version: 0 Punkte bereit (beide Backlogs).
- Modell `claude-opus-5-5`, Aufwand hoch, kein Rückfall; Autocompact an, Fenster 400.000 → Arbeitsgrenze 331.200 (`messung.mjs`); Nutzungsgrenze ‚allowed‘ (Fünf-Stunden-Fenster), `get_session`.
- ⚠ **Letzte selbst gestartete Sitzung** (`lineage` 8 von 8): nach dieser Sitzung öffnest du einen neuen Chat mit dem Starttext aus `UEBERGABE.md`.

## Die neun Themen auf einen Blick

| Thema | Prio | Befund (kurz) | Empfehlung | Testfälle (autom.) | Wortlaut | Umsetzung |
|---|---|---|---|---|---|---|
| **APD-173** Wackler `hig (Text 23)` WebKit | 2 | seit 4 vollen Läufen nicht wieder; Ausgabe ging verloren, weil `lauf.mjs` sie erst nach der grünen Wiederholung schreibt (Zeile 322) | **a** – Ausgabe jedes roten Versuchs sofort sichern (`tests/out/rot-…`); APD-173 damit erledigen | 3 | **ja** (0 Nr. 2) | selbst |
| **APD-174** `messung`/`lagebild` ‚nicht messbar‘ | 2 | ohne Ordner `projects` nur ‚keine Sitzungsdaten‘; `get_session` ist keine Ersatzquelle (`used_tokens: 0`); Nebenbefund: ohne Datei zur Kennung still die neueste fremde Datei | **a** – Meldung ‚nicht messbar – Übergabegrenze nicht überwacht‘ in beiden Werkzeugen + ℹ beim Rückgriff | 4 | **ja** (2.2) | Hilfsagent (mit APD-171) |
| **APD-175** `backlog.mjs` Schritt-Nummern | 2 | nachgestellt: Köpfe und `eintrag()` können es, nur der Einzelabruf lehnt `APD-n/X-m` ab (Zeile 120) | **a** – Einzelabruf für Unterpunkte, Sperre gegen `.`+Ziffer | 2 | nein | selbst |
| **APD-161** Feldwechsel zu Feld über dem Rand | 2 | nur der Wechsel nach **unten** ist geprüft (APD-115/M-7); `feldZeigen` rollt bis `oben + max(16, rand)` | **a** – `ablauf-feld-rollen` um −10/5/40 px in 3 Lagen, 2 Browsern; Testfall (User) Pfeil am iPhone quer | ≈ 10 | nein | Hilfsagent (mit APD-176) |
| **APD-165** Feinschliff `vorbereiten --fassung` | 3 | alle drei Punkte bestätigt; Punkt 1 (stiller Rückgriff auf den Arbeitsstand) kann falsche Versionen schreiben | **a** – alle drei | 3 | nein | selbst |
| **APD-166** Vorlage ‚0 Treffer‘ | 3 | filtert über alles zusammen, zählt je Unterpunkt; das Reiselogbuch filtert nach Treffern > 0 | **a** – wie das Reiselogbuch | 3 | nein | selbst |
| **APD-171** `lagebild.mjs` holt `main` | 3 | kein `git fetch` im Werkzeug | **a** – Holen mit Zeitgrenze, ‚⚠ main nicht geholt‘ | 3 | nein | Hilfsagent (mit APD-174) |
| **APD-176** Wackler `ablauf-navigation (Text 53)` WebKit | 3 | `oeffne` klickt, ohne auf die sichtbare Startliste zu warten (Zeile 1740); seit 5.14.0 nicht wieder | **a** – auf den Zustand warten (≤ 5 s), klare Meldung mit vorigem Schritt | 2 | nein | Hilfsagent (mit APD-161) |
| **APD-181** Wackler `offline-regeln` WebKit | 3 | bekannte Eigenheit der Prüfumgebung; heute 2 Versuche im selben Browser | **a** – 3 Versuche mit Pause; weiße Seite bleibt sofort rot | 3 | nein | selbst |

## Wortlaut zur Freigabe (0 Nr. 29)

**1. Zusammenarbeit 0 Nr. 2 (APD-173)**

- Alt: „… grün heißt ‚wackelt‘, seine Ausgabe bleibt in `tests/out/wackelt-<Name>-<Browser>.txt`; wieder rot heißt **bestätigt rot**; …“
- Neu: „… die Ausgabe des roten Versuchs sichert das Werkzeug sofort in `tests/out/rot-<Name>-<Browser>.txt`; grün heißt ‚wackelt‘, die Ausgabe bleibt dann in `tests/out/wackelt-<Name>-<Browser>.txt`; wieder rot heißt **bestätigt rot**; …“

**2. Zusammenarbeit 2.2, erster Punkt (APD-174)**

- Alt: „… meldet das Werkzeug einen Fehler, steht der Fehler statt der Zahl da.“
- Neu: „… meldet das Werkzeug einen Fehler, steht der Fehler statt der Zahl da; meldet es ‚nicht messbar‘ (die Umgebung schreibt keine Sitzungsdatei), sagt Claude es im Lagebild und übergibt nach dem Thema.“

## Bündelung in Versionen (0 Nr. 8: höchstens 2 Themen je Version)

| Version | Themen | Dateien | Wer | App |
|---|---|---|---|---|
| **V1 (Empfohlen zuerst)** AppDesign 5.16.0 | APD-173 + APD-181 – Wackler-Werkzeug | `tests/lauf.mjs`, `tests/lauf-selbsttest.mjs`, `tests/offline.mjs` | Hilfsagent (3 Dateien, rund 50 min > 30 min, 0 Nr. 30) | Reiselogbuch 3.73.0 auf Fassung 5.16.0 (sonst wirkt es dort nicht; Rückfrage R-10.3 = diese Bau-Frage) |
| V2 | APD-174 + APD-171 – Lagebild und Messung | `werkzeug/messung.mjs`, `werkzeug/lagebild.mjs`, `tests/messung.mjs`, `tests/lagebild.mjs` | Hilfsagent (4 Dateien) | keine (Werkzeuge liegen nicht in der Fassung) |
| V3 | APD-175 + APD-165 – Backlog und Veröffentlichen | `werkzeug/backlog.mjs`, `tests/doku.mjs`, `werkzeug/veroeffentlichen.mjs`, `…-selbsttest.mjs` | Hilfsagent (4 Dateien, rund 50 min) | Reiselogbuch heben, weil `tests/doku.mjs` in der Fassung liegt |
| V4 | APD-176 + APD-161 – Prüfungen zu Bewegung und Feldern | `tests/ablauf.mjs`, `ReiseLogBuch/tests/ablauf-feld-rollen.mjs` | Hilfsagent (rund 70 min) | Reiselogbuch 3.7x.0 |
| später | APD-166 – mit dem nächsten Vorlage-Thema (keine eigene Version für eine Kleinigkeit) | `vorlage/index.html`, `tests/pruefseite.mjs` | selbst | – |

**Grund für V1 zuerst:** APD-173 a sichert ab sofort die Ausgabe **jedes** Wacklers – damit lassen sich APD-176 und APD-181 (und jeder künftige) belegt beheben statt geraten (0 Nr. 27). Prüflauf je Version **voll** (AppDesign geändert, Stufe Text nicht möglich), zuletzt 121:52 min (5.15.0). Gebaut wird in der **nächsten Sitzung** (diese ist die letzte der Kette und nahe der Arbeitsgrenze).

**Vorprüfungen vor `los` (0 Nr. 21):** a) voll – neue Prüfungen rot gegen den veröffentlichten Stand, danach die betroffenen (`lauf-selbsttest`, `offline-regeln`) in Chromium und WebKit, Gegenproben – rund 20 min (Empfohlen: Qualität zuerst); b) knapp – nur rot gegen den veröffentlichten Stand in einem Browser – rund 5 min; c) keine.

## Fragen im Fenster

1. Alle neun Empfehlungen (je Möglichkeit a) übernehmen?
2. Wortlaut 0 Nr. 2 (APD-173) und 2.2 (APD-174) freigeben?
3. Soll die nächste Sitzung AppDesign 5.16.0 mit APD-173 und APD-181 erstellen (Reiselogbuch 3.73.0 auf Fassung 5.16.0, Hilfsagent, Prüflauf voll)?
4. Welche Vorprüfungen vor `los`?

Backlog-Erinnerung: Nächste Version AppDesign: 0 Punkte bereit · Offen im Backlog (Klärung): APD-135, APD-136, APD-142, APD-147, APD-149 (Prio 1), APD-139, APD-141, APD-155, APD-161, APD-173, APD-174, APD-175 (Prio 2), APD-70, APD-156, APD-165, APD-166, APD-171, APD-176, APD-181 (Prio 3); Reiselogbuch: RLB-134, RLB-135, RLB-6.
