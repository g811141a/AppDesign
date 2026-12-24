# AppDesign 0072 – Ergebnis Datensicherheit über Versionen hinweg

Stand 24.12.2026 · Zweig `bau-0072-rlb6` in AppDesign und ReiseLogBuch (5.24.0 / 3.81.0) · nichts veröffentlicht · nur erfundene Reisen

## Kurz

- **Fünf Wege gefunden, auf denen Eingaben still verschwinden oder Gelöschtes zurückkommt.** Alle fünf stecken auch in der veröffentlichten 3.76.2.
- **Aufteilung (0063, 24.12.2026):** D-1 und D-5 sind hier behoben, je mit einer Prüfung, die vorher rot war. D-2 und D-3 (`createSync`) behebt 0069. Zu D-4 steht unten eine Vorlage, gebaut ist nichts.
- **Meine Fassung für D-2 bis D-4** hatte ich gebaut, bevor mich die Aufteilung erreichte. Sie ist wieder aus dem Zweig genommen und steht zum Nachlesen im AppDesign-Commit `2e63645`.
- **Ein altes Gerät verliert weiter Daten:** Gleicht ein Gerät mit 3.76.2 ab, geschieht der Verlust dort, bevor das neue etwas davon sieht. Darum beide Geräte möglichst am selben Tag heben.
- **Drei Entscheidungen offen** (unten).

## Funde

| Nr. | Was passiert | Seit | Stand |
|---|---|---|---|
| D-1 | **‚🚌 Bus‘ verschwindet:** Auf einem Gerät bis 3.76.2 nur den Titel ändern löscht das Reisemittel Bus. Beim Abgleichen verschwindet es auch auf dem neuen Gerät. | Bus: 3.77.0 | **hier behoben, für die Zukunft:** Unbekannte Reisemittel und unbekannte Felder eines Tages bleiben erhalten (unbekanntes Wetter: 0069/F-4). Wird die Korrektur vor 3.77.0 veröffentlicht, bleibt auch ‚Bus‘ erhalten. |
| D-2 | **Eintragungen fehlen nach dem Löschen:** Das iPhone trägt einen Tag ein, das iPad löscht die Reise, ohne davon zu wissen. Nach dem Abgleichen fehlt der Tag in ‚Zuletzt gelöscht‘ und nach ‚Wiederherstellen‘. Ebenso, wenn beide löschen oder das iPad nach dem Löschen am iPhone weiter ändert. | nachgestellt ab 3.59.0 (seit es ‚Zuletzt gelöscht‘ gibt) | **bei 0069 behoben** (F-6, F-7), mit meinen Prüfungen bestätigt. Offen ist dort nur: Löscht das andere Gerät mit einer Version vor 3.59.0, verschwindet die Reise hier ganz. |
| D-3 | **Geleertes kommt zurück:** Ein gelöschter Tag oder eine aufgehobene Sperre ist wieder da, wenn man später ein älteres Backup abgleicht. | Tag: nachgestellt ab 3.20.0, Sperre in 3.76.2 | **offen bei 0069**, Ursache, Lösung und Prüfung übergeben |
| D-4 | **Zwei offene Fenster:** Ist die App auf einem Gerät zweimal offen, überschreibt das zuletzt speichernde Fenster die Änderungen des anderen. | nachgestellt ab 3.59.0, vermutlich schon immer | **Vorlage unten**, nicht gebaut |
| D-5 | **Unlesbarer Speicher:** Sind die gespeicherten Daten beschädigt oder ist ein einziger Eintrag kaputt, startet die App leer, und das nächste Speichern überschreibt alles. | nachgestellt ab 3.59.0 | **hier behoben:** Heile Reisen bleiben sichtbar, der alte Text liegt danach unter `reiselogbuch.v1.unreadable`. Passt die Kopie nicht in den Speicher, wird nicht gespeichert und der alte Text bleibt stehen (Hinweis ‚Speichern fehlgeschlagen‘ wie bisher). |

Dazu eine Folge von D-2: Wird eine gesperrte Reise auf einem Gerät **entsperrt und dann gelöscht**, kam sie bisher vom anderen Gerät gesperrt zurück. Bei 0069 (F-7) gilt auch für die Sperre der neuere Stand, die Reise ist gelöscht.

## Behebungen für `main`

| Commit | Inhalt | Auf `main` (3.76.2 / 5.19.2) |
|---|---|---|
| ReiseLogBuch `803dc72` | D-1, nur `index.html` | lässt sich ohne Konflikt anwenden (probeweise), dort nicht geprüft |
| AppDesign `c493466` | D-5, `v5/ui.js` und `tests/backup.mjs` | `ui.js` lässt sich ohne Konflikt anwenden (probeweise), dort nicht geprüft; die Dateien unter `fassung/5.24.0/` dabei weglassen |

## Nachstellung und Ursache

- **D-1:** 3.81.0 mit ‚Zug, Bus, Fuß‘ → Backup → 3.76.2 ‚Ersetzen‘ → Reise einstellen, Titel ändern, sichern → Backup → 3.81.0 ‚Abgleichen‘: ‚Zug, Fuß‘. Ursache: Das Fenster schreibt nur die Reisemittel zurück, die es kennt, und stempelt das als neue Änderung.
- **D-2:** `createSync.merge` nahm für ‚Zuletzt gelöscht‘ den ganzen Eintrag des jüngeren Löschens statt je Feld das Neuere (R-9.3).
- **D-3:** `mergeFields` ging nur über Felder mit Wert. Waren beide Seiten geleert, fiel der Zeitpunkt weg.
- **D-4, D-5:** `storage.save()` schrieb, ohne nachzusehen, was inzwischen im Speicher steht.

## Ohne Befund

| Geprüft | Ergebnis |
|---|---|
| Backup aus 3.81.0 in 3.59.0, 3.60.0, 3.68.0, 3.70.0, 3.73.1, 3.76.2, 3.77.0 bis 3.80.0 und zurück, ‚Ersetzen‘ und ‚Abgleichen‘ | nichts verändert |
| dasselbe mit 3.10.0 bis 3.58.0 | Reisen gleich; ‚Abgleichen‘ verwirft dort den Inhalt von ‚Zuletzt gelöscht‘, 3.41.0 auch Kilometer mit Nachkommastelle |
| Fenster Reise, Tag, Fazit und Sperre: ein Feld ändern | nur dieses Feld ändert sich (3.77.0, 3.79.0, 3.80.0, 3.81.0; davor siehe D-1) |
| abgeschnittene, leere oder fremde Backup-Datei | Meldung, nichts verändert |
| Speicher voll beim Abgleichen und Ersetzen | Meldung ‚Speichern fehlgeschlagen‘, der alte Stand bleibt gespeichert |
| 500 Reisen mit je 14 Tagen (1,8 Mio. Zeichen) | Start 0,7 s, Speichern 29 ms, Abgleich richtig |
| Absturz mitten im Speichern, 12-mal | 12-mal unversehrt |

Kleinigkeiten ohne Änderung: Ein Backup mit einem kaputten Eintrag meldet den Grund englisch (‚Cannot read properties of null‘). Eine Datei, in der eine Reise ohne Kennung steht, wird angenommen; die App selbst schreibt so etwas nicht.

## D-4 Zwei offene Fenster: Vorlage

- **Ursache:** Jedes Fenster hält beim Start alle Daten im Kopf und schreibt beim Speichern alles zurück. Was ein anderes Fenster inzwischen gespeichert hat, sieht es nicht.
- **Wann:** zwei Tabs in Safari; am iPad vermutlich auch zwei Fenster. Ob die App vom Home-Bildschirm am iPad zwei Fenster zulässt, konnte ich nicht belegen.
- **So macht es Apple:** Mail, Notizen, Safari und Dateien lassen am iPad mehrere Fenster zu ([Apple Support](https://support.apple.com/guide/ipad/open-multiple-windows-of-an-app-ipad8dfdf86b/ipados)). Dass Änderungen dort in allen Fenstern
  erscheinen, ist meine Erwartung, eine Quelle habe ich nicht gefunden.

| | a) Beim Speichern zusammenführen **(Empfohlen)** | b) Sofort in allen Fenstern zeigen | c) Zweites Fenster sperren |
|---|---|---|---|
| Was es kann | Nichts geht verloren; das andere Fenster zeigt fremde Änderungen erst nach dem nächsten Start | wie a), dazu überall aktuell | Es gibt nur ein Fenster, das schreibt; im zweiten steht ein Hinweis |
| Einbau | klein, nur AD-Bean `storage`; Probe liegt in `2e63645` | größer: Die App muss neu zeichnen, offene Eingaben dürfen dabei nicht verloren gehen | mittel, mit neuem Text |
| Nachteil | Anzeige im anderen Fenster kann veraltet sein | mehr Risiko, mehr Prüfungen | stört, wenn man zwei Fenster will |

Die Probe zu a) war in Chromium und WebKit grün (zwei Fenster ändern, leeren, löschen); in 3.76.2 und 3.81.0 war dieselbe Prüfung rot. Sie braucht den Abgleich von D-3, sonst könnte Geleertes zurückkommen.

## Entscheidungen

| Nr. | Frage | Empfehlung |
|---|---|---|
| 1 | D-1, D-2, D-3 und D-5 als eigene Korrekturversion vor 5.20.0 bis 5.24.0 herausgeben? | **ja**, weil Daten verloren gehen (Zusammenarbeit 0 Nr. 21) und ‚Bus‘ sonst auf dem Gerät verschwindet, das noch die alte Version hat |
| 2 | Soll die App melden, wenn der Speicher nicht lesbar war? | **ja**, Fenster beim Start; Entwurf: ‚Daten nicht lesbar‘ – ‚Ein Teil der gespeicherten Daten konnte nicht gelesen werden. Eine Kopie bleibt auf diesem iPad erhalten. Bitte dein letztes Backup laden.‘ |
| 3 | Zwei offene Fenster: a, b oder c? | **a** |

**Hinweis für dich:** erst iPhone und iPad auf dieselbe neue Version bringen, dann ‚Bus‘ verwenden.

## Prüfungen

- **Neu auf dem Zweig:** `tests/backup.mjs` `checkSpeicherUnlesbar` (abgeschnittener Text, zweites Mal, kaputter Eintrag, voller Speicher) · Reiselogbuch `ablauf-reisemittel-zeile` (unbekanntes Reisemittel und Feld).
- **Rot vorher:** D-5 mit 4 Meldungen in 3.76.2 und 3.81.0, danach 0, je in Chromium und WebKit. D-1 mit der bisherigen `index.html` von 3.81.0 rot (2 Meldungen).
- **Für 0069:** `git show 2e63645:tests/abgleich.mjs` mit den Fällen 25 bis 27 und 200 gewürfelten Abläufen (rund 0,3 s). Gegen 3.76.2 und 3.81.0 15 rot, gegen 0069 (`c45faa2` / `698eddb`) 2 rot, gegen `2e63645` 0.
- **Gewürfelte Abläufe mit zwei Geräten in der echten App:** 3.81.0: 17 von 32 mit Abweichung vom erwarteten Ergebnis; `2e63645`: 0 von 31. Mit gemischten Versionen (3.59.0, 3.70.0, 3.76.2, 3.77.0 gegen `2e63645`) ging in 56 Abläufen auf dem korrigierten Gerät nichts verloren,
  jede Abweichung stammt aus einem Abgleich auf dem alten Gerät.
- **Stand mit allen Behebungen** (mein Zweig `a929bd8` / `9a0eaf0` lokal mit 0069 `c45faa2` / `698eddb` zusammengeführt), in WebKit: 22 Abläufe ohne Abweichung. Gegen 3.76.2 und 3.77.0 20 Abläufe: auf dem neuen Gerät kein Verlust, auf dem alten
  in 12. In einem Ablauf (Startwert 318) zeigen beide Geräte danach ‚Quartier wie Vortag‘ verschieden, weil nur das neue die Regel aus 0069/F-5 kennt; verloren ist nichts, mit gleicher Version auf beiden Geräten dürfte es sich ausgleichen (nicht geprüft).
  D-3 bleibt in diesem Stand offen, die gewürfelten Abläufe laden keine alten Backups.
- **Betroffene Prüfungen der App:** 17 Läufe, alle grün. Chromium: `backup-regeln`, `ablauf-reisemittel-zeile`, `doku-regeln`, `schnittstelle-regeln`, `version-regeln`, `abgleich-regeln`, `ablauf-abgleich`, `ablauf-gesamt`, `bean-katalog`, `ablauf-fremdtext`,
  `ablauf-gefuehrt`, `ablauf-preis-km`. WebKit: `backup-regeln`, `ablauf-reisemittel-zeile`, `abgleich-regeln`, `ablauf-abgleich`, `ablauf-verwerfen-abgleich`.

**Nicht geprüft:** echte Geräte, iCloud, der volle Prüflauf, verschieden gehende Uhren auf iPhone und iPad (der Abgleich verlässt sich auf die Uhrzeit).

## Texte (Entwurf)

- **Designrichtlinie 15.18, Tabelle** (für D-2 und D-3, Wortlaut mit 0069 abstimmen):
  - ‚Auf dem iPhone geändert, danach auf dem iPad gelöscht (das iPad kannte die Änderung nicht)‘ · beide Geräte: gelöscht; ‚Zuletzt gelöscht‘ enthält die Änderung vom iPhone
  - ‚Auf dem iPhone geändert und gelöscht, auf dem iPad danach geändert‘ · beide Geräte: bleibt erhalten, mit den Änderungen von beiden
  - ‚Feld geleert und abgeglichen, danach ein älteres Backup geladen‘ · bleibt leer
- **R-9.1, Ergänzung am Ende:** ‚ein unlesbarer Speicher wird nie überschrieben: Lesbares bleibt sichtbar, der alte Text bleibt als Kopie‘; Prüfung: ‚backup.mjs‘.
- **CHANGELOG:** ‚**Datensicherheit:** Beschädigte Daten werden vor dem Speichern beiseitegelegt, heile Reiselogbücher bleiben sichtbar (D-5). Reisemittel und Felder einer neueren Version bleiben beim Bearbeiten erhalten (D-1).
  AD-Bean: `storage` (Verhalten beim Laden und Speichern)‘.
- **Usertest:** D-1 und D-5 lassen sich am Gerät nicht sinnvoll nachstellen. Für D-2: 1. iPhone: in einer Reise einen Tag eintragen, nicht abgleichen. 2. iPad: dieselbe Reise löschen, Backup erstellen. 3. iPhone: ‚Backup laden‘ → ‚Abgleichen‘,
  dann in ‚Zuletzt gelöscht‘ → ‚Wiederherstellen‘. Erwartet: Die Reise ist mit dem Tag vom iPhone wieder da.
