# Auftrag Schritt 2.1: Versuch mit der Typprüfung

**Stand 31.12.2026** · Sitzung AppDesign 0081 · dazu gilt der gemeinsame Auftrag (`notes/APD-149 0081 Auftrag Hilfsagenten.md`), zuerst lesen

Der Nutzer entscheidet danach, ob alle Beans Typen bekommen (Zentralkern-Architektur 22.3, Nucleus/E-50). Dafür braucht er gemessenen Aufwand und Nutzen, keine Meinung. ‚Bringt nichts‘ ist ein gutes Ergebnis, wenn es belegt ist.

**Lesen:** Zentralkern-Architektur 15.5, 15.11, 22.3 · `v6/beans/decimal/` · `notes/APD-149 0081 Anleitung Umbau.md`

**Nur ein Versuch:** Im Repo entsteht nur `notes/APD-149 0081 Versuch Typprüfung.md`. `v6/`, `tests/` und `tools/` bleiben unverändert, gearbeitet wird mit einer Kopie im Notizordner. TypeScript in fester Version in einen Ordner außerhalb der Repos (`tsc --noEmit --allowJs --checkJs`). Es läuft kein anderer Agent.

## Versuch

1. **`decimal` mit Typen als Kommentar (JSDoc),** dazu das wenige, was sie aus der Grundlage und aus `field` benutzt. Der Code der Bean liegt in Stücken in einer gemeinsamen Funktion: Wie sieht der Prüfer die Namen der anderen Teile? Zeig den einfachsten Weg, der ohne Änderung am ausgelieferten Code geht. Einmal normal, einmal mit `strict`.
2. **Typen aus dem Steckbrief:** Lassen sich die Einstellungen, Ereignisse und Methoden aus `bean.json` erzeugen, statt sie doppelt zu schreiben? Das wäre auch für Apps nützlich, die falsche Einstellungen übergeben.
3. **Nutzen messen:**
   - Welche echten Fehler findet er im heutigen Code, ohne Typen und mit? Lauf auch einmal über das ganze zusammengesetzte `v6/`, ohne Typen, und sortiere die Meldungen: echter Fehler, unschön, Fehlalarm. Stichprobe genügt bei vielen, nenn ihre Größe.
   - Bau mindestens 15 typische Fehler ein (vertauschte Parameter, Text statt Zahl, `null` vergessen, falscher Name einer Eigenschaft, falsche Einstellung in einer App, vergessenes `return` …). Tabelle: Wer findet ihn? Typprüfung, `tools/layers.mjs`, Bean-Prüfung. Wichtig sind die, die **nur** die Typprüfung findet.
   - Sieh in `CHANGELOG.md` die Fehler der letzten 15 Versionen durch: Wie viele hätte sie gefunden?
4. **Aufwand messen:** Zeilen und Bytes an Kommentaren, Zeit für `decimal`, Laufzeit des Prüfers, Fehlalarme. Hochrechnung auf alle 39 Beans, mit zwei weiteren kurz angesehenen Beans verschiedener Art belegt, z. B. `segmentedcontrol` und `scrollview`.
5. **Empfehlung:** ja für alle, nur für die Schnittstellen (z. B. aus den Steckbriefen erzeugt), oder nein. Mit Wirkung auf Qualität, Token und Zeit, in dieser Reihenfolge.

## Fertig, wenn

- `notes/APD-149 0081 Versuch Typprüfung.md` steht, höchstens drei Seiten, vorn Empfehlung und Tabelle mit den wichtigsten Zahlen, hinten so viel, dass es jemand wiederholen kann
- Eine Stand-Datei nur, falls du unterbrochen wirst (kam nicht vor, Ergebnis: `notes/APD-149 0081 Ergebnis Typprüfung.md`)
