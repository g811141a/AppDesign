# Bericht zum Abschluss von Etappe 1

**Stand 31.12.2026** · Sitzung AppDesign 0080

**Etappe 1 ist gebaut.** Der Code von AppDesign 5.26.0 liegt in `v6/` je Bean in einem eigenen Ordner, mit Steckbrief, eigener Prüfung und Quellen. Das Verhalten ist unverändert. Veröffentlicht ist nichts, alles liegt auf dem Zweig `bau-0063-nacht`. Dein Reiselogbuch ist unberührt.

## Was ich von dir brauche

1. **Ja oder Nein: Namen in `CLAUDE.md` und `.claude/settings.json` austauschen.** 13 Stellen, nur Namen von Ordnern und Dokumenten. Ohne das zeigt im Projekt die Bremse an der Arbeitsgrenze auf eine umgezogene Datei, und die Dokumentprüfung bleibt rot. In einer Kopie mit diesen Änderungen ist sie grün.
2. **Fünf Entscheidungen** mit Wortlaut: `notes/APD-149 0080 Fragen Abschluss Etappe 1.md`.
3. **Möchtest du jetzt eine Sicherung des ganzen Projekts?** So sieht es der Plan nach jeder Etappe vor.
4. **Etappe 2:** beginnt erst mit deinem Ja. Mein Vorschlag, wer woran arbeitet: `notes/APD-149 0080 Aufteilung Etappe 2.md`.

## Die Schritte

| Schritt | Ergebnis |
|---|---|
| 1.1 Ordner `v6/` | fertig, zusammengesetzt Zeichen für Zeichen gleich wie 5.26.0 |
| 1.2 Steckbriefe | 39 Beans. Es fehlen noch 21 Angaben, 11 davon in Frage 4, 8 entstehen in Etappe 2, zwei Seiten im Netz sind hier nicht zu öffnen |
| 1.3 Prüfumgebung | 38 Beans mit eigener Prüfung, alt gegen neu. `serviceworker` hat keine eigene, ihn prüft `tests/offline.mjs` |
| 1.4 Safari-Modell | fertig, 29 Erfahrungen an einer Stelle |
| 1.5 Quellen | fertig, 185 Quellen und 19 Abweichungen auf eigener Seite im Bean-Katalog |
| 1.6 Namen | umbenannt, bis auf die zwei Dateien oben |

## Prüfungen vom 31.12.2026

| Prüfung | Ergebnis |
|---|---|
| Voller Lauf aller Beans, Chromium und WebKit, iPad und iPhone, hell und dunkel | 149 von 152 Teilen sofort grün. `field` · WebKit · iPad behoben und ganz grün, `presentation` · WebKit · iPad und `textview` · Chromium · iPad wackeln: allein grün |
| Selbsttest des Veröffentlichens | 125 Fälle grün, rund 16 bis 18 min |
| Dokumentprüfung | grün in der Kopie mit den zwei Dateien |
| Bean-Katalog, 14 Teile in beiden Browsern | @KATALOG@ |
| Bestandsliste | 1909 Einträge, 0 gestrichen |
| Satzliste | 4466 Sätze gesichert, keiner fehlt |

**Nicht geprüft:** die Umleitung der alten Katalog-Adresse auf GitHub Pages (nur lokal), alles am Gerät und der Selbsttest von ReiseLogBuch-Import (privates Repo, hier nicht geholt).

## Gefunden und behoben

- **Übernommene grüne Ergebnisse:** Die Prüfumgebung beachtete Änderungen an `v5/` nicht mehr und hätte ein altes Grün übernehmen können. Nur auf dem Arbeitszweig, seit Etappe 1.
- **Selbsttest des Veröffentlichens:** sieben Fälle rot nach dem Umbenennen. Sechsmal passte die nachgebildete Ausgangslage nicht, einmal war ein Ordner eines anderen Repos mit umbenannt.
- **Dokumentprüfung:** Rund 50 Fälle in den neuen Prüfungen nannten ihr Thema nicht. Eine Gegenprobe (APD-78/S-6) wurde nicht mehr rot, weil ihr Beispiel-Thema inzwischen erledigt ist.
- **Wackler `field` · WebKit · iPad,** Schritt ‚Finger auf ⓧ‘: Die Prüfung maß nach fester Zeit, unter Last war die Schaltfläche noch angehoben. Jetzt wartet sie auf das Ende. Zwei Gegenproben bleiben rot.

## Wissen für später

- **Das Reiselogbuch in Betrieb** lädt nur `fassung/5.26.0/` und ist nicht betroffen. Seine erste Version nach dem Umbenennen läuft durch den vollen Prüflauf, weil sich zwei seiner Prüfungen mit ändern.
- **Muss es vorher repariert werden,** geht das nur mit dem Stand von AppDesign vor dem Umbenennen (`e504689`). Der Plan sieht das so vor.
- **`v6/` darf erst auf `main`,** wenn eine Version mit der Korrektur in `tests/version.mjs` veröffentlicht ist und das Reiselogbuch sie lädt.
- **Dauer:** Der volle Lauf aller Beans braucht 177 min Rechenzeit, bei 2 bis 3 Browsern zugleich waren es 76 min, zeitweise neben dem Selbsttest. Um so viel würde `los` länger, wenn alle Beans immer mitlaufen. Empfehlung für Etappe 2: Nach jeder Änderung laufen nur die betroffenen Beans, der volle Lauf am Ende eines Schritts.

## Geänderte Stellen in den Regeltexten

150 Stellen in sechs Dateien, zwei davon mit anderem Artikel. Alt und neu nebeneinander: `notes/APD-149 0080 Geänderte Stellen in den Regeltexten.md`. Die 12 Stellen in `CLAUDE.md` sind darin enthalten, aber noch nicht geschrieben.
