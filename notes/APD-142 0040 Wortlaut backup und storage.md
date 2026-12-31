# APD-142 Schritt 4 mit APD-148 – AD-Beans `storage` und `backup`: Schnittstelle und Wortlaut

**Sitzung AppDesign 0040 · 12.12.2026** · Grundlage: APD-142/J-10 (Möglichkeit a), `arbeit/APD-142 0040 Möglichkeiten backup und storage.md`,
Code Reiselogbuch 3.67.0 `index.html` (Z. 183–184, 222–321, 1050–1051, 1271–1312, 2092–2186), `v5/ui.js` (Z. 7, 578–594, 1493–1632),
`v5/schnittstelle.json`, `vorlage/index.html` (Z. 56–84, 231–252, 367–410, 444), `katalog/index.html` (Z. 105–107),
Designrichtlinie 1, 14, 15.4, 15.18, 15.19.


> **Nummern (berichtigt in Sitzung 0040):** Die Testfall-Liste beginnt bei APD-142/T-21 und die offenen Punkte des Wortlauts bei W-21, weil APD-142/T-1 bis T-11 (Liste 0037, `scrollanchor`) und APD-142/W-1 bis W-5 (0038) schon vergeben sind.

## 1. Offene Punkte – Ergebnis

| Nr. | Frage | Ergebnis (Empfehlung) |
|---|---|---|
| W-21 | Wie kommt `ui.js` an die Daten, wenn `db` und `save()` nicht mehr global sind? | **Über das Exemplar `AD.storage`.** `AD.createStorage(…)` legt das eine Exemplar der Seite an (wie `AD.alert`, `AD.presentation`); `ui.js` liest Darstellung und Glas aus `AD.storage.data.settings` und speichert mit `AD.storage.save()`. Ohne `storage` (Prüfseiten ohne App) gilt die Darstellung ‚auto‘, Glas ein, nichts wird gespeichert. Der Bean-Katalog legt eine eigene an (heute eigenes `db` und `save()`, Z. 105–107). |
| W-22 | Bleibt `db` in der App? Nach ‚Ersetzen‘ ist es heute ein neues Objekt (Z. 2156–2157). | **Ja, als feste Referenz:** `const db = store.data`. `replace(data)` tauscht den Inhalt im selben Objekt aus. So bleiben die 57 Stellen mit `db` im Reiselogbuch (31 in der Vorlage) unverändert, und keine Funktion hält einen alten Stand. |
| W-23 | Wer hält `lastSnap` (Stand für die Zeitstempel)? | **`storage`**, wenn es mit `sync` angelegt ist: Schnappschuss beim Laden, `save()` stempelt (`sync.stamp`), `replace(data)` übernimmt einen Stand **ohne** neue Zeitstempel (übernommene Änderungen behalten Zeitpunkt und Gerät von drüben). Ohne `sync` speichert `save()` ohne Stempel. |
| W-24 | RLB-118 (‚Änderungen verwerfen‘ stellt Zeitstempel zurück): was macht die App noch? | `const stamps = sync.stamps(trip)` beim Öffnen; beim Verwerfen `store.save(); sync.restoreStamps(trip, stamps); store.save();` – die Reihenfolge steht in 15.18. Die App kennt keine inneren Felder mehr (`dayAt`, `metaAt`, `changedAt`, `changedOn`). |
| W-25 | Dateiauswahl für ‚Backup laden‘: bleibt `<input id="importFile">` in der App? | **Nein.** `backup` legt seine Dateiauswahl selbst an; die Schaltfläche, von der es kommt, bleibt bis zum Ende blau (`sourcehighlight`), bei Abbrechen wird sie frei. |
| W-26 | Was baut die App nach Backup und Laden neu? | Ereignisse: **`change`** nach einem abgeschlossenen Backup (die App baut Liste bzw. Startliste neu); **`load`** (`{ choice }`) nach Abgleichen oder Ersetzen, bevor das Ergebnis erscheint (die App: Abgleichen bleibt in der Ansicht, Ersetzen beginnt wie beim Start). Das offene Fenster `dlg` schließt die Bean vorher. |
| W-27 | Die Kachel bindet heute die App (`#hintBackup`, 2× im Reiselogbuch, 1× in der Vorlage). | **Die Bean bindet sie selbst** (ein Hörer am Dokument). Die App setzt nur `tileHtml(…)` in den Fuß. Ist die Kachel nach dem Backup weg, geht der Fokus auf `focus` (z. B. `'#sideMore'`). |
| W-28 | Welche Werte gelten je Gerät beim Laden? | `lastBackup` und Glas kennt die Bean selbst (bleiben immer, Glas nach `glassFromBackup`); weitere nennt die App in `perDevice` (Reiselogbuch `['lastTrip']`, Vorlage `['lastItem']`). |
| W-29 | Die einzelnen Bausteine (`backupFileOf`, `backupTileHtml`, `readBackup` …) | Sie werden innere Teile der Beans und wandern in `v5/schnittstelle.json` vom Teil `app` in den Teil `pruefungen`, soweit Prüfungen sie nutzen (`pruefseite.mjs`, `backup.mjs`); `glassFromBackup`, `backupLastText`, `backupToday`, `backupMenuEntries` fallen aus `app` weg. `createSync`, `shareFiles` und `shareResultText` bleiben in `app` (Abgleich, Ausgabe). |
| W-30 | Satz zum Speicher im Mehr-Menü: der Name der App steht mit Artikel (‚solange das Reiselogbuch …‘). | Eigenschaft **`title`** (`'die App'`) – der Name im Satz, mit Artikel. Die Bean liefert den ganzen Eintrag (`noteItem()`); die Vorlage bekommt ihn auch. |
| W-31 | Korrektur zur Datei ‚Möglichkeiten‘ | Dort steht als betroffene Stelle ‚11 (Speicherhinweis)‘. Der Satz zum Speicher steht aber in **1** und **15.4**; dazu kommen **14** (Schnittstelle von ui.js) und **15.18** (Zeitstempel). |

## 2. Schnittstelle (Zeilen der Liste der AD-Beans, Designrichtlinie 15)

**Alt:** keine Zeilen `storage` und `backup`.

**Neu** (nach der Zeile `serviceworker`):

| Kennung | Bereich | Anlegen | Eigenschaften (Standard) | Nur lesen | Methoden | Ereignisse | Regeln | Abschnitt |
|---|---|---|---|---|---|---|---|---|
| `storage` | Dienste | `AD.createStorage({ … })` – ein Exemplar je Seite, danach `AD.storage` | `key` (Pflicht, Schlüssel im `localStorage`) · `formerKeys` (`[]`, frühere Schlüssel, gelesen nur ohne `key`) · `normalize` (`d => d`, Funktion der App: Standardwerte, Unbrauchbares weg) · `sync` (`null`, ein `createSync`; dann stempelt `save()` jede Änderung) · `title` (`'die App'`, Name im Satz zum Speicher, mit Artikel) | `data` (die Daten, immer dasselbe Objekt) · `persisted` (dauerhafter Speicher gewährt) | `save()` (→ `true`; scheitert es: Hinweis ‚Speichern fehlgeschlagen‘, → `false`) · `replace(data)` (neuer Inhalt im selben Objekt, ohne neue Zeitstempel, gespeichert) · `noteItem()` (Satz zum Speicher fürs Mehr-Menü) | – | R-1.13, R-9.1 | 1, 14, 15.4 |
| `backup` | Dienste | `AD.createBackup({ … })` | `app` (Pflicht, Name in der Datei ‚Ω Backup <App> …‘) · `storage` (`AD.storage`) · `sync` (Pflicht, für Abfrage, Abgleich und Ergebnis) · `list` (Pflicht, Feld der Liste, z. B. `'trips'`; leer = nichts zu sichern) · `perDevice` (`[]`, weitere Felder in `settings`, die je Gerät gelten) · `focus` (`'#sideMore'`, Fokus, wenn die Kachel nach dem Backup weg ist) | `last` (Zeitpunkt des letzten Backups auf diesem Gerät) · `today` (heute schon eins) | `create(anchor, { inBox })` (Teilen; → Text des Ergebnisses; ohne `inBox` im Fenster ‚Backup‘) · `open(anchor)` (Dateiauswahl → Abfrage → Abgleichen oder Ersetzen → Ergebnis) · `menuItems(anchor)` (‚Backup erstellen‘, ‚Backup laden‘) · `tileHtml()` (Fuß mit Kachel und Offline-Zeile) · `remind(box)` (Erinnerung im Kasten, danach das Ergebnis) | `change` · `load` (`{ choice }`) | R-9.1, R-9.2, R-1.13 | 15.19 |

- Das Reiselogbuch legt an:

  ```js
  const store = AD.createStorage({ key: 'reiselogbuch.v1', formerKeys: ['reisetagebuch.v1'], normalize, sync, title: 'das Reiselogbuch' });
  const db = store.data;
  const backup = AD.createBackup({ app: 'Reiselogbuch', sync, list: 'trips', perDevice: ['lastTrip'] });
  backup.on('change', () => AD.isPhone() ? render() : renderSide());
  backup.on('load', ({ choice }) => choice === 'merge' && getTrip(currentTripId) ? render() : showTrip(pickStartTrip()?.id));
  ```

  Die Vorlage legt beide genauso an (`'neueapp.v1'`, `list: 'items'`, `perDevice: ['lastItem']`).
- Dazu kommen `createStorage` und `createBackup` in `v5/schnittstelle.json` (Teil `app`, R-1.14), die Katalogdateien `katalog/storage.js` und
  `katalog/backup.js` (mit ‚Ausprobieren‘, APD-142/T-21, APD-142/T-22) – beides entsteht im Bau, kein Regeltext.
- **Verhalten bleibt wie Reiselogbuch 3.67.0** (Texte, Fenster, Reihenfolge, Werte je Gerät). Neu nur für die Vorlage (wie in der Datei
  ‚Möglichkeiten‘ angekündigt): Nach der Ausgabe ‚HTML‘ (`vorlage/index.html` Z. 312) erinnert das Ergebnisfenster an ein Backup, wie es
  Designrichtlinie 10 verlangt (`backup.remind`), und das Mehr-Menü bekommt den Satz zum Speicher (`noteItem()`).

## 3. Designrichtlinie 1 Grundprinzipien

**Alt:**
> - Daten bleiben lokal (localStorage); beim Start fordert die App **dauerhaften Speicher** an (`navigator.storage.persist()`),
>   damit Safari die Daten nicht von selbst löscht; Sicherung über eine Backup-Datei (15.19).

**Neu:**
> - Daten bleiben lokal (localStorage, AD-Bean `storage`); beim Start fordert die App **dauerhaften Speicher** an (`navigator.storage.persist()`),
>   damit Safari die Daten nicht von selbst löscht; Sicherung über eine Backup-Datei (AD-Bean `backup`, 15.19).

## 4. Designrichtlinie 14 – Schnittstelle von ui.js

**Alt:**
> - **Schnittstelle von ui.js:** Die App stellt bereit: `<dialog id="dlg">`, `<dialog id="msg">`, `db.settings.appearance`
>   (`auto` | `light` | `dark`), `save()`, `render()`; optional `onDialogOpen()` (wird bei jedem `openDialog` aufgerufen). Von `ui.js` nutzt
>   die App nur `AD.<Name>` mit den Namen aus `v5/schnittstelle.json` (R-1.14); von einer AD-Bean nur Anlegen, Eigenschaften, Methoden und Ereignisse (R-1.13, Liste in 15).

**Neu:**
> - **Schnittstelle von ui.js:** Die App stellt bereit: `<dialog id="dlg">`, `<dialog id="msg">`, `render()`; optional `onDialogOpen()` (wird bei
>   jedem `openDialog` aufgerufen). Ihre Daten legt sie mit der AD-Bean `storage` an; daraus liest `ui.js` `settings.appearance`
>   (`auto` | `light` | `dark`) und `settings.glas` und speichert sie. Von `ui.js` nutzt die App nur `AD.<Name>` mit den Namen aus
>   `v5/schnittstelle.json` (R-1.14); von einer AD-Bean nur Anlegen, Eigenschaften, Methoden und Ereignisse (R-1.13, Liste in 15).

## 5. Designrichtlinie 15.4 – Mehr-Menü der Seitenleiste (nur der Satz zum Speicher)

**Alt:**
> … und ein verständlicher Satz zum Speicher: „Die Daten bleiben in Safari gespeichert,
> solange <App> auf dem Home-Bildschirm nicht entfernt wird.“ bzw. (nicht dauerhaft) „Safari kann die Daten bei Speichermangel
> löschen – bitte regelmäßig ein Backup erstellen.“ Backup laden = Abgleich zwischen den Geräten (15.18, 15.19).

**Neu:**
> … und ein verständlicher Satz zum Speicher (AD-Bean `storage`, `noteItem()`): „Die Daten bleiben in Safari gespeichert,
> solange <App> auf dem Home-Bildschirm nicht entfernt wird.“ bzw. (nicht dauerhaft) „Safari kann die Daten bei Speichermangel
> löschen – bitte regelmäßig ein Backup erstellen.“ Backup laden = Abgleich zwischen den Geräten (15.18, 15.19).

## 6. Designrichtlinie 15.18 – Technisch (neuer Satz am Ende des Punkts)

**Alt:** (Punkt endet mit) „… gelöschte Einträge kommen nach `data.deleted`; das Backup enthält `savedAt` und `savedOn`.“

**Neu:** angehängt:
> **Änderungen verwerfen** nach einem automatischen Sichern: `sync.stamps(item)` merkt beim Öffnen die Zeitstempel eines Eintrags; beim Verwerfen
> `storage.save()`, `sync.restoreStamps(item, stamps)`, `storage.save()` – sonst gilt der alte Text beim Abgleich als neuer (RLB-118). Die App kennt
> die inneren Felder (`metaAt`, `changedAt`, `changedOn`, `subAt`) nicht.

## 7. Designrichtlinie 15.19 – Technisch

**Alt:**
> - **Technisch:** gemeinsame Bausteine in `ui.js` – `backupFileOf(app, data)`, `shareFiles()`, `shareResultText()`,
>   `backupLastText()`, `backupToday()`, `backupTileHtml()`, `backupMenuEntries()`, `readBackup()`; für den Abgleich `createSync()`
>   (15.18). Jede App mit Backup nutzt sie – keine eigene Umsetzung (R-1.1). Regeln R-9.1, R-9.2.

**Neu:**
> - **Technisch:** AD-Bean `backup` (Liste in 15) – Kachel, Mehr-Menü, Backup erstellen, Erinnerung nach einer Ausgabe und Backup laden mit
>   Abgleichen oder Ersetzen; Werte je Gerät (`lastBackup`, Glas, `perDevice`) bleiben beim Laden. Die Daten kommen aus der AD-Bean `storage`,
>   der Abgleich aus `createSync()` (15.18). Die App baut nach den Ereignissen `change` und `load` nur ihre Ansicht neu. Jede App mit Backup
>   nutzt die Bean – keine eigene Umsetzung (R-1.1). Regeln R-9.1, R-9.2.

## 8. Unverändert

- R-9.1 bis R-9.4, 15.19 ‚Backup erstellen‘ und ‚Backup laden‘ (Wo, Ablauf, Danach, Abfrage), 15.18 außer dem Satz in Abschnitt 6.
- Gespeicherte Namen (Abschnitt 1 der Zusammenarbeit, R-9.2): `reiselogbuch.v1`, `neueapp.v1`, `settings.lastBackup`, alle Felder im Backup.

## 9. Bau (zur Bau-Frage)

- **AppDesign 5.11.0** (Nebenversion: zwei neue Beans) mit **Reiselogbuch 3.68.0**, **Prüflauf Stufe voll** (`v5/` und App ändern sich).
- Bau durch einen Hilfsagenten (Opus 5.5, Aufwand hoch, 2-h-Erinnerung, Stand-Datei `arbeit/APD-142 0040 Stand Hilfsagenten.md`, 0 Nr. 30), nach
  dieser Datei und der Testfall-Liste der Datei ‚Möglichkeiten‘ (APD-142/T-21 bis APD-142/T-37, neue Prüfungen zuerst rot gegen den heutigen Stand, wo es geht).
