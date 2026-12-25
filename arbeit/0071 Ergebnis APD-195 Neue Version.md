# 0071 – APD-195: Hinweis, wenn eine neue Version bereitliegt

**Stand 24.12.2026, 00:50** · Zweig `bau-0071-apd195` (AppDesign), abgezweigt von `bau-0063-field` (5.24.0 / 3.81.0). In ReiseLogBuch gibt es keine eigene Änderung, nur den Stand von 0063.

**Kurz:** Empfohlen ist eine kleine Karte unten mit ‚Neu laden‘ und x. Sie ist als Probe gebaut und geprüft. **Nicht zusammenführen vor dem Ja des Nutzers:** Die Texte der Karte stehen im Code der Probe, sind aber nicht freigegeben.

## 1. Entscheiden

| Nr. | Frage | Empfehlung | Grund |
|---|---|---|---|
| 1 | Welche Form (Abschnitt 3)? | **A, Karte unten** | Man sieht sie auch mitten in einem Reiselogbuch, sie unterbricht nicht und ist mit einem Tipp weg |
| 2 | Texte der Karte (Abschnitt 5)? | **so übernehmen** | kurz, eine Zeile je Angabe, passt am iPhone hoch nebeneinander |
| 3 | Regeltexte (Abschnitt 6)? | **so übernehmen** | ohne sie bleibt `doku-regeln` rot (Bean-Liste) |
| 4 | Nach ‚Neu laden‘ an dieselbe Stelle zurück? | **nein, wie heute (R-7.2)** | am iPhone beginnt jedes Neuladen in der Startliste. Apple empfiehlt, den Zustand wiederherzustellen (HIG Launching); das wäre ein eigenes Thema und gälte dann für jeden Neustart |

## 2. Befund und Apple-Abgleich

**Heute:** Beim Start kommt die neue Version aus dem Netz. Bleibt die App nur im Hintergrund, merkt sie nichts. Antwortet das Netz beim Start nicht in 3 s, kommt die gespeicherte Version, ebenfalls ohne Hinweis.

**Warum es sich lohnt** (Beobachtung von 0063): iPhone und iPad laufen oft mit verschiedenen Versionen, und eine ältere App kann beim Bearbeiten Werte verlieren, die sie nicht kennt (‚🚌 Bus‘). Das spricht für eine Form, die man überall sieht.

**So macht es Apple:**

- Apps aus dem App Store aktualisieren sich von selbst; von Hand geht es im App Store mit ‚Update‘ neben der App ([Apple Support 102629](https://support.apple.com/102629), nur als Suchtreffer gelesen, die Seite selbst war hier gesperrt).
  Einen Baustein ‚neue Version, neu laden‘ in der App habe ich bei Apple nicht gefunden.
- [HIG Alerts](https://developer.apple.com/design/human-interface-guidelines/alerts): ein Fenster nicht nur zur Information und nicht beim Start zeigen, lieber eine unaufdringliche Stelle.
- [HIG Feedback](https://developer.apple.com/design/human-interface-guidelines/feedback): Der Hinweis soll so auffällig sein, wie die Nachricht wichtig ist; Zustände ruhig zeigen.
- [HIG Launching](https://developer.apple.com/design/human-interface-guidelines/launching): nach einem Neustart den vorigen Zustand wiederherstellen (Frage 4).

**So ist es im Web üblich:** Hinweis mit Schaltfläche, neu geladen wird erst auf Tipp ([Chrome/Workbox](https://developer.chrome.com/docs/workbox/handling-service-worker-updates), [web.dev](https://web.dev/learn/pwa/update), beide als Suchtreffer gelesen).

**Bean-Katalog:** Keine vorhandene Bean löst es. `notice` hat Text, Schaltfläche und x, aber nur im Inhalt; `pathmonitor` hat Form und Lage, verschwindet aber nach 4 s.

## 3. Möglichkeiten

Bilder: `arbeit/APD-195/Muster iPhone.png` und `arbeit/APD-195/Muster iPad.png` (hell und dunkel, erfundene Reisen). A zeigt den gebauten Stand, B und C sind nur für das Bild nachgebaut.

| | A Karte unten (empfohlen) | B Kachel über der Backup-Kachel | C Fenster |
|---|---|---|---|
| Sichtbar | überall | am iPhone nur in der Startliste | überall |
| Stört | wenig; verdeckt unten einen Streifen, bis man tippt | gar nicht | unterbricht, gegen HIG Alerts |
| Wegtippen | x | nicht vorgesehen | ‚Später‘ |
| Platz | schwebt | am iPhone quer zwei Kacheln übereinander, Liste kaum sichtbar | – |
| Einbau | `application`, `serviceworker`, `notice` (`style: 'floating'`); App unverändert | dazu `backup` (Fuß der Liste) | `application`, `serviceworker`, `alert` mit Schaltflächen |

Bei allen dreien ist die Erkennung gleich, ebenso die Zahl der Testfälle (13, bei B ohne APD-195/T-12, bei C ohne APD-195/T-12 und APD-195/T-13). Bei A dauert `offline-regeln` je Browser rund 80 s länger (4 Ansichten zu je knapp 20 s, zuletzt 3:17 min gesamt); B und C geschätzt ähnlich.

## 4. So arbeitet die Probe

1. **Wann geprüft wird:** bei der Rückkehr in die App, sobald wieder Netz da ist, und alle 10 min, solange die App sichtbar ist (iPad mit zwei Apps nebeneinander: dort gibt es keine Rückkehr).
2. **Wann die Karte kommt:** erst, wenn die neue Version vollständig auf dem Gerät liegt. Neu laden klappt dann auch bei schlechtem Netz.
3. **Kein falscher Hinweis:** nur bei einer höheren Nummer. Liefert GitHub schon die neue `sw.js`, aber noch die alte `index.html`, schweigt die App, bis beide passen.
4. **Keine Eingabe geht verloren:** Solange ein Fenster, Menü, Teilen oder ein Eingabefeld offen ist, ist die Karte ausgeblendet und `reload()` tut nichts. Danach kommt sie wieder. Eine laufende Suche endet beim Neuladen.
5. **Nicht lästig:** höchstens eine Karte; nach dem x kommt sie für diese Version nicht wieder, erst für eine noch neuere. Die neue Version lädt dann beim nächsten Start.
6. **Ohne Netz:** keine Meldung.

**Wichtig:** Der Hinweis wirkt erst ab der Version **nach** der, die ihn einführt. Die heutige App kann ihn noch nicht zeigen.

Schnittstelle neu: `application` mit `update` (nur lesen), `reload()` und Ereignis `update`; `notice` mit `style: 'floating'`; `serviceworker` beantwortet `{ version: '?' }`. Lage und Breite rechnet jetzt eine gemeinsame Funktion
(`placeFloatingNotice`) für Karte und Meldung ‚Du bist offline‘; die Meldung steht über der Karte.

## 5. Sichtbare Texte (Entwurf)

Alt: keine.

| Stelle | Neu |
|---|---|
| Karte, fett | Neue Version |
| Karte, grau | Reiselogbuch 3.82.0 *(Name und Version der App)* |
| Schaltfläche | Neu laden |
| x für VoiceOver | Hinweis ausblenden *(gibt es schon)* |
| Ansage für VoiceOver | Neue Version. Reiselogbuch 3.82.0 ist bereit. |

Dazu neue Beschreibungen im Bean-Katalog (`katalog/application.js`, `notice.js`, `serviceworker.js`), ebenfalls nur in der Probe.

## 6. Regeltexte (Entwurf, nicht eingesetzt)

**Neu, Katalog (17), nach R-10.9:**

> | R-10.10 | **Neue Version anbieten:** Liegt eine neuere Version der App vollständig auf dem Gerät, steht unten eine Karte ‚Neue Version‘ mit ‚Neu laden‘ und x. Geprüft wird bei der Rückkehr in die App, sobald wieder Netz da ist, und alle 10 min. Neu geladen wird nur auf Tipp; solange ein Fenster, Menü oder Eingabefeld offen ist, ist die Karte ausgeblendet. Ohne Netz keine Meldung; nach dem x kommt sie für diese Version nicht wieder | offline.mjs | Gerät (Rückkehr in die App) | 11 |

**Abschnitt 11, letzter Punkt**

- Alt: ‚Nach Updates die App einmal ganz schließen und neu öffnen.‘
- Neu: ‚Liegt eine neue Version bereit, bietet die App sie unten mit ‚Neu laden‘ an (R-10.10, AD-Beans `application`, `serviceworker` und `notice`). Ohne Tipp kommt sie beim nächsten Start.‘

**R-3.10, Ausnahme**

- Alt: ‚Ausnahme: Hinweisleisten (AD-Bean `notice` mit `style: 'bar'`) mit Symbol, Text und x in einer Zeile (z. B. ‚gesperrt‘, ‚gelöscht‘) bleiben links.‘
- Neu: ‚Ausnahme: Hinweisleisten und die schwebende Karte (AD-Bean `notice` mit `style: 'bar'` bzw. `'floating'`) mit Text und x in einer Zeile (z. B. ‚gesperrt‘, ‚gelöscht‘, ‚Neue Version‘) bleiben links.‘
- Dazu müsste `hig.mjs` (`.ad-notice:not(.bar)`) auch `.floating` ausnehmen. Das habe ich **nicht** geändert, weil es eine Prüfung lockert.

**Liste der AD-Beans (15)**

- `application`, Nur lesen – alt: ‚`loaded` · `outdated`‘, neu: ‚`loaded` · `outdated` · `update` (`''` oder die Version, die bereitliegt)‘
- `application`, Methoden – alt: ‚`launch()` · `versionItem()`‘, neu: ‚`launch()` · `reload()` (→ `false`, solange etwas offen ist) · `versionItem()`‘
- `application`, Ereignisse – alt: ‚`mismatch`‘, neu: ‚`mismatch` · `update` (`{ version }`)‘
- `application`, Regeln – alt: ‚R-10.3, R-1.5, R-1.13‘, neu: ‚R-10.3, R-10.10, R-1.5, R-1.13‘ (der Katalog bekommt R-10.10 zugleich)
- `notice`, `style` – alt: ‚`'bar'` = Leiste mit Symbol links‘, neu: ‚`'bar'` = Leiste mit Symbol links, `'floating'` = schwebende Karte unten‘

**Einsetzen nach dem Ja:** `arbeit/APD-195/Regeln einsetzen.patch` enthält genau diese Texte, dazu R-10.10 im Bean-Katalog und in den Meldungen der Prüfung (`git apply`, danach `node werkzeug/veroeffentlichen.mjs fassung`). In einer Kopie
ausprobiert: `doku-regeln` ist damit grün.

## 7. Testfälle

Automatisch, in `tests/offline.mjs`, je Ansicht (iPad quer und hoch, iPhone hoch und quer), Chromium und WebKit:

| Nr. | Fall | Erwartet |
|---|---|---|
| APD-195/T-1 | Rückkehr in die App, neue Version da | Karte mit Text und Version, im Bild, nichts Wichtiges verdeckt, Schaltflächen ab 44 px, lesbarer Kontrast, angesagt |
| APD-195/T-2 | Rückkehr ohne neue Version | keine Karte |
| APD-195/T-3 | Rückkehr ohne Netz | keine Karte; mit Netz kommt sie |
| APD-195/T-4 | Fenster mit halb getipptem Text offen | Karte weg, `reload()` tut nichts, Text bleibt; nach dem Schließen wieder da |
| APD-195/T-5 | Eingabefeld außerhalb eines Fensters | Karte weg, danach wieder da |
| APD-195/T-6 | x | kommt für diese Version nicht wieder, für eine neuere schon |
| APD-195/T-7 | ‚Neu laden‘ | neue Version läuft, gespeicherte Daten gleich, keine Karte |
| APD-195/T-8 | `sw.js` neu, `index.html` noch alt | keine Karte |
| APD-195/T-9 | `sw.js` älter als die App | keine Karte |
| APD-195/T-10 | größte Schrift | Karte im Bild, nichts Wichtiges verdeckt |
| APD-195/T-11 | Drehen | Karte bleibt, Lage passt |
| APD-195/T-12 | ‚Du bist offline‘ bei stehender Karte | steht darüber |
| APD-195/T-13 | iPhone im Reiselogbuch, gerollt | Karte über ‚Nach oben / Ans Ende‘ |

Gegenproben: APD-195/U-1 (Service Worker nennt keine Version), APD-195/U-2 (nicht gesperrt bei offenem Fenster), APD-195/U-3 (`index.html` nicht geprüft).

**Am Gerät (Usertest, erst mit der übernächsten Version möglich):** 1. App öffnen, zu einer anderen App wechseln. 2. Neue Version veröffentlichen. 3. Zurück in die App. Erwartet: nach wenigen Sekunden steht unten ‚Neue Version‘.
4. ‚Neu laden‘ antippen. Erwartet: Das Mehr-Menü nennt die neue Version.

## 8. Geprüft und nicht geprüft

**Grün, auf dem Stand mit `origin/bau-0063-field` 6668a3b:** `offline-regeln` und `start-regeln` in Chromium und WebKit, `version-regeln`, `schnittstelle-regeln`, alle Gegenproben von `offline` (8 Läufe rot, je mit der passenden Meldung).

**Grün, kurz vor diesem Zusammenführen** (es änderte in `v5/` nur eine Zeile in `touchUpInside`), Chromium und WebKit: `bean-katalog` (iPad, iPhone, presentation), `bausteine-pruefseite` (Menü, Fenster), `ablauf-zuletzt-geloescht`,
`ablauf-sperre`, `ablauf-iphone`. Noch früher und nur vor der Korrektur unten: `ablauf-backup-kachel`.

**Rot, erwartet:** `doku-regeln` mit 3 Meldungen, weil die Bean-Liste in der Richtlinie die neuen Namen noch nicht kennt. Mit den Texten aus Abschnitt 6 ist es in einer Kopie grün.

**Unterwegs gefunden und behoben:** Eine neue Hilfsfunktion der Probe hieß wie eine vorhandene (`placeFloating`) und überschrieb sie: Skriptfehler, Menüs richteten sich nicht neu aus. Gefunden von `ablauf-zuletzt-geloescht` und
`start-regeln`, umbenannt. Doppelte Funktionsnamen in `ui.js` meldet heute keine Prüfung direkt; Vorschlag fürs Backlog: eine kurze Prüfung in `schnittstelle-regeln`.

**Wackler:** `offline-regeln` in WebKit verlor einmal dreimal hintereinander den Speicher (bekannter Absturz der Prüfumgebung, APD-181/APD-183), bei drei Läufen gleichzeitig. Allein war es danach zweimal grün.

**Nicht geprüft:**

- am Gerät. Ob iOS der App auf dem Home-Bildschirm jede Rückkehr meldet, zeigt nur das iPhone; die Frage alle 10 min fängt das ab
- gegen die echten GitHub Pages; der Webserver der Prüfung bildet sie nach
- die 10-min-Frage selbst und der Start aus dem Speicher nach 3 s mit anschließendem Hinweis: beides nutzt denselben Weg, hat aber keinen eigenen Testfall
- der volle Prüflauf (nicht verlangt)

**Bekannte Grenze:** Am Ende einer Liste verdeckt die Karte den untersten Streifen, bis man ‚Neu laden‘ oder x antippt.

## 9. Entwurf für CHANGELOG und Backlog

**CHANGELOG (AppDesign):**

> **APD-195 – Hinweis, wenn eine neue Version bereitliegt**
>
> - **`v5/ui.js`, `v5/serviceworker.js`, `v5/design.css`:** Bei der Rückkehr in die App, sobald wieder Netz da ist, und alle 10 min fragt die App nach einer neuen Version. Liegt sie bereit, steht unten die Karte ‚Neue Version‘ mit
>   ‚Neu laden‘ und x. Offene Eingaben gehen nicht verloren: Die Karte ist ausgeblendet, solange etwas offen ist. Der Hinweis wirkt ab der nächsten Version.
> - **Designrichtlinie:** R-10.10 neu; R-3.10, 11 und 15 ergänzt.
> - **Prüfungen:** APD-195/T-1 bis APD-195/T-13 (`offline`), Gegenproben APD-195/U-1 bis APD-195/U-3.
> - AD-Bean: `application` (neu: `update`, `reload()`, Ereignis `update`), `serviceworker` (nennt seine Version), `notice` (neu: `style: 'floating'`)

**Backlog, APD-195, Status:** ‚Probe gebaut und geprüft (Zweig `bau-0071-apd195`, Vorlage `arbeit/0071 Ergebnis APD-195 Neue Version.md`); offen: Form, Texte, Regeln‘
