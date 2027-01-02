# Sperre geprüft, Fragen vor Etappe 1

**Stand 25.12.2026** · Sitzung AppDesign 0078 · nichts gebaut, nichts veröffentlicht

## 1. Lagebild

- **Veröffentlicht:** AppDesign 5.27.0, Reiselogbuch 3.83.0 (lädt AppDesign 5.26.0). Keine Version vorbereitet.
- **Kein Usertest offen.** Das Werkzeug meldet noch P-147, P-148, P-154, P-155 und P-158. Die ersten vier sind geprüft und stehen nur noch im falschen Abschnitt des Backlogs. P-158 ist ‚alles ok‘ und wird mit der nächsten Version des Reiselogbuchs eingetragen.
- **Sitzung:** Opus 5.6, Aufwand hoch, kein Rückfall auf ein anderes Modell. Dritte Sitzung der Kette, möglich sind 8.

## 2. Ergebnis: Sperre und Bremse gelten

| Geprüft | Ergebnis |
|---|---|
| Schalter gegen das Zusammenfassen | steht im Repo **und** in den Einstellungen der Umgebung. Dein Setup-Skript hat also gewirkt |
| Bremse lehnt ab | ja, mit künstlicher Grenze von 20.000 nur für das Werkzeug `Glob` |
| Dasselbe mit angehängtem ReiseLogBuch (Schreibrecht) | ja, lehnt weiter ab |
| Bremse aus der Umgebung läuft wirklich | ja, vor jedem Werkzeug starten beide, die aus dem Repo und die aus der Umgebung |
| Zusammenfassen im Leerlauf (eine zweite Art, die Claude Code kennt) | laut Anleitung mit demselben Schalter aus |

Der Prüf-Hook ist wieder gelöscht.

**Zwei Dinge sind nicht belegt:**
- `get_session` nennt den Zustand des Zusammenfassens in dieser Sitzung bisher nicht. Das kam auch früher vor. Ich sehe später noch einmal nach.
- Ein Neustart mit zwei Repos. Danach zählen laut Anleitung nur noch die Einstellungen der Umgebung, und die sind da. Erzwingen kann ich ihn nicht.

## 3. Weitere Wege, damit kein Kontext verloren geht

**a) Zweite Sicherung `PreCompact` – mein Vorschlag, noch nicht erprobt.** Claude Code fragt vor jedem Zusammenfassen einen Hook, und der darf es verbieten. Fehlt der Schalter einmal, etwa nach einer Änderung der Umgebung, bliebe das Zusammenfassen trotzdem aus.
Die Probe braucht eine eigene Sitzung mit kleinem Fenster, in der nur dieser Hook schützt. Sie läuft auf einem eigenen Zweig und veröffentlicht nichts. Wirkt er, bekommst du den Wortlaut für das Zusammenarbeitsmodell.

**b) Große Ausgaben begrenzen – lohnt sich nach dieser Sitzung nicht.** Die neun größten Ausgaben waren Regeln, Plan, Code und die Anleitung von Claude Code, die ich lesen musste. Die größte andere hatte rund 6.900 Zeichen. Befehle sind schon auf 30.000 Zeichen begrenzt.

**c) Was eine Sitzung am Anfang kostet:** 77.869 Token vor dem ersten Schritt, 147.486 nach dem Lesen von Übergabe, Regeln und Plan. Bis zur Arbeitsgrenze von 500.000 bleiben rund 350.000 für die Arbeit.

## 4. Sicherung des Projekts

- **Bei Ja** entsteht je Repo eine Datei mit allen Dateien, Zweigen und der ganzen Geschichte: AppDesign, ReiseLogBuch und ReiseLogBuch-Import. Ich stelle jedes Repo daraus probeweise wieder her. Du legst die Dateien bei dir ab, z. B. in iCloud Drive.
- **`Kompendien`** ist nicht dabei, das hole ich nur, wenn du es ausdrücklich willst.
- **Empfehlung: Ja.** Im Plan ist noch keine Sicherung eingetragen, und Etappe 1 benennt am Ende fast alle Ordner um.

## 5. Etappe 1 ‚Ordnen‘

Der Code von AppDesign kommt je Bean in einen eigenen Ordner, dazu Steckbriefe, Prüfumgebung, Safari-Modell, Quellen und neue Namen. **Am Verhalten ändert sich nichts,** das Reiselogbuch bleibt unberührt. Einen Usertest gibt es nicht.

- **Dein Ja gilt für die ganze Etappe.** Veröffentlicht wird nur mit eigenem Ja.
- **Trotzdem frage ich dich** nach dem Wortlaut der geänderten Regeln und danach, ob Oxlint bleibt.
- **Wer baut:** Schritt 1.1 mache ich selbst. Große Teile wie die Steckbriefe gebe ich an Hilfsagenten (Zusammenarbeitsmodell 0 Nr. 30).

## 6. Später zu klären

Der Selbsttest des Veröffentlichungs-Skripts war in 0077 an acht Stellen rot. Mein Lauf heute war nach 110 Sekunden noch nicht fertig, das Ergebnis habe ich also nicht bestätigt. Die Ursache ist offen. Für Etappe 1 stört das nicht, vor der nächsten Veröffentlichung muss es weg. Ich untersuche es und frage dich dann nach dem Eintrag ins Backlog.

---

Nächste Version: 0 Punkte bereit · Offen im Backlog: APD-149, APD-136, APD-142, APD-147, APD-202 (Priorität 1), APD-204 (2)
