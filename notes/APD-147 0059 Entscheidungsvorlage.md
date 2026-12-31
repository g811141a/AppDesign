# APD-147 Schneller prüfen – Entscheidungsvorlage (Sitzung AppDesign 0059)

**Stand 22.12.2026** · Vorarbeit nach 0 Nr. 25, nichts gebaut. Grundlage: alle Fassungen 5.0.0 bis 5.16.0, `index.html` der App-Versionen, `tests/lauf.mjs`, `werkzeug/pruefstufe.mjs`. Angaben mit ‚etwa‘ sind Schätzungen.

**Worum es geht:** Offen sind drei Ideen: jede Prüfung einer Bean zuordnen (Idee E), grüne Ergebnisse in die nächste Version mitnehmen und 4 statt 3 Läufe gleichzeitig. Ein voller Prüflauf brauchte laut den Berichten zuletzt 100 bis 106 min für 200 Läufe.

**Empfehlung:** Die ersten beiden nicht bauen, die dritte einmal versuchen. Mehr bringt eine **neue Prüfstufe ‚Werkzeug‘** für Versionen, die an App und Bausteinen nichts ändern.

## 1. Befund

| Nr. | Befund | Quelle |
|---|---|---|
| APD-147/X-1 | **Die Zuordnung zu Beans spart nichts.** 8 der 17 Versionen seit 5.1.0 änderten den Code von `ui.js`. In allen 8 änderte sich auch der gemeinsame Teil außerhalb der Beans. Dann kann jede Bean betroffen sein, und keine Prüfung darf entfallen. | Vergleich aller Fassungen ohne Kommentare und Versionsnummern |
| APD-147/X-2 | **Manche Versionen ändern gar nichts, was die App ausliefert.** Bei 5.3.0, 5.8.0 und 5.9.0 waren `ui.js`, `design.css`, `serviceworker.js`, Vorlage, Bean-Katalog und App-Code gleich, ebenso die Prüfdateien, die die App öffnen. Trotzdem gilt für sie Stufe voll. Das sind 3 von 15 Versionen seit 5.3.0. | derselbe Vergleich, dazu `index.html` je App-Version |
| APD-147/X-3 | Bei 5.8.0 und 5.9.0 wurde das Prüfwerkzeug `lauf.mjs` selbst geändert. Dafür gibt es einen Selbsttest, den `los` vorher startet. | Fassungen, 0 Nr. 9 |
| APD-147/X-4 | Grüne Ergebnisse stehen nur in `tests/out/gruen.json`, und das ist nicht im Repo. In der nächsten Sitzung sind sie weg. Für die Übernahme in die nächste Version müssten sie mit veröffentlicht werden. | `tests/lauf.mjs` 247–275 |
| APD-147/X-5 | Eine kleinere Stufe gibt es schon: Stufe Text vergleicht mit dem letzten veröffentlichten Stand und braucht keine gespeicherten Ergebnisse. Genauso ließe sich ‚Werkzeug‘ erkennen. | `werkzeug/pruefstufe.mjs` |
| APD-147/X-6 | 4 Läufe gleichzeitig waren in der Stichprobe 30 % schneller, ohne Wackler. Ein Durchgang je Einstellung reicht aber nicht als Beweis: In 5.6.0 brachte Volllast drei rote Läufe (Sitzung 0031). | Messung unten |

**4 statt 3 Läufe gleichzeitig** (12 Prüfdateien, 18 Läufe, nur WebKit, 4 Kerne, je ein Durchgang):

| gleichzeitig | Dauer | grün beim ersten Versuch |
|---|---|---|
| 3 (heute) | 7:26 min | 18 von 18 |
| 4 | 5:12 min | 18 von 18 |

**Blick in den Bean-Katalog und Apple-Abgleich:** entfällt, nur Werkzeuge.

## 2. Möglichkeiten

| | a) Neue Stufe ‚Werkzeug‘ **(Empfohlen)** | b) Grüne Ergebnisse über Versionen | c) Nichts ändern |
|---|---|---|---|
| Was sie tut | Sind Auslieferung und App gleich wie im letzten voll geprüften Stand, laufen nur die Grundprüfungen, die Selbsttests und alle Prüfungen, deren Prüfdatei oder geladenes Modul sich geändert hat | Jede Prüfung mit gleicher Prüfsumme wird aus der vorigen Version übernommen | – |
| Spart | bei etwa jeder 5. Version fast den ganzen Prüflauf, rund 100 min | dasselbe, dazu bei wenigen Versionen etwa 12 min für Katalog und Prüfseite | nichts |
| Risiko | gering: Im Zweifel voll, und jede Änderung an Code oder CSS bleibt voll | höher: Prüfsummen müssen Versionsnummern herausrechnen, Ergebnisse müssen ins Repo | keines |
| Aufwand | `pruefstufe.mjs` und `veroeffentlichen.mjs` mit Selbsttest, etwa 1 h | `lauf.mjs`, `veroeffentlichen.mjs`, Ablage im Repo, etwa 3 h | – |
| Neue Testfälle (automatisch) | 7 im Selbsttest, voller Prüflauf +0 min | etwa 12, +0 min | 0 |

**Idee E** wird damit nicht mehr gebraucht. Ihr Ziel, eine Bean nur nach einer Änderung zu prüfen, erfüllt a auf der Ebene der ganzen Fassung.

## 3. Testfall-Liste (für a)

Alle im Selbsttest `werkzeug/veroeffentlichen-selbsttest.mjs`.

| Nr. | Änderung gegenüber `main` | Erwartet |
|---|---|---|
| APD-147/T-35 | nur Zusammenarbeit, CHANGELOG, Versionsstellen | Stufe Werkzeug, nur Grundprüfungen |
| APD-147/T-36 | dazu `tests/hig.mjs` | Stufe Werkzeug mit allen Prüfungen, die `hig.mjs` laden |
| APD-147/T-37 | dazu `tests/lauf.mjs` | Stufe Werkzeug, Selbsttest von `lauf.mjs` läuft |
| APD-147/T-38 | eine Codezeile in `v5/ui.js` | voll |
| APD-147/T-39 | ein Wert in `v5/design.css`, in `katalog/` oder in der Vorlage | voll |
| APD-147/T-40 | eine Codezeile in `index.html` der App | voll |
| APD-147/T-41 | Stufe Werkzeug, aber die vorige Version lief nicht voll | voll |

Gegenprobe: Der Vergleich von `ui.js` ist abgeschaltet → APD-147/T-38 muss rot werden.

## 4. Wortlaut-Entwurf (für a, Zusammenarbeit 0 Nr. 2)

**Alt:** „in einer von zwei Stufen: **Stufe Text**, wenn sich nur Texte der App geändert haben (…)“
**Neu:** „in einer von **drei** Stufen: **Stufe Text**, wenn sich nur Texte der App geändert haben (…); **Stufe Werkzeug, wenn `ui.js`, `design.css`, `serviceworker.js`, Vorlage, Bean-Katalog und App ohne Versionsstellen gleich sind wie in der vorigen, voll geprüften Version – dann die Grundprüfungen, die Selbsttests und alle Prüfungen, deren Prüfdatei oder geladenes Modul sich geändert hat, in Chromium und WebKit;**“

**Alt:** „**Eine Bean wird einmal geprüft** (gilt, sobald APD-147 das Werkzeug dafür gebaut hat): Ihre Prüfungen laufen nur, wenn eine AppDesign-Version sie ändert, oder wenn die App eine falsche oder fehlende Reaktion von ihr zeigt; der Prüflauf einer App-Version prüft das Ergebnis in der App.“
**Neu:** entfällt.

Dazu kommen die Stellen, die ‚Stufe Text bzw. voll‘ nennen (0 Nr. 21, AppDesign-`CLAUDE.md`): ‚Stufe Text, Werkzeug bzw. voll‘.

## 5. Bau-Frage (Entwurf)

**Soll ich die neue Stufe ‚Werkzeug‘ mit der nächsten AppDesign-Version bauen (Prüflauf Stufe voll)?** Am besten zusammen mit APD-149 Stufe 2, die ohnehin voll läuft.

- **AD-Bean:** keine, weil nur Werkzeuge geändert werden.
- **Umsetzung:** Hauptsitzung, 3 Dateien (`pruefstufe.mjs`, `veroeffentlichen.mjs`, Selbsttest), etwa 30 min reine Umsetzung. Dauert es länger, übernimmt ein Hilfsagent (0 Nr. 30).
- **Vorprüfungen:** b) knapp **(Empfohlen)**: Selbsttest mit Gegenprobe, etwa 5 min.

## 6. Entscheidungen für das Sammelfenster

| Nr. | Frage | Empfehlung |
|---|---|---|
| 1 | Neue Stufe ‚Werkzeug‘: a) ja, b) grüne Ergebnisse über Versionen, c) nichts? | **a** mit dem Wortlaut aus Abschnitt 4 |
| 2 | 4 statt 3 Läufe gleichzeitig: a) beim nächsten vollen Prüflauf einmal versuchen, b) nein, c) sofort als neuer Standard? | **a**: Ein Wackler läuft sofort allein nach, das Risiko ist also begrenzt. Die Regel ‚höchstens Kerne − 1‘ (0 Nr. 2) bleibt, bis die Zahlen des Versuchs vorliegen |

**Wirkung (0 Nr. 31):** Qualität gleich, jede Änderung am Code läuft weiter voll · Token: ein kleiner Bau, danach weniger lange Prüfläufe · Zeit: rund 100 min weniger bei etwa jeder 5. Version.
