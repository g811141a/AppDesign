# Umsetzungsplan AppDesign 6

**Version 1.3.0** · Stand 02.01.2027 · freigegeben

## 0. Wozu dieser Plan

Der Plan beschreibt den Weg von AppDesign 5.26.0 zum Zielbild, der Zentralkern-Architektur (`Zentralkern-Architektur.md`). Er zeigt jedem Chat, was erledigt ist und was als Nächstes kommt. Ist der Umbau fertig, kommt er ins Archiv (4.5).

| | |
|---|---|
| **Stand** | Tabelle in 1, nach jedem Schritt nachgetragen |
| **Wo** | als PDF im Bean-Katalog unter ‚Grundlagen‘, immer in der letzten Version |
| **Bestandsliste** | `notes/rebuild/Bestand.md`, geprüft mit `node tools/bestand.mjs --check` |
| **Reiselogbuch** | ruht nach 3.83.0 und bleibt auf AppDesign 5.26.0, bis es in Etappe 4 umgestellt wird (Nutzer 24.12.2026) |
| **Ausnahme** | Ein Fehler, der Daten verlieren oder verfälschen kann, wird auch im Reiselogbuch sofort behoben |

## 1. Übersicht und Stand

| Etappe | Ergebnis | Dein Aufwand | Stand |
|---|---|---|---|
| **0. Vorbereiten** | nichts kann verloren gehen | Freigaben (Kapitel 8) | erledigt 25.12.2026 |
| **1. Ordnen** | Code liegt je Bean in einem Ordner, Verhalten unverändert | keiner | erledigt 31.12.2026 |
| **2. Entkoppeln** | Beans sind unabhängig, Ablauf und Anschlüsse gebaut | Usertest der Gesten im Bean-Katalog | freigegeben 31.12.2026, 2.1 bis 2.4 gebaut |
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

**Letzter Punkt jeder Etappe, auch von Etappe 0:** Ich frage dich, ob du jetzt eine Sicherung des ganzen Projekts erstellen möchtest (Zentralkern-Architektur 16.5). Die nächste Etappe beginnt erst nach deiner Antwort.

| Nach Etappe | Gefragt am | Antwort |
|---|---|---|
| 0 | 25.12.2026 | ja, am selben Tag erstellt und übergeben, Wiederherstellung geprüft |
| 1 | 31.12.2026 | ja, am selben Tag erstellt und übergeben, Wiederherstellung geprüft |
| 2 | | |
| 3 | | |
| 4 | | |

## 2. Wie nichts verloren geht

**So ist die Liste entstanden:** Ausgangspunkt sind nicht Themen, die jemandem einfallen, sondern was wirklich da ist: jede Datei der drei Repos und aller ihrer Zweige, jeder Absatz der Anleitungen und Regeln, jeder Name im Code.

**Der Bestand:** 1.909 Einträge, 1.324 nummerierte Prüffälle und 1.085 Arbeitsdokumente. 1.714 Einträge ziehen noch um, 178 bleiben, wo sie sind, 17 sind schon früher ersetzt worden.

| Was | Einträge | Zentralkern-Architektur | Schritt |
|---|---|---|---|
| Regeln, Bauteile und Abschnitte des Designmodells | 139 | 6 bis 10, 13 bis 15 | 1.1 bis 4.5 |
| Regeln der Zusammenarbeit | 42 | 21 | bleiben, 4.5 |
| Funktionen und Eigenheiten des Reiselogbuchs | 83 | 5 | 4.1 |
| Erfahrungen mit Safari und Messungen von deinen Geräten | 41 | 15.9 | 1.4 |
| Apple: Quellen, Vergleichsbilder, bewusste Abweichungen | 214 | 0, 13.4 | 1.5, 4.5 |
| Beans und Teile ohne Bean | 51 | 7, 10, 14 | 1.1 bis 2.5 |
| Code: öffentliche Namen, Farben und Maße, Icons, CSS-Klassen | 456 | 6, 7, 8.3, 14 | 1.1 bis 3.1 |
| Sichtbare Texte | 395 | 9 | 3.2 |
| Datenfelder | 45 | 11 | 4.2 |
| Prüfdateien von AppDesign und Reiselogbuch | 97 | 7, 15 | 1.3 bis 4.1 |
| Umwandeln alter Reisetagebücher | 27 | 21.3 | bleiben, 4.2 |
| Anleitungen, Dateien aller Repos und Reste auf Zweigen | 302 | 0, 5, 13 bis 15, 21 | 1.2 bis 4.5 |
| Offene Themen | 17 | 7, 9, 14, 21.3 | im Umbau oder Kapitel 10 |

Dazu kommen 1.158 Absätze aus Regeln und Anleitungen. Ein Abschnitt gilt erst als umgezogen, wenn jeder seiner Absätze abgehakt ist.

**Jeder Satz einzeln:** Zusätzlich sind alle 4.449 Sätze, Tabellenzeilen und Anmerkungen der Regeln und Anleitungen erfasst (`notes/rebuild/sentences.json`). Beim Zerlegen ist nachgezählt worden, dass kein Wort fehlt:

| Dokument | Sätze |
|---|---|
| Designmodell | 2.440 |
| Zusammenarbeit | 463 |
| übrige Anleitungen von AppDesign | 530 |
| Anleitungen des Reiselogbuchs | 1.016 |

**Acht Sicherungen:**

1. **Unveränderliche Quelle.** Die Liste entsteht aus der festen Fassung 5.26.0. Was nicht darin liegt, ist zusätzlich festgehalten: jede Datei mit Namen, Prüfungen, Messungen, Bilder und Absätze mit Prüfsumme. Keine Messung, kein Vergleichsbild, kein Arbeitsdokument und keine alte Fassung darf verschwinden.
2. **Jeder Eintrag hat einen neuen Platz,** und zu jedem Platz gibt es ein Kapitel im Konzept und einen Schritt in diesem Plan. Fehlt etwas davon, wird das Werkzeug rot. Das gilt auch für neue Dateien.
3. **‚Umgezogen‘ braucht einen Beleg.** Eine Regel, ein Prüffall, ein Text oder eine Quelle zählt erst, wenn das Werkzeug sie in AppDesign 6 findet.
4. **Auch Begründungen ziehen um.** Im Code steht bei vielen Stellen, warum sie so sind. Jede dort genannte Nummer muss im neuen Stand wieder vorkommen.
5. **Gestrichen wird nur mit deinem Ja,** mit Datum in der Liste.
6. **Alt gegen neu.** Jede umgebaute Bean bekommt dieselben Eingaben wie die alte und muss dasselbe Ergebnis und dasselbe Bild liefern.
7. **Kein Satz verschwindet.** Fehlt ein Satz im alten wie im neuen Stand, wird die Prüfung sofort rot, schon ab heute. Nötig ist dann der neue Wortlaut mit Datei oder dein Ja, dass er obsolet ist (Zusammenarbeitsmodell 0 Nr. 36).
8. **Rückweg.** Das Reiselogbuch bleibt bis zuletzt auf seiner alten Fassung und kann nach der Umstellung wieder dorthin zurück.

Die Werkzeuge sind erprobt: Absichtlich eingebaute Fehler werden rot, 33 bei der Bestandsliste und 8 bei der Satzliste, zum Beispiel eine vergessene Regel, ein nicht abgehakter Absatz, ein gelöschter Halbsatz, eine neue Datei ohne Platz und ein Streichen ohne Ja.

**Gefunden bei der Querprüfung** (24.12.2026) und ergänzt:

| Fund | Jetzt |
|---|---|
| 52 Dokumente zu deinen Rückmeldungen P-147 bis P-154 lagen nur auf einem Nebenzweig | übernommen nach `notes/` |
| Gesten und Bedienwege standen nicht im Konzept | Zentralkern-Architektur 8.10 |
| Tageswechsel um Mitternacht | 16.4 |
| Prüfregeln aus der Fehlersuche: Tippen wie ein Finger, gewürfelte Abläufe | 15.5 |
| Verlauf, Zuordnung alter Nummern, Import-Repo hatten keinen Platz | 21.3 |
| ReiseLogBuch-Import liest das Datenformat aus `index.html` und fände es nach dem Umbau nicht mehr | Schritt 4.2 |
| Vier Teile von `ui.js` fehlten in Kapitel 6 | ergänzt |
| Neun Themen für später und die Ausschreibungen (RLB-6) | Kapitel 10 |

**Apple-Vorbilder und Quellen:** 152 der 184 Quellen stehen heute nur in Arbeitsdokumenten, also praktisch unauffindbar. In Schritt 1.5 bekommt jede ihren Platz im Steckbrief der passenden Bean und auf der Seite ‚Quellen‘ im Bean-Katalog (Zentralkern-Architektur 13.4). Die Arbeitsdokumente mit den ausführlichen Vergleichen bleiben, wo sie sind.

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
  F -- ja --> G["Steckbrief, Texte, Katalogseite,<br/>Bestandsliste nachtragen,<br/>Code aus dem Konzept nehmen"]
```

**Erst zieht die Prüfung um, dann der Code.** So kann der Umbau nie Verhalten verändern, das niemand mehr prüft.

**Alte Fehler** aus den Prüfungen der Etappe 1 (Stand-Dateien `notes/APD-149 0079 Stand 1.3…`) behebt Claude beim Umbau ihrer Bean. Was man sieht, bekommt der Nutzer vorher als Muster (Nutzer 26.12.2026, Sitzung AppDesign 0079, im Fenster).

**Der innere Code verlässt das Konzept Schritt für Schritt.** 23 Teile sind schon erprobt und liegen mit ihren Prüfungen in `notes/rebuild/code/`. Sie sind der Startpunkt beim Bauen:

| Schritt | Teile |
|---|---|
| 2.1 | gemeinsame Prüfung der Eingabefelder |
| 2.3 | Speicher-Vertrag, Datenbank, Zusammenführen, Tag und Zeitpunkt |
| 2.4 | Einstellungen, Container, Vorgänge, Weg eines Befehls, Fehlerprotokoll, letzte Schritte, Notansicht |
| 3.1 | Stil wechseln, Stil beim Start, Farbpaare |
| 3.2 | Sprache, Texte prüfen, gemeinsame Wörter und ihre Prüfung |
| 3.3 | Paket einer App, Prüfauswahl, Prüfung der Fachregeln |
| 3.4 | Offline-Dateien je App |

Ein Schritt ist erst fertig, wenn seine Teile aus dem Konzept heraus sind und dort die echte Datei steht. Vorher bleibt die Prüfung rot (Zentralkern-Architektur 21.2). Die Beispiele im Konzept kommen ab dann aus den echten Dateien.

## 4. Die Schritte

### Etappe 0: Vorbereiten

| Schritt | Fertig, wenn | Stand |
|---|---|---|
| 0.1 Vollständiger Abgleich der Regeln mit dem Konzept | Konzept 0.5.0 liegt vor | erledigt 24.12.2026 |
| 0.2 Bestandsliste und Werkzeug | `--check` ist grün, Gegenproben sind rot | erledigt 24.12.2026 |
| 0.3 Reiselogbuch 3.83.0 veröffentlicht und getestet | Usertest P-158 ist ok | erledigt 25.12.2026 |
| 0.4 Freigaben | Konzept 1.0.0, dieser Plan (8) | erledigt 25.12.2026: Konzept 1.0.0 und dieser Plan freigegeben, Ausnahme und Hinweise schon am 24.12.2026 |
| 0.5 Satzliste und Werkzeug | jeder Satz ist erfasst, Gegenproben sind rot | erledigt 25.12.2026 |
| 0.6 Sperre gegen das Zusammenfassen und Bremse an der Arbeitsgrenze (`autoCompactEnabled: false`, `tools/context-guard.mjs`) | in einer Probe-Sitzung mit kleinem Fenster bleibt das Zusammenfassen aus, und ab der Arbeitsgrenze geht nur noch Sichern und Übergeben, auch bei Hilfsagenten; der Wortlaut steht im Zusammenarbeitsmodell 0 Nr. 13 | erledigt 25.12.2026, Zusammenarbeitsmodell 3.34.0; offen nur Sitzungen mit mehreren Repos |

### Etappe 1: Ordnen

| Schritt | Was geschieht | Fertig, wenn |
|---|---|---|
| 1.1 Ordner `v6/` | `ui.js` und `design.css` in Ordner je Bean und für die Grundlage zerlegen | wieder zusammengesetzt sind sie Zeichen für Zeichen gleich wie 5.26.0 |
| 1.2 Steckbriefe | `bean.json` für alle 35 Beans, aus der Bean-Liste erzeugt, mit `scope` und `optional` (Zentralkern-Architektur 6.5); Regeln und Erfahrungen der Bean dazu, Seiten ‚Regeln‘ und ‚Dokumente‘ im Bean-Katalog (13.1), `brief.mjs` mit allem zu einer Bean (21.6, 21.8) | Steckbrief und Code stimmen überein, das Werkzeug zeigt Abhängigkeiten und Ringe, jeder Satz einer umgezogenen Regel ist nachgewiesen |
| 1.3 Prüfumgebung | je Bean eine eigene Prüfung im Katalog, Vergleich alt gegen neu, Bildvergleich, Meldung unbekannter und doppelter Namen, Prüfung der Schichten (15.10), dafür zuerst ein Versuch mit Oxlint; Gitleaks vor jedem Hochladen und in `los`, axe-core je Bean, Stryker für Code ohne Browser (15.11) | ein eingebauter Unterschied wird in allen dreien rot; die Verstöße des alten Codes gegen die Schichten sind gezählt, neue werden rot. Die Entscheidung zu Oxlint liegt vor, mit gemessenem Aufwand und Nutzen: Die eigene Prüfung bleibt (Nutzer 26.12.2026, Sitzung AppDesign 0079, im Fenster) |
| 1.4 Safari-Modell | alle 29 Erfahrungen mit Messwert an einer Stelle | jede hat eine Prüfung oder ist als ‚nur Wissen‘ gekennzeichnet |
| 1.5 Quellen | 184 Quellen, 13 Vergleichsbilder und 17 Abweichungen von Apple in die Steckbriefe, Seite ‚Quellen‘ im Bean-Katalog | jede Quelle hat eine eigene Zusammenfassung, und der Katalog zeigt alle |
| 1.6 Namen von Ordnern und Dokumenten | alle Ordner außer `fassung` auf Englisch, die Dokumente nach der Tabelle unten, mit einem Skript und samt allen Verweisen | kein alter Name in lebenden Dateien, alle Prüfungen grün, die Bestandsliste findet jede Datei am neuen Ort |

**Ordnernamen** (Schritte 1.6 und 4.5):

| Heute | Künftig | Wann |
|---|---|---|
| `werkzeug` | `tools` | 1.6 |
| `katalog`, darin `entwurf` | `catalog`, darin `drafts` | 1.6, die alte Adresse leitet bis 4.5 weiter |
| `vorlage` | `template` | 1.6 |
| `arbeit`, darin `umbau` | `notes`, darin `rebuild` | 1.6 |
| `apple-referenz` | `references` | 1.6 |
| `tests/messungen` | `tests/recordings` | 1.6 |
| `fassung` | `releases` | ab 6.0.0 neue Versionen, die alten erst in 4.5 |

**Dokumente** (Schritt 1.6):

| Heute | Künftig |
|---|---|
| `README - Zentralkern-Architektur.md` | `Zentralkern-Architektur.md` |
| `README - Zusammenarbeit allgemein.md` | `Zusammenarbeitsmodell.md`, der Titel heißt schon so |
| `README - Zusammenarbeit Versionsgeschichte.md` | `Zusammenarbeitsmodell Versionsgeschichte.md` |
| `README - Designrichtlinie allgemein.md` | `Designmodell.md`, der Titel heißt schon so |
| `README - Designrichtlinie allgemein Versionsgeschichte.md` | `Designmodell Versionsgeschichte.md` |

Alle anderen Dokumente behalten ihren Namen. `README - Designrichtlinie Reiselogbuch.md` löst sich in Etappe 4 auf: Abweichungen kommen nach `PROMPT.md`, allgemeine Regeln zu den Beans.

- **Warum `fassung` wartet:** Das Reiselogbuch lädt bis zur Umstellung sein AppDesign direkt aus diesem Ordner.
- **Muss das Reiselogbuch vorher repariert werden** (Ausnahme in 0), laufen seine Prüfungen gegen den Stand von AppDesign vor der Umbenennung. Sie lesen Messungen und Katalog noch unter den alten Namen.
- **Alte Versionen** bleiben im Inhalt unverändert, `ZUORDNUNG.md` bekommt eine Tabelle alt → neu für Ordner und Dokumente.
- **Regeltexte,** die Ordner oder Dokumente nennen (Designmodell, Zusammenarbeit, `CLAUDE.md`), ändern sich nur in diesen Namen. Die Liste der Stellen lege ich dir mit Etappe 1 vor.

### Etappe 2: Entkoppeln

| Schritt | Was geschieht | Fertig, wenn |
|---|---|---|
| 2.1 Probe `decimal` | die erste Bean ganz nach dem Zielbild, mit Griff und Texten; dazu die gemeinsame Prüfung aller Eingabefelder (7.9); Versuch als Web Component; Versuch mit Typprüfung durch den fertigen Prüfer von TypeScript in fester Version, nur beim Entwickeln (`tsc --noEmit --allowJs --checkJs`, Zentralkern-Architektur 22.3) | Ablauf aus Kapitel 3 hat sich bewährt, Entscheidungen zu Web Components und Typprüfung liegen vor, mit gemessenem Aufwand und Nutzen |
| 2.2 Ring auflösen | neun Beans, vier Ursachen (Kapitel 5) | kein Ring mehr, Gesten verhalten sich wie vorher |
| 2.3 Anschlüsse | Gerätezugriffe nach `ports/`, Speicher in der Datenbank des Browsers (11.2, mit den festen Fällen aus `browser.mjs`: zwei Fenster, großer Eintrag, Foto, Abbruch, Gelöschtes), Abgleich mit den 24 Fällen und ausgedachten Fällen von fast-check (`generated.mjs`), dazu Zeitzonen und falsch gehende Uhren (Zentralkern-Architektur 11.7), feste Fehlernamen (10), Dateien zuerst ganz prüfen (11.5) | keine Bean spricht direkt mit dem Gerät, belegt durch die Prüfung der Schichten |
| 2.4 Ablauf | Container, Beschreibung, Einstellungen, Navigation, Vorgänge, fester Weg jedes Befehls (6.9), eine Uhr für Zeitgesteuertes (6.1), Fehlerprotokoll mit technischer Auskunft (16.2), Notansicht (16.7) | die Vorlage läuft ohne eigene Verdrahtung; mit eingebautem Startfehler erscheint die Notansicht, und ihr Backup lässt sich laden |
| 2.5 Übrige Beans | Teile ohne Bean (Kapitel 6) und die restlichen Beans umbauen, dabei alle Meldungen nach den vier Regeln (APD-204) und die gemeinsamen Regeln aus Zentralkern-Architektur 8.12 bis 8.16; alle Eingabefelder bekommen dieselben Namen (7.9), z. B. wird `text` bei `textview` zu `value`. **In zwei Hälften:** zuerst alles, was man mit dem Finger bedient (Gesten, Fenster, Menüs, Felder, Meldungen), dann Schritt 2.6, danach die übrigen | jede Bean lädt allein mit dem, was ihr Steckbrief nennt; kein Verstoß gegen die Schichten ist übrig |
| 2.6 **Usertest im Bean-Katalog** | Wischen, langes Drücken, Ziehen, Tastatur, Drehen auf iPhone und iPad, falls vorhanden auch mit angeschlossener Tastatur. Kommt nach der ersten Hälfte von 2.5, dabei wird die Dauer des Starts am Gerät gemessen | du meldest ok |

Ab Schritt 2.5 können mehrere gleichzeitig arbeiten, Hilfsagenten oder weitere Sitzungen (Zusammenarbeitsmodell 0 Nr. 30 und 35). Weitere Sitzungen gibt es nur mit deinem Ja.

### Etappe 3: Beweisen

| Schritt | Was geschieht | Fertig, wenn |
|---|---|---|
| 3.1 Stile | zwei Formen, zwei Farbkombinationen mit vollständigen Farbpaaren, alle in einer Datei mit Auswahl am Dokument (8.4), Abstände nur noch in zehn Stufen, neue Bean `badge` für Marken, Zahlen gleich breit (8.17) | die Vorgabe sieht aus wie vorher, jeder Stil besteht seine Prüfung, beim Start blitzt kein falscher Stil auf. 244 von 282 Abständen passen schon, die übrigen 38 siehst du vorher im Bean-Katalog |
| 3.2 Sprachen | alle Texte der Beans auf Deutsch und Englisch, gemeinsame Aktionen mit festem Wort | kein Text im Code, nichts abgeschnitten, Gleiches heißt überall gleich |
| 3.3 Werkzeuge | App anlegen, Paket und Testversion bauen, Fassung heben, Prüfauswahl, Typen für Apps aus den Steckbriefen (Nucleus/E-56), fehlende Angaben dafür trägt jede Bean beim Umbau in Etappe 2 nach | eine leere App entsteht mit einem Befehl und ist grün |
| 3.4 Mehrere Apps nebeneinander | eigene Namen, eigene Datenbank, eigene Offline-Dateien (APD-202) | zwei Apps stören einander in der Prüfung nicht |
| 3.5 Packliste | zuerst ihr eigenes Repo `PackListe` auf GitHub anlegen, nur mit deinem Ja; dabei klären wir das Kürzel fürs Backlog und ob es öffentlich ist. Dann die erste App nach dem Zielbild | alle Punkte aus Zentralkern-Architektur 8.1 erfüllt |
| 3.6 Rückweg proben | eine fehlerhafte Version zurücknehmen | Daten sind danach vollständig |
| 3.7 Testversion proben | Packliste zusätzlich als ‚Packliste Test‘ mit eigener Kennung (Zentralkern-Architektur 16.6) | beide laufen nebeneinander, die Testversion ändert an der echten App nichts, und ihr Backup wird dort abgelehnt |
| 3.8 **Usertest der Packliste** | auf iPhone und iPad, mit Stil und Sprache, zuerst in der Testversion | du meldest ok |

### Etappe 4: Umstellen

| Schritt | Was geschieht | Fertig, wenn |
|---|---|---|
| 4.1 Beschreibung | Reiselogbuch als `app.js`, `rules.js` und Textdateien | die 72 Prüfdateien sind umgezogen |
| 4.2 Daten übernehmen | aus dem heutigen Speicher in die Datenbank, der alte Bestand bleibt als Kopie. Die App behält Adresse und Symbol auf dem Home-Bildschirm. ReiseLogBuch-Import liest die Felder aus der Beschreibung statt aus `index.html` | Probe mit alten Backups, vorwärts und rückwärts, und mit einer schon installierten App; Selbsttest des Imports grün |
| 4.3 Voller Prüflauf | beide Browser, alle Ansichten, Textgrößen und Bedienungshilfen | alles grün, Bestandsliste ohne offenen Eintrag |
| 4.4 **Usertest des Reiselogbuchs** | ein Durchgang auf iPhone und iPad in ‚Reiselogbuch Test‘, mit einer Kopie deiner Reisen aus einem Backup | du meldest ok, erst danach wird die echte App umgestellt |
| 4.5 Abschluss | Designmodell neu fassen, Zusammenarbeitsmodell 1:1 behalten, Aufräumen und Archiv, siehe unten | Designmodell, Zusammenarbeitsmodell und CLAUDE.md passen zum neuen Stand, `sentences.mjs --final` ist grün |

**Das Zusammenarbeitsmodell bleibt 1:1 (4.5).** Je Etappe ändert sich nur, was sonst falsch wäre (Kapitel 7). Alles Weitere zeigt der Betrieb.

**Designmodell neu fassen (4.5):** Die Regeln der Beans ziehen mit ihren Beans um. Danach entsteht die kurze Fassung für das Zusammenspiel (Zentralkern-Architektur 21.6 bis 21.8):

1. **Schreiben:** Jeder Satz bekommt seinen Nachweis: wörtlich übernommen, neuer Wortlaut mit Datei oder ‚obsolet‘ mit Grund. Solange einer fehlt, ist die Prüfung rot.
2. **Gegenprüfen:** Ein zweiter Chat vergleicht den Sinn von Alt und Neu. Er startet erst mit deinem Ja.
3. **Freigeben:** Du bekommst je Regel Alt und Neu nebeneinander und die Liste der obsoleten Sätze, in Portionen. Ohne dein Ja entfällt nichts.
4. **Probe:** Ein frischer Chat löst mit den neuen Dokumenten allein Aufgaben, die wir schon gelöst haben. Erst wenn alle Entscheidungen stimmen, kommen die alten Fassungen ins Archiv.

**Beim Abschluss (4.5):**
- Die alten Versionen ziehen von `fassung` nach `releases` um. Vorher wird geprüft, dass keine App mehr aus `fassung` lädt und beide Geräte auf der neuen Version laufen.
- Umsetzungsplan, Bestandsliste, Satzliste und alte Regeln kommen ins Archiv des Repos (`notes/rebuild/archiv/`). Die Bestandsliste bleibt der Nachweis, wohin jede alte Regel und Prüfung gewandert ist.
- Der Link auf den Plan verschwindet aus dem Bean-Katalog, das Konzept bleibt, die Zusammenarbeit kommt als PDF dazu.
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

**Berichtigt am 26.12.2026:** Mit den Teilen ohne Bean (Kapitel 6) und den Einstellungen gerechnet ist der Ring größer als oben, und es gibt einen zweiten. Schritt 2.2 löst beide auf (`notes/APD-149 0078 Stand 1.1.md`, `notes/APD-149 0078 Stand 1.2a.md`):

- **Erster Ring, 16 Beans:** die neun oben, dazu `keyboardlayoutguide`, `liveregion`, `measure`, `menu`, `scrollanchor`, `sheet` und `sourcehighlight`.
- **Zweiter Ring, 5 Teile:** `backup`, `quicklook`, `recentlydeleted`, `storage` und der Anschluss `sync`. Drei kleine Hilfen in der Grundlage lösen seinen Kern.
- **Die Grundlage benutzt an 12 Stellen Beans,** das verbieten die Schichten.
- **Vierte Ursache genauer:** Nicht `longpress` räumt Felder ab, sondern die gemeinsame Hilfe `setHtml`.

**Aufgelöst am 31.12.2026** in vier Teilen (`notes/APD-149 0082 Stand 2.2 Teil A.md` bis `D`), der zweite Ring in Sitzung 0081:

| Teil | Bezüge im Ring danach | Gemeinsames in der Grundlage |
|---|---|---|
| Beginn | 68 | |
| A Seite, Messmodus, Aufräumen | 47 | `page.js`, `log.js`, `textinput.js` |
| B Gesten | 20 | `gesture.js` |
| C Tastatur und Drehen | 6 | `viewport.js` |
| D Fenster und Meldungen | 0 | – (Anmeldung bei `presentation`) |

Die Grundlage benutzt keine Bean mehr. `tools/beans.mjs` lehnt jeden neuen Ring ab und nennt seinen Weg. Dass Drehen, Rollen und Tastatur in derselben Reihenfolge ablaufen wie vorher, prüft `tests/listener-order.mjs`.

**Wirkung,** gemessen an 5.26.0 ohne die Teile aus Kapitel 6: Ändert sich `field`, sind heute 24 Beans betroffen, danach 6. Bei `splitview` sind es 24 und danach 3. **Gemessen am 31.12.2026** an den Steckbriefen, mit den Teilen aus Kapitel 6: vorher war bei jeder Bean im Ring dieselbe Zahl betroffen, 32. Jetzt sind es bei `splitview` 2, `alert` 5, `presentation` 14, `sheet` 16, `scrollview` 19 und `field` 21. `field` liegt über der Erwartung, weil `sheet` es für die Höhe mehrzeiliger Felder benutzt (`field.sizeToFit`) und viele Beans `sheet` benutzen. Das löst Schritt 2.5.

## 6. Wohin die Teile ohne Bean gehen

| Teil in `ui.js` | Künftig |
|---|---|
| Kopf, Icons, Hilfen für HTML und Kalender, Bedienungshilfen, Aufbau nach Platz | Grundlage |
| Menüs und Sprechblasen | Bean `menu`, Abfragen bleiben bei `presentation` |
| Dialoge, Fenster in der Mitte mit Ziehen nach unten | Bean `sheet` |
| Rahmen und Rollbereich | Bean `scrollview` |
| Meldungen | Bean `alert` |
| Tastatur und sichtbarer Bereich | Bean `keyboardlayoutguide` |
| Messmodus | Bean `measure` |
| Backup-Datei | Anschlüsse `files` und `share`, Rest in `backup` |
| Abgleich zwischen Geräten | Anschluss `sync`, Bericht in `backup` |
| Gemerkte Werte je Gerät | Anschluss `storage` |

Neue Namen gibt es nur für diese Teile und für die neue Bean `badge` (3.1). Alle 35 Beans behalten ihren.

## 7. Was sich an Regeln ändert

Die meisten Regeln beschreiben Verhalten und ziehen unverändert zu ihrer Bean. Ändern müssen sich nur diese. Den Wortlaut lege ich dir je Etappe gesammelt vor:

| Etappe | Regel | Änderung |
|---|---|---|
| 1 | R-1.13, R-1.14, Designmodell 14, Zusammenarbeit 0 Nr. 2 und 9 | Ordner je Bean mit Steckbrief, eigene Prüfung je Bean, Hochladen mit Suche nach Geheimnissen; eingesetzt (Nutzer 26.12.2026, Sitzung AppDesign 0079, im Fenster). Die Bean-Liste entfällt, wenn keine App mehr `v5/` lädt |
| 1 | alle Stellen mit Namen von Ordnern oder Dokumenten, Zusammenarbeit 1 | neue Namen (1.6), aus ‚Designrichtlinie‘ wird ‚Designmodell‘ |
| 3 | Zusammenarbeit 0 Nr. 2 und 10 | AppDesign wird getrennt von den Apps geprüft, Prüfauswahl statt Stufen |
| 2 | Designmodell 15.18, R-9.2 | Das kleine Fenster nach dem Abgleichen nennt den Grund, z. B. dass ein Eintrag gelöscht bleibt (APD-204, Zentralkern-Architektur 8.11) |
| 2 | R-9.2, R-9.3 | Hinweis vor dem Abgleichen, wenn eine Uhr falsch geht (Zentralkern-Architektur 11.7) |
| 2 | Bean-Liste, `storage`: Meldung ‚Speichern fehlgeschlagen‘ | Hinweis ‚Noch nicht gespeichert‘ bleibt stehen, bis es gelungen ist (6.9) |
| 2 | Zusammenarbeit 0 Nr. 1 | Testfälle einer Bean stehen als Zusicherungen in ihrem Steckbrief (7.3) |
| 3 | R-3.2, R-3.9, Designmodell 2 bis 4, Zusammenarbeit 0 Nr. 23 | Apple ist der Vorgabe-Stil, die Bedienung bleibt nach Apple |
| 3 | R-3.3 | Bedeutung statt Farbton, denn Blau, Grün und Rot sind dann nur noch die Vorgabe (8.13). Grün steht auch für ‚erledigt‘, Orange für ‚Achtung‘ |
| 3 | Designmodell 2 und 3 | Farbpaare, Stufen für Abstände, Zahlen gleich breit (8.17) |
| 3 | Zusammenarbeit 0 Nr. 11 | große Änderungen testest du zuerst in der Testversion, ich frage dich jedes Mal vorher (16.6) |
| 3 | R-5.1, R-10.1, R-10.6, R-10.7 | Deutsch und Englisch, Zahlen und Datum nach der Sprache |
| 3 | R-10.3, R-10.4, Designmodell 1 | Paket je App, Dateien einer App, Anmeldung nur bei Apps mit Server |
| 3 | Zusammenarbeit 0 Nr. 8 und 9 | AppDesign und Apps werden getrennt veröffentlicht (14.5) |
| 4 | ganzes Designmodell | kurze Fassung für das Zusammenspiel, alles andere steht bei den Beans (4.5) |
| 4 | R-7.2 | lädt die App sich selbst neu, bleibt sie an derselben Stelle |
| 4 | R-6.6 | Tabelle zusätzlich am Desktop, nur mit der Kommerzanwendung |

## 8. Was du freigeben musst

**1. Das Konzept** als Version 1.0.0 – freigegeben (Nutzer 25.12.2026, Sitzung AppDesign 0077, im Fenster).

**2. Diesen Plan,** auch die Packliste als erste neue App – freigegeben (Nutzer 25.12.2026, Sitzung AppDesign 0077, im Chat).

**3. Eine Ausnahme für den Umbau** – freigegeben (Nutzer 24.12.2026) und eingesetzt in `Zusammenarbeitsmodell.md`, 0 Nr. 32, bis zum Ende des Umbaus:

> **Umbau auf AppDesign 6** (`notes/rebuild/Umsetzungsplan.md`): Abweichend von Nr. 21 und 22 gilt ein Ja je Etappe. Innerhalb einer freigegebenen Etappe baut und prüft Claude ohne weitere Rückfrage. Veröffentlicht wird nur mit eigenem Ja. Einen Usertest gibt es am Ende der Etappen 2, 3 und 4. Regeln ändert Claude weiter nur mit Ja zum Wortlaut (Nr. 29), gesammelt je Etappe. Kein Eintrag der Bestandsliste wird ohne Ja gestrichen.

**4. Zwei Hinweise für jeden Chat** – freigegeben (Nutzer 24.12.2026) und eingesetzt in 0 Nr. 33 und 34:

> **Zentralkern-Architektur:** Wer am Framework oder an einer neuen App arbeitet, liest vorher Kapitel 1 und das Kapitel zur Aufgabe und hält sich daran. Was davon gebaut ist, steht im Umsetzungsplan. Neue Erkenntnisse trägt Claude in derselben Version nach. Grundsätze, Schichten und Entscheidungen ändert nur der Nutzer.
>
> **Bean-Katalog:** Er ist die zentrale Drehscheibe für alle AD-Beans. Mit jeder Änderung an einer Bean zieht Claude in derselben Version Katalogseite, CHANGELOG und Änderungslog nach. Eine Änderung an einer Bean probiert der Nutzer zuerst dort als Entwurf aus.

In `CLAUDE.md`, Abschnitt ‚Zuerst lesen‘:

> 4. `Zentralkern-Architektur.md` und `notes/rebuild/Umsetzungsplan.md` (AppDesign) – Kapitel 1 und das Kapitel zur Aufgabe, wenn am Framework oder an einer neuen App gearbeitet wird

## 9. Risiken

| Risiko | Gegenmittel |
|---|---|
| Umbau zieht sich hin | jede Etappe ist für sich nützlich, nach Etappe 1 folgt eine verlässliche Schätzung |
| Gesten fühlen sich am Gerät anders an | eigener Schritt, deine Messungen werden nachgespielt, Usertest schon in Etappe 2 |
| Eine Prüfung zieht um, prüft aber nichts mehr | Gegenprobe in jedem Schritt (Kapitel 3) |
| Daten gehen beim Wechsel des Speichers verloren | Kopie des alten Bestands, Probe in beide Richtungen, vorher Backup |
| Beim Umziehen oder Kürzen geht eine Regel verloren | Nachweis für jeden Satz, Sperre, Gegenprüfung durch einen zweiten Chat, dein Ja zu jedem Wegfall (4.5) |
| Ein neuer Satz klingt gleich, bedeutet aber etwas anderes | Alt und Neu nebeneinander, Probe mit einem frischen Chat (4.5) |
| Ein Chat hält das Zielbild für gebaut | Hinweis vorne im Konzept, Stand in diesem Plan |

## 10. Danach: offene Themen

Diese Themen sind kein Teil des Umbaus. Sie bleiben im Backlog und bekommen dort danach wieder deine Priorität. Der Umbau verbaut keinem davon den Weg:

| Thema | Vorbereitet durch |
|---|---|
| **APD-46** Abschnittsköpfe, die oben stehen bleiben · **APD-47** aufklappbare Abschnitte · **APD-48** Umsortieren durch Ziehen | Bean `sidebarlist`, Seitenmuster (8.2) |
| **APD-49** Lade- und Fortschrittsanzeige | längere Vorgänge (6.8), entsteht schon in Schritt 2.4 |
| **APD-52** lange Listen schonend bauen | Grenzwerte (15.8) |
| **APD-55** Inhalt unter Glas-Leisten · **APD-57** Suche unten auf dem iPhone | Stile (8.3), Bean `searchfield` |
| **APD-59** Regel ‚ohne Ruckeln‘ | Grenzwerte (15.8) |
| **APD-60** Fotos ansehen | Speicher in der Datenbank (11.2) |

Die übrigen offenen Themen gehen im Umbau auf: APD-149, APD-136 und APD-142 (Schritte 1.1 bis 2.5 und 4.1), APD-147 (1.3 und 3.3), APD-203 (1.3), APD-204 (2.5), APD-70 (3.2), APD-202 (3.4). RLB-6 (Ausschreibungen umwandeln) ist erledigt, veröffentlicht als Import 1.6.0 am 25.12.2026.

## Änderungsverlauf

| Version | Datum | Änderung |
|---|---|---|
| 1.3.0 | 02.01.2027 | Schritt 2.5 in zwei Hälften, der Usertest 2.6 dazwischen, mit Messung des Starts am Gerät (Nutzer 02.01.2027, Sitzung AppDesign 0089, im Fenster) |
| 1.2.6 | 02.01.2027 | Nur der Stand: Schritt 2.4, Ablauf gebaut, die neue Vorlage läuft ohne eigene Verdrahtung (`notes/APD-149 0084 Stand 2.4 Teil A` bis `E`, `notes/APD-149 0088 Stand Abschluss 2.4.md`) |
| 1.2.5 | 01.01.2027 | Nur der Stand: Schritt 2.3, alle Anschlüsse gebaut (`notes/APD-149 0083 Stand Hilfsagenten.md`) |
| 1.2.4 | 31.12.2026 | Nur der Stand: Schritt 2.2, beide Ringe aufgelöst (5) |
| 1.2.3 | 31.12.2026 | Schritt 2.1 fertig, Entscheidungen dazu (Nutzer 31.12.2026, Sitzung AppDesign 0081, im Fenster): keine Web Components, Typen aus den Steckbriefen in Schritt 3.3 |
| 1.2.2 | 31.12.2026 | Nur der Stand: Etappe 1 erledigt, Sicherung erstellt, Etappe 2 freigegeben (Nutzer 31.12.2026, Sitzung AppDesign 0080, im Fenster) |
| 1.2.1 | 31.12.2026 | Nur der Stand: Etappe 1 bis auf die Antworten des Nutzers fertig; Ordner und Dokumente heißen wie in Schritt 1.6 |
| 1.2.0 | 26.12.2026 | Stand der Etappen 0 und 1, Oxlint entschieden (1.3), Ringe berichtigt (5), Zusammenarbeit 0 Nr. 2 und 10 erst in Etappe 3 (7); alte Fehler werden beim Umbau ihrer Bean behoben (3); Nutzer 26.12.2026, Sitzung AppDesign 0079, im Fenster |
| 1.1.0 | 25.12.2026 | Schritt 0.6 erledigt, mit dem fertigen Schalter statt eines eigenen Werkzeugs zum Sperren (Nutzer 25.12.2026, Sitzung AppDesign 0077, im Fenster und im Chat) |
| 1.0.0 | 25.12.2026 | Freigegeben; das Repo der Packliste heißt `PackListe` (3.5) (Nutzer 25.12.2026, Sitzung AppDesign 0077, im Chat) |
| 0.4.28 | 25.12.2026 | Schritt 3.5: Repo für die Packliste anlegen, nur mit Ja (Nutzer 25.12.2026, Sitzung AppDesign 0077, im Fenster) |
| 0.4.27 | 25.12.2026 | Schritt 0.4 und Kapitel 8: Das Konzept ist als 1.0.0 freigegeben (Nutzer 25.12.2026, Sitzung AppDesign 0077, im Fenster) |
| 0.4.26 | 25.12.2026 | Kapitel 8: Die technischen Festlegungen des Konzepts sind entschieden (Nutzer 25.12.2026, Sitzung AppDesign 0076, im Fenster) |
| 0.4.25 | 25.12.2026 | Schritt 1.3: Gitleaks, Oxlint statt ESLint (Nucleus/E-53; Nutzer 25.12.2026, Sitzung AppDesign 0076, im Fenster) |
| 0.4.24 | 25.12.2026 | Fertige Werkzeuge: ESLint als Versuch, axe-core und Stryker in 1.3, fast-check in 2.3 (Nucleus/E-51; Nutzer 25.12.2026, Sitzung AppDesign 0076, im Fenster) |
| 0.4.23 | 25.12.2026 | Schritt 2.1: Typprüfung mit dem fertigen Prüfer von TypeScript (Nucleus/E-50; Nutzer 25.12.2026, Sitzung AppDesign 0075, im Chat und im Fenster, Entscheidung an Claude übertragen) |
| 0.4.22 | 25.12.2026 | Speicher mit festen Fällen in 2.3, Stile in einer Datei in 3.1 (Nucleus/E-49; Nutzer 25.12.2026, Sitzung AppDesign 0075, im Fenster) |
| 0.4.21 | 25.12.2026 | Prüfung der Schichten in 1.3, 2.3 und 2.5 (Nutzer 25.12.2026, Sitzung AppDesign 0075, im Fenster) |
| 0.4.20 | 25.12.2026 | Das Zusammenarbeitsmodell bleibt 1:1, die kürzere Fassung entfällt (4.5, Kapitel 7; Nutzer 25.12.2026, Sitzung AppDesign 0075, im Fenster); das Designmodell trägt seinen neuen Titel |
| 0.4.19 | 25.12.2026 | Schritt 1.6 benennt auch die Dokumente um, mit Tabelle; Designmodell statt Designrichtlinie (Nutzer 25.12.2026, Sitzung AppDesign 0075, im Fenster) |
| 0.4.18 | 25.12.2026 | Neuer Schritt 0.6 Sperre gegen das Zusammenfassen; Seite ‚Dokumente‘ in 1.2; Kapitel 7: ‚ein Chat je Bean‘ war falsch und entfällt, Version im Dateinamen ist mit Zusammenarbeitsmodell 3.33.0 erledigt (Nutzer 25.12.2026, Sitzungen AppDesign 0063 und 0075) |
| 0.4.17 | 25.12.2026 | Satzliste gebaut (Schritt 0.5, Kapitel 2); Designrichtlinie in 1.2, 4.5 und Kapitel 7 (Nutzer 25.12.2026, Sitzung AppDesign 0063, im Chat) |
| 0.4.16 | 25.12.2026 | Kapitel 7: Version im Dateinamen, auch als Regel der Zusammenarbeit (Nutzer 25.12.2026, Sitzung AppDesign 0063, im Chat) |
| 0.4.15 | 25.12.2026 | Schritt 4.5: Zusammenarbeit wird mit fünf Sicherungen kürzer gefasst; Kapitel 7 um betroffene Regeln der Zusammenarbeit ergänzt (Nutzer 25.12.2026, Sitzung AppDesign 0063, im Chat) |
| 0.4.14 | 25.12.2026 | Kapitel 3: Innerer Code verlässt das Konzept, sobald er gebaut ist, mit Zuordnung zu den Schritten (Nutzer 25.12.2026, Sitzung AppDesign 0063, im Chat) |
| 0.4.13 | 25.12.2026 | Schritte 1.2, 2.1, 2.3 bis 2.5 und 3.1 sowie Kapitel 6 und 7 nach den 15 Punkten aus den Fachbüchern ergänzt (Nutzer 25.12.2026, Sitzung AppDesign 0063, im Chat) |
| 0.4.12 | 25.12.2026 | Kapitel 7: Testversion nur bei großen Änderungen und nach Rückfrage (Nutzer 25.12.2026, Sitzung AppDesign 0063, im Chat) |
| 0.4.11 | 25.12.2026 | Neuer Schritt 3.7 Testversion, Usertest der Packliste jetzt 3.8; 4.4 testet mit einer Kopie der Reisen; 2.3 und 2.5 nach den sieben Ergänzungen des Konzepts (Nutzer 25.12.2026, Sitzung AppDesign 0063, im Chat) |
| 0.4.10 | 25.12.2026 | Meldungen nach vier Regeln in Schritt 2.5, neue Backlog-Themen APD-203 und APD-204 zugeordnet, RLB-6 erledigt (Nutzer 25.12.2026, Sitzung AppDesign 0063, im Chat) |
| 0.4.9 | 25.12.2026 | Schritt 0.3 erledigt: Reiselogbuch 3.83.0 veröffentlicht, Usertest P-158 alles ok (Nutzer 25.12.2026, Sitzung AppDesign 0074, im Fenster) |
| 0.4.8 | 25.12.2026 | Schritt 1.6 steht wieder in der Tabelle von Etappe 1, breitere erste Spalte |
| 0.4.7 | 25.12.2026 | PDF: Seitenzahlen im Inhaltsverzeichnis (Nutzer 25.12.2026, Sitzung AppDesign 0063, im Chat), Verweise im Text antippbar, kurze Tabellen auf einer Seite |
| 0.4.6 | 25.12.2026 | Schritt 1.6: Ordnernamen auf Englisch, `fassung` erst in 4.5 (Nutzer 25.12.2026, Sitzung AppDesign 0063, im Chat) |
| 0.4.5 | 24.12.2026 | Frage nach einer Sicherung am Ende jeder Etappe (Nutzer 24.12.2026, Sitzung AppDesign 0063, im Chat) |
| 0.4.4 | 24.12.2026 | Ab Schritt 2.5 ein Chat je Bean möglich (Nutzer 24.12.2026, Sitzung AppDesign 0063, im Chat) |
| 0.4.3 | 24.12.2026 | PDF: Tipp oben rechts springt zum Inhaltsverzeichnis (Nutzer 24.12.2026, Sitzung AppDesign 0063, im Chat) |
| 0.4.2 | 24.12.2026 | Schritt 2.1: Versuch mit Typprüfung an `decimal` (Nutzer 24.12.2026, Sitzung AppDesign 0063, im Chat) |
| 0.4.1 | 24.12.2026 | Fünf Festlegungen des Konzepts entschieden (8), Fundliste in 2 berichtigt: Zwei offene Fenster standen schon im Konzept |
| 0.4.0 | 24.12.2026 | Vollständige Querprüfung von jeder Datei, jedem Absatz und jedem Namen im Code aus (Nutzer 24.12.2026, Sitzung AppDesign 0063, im Chat); Kapitel 2 neu, Kapitel 10 dazu, Schritte 1.3, 2.6 und 4.2 ergänzt |
| 0.3.1 | 24.12.2026 | Quellen genauer gesammelt (184 statt 186, abgeschnittene Adressen berichtigt), Links geprüft |
| 0.3.0 | 24.12.2026 | Quellen, Vergleichsbilder und Arbeitsdokumente in der Bestandsliste, neuer Schritt 1.5 (Frage des Nutzers 24.12.2026, Sitzung AppDesign 0063) |
| 0.2.1 | 24.12.2026 | Abschluss (4.5) genauer: Archiv statt Löschen, Link und Hinweise entfallen (Nutzer 24.12.2026, Sitzung AppDesign 0063, im Chat) |
| 0.2.0 | 24.12.2026 | Ausnahme und Hinweise freigegeben und eingesetzt (Nutzer 24.12.2026, Sitzung AppDesign 0063, im Chat); Plan im Bean-Katalog verlinkt; Schritt 3.2 mit gemeinsamen Wörtern |
| 0.1.0 | 24.12.2026 | Erste Fassung zur Freigabe (Nutzer 24.12.2026, Sitzung AppDesign 0063, im Chat: ‚zuerst den Abgleich vollständig machen, dann den Umsetzungsplan‘) |
