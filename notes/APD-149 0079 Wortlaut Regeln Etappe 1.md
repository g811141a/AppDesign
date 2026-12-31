# Wortlaut der Regeln, die sich mit Etappe 1 ändern

**Stand 26.12.2026** · Sitzung AppDesign 0079 · **freigegeben und eingesetzt** (Nutzer 26.12.2026, Sitzung AppDesign 0079, im Fenster: ‚Ja, alle‘). Bis Schritt 1.6 steht in den Regeltexten noch `werkzeug/` statt `tools/`

Es ändert sich nur, was sonst falsch oder unvollständig wäre. Bis Etappe 4 gelten zwei Stände nebeneinander: `v5/` ist, was Apps laden, `v6/` ist der Umbau. Deshalb wird meist ergänzt und nichts ersetzt. Die Namen von Ordnern und Dokumenten sind schon die neuen aus Schritt 1.6.

## 1. R-1.13: Ordner je Bean und Steckbrief

**Bisher:** unverändert, der ganze Text bleibt.

**Neu, am Ende des Regeltexts angefügt:**

> In AppDesign 6 (`v6/`) hat jede Bean einen Ordner `v6/beans/<kennung>/` mit Code, Aussehen und Steckbrief `bean.json`. Der Steckbrief nennt Schnittstelle, Abhängigkeiten, Regeln, Erfahrungen, Quellen und Abweichungen der Bean. Wer dort eine Bean ändert, liest vorher `node tools/brief.mjs <kennung>` und zieht den Steckbrief in derselben Änderung nach

**Neu in der Spalte Prüfung, am Ende angefügt:**

> · `tools/beans.mjs --check` (Steckbriefe ↔ Code in `v6/`, keine neuen Ringe) · `tools/layers.mjs` (keine neuen Verstöße gegen die Schichten)

**Warum nicht gleich ‚Steckbrief als einzige Quelle‘:** Die Liste in Abschnitt 15 wird noch gebraucht. `checkBeans` vergleicht sie mit `v5/`, und das Reiselogbuch prüft damit. Sie entfällt, wenn keine App mehr `v5/` lädt.

## 2. R-1.14: Schnittstelle

**Bisher:** unverändert.

**Neu, am Ende des Regeltexts angefügt:**

> In AppDesign 6 steht die Schnittstelle einer Bean in ihrem Steckbrief (R-1.13)

## 3. Designmodell 14: Inhalt des Repos

**Neu, eigener Punkt nach ‚Feste Fassung‘:**

> - **AppDesign 6 im Umbau** (`v6/`, Umsetzungsplan): der Code von 5.26.0, zerlegt in Grundlage (`base/`), Beans (`beans/`) und Anschlüsse (`ports/`). Keine App lädt ihn. `node tools/assemble.mjs --check` vergleicht ihn zusammengesetzt mit seiner Fassung. Wird `v5/` in der Zeit des Umbaus korrigiert, kommt dieselbe Korrektur in derselben Version auch nach `v6/`.

**Warum der letzte Satz:** Ohne ihn ginge eine Korrektur für das Reiselogbuch beim Umstellen wieder verloren. Das ist neu und steht so nicht im Plan.

## 4. Zusammenarbeitsmodell 0 Nr. 9: Veröffentlichen

**Neu, am Ende vor ‚Prüfung:‘ eingefügt:**

> Jeder Zweig wird mit `node tools/secrets.mjs --push origin <Zweig>` hochgeladen: Es sucht zuerst nach Passwörtern und Schlüsseln und lädt nur hoch, wenn keine da sind.

## 5. Zusammenarbeitsmodell 0 Nr. 2 und 10: Empfehlung, jetzt noch nicht zu ändern

Der Plan sieht für Etappe 1 vor: ‚AppDesign wird getrennt von den Apps geprüft, Prüfauswahl statt Stufen‘. Das Werkzeug für die Prüfauswahl entsteht aber erst in Schritt 3.3. Bis dahin prüft `los` weiter in den drei Stufen. Eine Regel, die etwas beschreibt, das es noch nicht gibt, widerspräche 0 Nr. 3 (‚nur, was heute gilt‘).

**Empfehlung:** Nr. 2 und 10 bleiben, wie sie sind, und ändern sich mit Schritt 3.3. Im Plan, Kapitel 7, wandert die Zeile von Etappe 1 nach Etappe 3.

**Schon jetzt sinnvoll ist ein Satz in Nr. 2,** am Ende vor ‚Prüfung:‘:

> Beim Umbau auf AppDesign 6 läuft nach jeder Änderung an einer Bean ihre eigene Prüfung, alt gegen neu, in Chromium und WebKit (`node tests/bean.mjs <kennung>`).

## Was du dazu entscheidest

| Nr. | Frage | Empfehlung |
|---|---|---|
| 1 bis 4 | Wortlaut einsetzen? | ja |
| 5a | Nr. 2 und 10 erst mit Schritt 3.3 ändern? | ja |
| 5b | Satz zur Prüfung je Bean in Nr. 2? | ja |
