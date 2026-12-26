# Zweite Sicherung `PreCompact`: Ergebnis und Wortlaut

**Stand 25.12.2026** · Sitzung AppDesign 0078 · eingebaut auf `bau-0063-nacht`, Wortlaut **freigegeben** (Nutzer 25.12.2026, im Fenster), Zusammenarbeitsmodell 3.35.0

## Ergebnis: Sie wirkt

In der Probe-Sitzung war das Zusammenfassen **absichtlich eingeschaltet**, mit einem kleinen Fenster von 100.000 Token. Nur der Hook hat geschützt.

| | |
|---|---|
| Kontext | stieg von 78.190 auf 172.398 und fiel nie |
| Versuche, automatisch zusammenzufassen | 12, alle vom Hook abgelehnt |
| Zusammengefasst | nein, kein Eintrag in der Sitzungsdatei |
| Arbeit gestört | nein, keine Fehlermeldung |
| Gegenprobe | die Sitzung ohne Sperre in 0077, gleiches Fenster: mehrfach gekürzt |

**Nicht geprüft:** Hilfsagenten und das Verhalten ganz am Ende des echten Fensters von 1.000.000. So weit lässt es die Bremse bei 500.000 nicht kommen.

## Was eingebaut würde

1. Der Hook in `.claude/settings.json` von AppDesign, als kurzer Befehl ohne eigene Datei. So kann er nicht ausfallen, wenn ein Pfad sich ändert.
2. Derselbe Hook im Setup-Skript der Umgebung ‚Standard‘, damit er auch mit mehreren Repos gilt. Diese Änderung bestätigst du zusätzlich in einem eigenen Fenster der App.
3. Eine feste Prüfung in `tests/context-guard.mjs` mit Gegenprobe, und das Lagebild meldet, wenn der Hook fehlt.

Das betrifft nur die Arbeitsumgebung, keine App. Veröffentlicht wird nichts, es liegt auf `bau-0063-nacht`.

## Wortlaut Zusammenarbeitsmodell 0 Nr. 13 (3.35.0)

**1. Sperre**

> **Alt:** **Sperre:** Das automatische Zusammenfassen ist abgeschaltet (`autoCompactEnabled: false`).

> **Neu:** **Sperre:** Das automatische Zusammenfassen ist abgeschaltet (`autoCompactEnabled: false`). Fehlt der Schalter einmal, lehnt der Hook `PreCompact` es ab (bei Hilfsagenten nicht erprobt).

**2. Prüfung**

> **Alt:** Sperre mit `get_session` (`autocompact_state`);

> **Neu:** Sperre mit `lagebild.mjs` (Schalter und Hook), dazu `get_session` (`autocompact_state`), wenn es den Wert nennt;

**Grund für 2:** `get_session` hat den Wert weder hier noch in der Probe-Sitzung genannt. Die Prüfung ginge sonst ins Leere.

Alles andere in Nr. 13 bleibt Wort für Wort, auch die Grenzen.

---

Nächste Version: 0 Punkte bereit · Offen im Backlog: APD-149, APD-136, APD-142, APD-147, APD-202 (Priorität 1), APD-204 (2)
