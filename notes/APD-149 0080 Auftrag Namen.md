# Auftrag: Schritt 1.6, Namen von Ordnern und Dokumenten

**Stand 31.12.2026** · Sitzung AppDesign 0080 · ein Hilfsagent, allein im Arbeitsordner

Zuerst lesen: `arbeit/APD-149 0078 Auftrag Hilfsagenten.md` (gilt ganz, mit den Änderungen unten), `UEBERGABE.md` nur Abschnitt 3 und 5, `arbeit/umbau/Umsetzungsplan.md` nur Schritt 1.6 mit den zwei Tabellen, `ZUORDNUNG.md`.

## Was geschieht

Ordner und Dokumente bekommen die Namen aus den zwei Tabellen im Plan, mit einem Skript und samt allen Verweisen. Freigegeben ist **nur dieser Austausch der Namen** (Tabelle in `arbeit/APD-149 0078 Nacht 25.12.2026.md`), sonst kein Wort. Der Ordner `fassung` behält seinen Namen.

**Abweichend vom gemeinsamen Auftrag:** Du darfst die Namen auch in den Regeltexten austauschen (Designrichtlinie, Zusammenarbeit, `CLAUDE.md`, `README.md`), und nur die Namen. ‚Designrichtlinie‘ wird ‚Designmodell‘ nur dort, wo es der Name dieses Dokuments ist. `README - Designrichtlinie Reiselogbuch.md` und das Wort für eine Richtlinie einer App bleiben. Passt die Grammatik danach nicht (‚die Designrichtlinie‘ → ‚das Designmodell‘), ändere nur Artikel und Endung und führ die Stelle in der Liste eigens auf.

## Unverändert bleiben

- `fassung/`, `v4/`, `v5/`, der Code in `v6/` (Zeichen für Zeichen 5.26.0, auch die Kommentare). Steckbriefe, `test.mjs` und `handle.mjs` in `v6/` sind lebende Dateien und ziehen mit.
- Das Repo ReiseLogBuch: nichts ändern, nur lesen.
- Geschichte: Einträge in CHANGELOG, Versionsgeschichten und ‚Erledigt‘, die einen damaligen Stand beschreiben. Verweise auf eine Datei, die umzieht, müssen trotzdem auffindbar sein: über die Tabelle alt → neu in `ZUORDNUNG.md`. Leg die Grenze zwischen lebend und Geschichte als Liste im Skript fest und begründe sie in der Stand-Datei.

## Reihenfolge

1. **Bestandsaufnahme vor der ersten Änderung:** `bestand.mjs --check`, `assemble.mjs`, `sentences.mjs`, `catalog-pages.mjs --check`, `architektur.mjs --check` und alle Prüfungen ohne Browser laufen lassen, damit du weißt, was schon vorher rot ist. Ergebnis in die Stand-Datei.
2. **Klären, bevor umbenannt wird:** Was finden `los`, `probe` und die Prüfungen des Reiselogbuchs nach dem Umbenennen? Es liest Messungen und Katalog noch unter alten Namen, teils aus seiner festen Fassung, teils aus dem Arbeitsordner. Schreib je Fundstelle auf, was bricht. Lösungen nur in AppDesign (zum Beispiel ein Verweis in der Probe-Kopie), nie im Reiselogbuch, und keine Prüfung lockern.
3. **Alte Adresse des Katalogs:** GitHub Pages liefert `katalog/` weiter aus, sie leitet auf `catalog/` um und behält Suchteil und Sprungziel der Adresse. Prüfen, auch für die Unterseiten und `entwurf/`.
4. **Skript** `rename-paths.mjs` (nach dem Umzug in `tools/`): zeigt erst nur an, was sich ändert, und schreibt mit einem Schalter. Ordner mit `git mv`. `werkzeug` und `arbeit` sind auch gewöhnliche Wörter: nur Pfade und Namen ersetzen, nie das Wort im Satz. Auch zusammengesetzte Pfade im Code finden (`join('arbeit', …)`, Muster in `.gitignore`, `.claude/`, JSON).
5. **Prüfung dazu:** kein alter Name in lebenden Dateien, jeder Verweis auf eine Datei des Repos führt zu einer vorhandenen Datei. Mit Gegenproben, die rot werden.
6. **Nachweise ziehen mit:** Bestandsliste, Satzliste, Verteilung, `ZUORDNUNG.md`. Kein Eintrag der Bestandsliste verschwindet, die Zahl vorher und nachher nennst du.
7. **Liste für den Nutzer:** `notes/APD-149 0080 Geänderte Stellen in den Regeltexten.md`, aus dem Unterschied erzeugt, nicht von Hand: je Datei jede geänderte Stelle mit Zeile, alt und neu, Grammatik-Stellen eigens gekennzeichnet.
8. **Nachlauf:** alles aus Punkt 1 noch einmal, dazu die Dokumentprüfung nach `UEBERGABE.md` Abschnitt 5, die Katalogprüfung und je Browser die Bean-Prüfungen von `decimal`, `segmentedcontrol` und `alert`. Vergleich mit Punkt 1. Nicht: PDF bauen, voller Lauf aller Beans, `veroeffentlichen-selbsttest.mjs`. Das macht danach die Hauptsitzung.

Die Umbenennung selbst kommt in einem eigenen Commit, damit sie sich im Ganzen zurücknehmen lässt. Hochladen nur mit `secrets.mjs --push origin bau-0063-nacht`, statt mit `git push`.

Playwright liegt in `/home/user/ReiseLogBuch/tests/`, die Verweise für Chromium sind gesetzt. Stand-Datei: `APD-149 0080 Stand 1.6.md`, zuerst in `arbeit/`, danach in `notes/`.
