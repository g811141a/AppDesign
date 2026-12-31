# Schritt 0.6: Sperre gegen das automatische Zusammenfassen

**Stand 25.12.2026** · Sitzung AppDesign 0077 · entschieden: **Möglichkeit a** (Nutzer 25.12.2026, im Fenster), noch nichts gebaut

## Zuerst: Plan freigegeben

- Der Umsetzungsplan ist als **1.0.0** freigegeben und eingetragen.
- Das Repo der Packliste heißt **`PackListe`**, das steht jetzt in Schritt 3.5. Unter deinen Repos sehe ich es noch nicht. Angelegt wird es erst in Schritt 3.5 und nur mit deinem Ja. Die App selbst heißt weiter ‚Packliste‘, so wie beim Reiselogbuch.

## Worum es geht

In langen Sitzungen kürzt Claude Code das Gespräch irgendwann von selbst, und dabei gehen Einzelheiten verloren. Sitzung 0063 ist das 22-mal passiert. In Etappe 1 beginnen die langen Arbeiten, darum soll die Sperre vorher stehen.

## Was ich heute neu gefunden habe

Beim Nachlesen in der Anleitung von Claude Code:

1. **Es gibt einen fertigen Schalter.** `autoCompactEnabled: false` in der Datei `.claude/settings.json` im Repo schaltet das automatische Kürzen ab. Im Plan steht bisher ein eigenes Werkzeug dafür. Für das Abschalten brauchen wir es nicht.
2. **Gekürzt wird vielleicht früher, als wir annehmen.** Für Modelle wie dieses nennt die Anleitung rund **367.000 Token** als Vorgabe, in manchen Fällen später. Unser Werkzeug rechnet mit einem Fenster von 1.000.000 und warnt erst ab 500.000. Die Sitzungen 0075 und 0076 kamen laut Übergabe auf rund 440.000 und 430.000, ohne gekürzt zu werden. Sicher ist das für andere Sitzungen aber nicht.

**Bis das geklärt ist,** übergebe ich vorsichtshalber schon vor 330.000 Token. In dieser Sitzung ist bisher nichts gekürzt worden.

## Möglichkeiten

| | Was | Vorteil | Nachteil |
|---|---|---|---|
| **a (Empfohlen)** | Schalter **und** eine kleine Bremse: Ab der Arbeitsgrenze lässt sie nur noch Sichern und Übergeben zu | Gekürzt wird nie, und eine Sitzung läuft auch nicht bis zum Anschlag | ein kleines eigenes Werkzeug mit Selbsttest |
| **b** | nur der Schalter | eine Zeile, nichts zu pflegen | Übersieht Claude die Arbeitsgrenze, stoppt die Sitzung am Ende mit einem Fehler |
| **c** | wie bisher im Plan: eigenes Werkzeug sperrt das Kürzen und bremst | ein Werkzeug für beides | mehr eigener Code für etwas, das es fertig gibt |

## So wird es erprobt

Zwei kurze Probe-Sitzungen mit einem absichtlich kleinen Fenster von 100.000 Token, jede auf einem eigenen Probe-Zweig:

1. **Ohne Sperre:** Hier muss gekürzt werden. Sonst beweist die Probe nichts.
2. **Mit Sperre:** Hier darf nicht gekürzt werden, und ab der Grenze geht nur noch Sichern und Übergeben. Das prüfe ich auch mit einem Hilfsagenten, denn ob der Schalter dort gilt, sagt die Anleitung nicht ausdrücklich.

Beide Sitzungen ändern nichts an AppDesign und veröffentlichen nichts. Danach bekommst du das Ergebnis und den Wortlaut für die Regel im Zusammenarbeitsmodell (0 Nr. 13).

## Was dein Ja bedeutet

Ich baue die gewählte Möglichkeit auf dem Arbeitszweig und starte die zwei Probe-Sitzungen. Danach frage ich dich nach der Sicherung des Projekts und dann, ob Etappe 1 beginnt.

**Quellen:** Anleitung von Claude Code, gelesen am 25.12.2026: `code.claude.com/docs/en/settings-reference` (`autoCompactEnabled`), `code.claude.com/docs/en/model-config` (Schwellen), `code.claude.com/docs/en/hooks` (`PreCompact`).

---

Nächste Version: 0 Punkte bereit · Offen im Backlog: APD-149, APD-136, APD-142, APD-147, APD-202 (Priorität 1), APD-204 (2), APD-70, APD-203 (3)
