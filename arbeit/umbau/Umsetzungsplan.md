# Umsetzungsplan AppDesign 6

**Version 0.3.1** · Stand 24.12.2026 · Entwurf zur Freigabe

## 0. Wozu dieser Plan

Der Plan beschreibt den Weg von AppDesign 5.26.0 zum Zielbild, der Zentralkern-Architektur (`README - Zentralkern-Architektur.md`). Er zeigt jedem Chat, was erledigt ist und was als Nächstes kommt. Ist der Umbau fertig, kommt er ins Archiv (4.5).

| | |
|---|---|
| **Stand** | Tabelle in 1, nach jedem Schritt nachgetragen |
| **Wo** | als PDF im Bean-Katalog unter ‚Grundlagen‘, immer in der letzten Version |
| **Bestandsliste** | `arbeit/umbau/Bestand.md`, geprüft mit `node werkzeug/bestand.mjs --check` |
| **Reiselogbuch** | ruht nach 3.83.0 und bleibt auf AppDesign 5.26.0, bis es in Etappe 4 umgestellt wird (Nutzer 24.12.2026) |
| **Ausnahme** | Ein Fehler, der Daten verlieren oder verfälschen kann, wird auch im Reiselogbuch sofort behoben |

## 1. Übersicht und Stand

| Etappe | Ergebnis | Dein Aufwand | Stand |
|---|---|---|---|
| **0. Vorbereiten** | nichts kann verloren gehen | Freigaben (Kapitel 8) | in Arbeit |
| **1. Ordnen** | Code liegt je Bean in einem Ordner, Verhalten unverändert | keiner | offen |
| **2. Entkoppeln** | Beans sind unabhängig, Ablauf und Anschlüsse gebaut | Usertest der Gesten im Bean-Katalog | offen |
| **3. Beweisen** | Stile, Deutsch und Englisch, Packliste | Usertest der Packliste | offen |
| **4. Umstellen** | Reiselogbuch läuft auf AppDesign 6 | Usertest des Reiselogbuchs | offen |

```mermaid
flowchart LR
  E0["0 Vorbereiten"] --> E1["1 Ordnen"] --> E2["2 Entkoppeln"] --> E3["3 Beweisen"] --> E4["4 Umstellen"]
  E2 -.- U2(["Usertest<br/>Gesten"])
  E3 -.- U3(["Usertest<br/>Packliste"])
  E4 -.- U4(["Usertest<br/>Reiselogbuch"])
```

Nach jeder Etappe steht etwas Fertiges. Wir können dort jederzeit anhalten oder umplanen.

## 2. Wie nichts verloren geht

**Der Bestand:** 541 Einträge, 1.275 nummerierte Prüffälle und 1.033 Arbeitsdokumente.

| Gruppe | Einträge |
|---|---|
| Regeln (89 geprüfte, 9 ohne Prüfung) | 98 |
| Bauteile und Abschnitte der Designrichtlinie | 40 |
| Erfahrungen mit Safari und iPad | 29 |
| Bewusste Abweichungen (17 von Apple, 4 des Reiselogbuchs) | 21 |
| Beans und Teile ohne Bean | 47 |
| Prüfdateien (25 von AppDesign, 72 des Reiselogbuchs) | 97 |
| Messungen von deinen Geräten | 12 |
| Quellen: 40 Seiten der HIG, 127 weitere von Apple, 17 andere Fachquellen | 184 |
| Vergleichsbilder aus Apple-Apps | 13 |

**Sechs Sicherungen:**

1. **Unveränderliche Quelle.** Die Liste entsteht aus der festen Fassung 5.26.0. Was darin steht, kann niemand löschen. Prüfungen des Reiselogbuchs, Messungen und Vergleichsbilder sind mit Prüfsumme festgehalten. Kein Arbeitsdokument darf verschwinden.
2. **Jeder Eintrag hat einen neuen Platz.** Fehlt einer, wird das Werkzeug rot.
3. **‚Umgezogen‘ braucht einen Beleg.** Eine Regel oder ein Prüffall zählt erst, wenn seine Nummer in einer Prüfung von AppDesign 6 steht.
4. **Gestrichen wird nur mit deinem Ja,** mit Datum in der Liste.
5. **Alt gegen neu.** Jede umgebaute Bean bekommt dieselben Eingaben wie die alte und muss dasselbe Ergebnis und dasselbe Bild liefern.
6. **Rückweg.** Das Reiselogbuch bleibt bis zuletzt auf seiner alten Fassung und kann nach der Umstellung wieder dorthin zurück.

Das Werkzeug ist erprobt: 13 absichtlich eingebaute Fehler werden rot, zum Beispiel eine vergessene Regel, eine veränderte Messung und ein Streichen ohne Ja.

**Apple-Vorbilder und Quellen:** 152 der 184 Quellen stehen heute nur in Arbeitsdokumenten, also praktisch unauffindbar. Verloren ist keine: Alle 161 geprüften Adressen bei Apple und MDN gibt es noch (24.12.2026). In Schritt 1.5 bekommt jede ihren Platz im Steckbrief der passenden Bean und auf der Seite ‚Quellen‘ im Bean-Katalog (Zentralkern-Architektur 13.4). Die Arbeitsdokumente mit den ausführlichen Vergleichen bleiben, wo sie sind.

**Grenze:** 33 Regeln haben einen Teil, den nur das Gerät zeigt, etwa das Wischgefühl. Dafür sind die drei Usertests da.

## 3. So wird eine Bean umgebaut

```mermaid
flowchart TB
  A["Ihre Einträge aus der<br/>Bestandsliste nehmen"] --> B["Prüfungen in den Ordner der<br/>Bean holen, auch die aus<br/>dem Reiselogbuch"]
  B --> C{{"Grün an der<br/>alten Bean?"}}
  C -- nein --> B
  C -- ja --> D["Gegenprobe: mit eingebautem<br/>Fehler muss es rot werden"]
  D --> E["Bean umbauen"]
  E --> F{{"Alle Prüfungen grün,<br/>alt und neu gleich?"}}
  F -- nein --> E
  F -- ja --> G["Steckbrief, Texte, Katalogseite,<br/>Bestandsliste nachtragen"]
```

**Erst zieht die Prüfung um, dann der Code.** So kann der Umbau nie Verhalten verändern, das niemand mehr prüft.

## 4. Die Schritte

### Etappe 0: Vorbereiten

| Schritt | Fertig, wenn | Stand |
|---|---|---|
| 0.1 Vollständiger Abgleich der Regeln mit dem Konzept | Konzept 0.5.0 liegt vor | erledigt 24.12.2026 |
| 0.2 Bestandsliste und Werkzeug | `--check` ist grün, Gegenproben sind rot | erledigt 24.12.2026 |
| 0.3 Reiselogbuch 3.83.0 veröffentlicht und getestet | Usertest P-158 ist ok | läuft |
| 0.4 Freigaben | Konzept 1.0.0, dieser Plan (8) | offen; Ausnahme und Hinweise freigegeben 24.12.2026 |

### Etappe 1: Ordnen

| Schritt | Was geschieht | Fertig, wenn |
|---|---|---|
| 1.1 Ordner `v6/` | `ui.js` und `design.css` in Ordner je Bean und für die Grundlage zerlegen | wieder zusammengesetzt sind sie Zeichen für Zeichen gleich wie 5.26.0 |
| 1.2 Steckbriefe | `bean.json` für alle 35 Beans, aus der Bean-Liste erzeugt | Steckbrief und Code stimmen überein, das Werkzeug zeigt Abhängigkeiten und Ringe |
| 1.3 Prüfumgebung | je Bean eine eigene Prüfung im Katalog, Vergleich alt gegen neu, Bildvergleich | ein eingebauter Unterschied wird in allen dreien rot |
| 1.4 Safari-Modell | alle 29 Erfahrungen mit Messwert an einer Stelle | jede hat eine Prüfung oder ist als ‚nur Wissen‘ gekennzeichnet |
| 1.5 Quellen | 184 Quellen, 13 Vergleichsbilder und 17 Abweichungen von Apple in die Steckbriefe, Seite ‚Quellen‘ im Bean-Katalog | jede Quelle hat eine eigene Zusammenfassung, und der Katalog zeigt alle |

### Etappe 2: Entkoppeln

| Schritt | Was geschieht | Fertig, wenn |
|---|---|---|
| 2.1 Probe `decimal` | die erste Bean ganz nach dem Zielbild, mit Griff und Texten; Versuch als Web Component | Ablauf aus Kapitel 3 hat sich bewährt, Entscheidung zu Web Components liegt vor |
| 2.2 Ring auflösen | neun Beans, vier Ursachen (Kapitel 5) | kein Ring mehr, Gesten verhalten sich wie vorher |
| 2.3 Anschlüsse | Gerätezugriffe nach `ports/`, Speicher in der Datenbank des Browsers, Abgleich mit den 24 Fällen | keine Bean spricht direkt mit dem Gerät |
| 2.4 Ablauf | Container, Beschreibung, Einstellungen, Navigation, Vorgänge, Fehlerprotokoll | die Vorlage läuft ohne eigene Verdrahtung |
| 2.5 Übrige Beans | Teile ohne Bean (Kapitel 6) und die restlichen Beans umbauen | jede Bean lädt allein mit dem, was ihr Steckbrief nennt |
| 2.6 **Usertest im Bean-Katalog** | Wischen, langes Drücken, Ziehen, Tastatur, Drehen auf iPhone und iPad | du meldest ok |

### Etappe 3: Beweisen

| Schritt | Was geschieht | Fertig, wenn |
|---|---|---|
| 3.1 Stile | zwei Formen, zwei Farbkombinationen | die Vorgabe sieht aus wie vorher, jeder Stil besteht seine Prüfung |
| 3.2 Sprachen | alle Texte der Beans auf Deutsch und Englisch, gemeinsame Aktionen mit festem Wort | kein Text im Code, nichts abgeschnitten, Gleiches heißt überall gleich |
| 3.3 Werkzeuge | App anlegen, Paket bauen, Fassung heben, Prüfauswahl | eine leere App entsteht mit einem Befehl und ist grün |
| 3.4 Mehrere Apps nebeneinander | eigene Namen, eigene Datenbank, eigene Offline-Dateien (APD-202) | zwei Apps stören einander in der Prüfung nicht |
| 3.5 Packliste | erste App nach dem Zielbild | alle Punkte aus Zentralkern-Architektur 8.1 erfüllt |
| 3.6 Rückweg proben | eine fehlerhafte Version zurücknehmen | Daten sind danach vollständig |
| 3.7 **Usertest der Packliste** | auf iPhone und iPad, mit Stil und Sprache | du meldest ok |

### Etappe 4: Umstellen

| Schritt | Was geschieht | Fertig, wenn |
|---|---|---|
| 4.1 Beschreibung | Reiselogbuch als `app.js`, `rules.js` und Textdateien | die 72 Prüfdateien sind umgezogen |
| 4.2 Daten übernehmen | aus dem heutigen Speicher in die Datenbank, der alte Bestand bleibt als Kopie | Probe mit alten Backups, vorwärts und rückwärts |
| 4.3 Voller Prüflauf | beide Browser, alle Ansichten, Textgrößen und Bedienungshilfen | alles grün, Bestandsliste ohne offenen Eintrag |
| 4.4 **Usertest des Reiselogbuchs** | ein Durchgang auf iPhone und iPad | du meldest ok |
| 4.5 Abschluss | Aufräumen und Archiv, siehe unten; ReiseLogBuch-Import angepasst | Designrichtlinie, Zusammenarbeit und CLAUDE.md passen zum neuen Stand |

**Beim Abschluss (4.5):**
- Umsetzungsplan, Bestandsliste und alte Regeln kommen ins Archiv des Repos (`arbeit/umbau/archiv/`). Die Bestandsliste bleibt der Nachweis, wohin jede alte Regel und Prüfung gewandert ist.
- Der Link auf den Plan verschwindet aus dem Bean-Katalog, das Konzept bleibt.
- Zusammenarbeit 0 Nr. 32 (ein Ja je Etappe) entfällt, danach gelten wieder Nr. 21 und 22. In Nr. 33 und in `CLAUDE.md` entfällt der Verweis auf den Plan.
- Im Konzept entfällt der Hinweis ‚Zielbild‘, denn dann ist es der tatsächliche Stand.

## 5. Der Ring

Neun Beans benutzen einander im Kreis: `alert`, `field`, `highlight`, `largecontentviewer`, `longpress`, `presentation`, `scrollview`, `splitview`, `swipeactions`.

| Ursache | Lösung |
|---|---|
| Fünf Beans fragen einander nach laufenden Gesten | Teil `gesture` in der Grundlage: Beans melden Gesten an, dort wird entschieden |
| `presentation` und `alert` rufen einander | `alert` meldet sich bei `presentation` als Art an |
| `scrollview` ruft `splitview` beim Drehen | `scrollview` meldet ein Ereignis, `splitview` hört zu |
| `longpress` räumt Felder von `field` ab | `field` meldet sich in der Grundlage zum Aufräumen an |

**Wirkung,** gemessen an 5.26.0: Ändert sich `field`, sind heute 24 Beans betroffen, danach 6. Bei `splitview` sind es 24 und danach 3.

## 6. Wohin die Teile ohne Bean gehen

| Teil in `ui.js` | Künftig |
|---|---|
| Kopf, Icons, Hilfen für HTML und Kalender, Aufbau nach Platz | Grundlage |
| Menüs und Sprechblasen | Bean `menu`, Abfragen bleiben bei `presentation` |
| Dialoge | Bean `sheet` |
| Tastatur und sichtbarer Bereich | Bean `keyboardlayoutguide` |
| Messmodus | Bean `measure` |
| Backup-Datei | Anschlüsse `files` und `share`, Rest in `backup` |
| Abgleich zwischen Geräten | Anschluss `sync`, Bericht in `backup` |
| Gemerkte Werte je Gerät | Anschluss `storage` |

Neue Namen gibt es nur für diese Teile. Alle 35 Beans behalten ihren.

## 7. Was sich an Regeln ändert

Die meisten Regeln beschreiben Verhalten und ziehen unverändert zu ihrer Bean. Ändern müssen sich nur diese. Den Wortlaut lege ich dir je Etappe gesammelt vor:

| Etappe | Regel | Änderung |
|---|---|---|
| 1 | R-1.13, R-1.14, Designrichtlinie 14 | Ordner je Bean, Steckbrief als einzige Quelle |
| 1 | Zusammenarbeit 0 Nr. 2 und 10 | AppDesign wird getrennt von den Apps geprüft, Prüfauswahl statt Stufen |
| 3 | R-3.2, R-3.9, Designrichtlinie 2 bis 4, Zusammenarbeit 0 Nr. 23 | Apple ist der Vorgabe-Stil, die Bedienung bleibt nach Apple |
| 3 | R-5.1, R-10.1, R-10.6, R-10.7 | Deutsch und Englisch, Zahlen und Datum nach der Sprache |
| 3 | R-10.3, R-10.4, Designrichtlinie 1 | Paket je App, Dateien einer App, Anmeldung nur bei Apps mit Server |
| 4 | R-7.2 | lädt die App sich selbst neu, bleibt sie an derselben Stelle |
| 4 | R-6.6 | Tabelle zusätzlich am Desktop, nur mit der Kommerzanwendung |

## 8. Was du freigeben musst

**1. Das Konzept** als Version 1.0.0, mit den Festlegungen in seinem Kapitel 22.2.

**2. Diesen Plan,** auch die Packliste als erste neue App.

**3. Eine Ausnahme für den Umbau** – freigegeben (Nutzer 24.12.2026) und eingesetzt in `README - Zusammenarbeit allgemein.md`, 0 Nr. 32, bis zum Ende des Umbaus:

> **Umbau auf AppDesign 6** (`arbeit/umbau/Umsetzungsplan.md`): Abweichend von Nr. 21 und 22 gilt ein Ja je Etappe. Innerhalb einer freigegebenen Etappe baut und prüft Claude ohne weitere Rückfrage. Veröffentlicht wird nur mit eigenem Ja. Einen Usertest gibt es am Ende der Etappen 2, 3 und 4. Regeln ändert Claude weiter nur mit Ja zum Wortlaut (Nr. 29), gesammelt je Etappe. Kein Eintrag der Bestandsliste wird ohne Ja gestrichen.

**4. Zwei Hinweise für jeden Chat** – freigegeben (Nutzer 24.12.2026) und eingesetzt in 0 Nr. 33 und 34:

> **Zentralkern-Architektur:** Wer am Framework oder an einer neuen App arbeitet, liest vorher Kapitel 1 und das Kapitel zur Aufgabe und hält sich daran. Was davon gebaut ist, steht im Umsetzungsplan. Neue Erkenntnisse trägt Claude in derselben Version nach. Grundsätze, Schichten und Entscheidungen ändert nur der Nutzer.
>
> **Bean-Katalog:** Er ist die zentrale Drehscheibe für alle AD-Beans. Mit jeder Änderung an einer Bean zieht Claude in derselben Version Katalogseite, CHANGELOG und Änderungslog nach. Eine Änderung an einer Bean probiert der Nutzer zuerst dort als Entwurf aus.

In `CLAUDE.md`, Abschnitt ‚Zuerst lesen‘:

> 4. `README - Zentralkern-Architektur.md` und `arbeit/umbau/Umsetzungsplan.md` (AppDesign) – Kapitel 1 und das Kapitel zur Aufgabe, wenn am Framework oder an einer neuen App gearbeitet wird

## 9. Risiken

| Risiko | Gegenmittel |
|---|---|
| Umbau zieht sich hin | jede Etappe ist für sich nützlich, nach Etappe 1 folgt eine verlässliche Schätzung |
| Gesten fühlen sich am Gerät anders an | eigener Schritt, deine Messungen werden nachgespielt, Usertest schon in Etappe 2 |
| Eine Prüfung zieht um, prüft aber nichts mehr | Gegenprobe in jedem Schritt (Kapitel 3) |
| Daten gehen beim Wechsel des Speichers verloren | Kopie des alten Bestands, Probe in beide Richtungen, vorher Backup |
| Ein Chat hält das Zielbild für gebaut | Hinweis vorne im Konzept, Stand in diesem Plan |

## Änderungsverlauf

| Version | Datum | Änderung |
|---|---|---|
| 0.3.1 | 24.12.2026 | Quellen genauer gesammelt (184 statt 186, abgeschnittene Adressen berichtigt), Links geprüft |
| 0.3.0 | 24.12.2026 | Quellen, Vergleichsbilder und Arbeitsdokumente in der Bestandsliste, neuer Schritt 1.5 (Frage des Nutzers 24.12.2026, Sitzung AppDesign 0063) |
| 0.2.1 | 24.12.2026 | Abschluss (4.5) genauer: Archiv statt Löschen, Link und Hinweise entfallen (Nutzer 24.12.2026, Sitzung AppDesign 0063, im Chat) |
| 0.2.0 | 24.12.2026 | Ausnahme und Hinweise freigegeben und eingesetzt (Nutzer 24.12.2026, Sitzung AppDesign 0063, im Chat); Plan im Bean-Katalog verlinkt; Schritt 3.2 mit gemeinsamen Wörtern |
| 0.1.0 | 24.12.2026 | Erste Fassung zur Freigabe (Nutzer 24.12.2026, Sitzung AppDesign 0063, im Chat: ‚zuerst den Abgleich vollständig machen, dann den Umsetzungsplan‘) |
