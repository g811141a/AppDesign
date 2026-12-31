# APD-136 Vorlage und Bean-Katalog aus Beans – Testfall-Liste (Sitzung AppDesign 0060)

**Stand 22.12.2026** · Auftrag des Nutzers vom 22.12.2026 (‚Nicht nur aufnehmen sondern gleich umbauen‘). Umfang nach `arbeit/APD-136 0059 Entscheidungsvorlage.md`, Abschnitt 4, Zeile ‚jetzt‘. Gebaut wird nur auf dem Zweig `vorarbeit-prio1`, veröffentlicht nichts.

**Ziel:** Vorlage und Bean-Katalog nutzen für Menüs, Fenster, Sprechblasen, Meldungen und Teilen nur noch die Beans `commands` und `presentation`. Aussehen und Bedienung bleiben gleich.

**Eine gewollte Änderung:** In der Kopfzeile wirkt bei offenem Menü der Tipp auf die andere Schaltfläche sofort (Durchlass, R-1.4), wie im Reiselogbuch seit 3.72.0. Das bringt `commands.toolbar` mit.

**Unverändert:** `v5/ui.js`, `v5/design.css`, `fassung/`, Markup von Kopfzeile und Seitenleiste außer den Schaltflächen, die `commands.toolbar` zeichnet.

## Testfälle (automatisch)

Geräte: iPad quer und hoch, iPhone hoch und quer, soweit die vorhandene Prüfung sie schon abdeckt. Browser: Chromium und WebKit.

| Nr. | Prüfung | Handlung | Erwartet |
|---|---|---|---|
| APD-136/Y-1 | `schnittstelle` (neu, ersetzt den Entwurf APD-142/T-40) | `vorlage/index.html` lesen | kein `openMenu`, `openDialog`, `confirmPop`, `choosePop`, `inform`, `dlgDirty` und kein `sourcehighlight.sourceItem`. **Muss vor dem Umbau rot sein** |
| APD-136/Y-2 | `schnittstelle` (neu) | `katalog/index.html` und jede Katalogdatei lesen | dieselben Namen fehlen; Ausnahme nur, was eine Datei absichtlich vorführt, mit Datei und Name in der Prüfung genannt. **Muss vor dem Umbau rot sein** |
| APD-136/Y-3 | `pruefseite`, Teil Menüs (vorhanden, APD-142/T-38) | Mehr der Kopfzeile und der Liste, mit Untermenü, AX1 | kippt, bleibt hervorgehoben, wächst aus der Schaltfläche, jetzt aus `commands.toolbar` |
| APD-136/Y-4 | `pruefseite` (vorhanden, APD-142/T-39) | Kontextmenü einer Kachel, ‚Eintrag löschen‘ aus Menü und Kachel | Sprechblase an der richtigen Stelle, Quelle getönt, ‚Abbrechen‘ ändert nichts |
| APD-136/Y-5 | `pruefseite` (vorhanden) | Fenster ‚Eintrag bearbeiten‘ und ‚Unterpunkt‘: ändern, x, Häkchen, Pflichtfeld leer, drehen | Häkchen wird blau, x fragt nur mit Änderungen, Fehler steht unter dem Feld, Eingabe bleibt beim Drehen |
| APD-136/Y-6 | `pruefseite` (vorhanden) | HTML teilen, Backup erstellen und laden | Teilen bleibt getönt, danach die Meldung mit dem Dateinamen und der Erinnerung |
| APD-136/Y-7 | `katalog` (neu) | Seitenleiste des Katalogs rollen, Bean wählen, iPad drehen | die Liste steht, wo sie stand (`scrollanchor`), die gewählte Bean ist ganz im Bild. **Muss vor dem Umbau rot sein**, sonst steht hier der Grund |
| APD-136/Y-8 | `katalog` (vorhanden, ergänzt) | Mehr-Menü des Katalogs und die Vorführungen der 5 Katalogdateien | Menüs, Sprechblase und Meldung gehen auf und zu, Quelle getönt, Protokoll wie bisher |

**Gegenproben**

| Nr. | Eingriff | Muss rot werden |
|---|---|---|
| APD-136/Y-9 | ein alter Weg kommt in die Vorlage bzw. in eine Katalogdatei zurück | APD-136/Y-1 bzw. Y-2 |
| APD-136/Y-10 | in `commands.toolbar` fehlt das Hervorheben | APD-136/Y-3 |
| APD-136/Y-11 | vorhandene Gegenproben `--gegenprobe katalog` und `--gegenprobe pruefseite` | wie heute |

**Ablauf:** erst Y-1, Y-2 und Y-7 rot gegen den Stand vor dem Umbau, dann umbauen, dann `bean-katalog`, `bausteine-pruefseite` (alle Teile) und `schnittstelle-regeln` in Chromium und WebKit, zuletzt die Gegenproben. Die Prüfseite läuft gegen eine Kopie, in der die Vorlage des Arbeitsstands liegt.

**Testfälle (User)** kommen mit der Veröffentlichung: Der Nutzer benutzt die Vorlage nicht, im Bean-Katalog genügt ein Fall (Mehr-Menü und Liste).
