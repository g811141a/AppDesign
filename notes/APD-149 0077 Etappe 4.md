# Umsetzungsplan: Etappe 4 ‚Umstellen‘

**Stand 25.12.2026** · Sitzung AppDesign 0077 · zum Besprechen, noch keine Bau-Frage

## Worum es geht

Das Reiselogbuch zieht auf AppDesign 6 um. **Erst hier sind deine echten Reisedaten berührt,** und erst, nachdem du eine Testversion mit einer Kopie geprüft hast. Danach wird aufgeräumt.

## Die fünf Schritte

| Schritt | Was geschieht | Was du davon hast |
|---|---|---|
| **4.1 Beschreibung** | Das Reiselogbuch besteht nur noch aus Beschreibung, Fachregeln und Texten | Der eigene Code der App wird viel kleiner, neue Wünsche sind schneller umgesetzt |
| **4.2 Daten übernehmen** | Die Reisen wandern in die Datenbank des Browsers, der alte Bestand bleibt als Kopie | Mehr Platz und sicheres Speichern. Adresse und Symbol auf dem Home-Bildschirm bleiben gleich |
| **4.3 Voller Prüflauf** | Beide Browser, alle Ansichten, Textgrößen und Bedienungshilfen | Kein Eintrag der Bestandsliste ist mehr offen |
| **4.4 Usertest** | Du prüfst ‚Reiselogbuch Test‘ mit einer Kopie deiner Reisen | Die echte App wird erst nach deinem Ok umgestellt |
| **4.5 Abschluss** | Designmodell kurz fassen, alte Fassungen umziehen, Plan und Listen ins Archiv | Kurze, aktuelle Regeln, ohne dass ein Satz verloren geht |

## So sind deine Reisen geschützt

1. Alte Backups werden vorwärts und rückwärts geprobt, auch mit einer schon installierten App.
2. Die Testversion hat eine eigene Datenbank und kann die echten Daten nicht ändern.
3. Vor der Umstellung machst du ein Backup.
4. Der alte Bestand bleibt danach als Kopie auf dem Gerät.
5. Das Reiselogbuch kann auf seine alte Fassung zurück. Dieser Weg ist dann schon in Etappe 3 geprobt.

**Mein Rat dazu:** Gleiche iPhone und iPad direkt vor der Umstellung noch einmal ab und stelle beide am selben Tag um. Dann arbeitet kein Gerät länger mit dem alten Stand weiter.

## Was sich sichtbar ändert

- **Nach dem Neuladen** bleibt die App an derselben Stelle.
- **Neu zu wählen:** Form, Farben und Sprache, wie bei der Packliste.
- **Aus Etappe 2:** verständlichere Meldungen beim Abgleichen und Speichern, dazu die Notansicht.

## Was du tun musst

1. **Usertest (4.4):** ein Backup erstellen, in ‚Reiselogbuch Test‘ laden und auf iPhone und iPad einmal durchgehen.
2. **Umstellung:** Ja zum Veröffentlichen, vorher Backup und Abgleich.
3. **Designmodell (4.5):** Alt und Neu je Regel ansehen, in Portionen, und Ja zu jedem Satz, der entfallen soll. Das ist der größte Leseaufwand im ganzen Umbau.
4. **Zweiter Chat:** Ja zum Start, er vergleicht den Sinn von Alt und Neu.
5. **Am Ende:** Antwort, ob du eine Sicherung des Projekts möchtest.

## Danach

Das Konzept beschreibt den tatsächlichen Stand. Die Ausnahme ‚ein Ja je Etappe‘ endet, es gilt wieder ein Ja je Version. Die neun Themen für später, z. B. Fotos ansehen oder lange Listen, bekommen im Backlog wieder deine Priorität.

---

# Der ganze Plan auf einen Blick

| Etappe | Ergebnis | Dein Usertest | Stand |
|---|---|---|---|
| **0 Vorbereiten** | nichts kann verloren gehen | – | offen: Ja zum Plan, Schritt 0.6 |
| **1 Ordnen** | Code je Bean in einem Ordner | – | besprochen, passt |
| **2 Entkoppeln** | Beans unabhängig, Ablauf und Anschlüsse fertig | Gesten im Bean-Katalog | besprochen, passt |
| **3 Beweisen** | Stile, Sprachen, Packliste | Packliste | besprochen, passt |
| **4 Umstellen** | Reiselogbuch auf AppDesign 6 | Reiselogbuch | liegt dir hier vor |

Nach jeder Etappe können wir anhalten oder umplanen. In Schritt 3.5 steht jetzt, dass zuerst das Repo der Packliste angelegt wird, nur mit deinem Ja (Umsetzungsplan 0.4.28).

**Was dein Ja zum Plan bedeutet:** Der Weg gilt, der Plan wird Version 1.0.0. Gebaut wird damit noch nichts. Es folgen die Fragen zu Schritt 0.6 und zur Sicherung, und erst danach die Frage, ob Etappe 1 beginnt.

---

Nächste Version: 0 Punkte bereit · Offen im Backlog: APD-149, APD-136, APD-142, APD-147, APD-202 (Priorität 1), APD-204 (2), APD-70, APD-203 (3)
