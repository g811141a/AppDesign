# Bericht – AppDesign 5.3.0

**Stand 05.12.2026** · Sitzung AppDesign 0021

AppDesign 5.3.0 ist veröffentlicht: `main` Commit `b0e2ed9`, der Pages-Lauf meldet ‚success‘ (78 s), und `v5/ui.js` enthält `AD_VERSION = '5.3.0'`. Der Probe-Prüflauf lief voll in einer Kopie des Reiselogbuchs mit Fassung 5.3.0: **alle 200 Läufe grün in 94:59**, davon 1 Wackler. Das Reiselogbuch bleibt auf 3.61.0 mit Fassung 5.2.0. Sein Repo ist unverändert, und die Kopie ist gelöscht. APD-163 hat sich gleich im echten Lauf bewährt: Die Ausgabe des Wacklers wurde gesichert.

## Änderungen

- **APD-164 – `vorbereiten --app name=X.Y.Z --fassung A.B.C`** (`werkzeug/veroeffentlichen.mjs`):
  - hebt eine App auf eine schon veröffentlichte Fassung, ohne `--ad`.
  - Bricht ohne jede Änderung ab, wenn `--ad` und `--fassung` zusammen kommen, A.B.C keine Version ist, nicht auf `origin/main` liegt oder nicht neuer ist als die bisherige Fassung.
  - Der Hinweis auf eine ältere Fassung nennt jetzt beide Wege.
- **APD-163 – Wackler-Ausgaben des Probe-Prüflaufs retten:** Die neue Funktion `keepWobblyOutput` kopiert `tests/out/wackelt-*.txt` aus der Kopie ins App-Repo, bevor die Kopie gelöscht wird, auch bei Rot. Die Zusammenfassung bzw. die Abbruchmeldung nennt die Dateien.
- **Selbsttest** `werkzeug/veroeffentlichen-selbsttest.mjs`:
  - APD-164/V-1 bis V-6 und APD-163/W-1 bis W-4; beide Gegenproben werden rot.
  - Grün mit 78 Fällen in 207 s, vorher 68 Fälle in 217 s (Bericht des Hilfsagenten). Im Lauf von `los` war er wieder ganz grün.
- **AppDesign-`CLAUDE.md` 2.17.0:** der freigegebene Wortlaut zu `--fassung`.
- **Texte:** CHANGELOG 5.3.0, Backlog (APD-164 und APD-163 stehen jetzt unter ‚Erledigt‘) und die Versionsgeschichten.
- AD-Bean: keine, weil nur das Werkzeug geändert wurde. Nichts ist zu sehen, darum gibt es kein Apple-Review.

## Was schiefging

- **Erster `los`:** Er war nach 1 s im Vorlauf rot, weil `doku-regeln` anschlug. Im CHANGELOG 5.3.0 standen in Folgezeilen Nummern wie `V-2` ohne `APD-164/` (APD-78/S-1). Das war mein Fehler beim Schreiben, nicht ein Fehler der Prüfung: Sie hat ihn gefunden, bevor etwas veröffentlicht wurde. Behoben in `28e45dd`; der zweite Lauf war grün.

## Wackler

- **`ablauf-markierung-menues` · WebKit:** rot unter Last, allein grün. Das ist dasselbe Bild wie bei APD-157.
- **Gemessen:** Mehr-Menü der Seitenleiste 268,1 statt 340 px breit, Einträge 36,3 statt 46 px hoch, iPad hoch hell.
- **Gesichert:** Die Ausgabe liegt jetzt in `arbeit/APD-157 0021 Wackler-Ausgabe.txt`. Bei APD-157 im Backlog ist sie vermerkt.

## Auffälliges des Hilfsagenten (nicht geändert)

1. `vorbereiten --fassung` liest die Versionen der Richtlinien aus dem lokalen `fassung/A.B.C/`. Fehlt der Ordner dort (Zweig hinter `origin/main`), nimmt es still den Arbeitsstand.
2. `--fassung` ohne `--app` meldet ‚Nichts zu tun: --ad X.Y.Z und/oder --app name=X.Y.Z‘ – ohne `--fassung` zu nennen.
3. Direkt nach `vorbereiten --ad X` nennt der Hinweis ‚--fassung X (schon veröffentlicht)‘, obwohl X dann noch nicht online ist.

**Vorschlag:** alle drei als ein Thema **APD-165 ‚Feinschliff `vorbereiten --fassung`‘**, allgemein (Werkzeug), Priorität 3 (Empfehlung). Es sind nur Meldungen und ein Randfall, im Alltag stört nichts.

## Usertests

- **Keine offenen Usertests.** Zu 5.3.0 gibt es keinen, weil sich keine App ändert.

## Backlog

- **Nächste Version:** keine Punkte bereit.
- **Offen im Backlog:**
  - Prio 1: APD-135, APD-136, APD-148, APD-149
  - Prio 2: APD-139, APD-141, APD-142, APD-147, APD-150, APD-155, APD-157, APD-161
  - Prio 3: APD-70, APD-156
  - Reiselogbuch: RLB-6

## Kontext

- Der Kontext liegt bei rund 175.000 Token. Das Thema 5.3.0 ist abgeschlossen; darum schlage ich die Übergabe vor (0 Nr. 13). Die nächste Sitzung ist **AppDesign 0022**.
