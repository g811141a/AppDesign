# Versuch: `decimal` als Web Component

**Stand 31.12.2026** · Schritt 2.1, Teil B (APD-149) · Sitzung AppDesign 0081, Hilfsagent · gebaut nur im Notizordner, nichts davon steht in `v6/`

## Ergebnis

**Empfehlung: keine Web Components. Die Beans bleiben Funktionen mit `disconnect()`.**

- **Mit Shadow DOM** bricht, was AppDesign ausmacht: ⓧ, Rückgängig, ‚Fertig‘, Bezeichnung, Neuaufbau mit Cursor im Feld. 26 von 33 Schritten der Bean-Prüfung werden rot.
- **Ohne Shadow DOM** läuft fast alles, aber es schützt nichts. Der einzige Gewinn ist, dass die Bean von selbst endet, wenn ihr Element verschwindet.
- **Den Schutz gibt es billiger:** Die Prüfung der Schichten sieht heute keine fremden CSS-Klassen. Eine kleine Ergänzung würde sie melden, ohne eine Bean umzubauen.

**Zwei Bauweisen:** Beide legen um die umgebaute Bean ein Element `<ad-decimal>`. Es legt die Bean an, sobald es in der Seite steht, und ruft `disconnect()`, wenn es herausgenommen wird. Mit Shadow DOM kommen eigene Regeln für das Aussehen dazu, und die Bean fragt das Element mit Cursor bei ihrem eigenen Bereich ab statt beim Dokument.

## Größe und Tempo

| | heute | ohne Shadow DOM | mit Shadow DOM |
|---|---|---|---|
| Code | 140 Zeilen, 12.022 Bytes | 164 Zeilen, 14.055 Bytes | 187 Zeilen, 16.595 Bytes |
| Aussehen der Bean | 8 Zeilen, 1.010 Bytes | gleich | im Code doppelt, dazu 13 Regeln aus der Grundlage und `field` |
| 100 Felder in Chromium, zwei Messungen | 3,5 und 4,6 ms | 5,3 und 6,3 ms | 5,5 und 6,4 ms |
| 100 Felder in WebKit, zwei Messungen | 9 und 9 ms | 12 und 11 ms | 12 und 12 ms |

Mittlerer Wert aus je 60 Läufen auf drei neuen Seiten, bis die Lage berechnet ist. Das Tempo spricht für keine Seite: Selbst 100 Felder brauchen weniger als ein Bild (16 ms).

## Was bricht

Gleich in Chromium und WebKit, wenn nichts anderes dabeisteht.

| | heute | ohne Shadow DOM | mit Shadow DOM |
|---|---|---|---|
| Aussehen beim Öffnen des Katalogs | – | gleich, Punkt für Punkt | gleich, aber nur mit den doppelten Regeln |
| ⓧ erscheint, leert, Pfeil holt zurück | ja | ja | **nein** |
| ‚Fertig‘ auf der Tastatur und Eingabetaste | ja | ja | **nein** |
| `document.activeElement` ist das Feld, `AD.field.active` kennt es (Grundlage für `keyboardlayoutguide`) | ja | ja | **nein** |
| `label for`: Tippen auf die Bezeichnung setzt den Cursor | ja | ja | **nein**, erst wenn das Element selbst als Formularfeld angemeldet ist |
| Name für VoiceOver (`ariaSnapshot`) | ‚Betrag‘ | ‚Betrag‘ | **‚0,00‘**, auch mit angemeldetem Formularfeld |
| axe-core am Feld | nichts | nichts | nichts, der falsche Name fällt ihm nicht auf. Beim Fehler im Katalog ein Fund: Feld ohne Bezeichnung |
| `setHtml` mit Cursor im Feld, HTML wie im Reiselogbuch heute | Feld bleibt | **Feld wird ersetzt** | **Feld wird ersetzt** |
| dasselbe, wenn die App `<ad-decimal>` ins HTML schreibt | – | Feld bleibt | **Feld wird ersetzt** |
| `validation`, `guidedform` und Prüfungen finden das Feld mit `querySelectorAll('input')` | ja | ja | **nein** |
| Schriftgröße (Feld und Einheit, 17 auf 53 px) | wächst | wächst | wächst |
| HTML als Text (`innerHTML`), so entstehen Vorschau und Druck | vollständig | vollständig | **leer** |
| Kopie des Elements (`cloneNode`) | mit Wert | ohne Wert, die Kopie fängt neu an | ohne Wert |
| Stil der App trifft das Innere | ja | ja | nein |
| Bean endet von selbst, wenn ihr Element verschwindet | nein | ja | ja |

Direkt gedruckt wird die Seite nie, in allen drei Fällen ist `#app` beim Drucken ausgeblendet.

**Namen:** 12 der 39 Beans haben eine Eigenschaft oder Methode, die jedes HTML-Element schon anders benutzt, z. B. `title`, `style`, `remove`, `id`, `hidden`. Sie müssten umbenannt werden. Außerdem bekommt eine Bean als Element alle Namen eines HTML-Elements dazu, ihre Schnittstelle ist dann nicht mehr klein (7.5).

**`<input is="ad-decimal">`**, ein erweitertes Eingabefeld ohne Hülle, geht in WebKit nicht, in Chromium schon.

## Wie viele Fälle ohne Änderung laufen

| iPad quer, hell, beide Browser gleich | ohne Shadow DOM | mit Shadow DOM |
|---|---|---|
| Schritte der Bean-Prüfung ohne rote Zusicherung | 32 von 33 | 7 von 33 |
| Schritte mit gleichem Bild | 33 von 33 | 3 (Chromium), 5 (WebKit) |
| gemeinsame Feldprüfung | 31 von 31 | bricht ab, findet kein Feld |

- **Der eine rote Schritt** ohne Shadow DOM zählt Elemente am alten Platz, das ist kein Fehler im Verhalten.
- **Nicht gezählt** ist der Vergleich des Aufbaus: Er ist immer rot, weil ein Element dazukommt.
- Bei Shadow DOM liegt ein Teil an den Prüfungen: Sie suchen mit `getElementById`. Ein abgebrochener Schritt macht auch die Bilder danach ungleich. Wie viel davon sich allein mit einem anderen Griff behebt, ist nicht gemessen. Was die Tabelle oben mit ‚nein‘ nennt, bleibt auch dann kaputt.
- iPhone, dunkel und ein echtes VoiceOver sind nicht geprüft.

## Was es an Schutz bringt

| Verstoß | Prüfung der Schichten heute | ohne Shadow DOM | mit Shadow DOM |
|---|---|---|---|
| Bean ruft eine andere auf, die ihr Steckbrief nicht nennt | rot | nichts zusätzlich | nichts zusätzlich |
| Bean greift auf die CSS-Klasse einer anderen zu | **sieht sie nicht** | nichts | wirkt nicht mehr |
| Stil der App ändert das Innere einer Bean | **sieht sie nicht** | nichts | wirkt nicht mehr |

Heute gibt es 112 solche Zugriffe auf fremde Klassen in `v6/`: 84 im Aussehen (25 Paare) und 28 im Code (19 Paare). Mit Shadow DOM hören alle auf zu wirken und müssten vorher gelöst sein.

## Aufwand für alle 39 Beans (geschätzt)

| | Was zu tun wäre | Schätzung |
|---|---|---|
| **ohne Shadow DOM** | Hülle einmal für alle (24 Zeilen), sinnvoll nur für die 15 Beans, die je Verwendung an einem Element hängen. Die anderen 24 gibt es einmal je App oder sie haben kein eigenes Element. Dazu Namen in den betroffenen Beans und das HTML der Apps | 1 bis 2 Sitzungen |
| **mit Shadow DOM** | dazu 112 Zugriffe auf fremde Klassen, 44 Stellen mit `document.activeElement`, 72 mit `e.target` und 51 mit `closest` ansehen, `field`, `setHtml` und `keyboardlayoutguide` neu bauen, Griffe aller Prüfungen umstellen | 8 bis 15 Sitzungen, mit hohem Risiko für die Bedienung |

Die Zahlen der Stellen sind gezählt, die Sitzungen geschätzt.

## Vorschlag statt Web Components

1. **`tools/layers.mjs` ergänzen:** CSS-Klassen einer anderen Bean (`.ad-<name>`) melden, die 112 bekannten als Liste, die nur kürzer werden darf. Aufwand klein, ein guter Platz dafür ist Schritt 2.2.
2. **Ende einer Bean** übernimmt der Container (6.5), er kennt alle, die er angelegt hat. `disconnect()` ist dafür da.
3. **Neu überlegen** nur, wenn jemand einzelne Beans außerhalb von AppDesign benutzen will.
