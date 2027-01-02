# Bau-Frage – AppDesign 5.0.0 mit Reiselogbuch 3.60.0 (Sitzung AppDesign 0012)

**03.12.2026**

## 1. APD-149/E-1 ist berichtigt

- **Ursache:** Sie lag nicht in `index.html`, sondern in der AD-Bean `recentlydeleted` in `v5/ui.js`, Aktion ‚Endgültig löschen‘.
  - Nach dem Neuaufbau der Liste (Drehen mit offenem Menü) hielt die Bean das alte Element der Kachel.
  - Folgen: Die Sprechblase stand mittig, und nach ‚Abbrechen‘ blieb eine Kachel blau.
  - Das Reiselogbuch hielt beim nächsten Drehen diese blaue Kachel im Bild statt der Kachel des offenen Menüs.
- **Berichtigung:** Die Bean sucht die Kachel über `data-id` neu. Der Fehler steckt auch in 4.71.1 und damit im veröffentlichten Reiselogbuch 3.59.3.
- **Prüfungen:**
  - Vorher war `hig` rot, in Chromium und WebKit.
  - Danach ist der Sammellauf mit `hig` (alle 8 Teile), `ablauf-seitenleiste-drehen`, `ablauf-seitenleiste-kontextmenue`, `ablauf-zuletzt-geloescht` und `ablauf-wischen` grün: 28 von 28 Läufen in 29:54.
  - Die Gegenprobe drehen:springt bleibt rot.
- Im Reiselogbuch heißt die Berichtigung **RLB-131**. `index.html` ist unverändert.

## 2. Texte fertig (committet und gepusht)

- **CHANGELOG AppDesign 5.0.0:** sieben Themen mit je einer Zeile ‚AD-Bean: …‘: APD-145, APD-149, APD-151, APD-152, APD-153, APD-154 und APD-149/E-1.
- **CHANGELOG Reiselogbuch 3.60.0:** drei Themen und RLB-131, dazu die **Testfälle P-130/0 bis P-130/7**.
- **Backlogs:** die 7 Punkte unter ‚Erledigt‘; APD-142 um APD-149/V-3/V-4 ergänzt, APD-147 um V-5/V-6 (Priorität 3 → 2); neu APD-158 (V-1), APD-159 (V-2) und APD-160 (Nacharbeiten, ‚Später‘). Im Reiselogbuch P-130 und RLB-131.
- **Versionsgeschichten:** Designrichtlinie 5.0.0, Zusammenarbeit 3.21.0, `CLAUDE.md` 2.15.0. Im Reiselogbuch nennen README und PROMPT Zusammenarbeit 3.21.0.
- **Prüfungen und Werkzeuge:**
  - Die alten Nummern in den Berichten der Hilfsagenten haben das volle Präfix.
  - `doku-regeln`: alles in Ordnung.
  - `fassung` ist zuletzt gelaufen.
- **Stufe:** `stufe --app reiselogbuch` schlägt **voll** vor. Gründe: AppDesign geändert, Fassungs-Pfad, Prüfdateien. Dauer etwa 90 min.

## 3. Wortlaut zur Freigabe (0 Nr. 29) – Reiselogbuch `PROMPT.md`, Abschnitt iPhone

Seit APD-151 stimmt der Text nicht mehr: Am iPhone gibt es keine Blätter mehr.

**Alt (Zeilen 168–169):**
> - **Fenster als Blatt** (R-4.6): Tageserfassung, Reiselogbuch einstellen, Neues Reiselogbuch, Fazit und Vorschau.
> - **Tageserfassung** als Blatt, Titel kurz ‚Di, 25.08.2026‘ mit ‚Automatisch gespeichert um …‘ (7); Wetter-Symbole nach Abweichung 2.

**Neu:**
> - **Fenster wie am iPad** (R-4.6): Tageserfassung, Reiselogbuch einstellen, Neues Reiselogbuch, Fazit und Vorschau stehen in der Mitte, so hoch wie ihr Inhalt.
> - **Tageserfassung** als Fenster, Titel kurz ‚Di, 25.08.2026‘ mit ‚Automatisch gespeichert um …‘ (7); Wetter-Symbole nach Abweichung 2.

## 4. Priorität der neuen Backlog-Einträge

- **APD-158** (APD-149/V-1, Backlog beim Start nur mit Titelzeilen lesen) und **APD-159** (V-2, kürzere Sitzungen) stehen vorläufig auf Priorität 2.
- Empfehlung: **beide Priorität 1**. Sie sparen in jeder Sitzung Token, und der Kontext dieser Sitzung stand schon beim Lagebild bei rund 150.000.

## 5. Bau-Frage

**Soll ich Version AppDesign 5.0.0 mit Reiselogbuch 3.60.0 erstellen (Prüflauf Stufe voll)?**

Inhalt:
- `v5/` mit Namensraum `AD`
- Beans `presentation` und `commands`
- Fenster am iPhone wie am iPad
- Wiederherstellen behält die Zeitpunkte
- `checkGegenproben`
- Drehprüfung ‚beside‘
- Berichtigung `recentlydeleted` (APD-149/E-1)

AD-Beans: `presentation` und `commands` neu, `createSync` und `recentlydeleted` geändert.

Ablauf nach deinem Ja:
1. Ist der Wortlaut in Abschnitt 3 freigegeben, trage ich ihn vorher ein und committe.
2. Dann starte ich `los --app reiselogbuch` im Hintergrund (etwa 90 min).
3. Danach kommt der Bericht mit P-130.

**Hinweis Kontext:** Der Kontext steht bei rund 279.000. Nach dem Bericht übergebe ich an AppDesign 0013 (0 Nr. 13).

## 6. Entschieden (Nutzer 03.12.2026, Sitzung AppDesign 0012, im Fenster)

- **Bau-Frage:** Ja – AppDesign 5.0.0 mit Reiselogbuch 3.60.0, Prüflauf Stufe voll.
- **Wortlaut `PROMPT.md` (Abschnitt 3):** freigegeben, eingetragen vor `los`.
- **APD-158, APD-159:** Priorität 1.
