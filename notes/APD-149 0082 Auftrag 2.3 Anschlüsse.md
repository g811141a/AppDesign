# Auftrag Schritt 2.3: Anschlüsse, zwei Teilaufträge zugleich

**Stand 31.12.2026** · Sitzung AppDesign 0082 · **Entwurf,** beginnt erst nach dem vollen Lauf am Ende von 2.2. Die Hauptsitzung prüft ihn vorher gegen den Stand nach dem ersten Ring. Dazu gilt der gemeinsame Auftrag (`notes/APD-149 0081 Auftrag Hilfsagenten.md`).

**Lesen:** Zentralkern-Architektur 4.1, 10, 11.2, 11.3, 11.5, 11.7, 15.10 · `notes/APD-149 0081 Anleitung Umbau.md` · Teil S zusätzlich `notes/APD-149 0079 Stand 1.3b Gruppe E.md` ab ‚Verloren‘ und `notes/APD-149 0081 Stand 2.2 Zweiter Ring.md`, ‚Rest für 2.3‘

## Der Vertrag, gilt für beide Teile

- **Ein Ordner je Anschluss:** `v6/ports/<name>/port.js`, daneben `test.mjs` mit **einer** Prüfung für alle Fassungen (Browser und Arbeitsspeicher). Eine Fassung ohne Browser gibt es für jeden Anschluss, damit Beans ohne Gerät prüfbar sind.
- **Ein Anschluss kennt nur die Grundlage.** Er gibt ein Ergebnis zurück oder wirft einen Fehler mit festem Namen (Tabelle in Kapitel 10). Er zeigt nichts an.
- **Fehlernamen und ihre Texte** stehen einmal in `v6/base/errors.js`. Heutige Texte bleiben wörtlich. Ein neuer Text kommt mit Vorschlag in die Stand-Datei, nicht in den Code. Unbekannte Fehler gehen unverändert weiter.
- **Immer asynchron,** mit einer Ausnahme bis 2.4: Darstellung und Daten werden heute beim Start sofort gelesen. Diese Stellen bekommen eine benannte sofortige Fassung (`localStorage`), mit einer Zeile, dass 2.4 sie ablöst.
- **Safari:** Teilen und Kopieren gehen nur direkt aus einem Tipp heraus. Vor `navigator.share` und `clipboard.writeText` steht kein `await` auf etwas anderes.
- **Öffentliche Schnittstelle der Beans** bleibt gleich. Apps ändern in 2.3 nichts.
- **`tools/layers.json`:** Jede gelöste Stelle verschwindet aus der Liste. Eine Ausnahme mit Grund gibt es nur für den Service Worker selbst (steht schon dort).

## Wem was gehört

| | Teil S: Speicher und Abgleich | Teil G: Dateien, Teilen, Netz |
|---|---|---|
| Ordner | `v6/ports/storage/`, `v6/ports/sync/`, `v6/beans/storage/`, `v6/beans/backup/`, `v6/beans/quicklook/` (nur die Anmeldung des Berichts) | `v6/ports/files/`, `share/`, `print/`, `network/`, `clipboard/`, `update/`, `v6/beans/application/`, `pathmonitor/`, `quicklook/` (Drucken) |
| Grundlage | `v6/base/days.js` (neu) | `v6/base/errors.js` (neu, zuerst, eigener Commit) |
| `keyboardlayoutguide` (`localStorage`, gemerkte Tastaturhöhe) | ja | nein |

`quicklook/bean.js` teilen sich beide: Teil G zuerst, Teil S erst nach dessen Commit. Gemeinsame Dateien (`order.json`, `layers.json`, `dependencies.json`, `known-cycles.json`, `mutation.json`) ändert jeder in **einem** kurzen Schritt direkt vor seinem Commit und erzeugt sie dabei neu, nie von Hand zusammengeführt.

## Teil S

1. **Fachlicher Kern aus dem Konzept:** `merge.js`, `store.js`, `storage.js`, `days.js` aus `notes/rebuild/code/` nach `v6/` holen, mit ihren Prüfungen aus `check.mjs`, `browser.mjs` und `generated.mjs`. Im Konzept steht danach die echte Datei (`tools/concept-code.mjs`). `tools/mutation.json` nachziehen, `generated.mjs` über `tools/external.mjs` einbinden (feste Version von fast-check).
2. **Fälle der Datenbank:** zwei Fenster zugleich, großer Eintrag, Foto, Abbruch mitten im Schreiben, endgültig Gelöschtes kommt nicht wieder, unlesbare Daten bleiben als Kopie. In Chromium und WebKit, je mit Gegenprobe.
3. **Bean `storage`** spricht nur noch mit dem Anschluss. Die Daten bleiben in 2.3 in `localStorage`, unter denselben Schlüsseln. Auf die Datenbank stellt 2.4 um, weil erst dort der Start warten kann. Schreib in die Stand-Datei, was die Umstellung braucht, auch die Übernahme vorhandener Daten.
4. **Zwei alte Fehler beim Speichern** (`Stand 1.3b Gruppe E`): Fall A, unlesbarer Text wird überschrieben: vorher immer eine Kopie. Fall B, Speichern scheitert nach ‚Ersetzen‘: Der alte Stand bleibt auch in der App, und statt ‚✅ Abgeglichen‘ steht nur die Fehlermeldung. Zuerst eine Prüfung, die an der alten Bean rot ist. Der Unterschied kommt in `changes`.
5. **`sync` ohne Beans:** Bericht, Abfrage und Ergebnisfenster ziehen nach `backup`, die Anmeldung `reportViewer` ebenso. **Kein neuer Ring:** `backup` ruft nie `createQuicklook`. `openReport`, `ask` und `showResult` bleiben als Namen an `createSync` erreichbar, angemeldet von `backup`. Fehlt `quicklook`, sagt die Meldung das klar, statt abzubrechen.
6. **Zusammenführen:** Das heutige `merge` von `sync` bleibt in Kraft, die 24 Fälle aus `tests/abgleich.mjs` gelten. Vergleiche es mit `merge.js` (ausgedachte Fälle) und schreib jeden Unterschied auf, mit Empfehlung. Umgestellt wird nichts, was ein anderes Ergebnis liefert.
7. **Uhren und Zeitzonen** (11.7): Fälle für mindestens drei Zeitzonen, die Zeitumstellung, eine Uhr vor und eine nach. Die neue Meldung ‚Uhr geht falsch‘ ist sichtbar und kommt nur als Muster mit Wortlaut in die Stand-Datei.
8. **Datei zuerst ganz prüfen** (11.5): Prüf-Funktion mit Fällen. Was Benutzer davon neu sehen, nur als Muster.

## Teil G

1. **`base/errors.js`** mit den sechs Namen und den heutigen Texten.
2. **`files`, `share`:** bestehenden Code auf den Vertrag bringen. Der Ergebnistext (`shareResultText`) gehört nicht in den Anschluss, sondern zu dem, der ihn anzeigt.
3. **`print`:** das Drucken aus `quicklook`, mit Aufräumen danach und dem Zeitgeber wie heute.
4. **`network`:** `navigator.onLine`, `online`, `offline` und das Gespräch mit dem Service Worker aus `pathmonitor`. Höchstwartezeit für jeden Aufruf, der heute keine hat, als Vorschlag in die Stand-Datei.
5. **`update`:** Anmelden des Service Workers und Frage nach der Version aus `application`.
6. **`clipboard`:** nur, wenn heute etwas kopiert. Sonst Vertrag und Fassung ohne Benutzer weglassen und das in der Stand-Datei nennen.
7. **`identity`** gehört zur Kommerzanwendung und kommt hier nicht vor.

## Fertig, wenn

- keine Bean mehr direkt mit dem Gerät spricht: `node tools/layers.mjs --check` nennt in `known` weder Gerätezugriffe in Beans noch Beans in Anschlüssen
- die Prüfung jedes Anschlusses in allen Fassungen grün ist, jede Gegenprobe rot
- alle geänderten Beans und ihre Benutzer in beiden Browsern grün sind, `tests/abgleich.mjs` wie in 2.2 mit der Kopie des Reiselogbuchs
- Stand-Datei `notes/APD-149 0082 Stand 2.3 Teil <S|G>.md`, Commit und Push fertig sind
