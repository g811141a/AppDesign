# APD-142 Schritt 1 – AD-Bean `application` (Klärung, Sitzung AppDesign 0023)

Grundlage sind `arbeit/APD-142 0022 Bestandsaufnahme.md` (Blöcke B-13, B-86, B-90, Versionszeile aus B-64) und APD-142/J-2. Die Zeilenangaben stammen
aus `ReiseLogBuch/index.html` (3.61.0) und `AppDesign/vorlage/index.html` (Fassung 5.3.0) dieser Sitzung.

## 1. Was heute in der App steht

| Block | Zeilen | Inhalt | gleich in der Vorlage |
|---|---|---|---|
| B-13 | 172–182 | `AD_NEEDED`, `adLoaded()`, beim Start (`setTimeout`) das Fenster ‚Neue Version wird geladen‘ (⚠️ benötigt/geladen, Hinweis zum Schließen) | ja (41–50); dort fehlt nur der Zusatz ‚(vom unteren Rand nach oben wischen und wegschieben)‘ |
| B-64 (Teil) | 1517 | Versionszeile im Mehr-Menü: ‚Reiselogbuch · Version … · erstellt am … · AppDesign …‘, langes Drücken schaltet den Messmodus frei | ja (233), ohne ‚erstellt am‘ |
| B-86 (Teil) | 2385–2387 | Start: `AD.applyTheme()`, `history.scrollRestoration = 'manual'` | `applyTheme` ja, `scrollRestoration` nein |
| B-86 (Teil) | 2388–2393 | `navigator.storage.persist` → bleibt für die Bean `storage` (Schritt 4 laut J-2) | – |
| B-90 | 2443–2446 | Service Worker anmelden (`sw.js`, `updateViaCache: 'none'`, nur unter https) | nein (die Vorlage hat kein `sw.js`) |

**Bleibt in der App:** `APP_VERSION`, `APP_BUILT` und `AD_NEEDED` als eigene Zeilen. Das Veröffentlichungs-Skript, `version.mjs`, `doku.mjs`,
`pruefstufe.mjs` und drei Prüfungen im Reiselogbuch lesen genau diese Zeilen (grep: `const AD_NEEDED = '…'`). Ebenso bleibt die Startansicht (B-87):
welchen Eintrag sie öffnet, entscheidet die App.

**Wichtig für den Bau:** Die Versionsprüfung steht heute ganz oben im Skript und läuft über `setTimeout`. So erscheint der Hinweis auch dann, wenn
später im Skript ein Fehler auftritt (zum Beispiel weil eine falsche Fassung einen Namen nicht kennt). Die Bean muss deshalb **ganz oben angelegt**
werden. Der Start selbst kommt später, wenn die Daten geladen sind (`applyTheme` liest `db`).

## 2. Möglichkeiten der Umsetzung

### a) Bean `application` mit Versionsprüfung, Versionszeile und Start (Empfohlen)

- **Kann:** Versionsprüfung beim Anlegen, Versionszeile für das Mehr-Menü und der Start: Darstellung anwenden, `scrollRestoration`, Service Worker
  anmelden. Damit ist alles drin, was jede App beim Start gleich braucht, außer `persist` (kommt mit `storage`).
- **Einbau:** neue AD-Bean in `v5/ui.js` (Bereich ‚Dienste‘, ohne eigene Oberfläche; der Hinweis kommt wie heute über `AD.inform`).
  Dazu kommen `katalog/application.js`, eine Zeile in der Liste der Beans (Designrichtlinie 15), der Name in `schnittstelle.json`, die Vorlage auf die Bean
  umgestellt und das Reiselogbuch auf die neue Fassung gehoben.
- **Umfang (Schätzung):** In `index.html` fallen rund 20 Zeilen weg und rund 5 kommen dazu. Die Vorlage wird um rund 12 Zeilen kürzer. Dazu kommen
  `ui.js` mit rund 50 Zeilen und die Katalogdatei mit rund 40.
- **Neue Testfälle (automatisch):** 6, alle als Erweiterung vorhandener Prüfungen (Abschnitt 5). Es entsteht keine neue Prüfdatei.
- **Voller Prüflauf:** etwa 1 min länger (Schätzung). Die letzten vollen Läufe dauerten 103, 95 und 94:59 min (`UEBERGABE.md`).

### b) Bean `application` nur mit Versionsprüfung und Versionszeile

- **Kann:** nur B-13 und die Versionszeile. Der Start (Darstellung, `scrollRestoration`, Service Worker anmelden) bleibt in der App, bis die
  `sw.js`-Basis kommt.
- **Nachteil:** Der Startblock wird in zwei Versionen angefasst, und die Bean bekommt beim nächsten Schritt eine neue Methode (Katalog,
  Liste und Prüfungen noch einmal).
- **Neue Testfälle:** 4, der volle Prüflauf wird etwa 1 min länger (Schätzung).

**Empfehlung a):** Das sind dieselben Blöcke, die die Bestandsaufnahme `application` zuordnet, und die Bean wird nur einmal gebaut.

## 3. So macht es Apple

- **UIKit:** Ein App-Objekt `UIApplication` und sein Delegate mit `application(_:didFinishLaunchingWithOptions:)`: Das ist die Stelle, an der der
  Start fast fertig ist und die App gleich läuft (Apple-Doku, Quelle unten). Daher kommen die Kennung `application` und die Methode `launch()`.
- **Version:** Apple trennt die sichtbare Version `CFBundleShortVersionString` (drei Zahlen mit Punkt, Haupt-, Neben- und Korrekturversion) von der
  Build-Nummer `CFBundleVersion`. Das passt zu `version` und `built`.
- **Abweichung:** Eine iPad-App bekommt ihre Updates über den App Store. Eine Web-App kann Teile aus verschiedenen Ständen laden, darum gibt es das
  Fenster ‚Neue Version wird geladen‘. Das ist ein Nachbau ohne Vorbild bei Apple und bleibt wie heute (R-10.3).
- **HIG und Katalog:** Betroffen sind R-10.3 (Versionskopplung) und R-1.5 (Service Worker). Der Hinweis selbst ist die Bean `alert`, er bleibt unverändert
  (R-10.1, R-10.8). An der Oberfläche ändert sich nichts, deshalb gibt es kein Bild-Muster.

Quellen: [application(_:didFinishLaunchingWithOptions:)](https://developer.apple.com/documentation/uikit/uiapplicationdelegate/application(_:didfinishlaunchingwithoptions:)),
[Core Foundation Keys](https://developer.apple.com/library/archive/documentation/General/Reference/InfoPlistKeyReference/Articles/CoreFoundationKeys.html).

## 4. Muster der Schnittstelle (Möglichkeit a)

```js
const APP_VERSION = '3.62.0';                 // bleibt (Skript)
const APP_BUILT = '…';                        // bleibt (Skript)
const AD_NEEDED = '5.4.0';                    // bleibt (Skript, Prüfungen)
// ganz oben: prüft beim Start die Fassung, auch wenn danach ein Fehler kommt
const application = AD.createApplication({ name: 'Reiselogbuch', version: APP_VERSION, built: APP_BUILT, requires: AD_NEEDED });
…
// Mehr-Menü der Seitenleiste
  'line', application.versionItem(),          // { note: 'Reiselogbuch · Version … · erstellt am … · AppDesign …', longPress: true }
…
/* ---------- Start ---------- */
application.launch();                         // Darstellung, scrollRestoration 'manual', Service Worker 'sw.js' (nur https)
```

| Teil | Name | Bedeutung |
|---|---|---|
| Anlegen | `AD.createApplication({ name, version, built, requires, serviceWorker })` | Eine Bean je Seite |
| Eigenschaften | `name` (Pflicht) · `version` (Pflicht) · `built` (`''`, leer = ohne ‚erstellt am‘) · `requires` (Pflicht, benötigte Fassung) · `serviceWorker` (`'sw.js'`, `''` = keiner – die Vorlage) | |
| Nur lesen | `loaded` (`{ script, style }`: geladene Fassung von `ui.js` und `design.css`) · `outdated` (wahr, wenn eine andere Fassung geladen ist) | |
| Methoden | `launch()` · `versionItem()` | |
| Ereignisse | `mismatch` (`{ requires, loaded }`, wenn der Hinweis erscheint) | |
| Regeln | R-10.3, R-1.5, R-1.13 | |

**Text des Hinweises:** heute in zwei Fassungen. Das Reiselogbuch schreibt ‚Bitte die App ganz schließen (vom unteren Rand nach oben wischen und
wegschieben) und nach ein paar Minuten neu öffnen.‘, die Vorlage dasselbe ohne die Klammer. **Empfehlung:** ein Text für alle Apps, der des
Reiselogbuchs, ohne eigene Eigenschaft (R-10.1: gleiche Aktion, gleiche Bezeichnung). Titel und erste Zeile bleiben wörtlich:
‚⚠️ Reiselogbuch 3.62.0 braucht AppDesign 5.4.0, geladen ist …‘.

## 5. Testfall-Liste (automatisch)

Alle Fälle laufen in Chromium und WebKit. Die Grundregeln gelten nach jedem Schritt.

| Nr. | Fall | Erwartet | Prüfung (erweitert) |
|---|---|---|---|
| A-1 | Passende Fassung, iPad quer | kein Hinweis; `application.outdated` falsch | `version.mjs` (vorhanden, auf die Bean umgestellt) |
| A-2 | Ältere `ui.js` (0.0.0), iPad quer **und iPhone hoch** | Fenster ‚Neue Version wird geladen‘, Text wörtlich mit App, Version, benötigt und geladen | `version.mjs` (bisher nur ‚AppDesign‘ und ‚neu öffnen‘, iPad) |
| A-3 | Nur `design.css` anders | Hinweis nennt ‚geladen ist 5.4.0 / 0.0.0‘ | `version.mjs` (neu) |
| A-4 | Ältere `ui.js` und ein Fehler später im Skript der App | Hinweis erscheint trotzdem | `version.mjs` (neu) |
| A-5 | Nach dem Start | `data-theme` gesetzt, `history.scrollRestoration` = `manual`; unter https genau ein Service Worker `sw.js` angemeldet, unter http keiner | `start.mjs` (neu: Darstellung, `scrollRestoration`), `offline.mjs` (meldet die App selbst an, statt dass die Prüfung es tut) |
| A-6 | Versionszeile | wörtlich wie heute, langes Drücken schaltet den Messmodus frei | vorhanden: `ablauf-markierung-menues.mjs`, `ablauf-seitenleiste-kontextmenue.mjs`, `ablauf-gesamt.mjs` (unverändert) |
| A-7 | Bean-Katalog und Liste | `application` in Liste, `katalog/`, `ui.js` und `schnittstelle.json`; Katalog öffnet sie fehlerfrei | `doku.mjs` – `checkBeans`, `katalog.mjs`, `schnittstelle.mjs` (laufen von selbst) |
| A-8 | Vorlage | nutzt die Bean, kein eigenes `adLoaded` mehr; `AD_NEEDED` = Fassung | `pruefseite.mjs` (erweitert) |
| G-1 | Gegenprobe | Die Bean prüft nicht → A-2 rot | `version.mjs` mit Gegenprobe |

**Usertest (User), Vorschlag:** /0 Version prüfen (App- und AppDesign-Version) · /1 Versionszeile im Mehr-Menü und langes Drücken (Messmodus) ·
/2 App einmal ohne Netz öffnen, sie startet aus dem Speicher (Service Worker).

## 6. Version

AppDesign **5.4.0** (neue Bean, Nebenversion) und das Reiselogbuch in einer Version, die Fassung 5.4.0 lädt. Ob das eine Neben- oder eine
Korrekturversion wird, frage ich mit der Bau-Frage (0 Nr. 10). Die Prüfstufe ist **voll**, weil `v5/` sich ändert. Den Bau übernimmt ein Hilfsagent
(Opus 5.5, Aufwand hoch, 0 Nr. 30).

**Nach der Klärung folgen noch:** der Wortlaut für Designrichtlinie 11 (Absatz ‚Versionskopplung‘) und die neue Zeile in der Liste der Beans
(Designrichtlinie 15) zur Freigabe nach 0 Nr. 29, danach die Bau-Frage.

## 7. Auffällig (nicht Teil des Schritts)

- Fehlt `ui.js` ganz (zum Beispiel 404), erscheint heute kein Hinweis, weil `AD.inform` dann selbst fehlt (Zeile 179). Mit der Bean bleibt das
  gleich. Vermutung: Die Seite bleibt dann leer. Das gehört zu den Befunden, die wir einzeln vorschlagen.
- `applyTheme` in `ui.js` liest das `db` der App (Befund aus 0022). `launch()` ändert daran nichts.

## 8. Entscheidungen

- **APD-142/J-3 (Nutzer 05.12.2026, im Fenster):** Möglichkeit a (mit Start) · ein Text zum Schließen für alle Apps (der des Reiselogbuchs) · Namen der Schnittstelle bestätigt.

## 9. Wortlaut zur Freigabe (0 Nr. 29)

### 9.1 Designrichtlinie 11, Absatz ‚Service Worker‘ – ein Satz dazu am Ende

**Alt (Ende des Absatzes):** … Der Service Worker meldet der Seite, ob die App offline arbeitet (`{ netz: 'aus' | 'an' }`, 15.20). Regel R-1.5.

**Neu:** … Der Service Worker meldet der Seite, ob die App offline arbeitet (`{ netz: 'aus' | 'an' }`, 15.20). **Angemeldet wird er beim Start von
der AD-Bean `application` (`launch()`, nur unter https).** Regel R-1.5.

### 9.2 Designrichtlinie 11, Absatz ‚Versionskopplung‘ – zweiter Teil

**Alt:** … die App nennt die benötigte in `AD_NEEDED` und zeigt beim Start ein kleines Fenster ‚Neue Version wird geladen‘ (⚠️ benötigt/geladen,
‚App ganz schließen und nach ein paar Minuten neu öffnen‘), wenn eine andere Fassung geladen ist (z. B. GitHub Pages noch nicht fertig). Die
Versionszeile im Mehr-Menü nennt auch ‚AppDesign X.Y.Z‘.

**Neu:** … die App nennt die benötigte in `AD_NEEDED` und legt **ganz oben im Skript die AD-Bean `application`** an (15). Sie zeigt beim Start ein
kleines Fenster ‚Neue Version wird geladen‘ (⚠️ benötigt/geladen, ‚Bitte die App ganz schließen (vom unteren Rand nach oben wischen und wegschieben)
und nach ein paar Minuten neu öffnen.‘ – derselbe Text in jeder App), wenn eine andere Fassung geladen ist (z. B. GitHub Pages noch nicht fertig),
**auch wenn danach im Skript ein Fehler auftritt**. Die Versionszeile im Mehr-Menü (`versionItem()`) nennt auch ‚AppDesign X.Y.Z‘.

### 9.3 Designrichtlinie 15, Liste der AD-Beans – neue Zeile

| Kennung | Bereich | Anlegen | Eigenschaften (Standard) | Nur lesen | Methoden | Ereignisse | Regeln | Abschnitt |
|---|---|---|---|---|---|---|---|---|
| `application` | Dienste | `AD.createApplication({ … })` | `name` (Pflicht) · `version` (Pflicht) · `built` (`''`, leer = ohne ‚erstellt am‘) · `requires` (Pflicht, benötigte AppDesign-Fassung) · `serviceWorker` (`'sw.js'`, `''` = keiner) | `loaded` · `outdated` | `launch()` · `versionItem()` | `mismatch` | R-10.3, R-1.5, R-1.13 | 11 |

Der Regelkatalog (17) bleibt unverändert; R-10.3 und R-1.5 nennen schon `version.mjs` bzw. `offline.mjs`.

## 10. Version

AppDesign **5.4.0** mit **Reiselogbuch 3.62.0** (lädt Fassung 5.4.0). Empfehlung Nebenversion, weil die App eine neue Fassung mit neuer Bean
einbindet und keinen Fehler behebt. Prüflauf **voll** (`v5/` ändert sich), den Bau übernimmt ein Hilfsagent (Opus 5.5, Aufwand hoch, 0 Nr. 30).
- **APD-142/J-4 (Nutzer 05.12.2026, im Fenster):** Wortlaut aus Abschnitt 9 freigegeben · Reiselogbuch 3.62.0 (Nebenversion) · Bau AppDesign 5.4.0 mit Prüflauf voll: Ja.
