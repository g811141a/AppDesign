# Einschätzung des Gutachtens von Gemini

**Version 0.1.0** · Stand 25.12.2026 · Sitzung AppDesign 0075 · begutachtet wurde Konzept 0.24.0 · Vorschläge 1 bis 3 **freigegeben** (Nutzer 25.12.2026, im Fenster)

## Kurz

**Deutlich besser als das von Grok.** Gemini hat den Code gelesen und nennt konkrete Stellen. Sein wichtigster Fund stimmt: Unser geplanter Speicher kann Daten verlieren. Seine Abhilfe dafür ist aber riskant, und mehrere Punkte sind überzeichnet. Alles betrifft das Konzept, nicht dein heutiges Reiselogbuch.

Ich habe den Speicher und das Zusammenführen mit unserem Code in Chromium und WebKit (der Technik hinter Safari) ausprobiert.

## Die drei ‚No-Gos‘

| Gemini sagt | Ergebnis der Probe | Urteil |
|---|---|---|
| **1. Speicher:** Zwei Fenster überschreiben einander | bestätigt: Zwei Fenster ändern gleichzeitig verschiedene Felder, eine der beiden Änderungen ist weg | **richtig** |
| Ein großer Eintrag scheitert, obwohl die Datenbank Platz hätte | bestätigt mit 6 Millionen Zeichen | **richtig** |
| Auch in einem Fenster gehen gleichzeitige Änderungen verloren | nein, 50 von 50 gespeichert | falsch |
| Das doppelte Umwandeln bremst | 0,3 ms bei einem Eintrag mit rund 200.000 Zeichen | übertrieben |
| **2. `document.write` beim Start** | nicht nachgestellt; gilt als veraltet, lief in unserer Erprobung aber in beiden Browsern | kein No-Go, aber sein Weg ist einfacher |
| **3. Vergleich beim Zusammenführen** | bestätigt: gleiche Werte in anderer Reihenfolge gelten als Konflikt | **richtig,** aber harmlos: eine unnötige Frage, nur mit Server, kein Datenverlust |

**Von Gemini übersehen, von mir gefunden:** Wird ein Foto gespeichert und gleich danach etwas anderes, ist das Foto zerstört. Der Grund ist die Notiz in `localStorage`, die nur Text aufnehmen kann.

**Geminis Abhilfe wäre gefährlich.** Er will diese Notiz ganz weglassen. Ich habe 25-mal gespeichert und das Fenster sofort geschlossen:

| | ohne Notiz erhalten | mit Notiz erhalten |
|---|---|---|
| Chromium | 23 von 25 | 25 von 25 |
| WebKit | **3 von 25** | **25 von 25** |

Seinen Zusatz, beim Verlassen noch schnell zu speichern, habe ich nicht eigens geprüft. Er schreibt aber in dieselbe Datenbank und hat deshalb vermutlich dasselbe Problem.

## Die Warnungen

| Gemini sagt | Meine Einschätzung |
|---|---|
| Typprüfung zur Pflicht machen | Beide Gutachten raten dazu, und ich halte es weiter für sinnvoll. **Berichtigt 25.12.2026:** Du bist auch dafür, willst aber keine Abhängigkeit. Der Versuch mit `decimal` benutzt den fertigen Prüfer von TypeScript mit drei Grenzen (22.3, Nucleus/E-50), danach entscheidest du |
| Uhren der Geräte sind unzuverlässig | Für Backups stimmt das, es steht als Risiko im Konzept (11.7). Für die Kommerzanwendung ist es weitgehend gelöst: Mit dem gemeinsamen Stand vom Server war das Ergebnis auch bei falscher Uhr richtig |
| Satzliste nach dem Umbau abschalten | Die Liste kommt nach dem Umbau ins Archiv (4.5). Die Regel ‚Kein Satz geht verloren‘ ist deine ausdrückliche Vorgabe und bleibt |
| `node:vm` ist keine sichere Sandbox | Das behauptet das Konzept auch nicht. Es dient nur dazu, verbotene Zugriffe zu finden. Seit 0.26.0 gibt es zusätzlich die Prüfung der Schichten |
| Beans mit gleichem Namen sind riskant | Schon geregelt: Das Werkzeug nennt jede verdrängte Bean (12.4), Entwürfe gelten nur im Katalog |

## Drei Vorschläge

**1. Speicher neu fassen (11.2).** Lesen, Zusammenführen und Schreiben geschehen in einem einzigen Vorgang der Datenbank. Jede Änderung bekommt ihre eigene Notiz. Passt sie nicht in `localStorage`, wird trotzdem gespeichert. Fotos gehen direkt in die Datenbank. Der Entwurf ist erprobt, in beiden Browsern: zwei Fenster 30 von 30, großer Eintrag, Foto und Abbruch in Ordnung.

**2. Stil ohne `document.write` (8.4).** Alle angebotenen Stile stehen in einer Datei, ein Merkmal am Dokument wählt aus. Das Umschalten braucht dann kein Nachladen mehr und kann nicht an einer fehlenden Datei scheitern. Noch nicht erprobt, das gehört dazu.

**3. Vergleich ohne Reihenfolge (11.3).** Gleiche Werte gelten als gleich, egal in welcher Reihenfolge sie stehen.

**Nachteil:** Drei schon erprobte Teile werden noch einmal angefasst und neu geprüft. Bei 2 lädt eine App immer alle angebotenen Stile, das sind je wenige Zeilen. **Alternative:** nur 1, denn nur dort gehen Daten verloren.

**Belege:** Entwurf und Proben liegen in `arbeit/` unter ‚APD-149 0075 Speicher …‘.
