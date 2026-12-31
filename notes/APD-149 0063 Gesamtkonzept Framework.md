# AppDesign als Framework – Gesamtkonzept (Sitzung AppDesign 0063)

**Abgelöst** durch die Zentralkern-Architektur (`README - Zentralkern-Architektur.md`), 24.12.2026.

**Stand 24.12.2026** · Zur Besprechung, nichts gebaut. Fasst die Konzepte Nucleus und ‚Bean einmal prüfen‘ zusammen und geht ihnen vor. Vorbilder mit Fundstellen: `arbeit/APD-149 0063 Java-Vorbilder und Ziele.md`.

## 1. Ziel

Neue Apps entstehen schnell aus fertig geprüften Beans. Fehlende Beans lassen sich jederzeit andocken. Eine native App ist vorerst kein Thema, der Weg dorthin bleibt aber offen (Nutzer 24.12.2026, im Chat).

## 2. Vier Schichten

| Schicht | Inhalt | Kennt den Browser? | Später in nativer Hülle | Später neu in Swift |
|---|---|---|---|---|
| **1. App** (Nucleus) | Name, Daten, Fachregeln, Einstellungen der Beans | nein | bleibt | Datenmodell, Regeln und Prüffälle als Vorlage |
| **2. Ablauf** | verbindet alles: speichern, neu zeichnen, Navigation | nein | bleibt | neu |
| **3. Beans** | Liste, Suche, Fenster, Felder, Ausgabe … | ja | bleiben | neu, mit gleichen Namen und Regeln |
| **4. Anschlüsse** | Speicher, Dateien, Teilen, Netz, Anmeldung | ja, nur hier | je Anschluss eine native Fassung | neu |

Die App steht oben und entscheidet. Der Ablauf ruft sie, nicht umgekehrt. Schicht 1 und 2 sprechen Geräte nur über die Anschlüsse an.

## 3. Andockregel für jede Bean

Eine Bean bringt mit: Name und Zweck · was sie braucht (keine Ringe) · Einstellungen mit Vorgaben · Ereignisse · eigenes, abgeschirmtes Aussehen · eigene Prüfungen und einen Prüf-Griff · eine Seite im Katalog.
Sie meldet sich selbst an. Legt die App eine eigene an, tritt die Vorgabe zurück. Dieselbe Regel gilt für Anschlüsse.

## 4. Prüfen

- **AppDesign** prüft seine Beans und ihr Zusammenspiel selbst. Bei einer Änderung laufen die geänderte Bean und alle, die von ihr abhängen.
- **Fachregeln** einer App laufen ohne Browser, also in Sekunden.
- **Die App** prüft im Browser nur ihre Einstellungen und die wichtigsten Abläufe.

## 5. Nativ mitdenken – fünf Regeln

1. Schicht 1 und 2 enthalten keine Browser-Namen. Das lässt sich automatisch prüfen.
2. Gerätefunktionen gibt es nur über Anschlüsse.
3. Das Datenformat ist beschrieben und hat eine Version, damit jede spätere App es lesen kann.
4. Beans und Eigenschaften heißen wie bei Apple, das ist schon heute Regel.
5. Prüffälle der Fachregeln stehen als Daten da (Eingabe, erwartetes Ergebnis) und sind damit in jeder Sprache nutzbar.

Mehraufwand heute: gering, denn die Regeln 1, 2 und 5 braucht es ohnehin für schnelle Prüfungen.

## 6. So kommt es ins heutige AppDesign

**Heute** stecken alle 34 Beans, der gemeinsame Kern und die Gerätezugriffe in einer Datei `v5/ui.js` (6611 Zeilen), das Aussehen in `v5/design.css`. Gerätezugriffe (Speicher, Teilen, Netz, Drucken …) verteilen sich auf acht Abschnitte.

**Künftig** hat jeder Teil seinen Platz:

```
v5/
  base/                 Grundlage: Symbole, HTML-Hilfen
  flow/                 Schicht 2, der Ablauf
  ports/                Schicht 4, Anschlüsse: storage, share, files, network, print
  beans/
    decimal/            Schicht 3, je Bean ein Ordner
      bean.json         Steckbrief: Zweck, braucht, Einstellungen, Ereignisse
      bean.js           Code
      bean.css          eigenes Aussehen
      test.mjs          eigene Prüfungen und Prüf-Griff
      catalog.js        Seite im Bean-Katalog
  ui.js  design.css  schnittstelle.json      ← setzt das Werkzeug aus den Teilen zusammen
```

Schicht 1 liegt nicht in AppDesign, sondern in jeder App: `app.js` (Beschreibung) und `rules.js` (Fachregeln).

**Für die Apps ändert sich beim Einbinden nichts:** Sie laden weiter ein `ui.js` und ein `design.css` aus ihrer festen Fassung und nutzen `AD.<Name>`. Eine neue Bean anzudocken heißt: Ordner anlegen, das Werkzeug nimmt sie auf.

**Wohin die heutigen Teile gehen:**

| Heute | Künftig |
|---|---|
| 34 AD-Beans | `beans/`, je ein Ordner |
| Symbole, Hilfen | `base/` |
| `application`, Verdrahtung aus Vorlage und Reiselogbuch | `flow/` |
| `storage`, Teilen und Dateien in `backup`, Drucken in `quicklook`, Netz in `pathmonitor`, Zwischenablage in `field` | der Gerätezugriff nach `ports/`, die Bean bleibt |
| Menüs, Dialoge, Fensterlage, Tastatur, iPhone-Teil | in `presentation` oder als eigene Beans |
| `createSync` (Abgleich) | Rechnen ohne Browser nach `flow/`, der Bericht wird eine Bean |

## 7. Umbau in Schritten

| Schritt | Was in AppDesign geschieht | Wirkung auf Apps |
|---|---|---|
| **1. Aufteilen** | `ui.js` und `design.css` in Ordner zerlegen, das Werkzeug setzt sie wieder zusammen. Das Ergebnis muss gleich sein wie vorher | keine |
| **2. Steckbriefe** | jede Bean nennt, was sie braucht. Eine Prüfung vergleicht das mit dem Code und verbietet neue Ringe | keine |
| **3. Probe am Dezimalfeld** | nach der neuen Andockregel gebaut, mit eigenem Aussehen, Prüf-Griff und Versuch als Web Component | keine sichtbare |
| **4. Anschlüsse** | Gerätezugriffe an einer Stelle sammeln | keine sichtbare |
| **5. Ablauf** | `application` um die App-Beschreibung erweitern, zuerst die Vorlage umstellen | alter Weg geht weiter |
| **6. Packliste** | zweite App auf der neuen Grundlage | neue App |
| **7. Prüfauswahl** | das Werkzeug wählt die Prüfungen nach den Steckbriefen, AppDesign erscheint für sich | Prüfläufe kürzer |
| **8. Rest** | übrige Beans, Ringe auflösen, Reiselogbuch umstellen | schrittweise |

**Beginn:** erst wenn 3.83.0 veröffentlicht ist. Solange die vorbereiteten Versionen noch zusammengeführt werden, würde das Zerlegen von `ui.js` jede Übernahme zum Konflikt machen.
**Version:** Alles bleibt in 5.x, weil der alte Weg weiter funktioniert. 6.0.0 kommt erst, wenn alte Wege wegfallen.
**Prüfaufwand:** Schritt 1 und 2 ändern das ausgelieferte Ergebnis nicht. Dafür sollte die Stufe ‚Werkzeug‘ reichen, das Skript muss es bestätigen.
**Regeln:** Designrichtlinie 14 und 15, R-1.13, R-1.14 und Zusammenarbeit 0 Nr. 2 müssen angepasst werden. Der Wortlaut kommt vorher zur Freigabe.

## 8. Danach

Später und getrennt: Kommerzanwendung (Server mit Spring Boot, Oberfläche AppDesign), Desktop-Agent (Mac-Hülle mit Dateizugriff). Ihre Beans und Anschlüsse entstehen erst, wenn sie gebaut werden.
