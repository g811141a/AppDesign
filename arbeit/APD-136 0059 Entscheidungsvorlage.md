# APD-136 AD-Beans, was noch fehlt – Entscheidungsvorlage (Sitzung AppDesign 0059)

**Stand 22.12.2026** · Vorarbeit nach 0 Nr. 25, nichts gebaut. Gelesen: `v5/ui.js`, `vorlage/index.html` und Bean-Katalog 5.16.0, Reiselogbuch 3.73.0. Angaben mit ‚etwa‘ sind Schätzungen, Zeilen zählen Kommentare mit.

**Worum es geht:** 39 Bausteine in `ui.js` (2802 Zeilen) sind noch keine Bean. Diese Vorlage sagt für jeden, was aus ihm wird. Die Pakete bauen auf den Stufen 2 bis 5 auf (APD-149, APD-142). Deshalb stehen hier nur Befund und Möglichkeiten, die Schnittstelle kommt je Paket vor dem Bau.

**Das Wichtigste:**

1. **Korrektur zu Stufe 4:** Die Vorlage APD-142 empfiehlt vier Feld-Beans ohne die Grund-Bean `field`. Das widerspricht R-1.13 (‚Feldarten bauen auf der Grund-Bean `field` auf‘). `field` muss also vorher kommen (Abschnitt 3).
2. **Alte Wege können weg:** Die App ruft `openMenu`, `openDialog`, `confirmPop` und `inform` nicht mehr auf. Nur Vorlage, Katalog, Prüfungen und `ui.js` selbst nutzen sie noch.
3. Nach den Stufen 2 bis 5 fehlen nur vier Pakete. Ein fünftes (Tastatur) sollte warten.

## 1. Was aus jedem Baustein wird

| Ziel | Bausteine | Zeilen |
|---|---|---|
| **Bleibt Funktion** (rechnet nur oder liefert HTML; dazu der Messmodus, den nur Claude braucht) | Version, Bewegung reduzieren, Icons, Leerer Zustand, Hilfen für Text und Zahlen, Suche nach Wörtern, Wachsen und Gleiten, Neuaufbau (`setHtml`, so entschieden), Teilen, Messmodus | 448 |
| **Stufe 3** `navigationbar` und `splitview` | Navigation und Gesten, Kopfzeile, Kompakte Ansicht | 329 |
| **Paket 1:** gehört zu `presentation` | Fenster und Meldung, Menü, Sprechblase, Schwebende Ebene, Blatt, Fokus und Tasten | 673 |
| **Paket 2:** neue Bean `field` | Löschknopf ⓧ, Cursor am Ende, Feldfehler, Großschreibung, Eingabetaste, Leerzeichen, Textfeld wächst | 289 |
| **Paket 3:** neue Bean `scrollview` | Rahmen und Rollbereich, Seite still, Oberster Eintrag, Textgröße, Titel antippen, Schnellroll-Griff, Schwebende Schaltfläche | 444 |
| **Paket 4:** kleine Beans | Offline 75, Großanzeige 81, Gekürzter Titel 65, Backup-Hilfen 48 (zur Bean `backup`) | 269 |
| **Paket 5:** zuletzt oder nie | Sichtbarer Bereich, Feld über der Tastatur | 350 |

## 2. Befund

| Nr. | Befund | Quelle |
|---|---|---|
| APD-136/X-1 | Die App ruft keinen der alten Wege mehr auf (je 0 Stellen). Die Vorlage nutzt `openMenu` 4-mal, `openDialog` 2-mal, `confirmPop` und `inform` je 1-mal, `dlgDirty` 4-mal, `dlg` 10-mal. | `index.html`, `vorlage/index.html`, gezählt |
| APD-136/X-2 | Für die alten Wege führt `presentation` eine eigene Kennung mit. 33 Zeilen in `ui.js` behandeln diesen Sonderfall. | `v5/ui.js` 603–606, 4783 |
| APD-136/X-3 | `ui.js` nutzt die alten Wege selbst: Abgleich, ‚Zuletzt gelöscht‘, Backup, Hinweisfenster. Sie müssen zuerst umgestellt werden. | `v5/ui.js` 1809, 1914, 2149, 2204, 2456, 2501 |
| APD-136/X-4 | Die 7 Bausteine für `field` prüft die Prüfseite schon einzeln, Teil `felder`. Der Umzug ändert also nichts Sichtbares und ist gut abgesichert. | `tests/pruefseite.mjs` |
| APD-136/X-5 | Seite still, Oberster Eintrag und Textgröße hängen im Kreis aneinander. Sie müssen zusammen umziehen, das empfahl auch der Befund U. | Zerlegung von `ui.js` · Befund U, U-35 Schritt 8 |
| APD-136/X-7 | **Der Bean-Katalog nutzt selbst kaum Beans:** nur `appearance` und `storage`. Mehr-Menü, Kopfzeile, Seitenleiste und Liste sind von Hand gebaut. 5 Katalogdateien führen noch alte Wege vor (`backup`, `longpress`, `recentlydeleted`, `sourcehighlight`, `swipeactions`). | `katalog/index.html` 132–244, `katalog/*.js` |
| APD-136/X-6 | Der Bean-Katalog zeigt `field` und `decimal` schon als geplant. | `katalog/index.html` 123–126 |

**So macht es Apple** (Namen der neuen Beans danach)

- `scrollview`: [`UIScrollView`](https://developer.apple.com/documentation/uikit/uiscrollview) bringt auch das Antippen der Statusleiste mit ([`scrollsToTop`](https://developer.apple.com/documentation/uikit/uiscrollview/scrollstotop)).
- `field`: [`UITextField`](https://developer.apple.com/documentation/uikit/uitextfield) hat die Löschen-Schaltfläche als Eigenschaft ([`clearButtonMode`](https://developer.apple.com/documentation/uikit/uitextfield/clearbuttonmode)).
- `largecontentviewer`: [`UILargeContentViewerInteraction`](https://developer.apple.com/documentation/uikit/uilargecontentviewerinteraction) für Schaltflächen, die nicht mitwachsen können.
- `pathmonitor`: [`NWPathMonitor`](https://developer.apple.com/documentation/network/nwpathmonitor) meldet Änderungen am Netz.
- `expansiontooltip`: Der volle Text eines gekürzten Titels heißt am Mac [`allowsExpansionToolTips`](https://developer.apple.com/documentation/appkit/nscontrol/allowsexpansiontooltips). Für iPad und iPhone habe ich kein Vorbild gefunden.
- Tastatur: [`UIKeyboardLayoutGuide`](https://developer.apple.com/documentation/uikit/uikeyboardlayoutguide) beschreibt den Platz, den die Tastatur einnimmt.

## 3. Stufe 4 mit `field`

Die Feldarten `decimal` und das Datumsfeld brauchen `field` als Grundlage. Das ist seit 17.11.2026 entschieden und steht in R-1.13.

- **a) Stufe 4 in zwei Versionen (Empfohlen):** zuerst `field` als reiner Umzug (Paket 2), danach `decimal`, `datepicker`, `dateformatter` und `textview`. `field` etwa 8 neue Testfälle und +1 min, die vier wie in der Vorlage APD-142 etwa 16 und +3 min. Ein voller Prüflauf mehr.
- b) Alles in einer Version: ein Prüflauf weniger, aber Umzug und neues Verhalten zugleich. Wird etwas rot, ist die Ursache schwerer zu finden.
- c) Ohne `field`, wie in der Vorlage APD-142 empfohlen: Dafür müsste R-1.13 geändert werden, und die Feldarten würden später noch einmal umgebaut.

Das ersetzt Frage 4 der Vorlage APD-142.

## 4. Reihenfolge der Pakete

| | a) Pakete 1 bis 4, Tastatur später **(Empfohlen)** | b) Nur Pakete 1 und 2 | c) Alle fünf Pakete |
|---|---|---|---|
| Paket 1, alte Wege weg | mit der ersten Version von Stufe 3 | ebenso | ebenso |
| Paket 2, `field` | vor Stufe 4 | ebenso | ebenso |
| Paket 3, `scrollview` | nach Stufe 5, eigene Version | erst bei Anlass | nach Stufe 5 |
| Paket 4, kleine Beans | danach, eine Version | erst bei Anlass | danach |
| Paket 5, Tastatur | neu entscheiden, wenn Paket 3 am Gerät ok ist | nie | zuletzt |
| Danach noch außerhalb von Beans | Tastatur und reine Funktionen | dazu `scrollview` und die kleinen Beans | nur reine Funktionen |
| Neue Testfälle (automatisch) | etwa 37 | etwa 12 | etwa 50 |
| Voller Prüflauf | etwa +7 min | etwa +1 min | etwa +10 min |

**Warum a:** Paket 3 hat das höchste Risiko, weil es Drehen und Rollen betrifft. Es ist aber auch der Teil, den jede App braucht. Paket 5 zeigt seine Fehler nur am Gerät, deshalb erst nach einem ruhigen Paket 3.

**Paket 1 im Einzelnen:** Vorlage und Bean-Katalog baut schon die Sitzung 0060 um, auch mit Fenstern, Sprechblase und Meldung. Die Prüfung APD-142/T-40 sucht dann nach allen vier alten Namen. Mehraufwand etwa 20 min.

**Vorlage und Bean-Katalog aus Beans (dein Auftrag vom 22.12.2026, ‚gleich umbauen‘):** Beide sollen selbst aus den Beans bestehen, die sie zeigen. Was mit den heutigen Beans geht, baut die Sitzung 0060 sofort auf dem Zweig `vorarbeit-prio1`. Veröffentlicht wird es erst nach deinem Ja:

| Wann | Vorlage | Bean-Katalog |
|---|---|---|
| jetzt (0060) | Menüs, Fenster, Sprechblase und Meldung über `commands` und `presentation` | Mehr-Menü über `commands`, Liste mit `scrollanchor`, die 5 Katalogdateien ohne alte Wege |
| mit Stufe 2 | Vorschau mit `quicklook` | – |
| mit Stufe 3 | `navigationbar`, `splitview` | ebenso |
| mit `field` und Paket 3 | Felder, Rollen | Rollen |

Der Nutzen: Jede neue Bean wird an zwei echten Seiten erprobt, bevor eine App sie bekommt. Die Prüfung APD-142/T-40 liest dann auch `katalog/`.

**Wortlaut:** jetzt keiner. Je Paket kommen neue Zeilen in die Liste der AD-Beans (15), mit Freigabe vor dem Bau.

## 5. Entscheidungen für das Sammelfenster

| Nr. | Frage | Empfehlung |
|---|---|---|
| 1 | Stufe 4: a) `field` in eigener Version davor, b) alles zusammen, c) ohne `field` und R-1.13 ändern? | **a** |
| 2 | Pakete: a) 1 bis 4, Tastatur später, b) nur 1 und 2, c) alle fünf? | **a** |

**Wirkung (0 Nr. 31):** Qualität: eine zweite App bekommt Rollen, Drehen und Felder fertig geprüft · Token: je Paket ein Hilfsagent, dafür entfällt der Sonderfall der alten Wege · Zeit: etwa +7 min je vollem Prüflauf und bis zu 3 volle Prüfläufe mehr (`field`, `scrollview`, kleine Beans).
