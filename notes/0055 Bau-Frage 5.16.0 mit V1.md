# Bau-Frage: V1 kommt in die 5.16.0 – Sitzung AppDesign 0055

**Stand 21.12.2026** · AppDesign 5.16.0 (bisher APD-174, APD-171, fertig auf dem Zweig) bekommt APD-173 und APD-181 dazu; Reiselogbuch 3.73.0 wird auf Fassung 5.16.0 gehoben. Das sind vier Themen – eine Ausnahme von 0 Nr. 8, von dir im Fenster gewählt.

## Was dazukommt (je Möglichkeit a, entschieden in 0054)

1. **APD-173 – Ausgabe roter Versuche sofort sichern:** `tests/lauf.mjs` schreibt die Ausgabe jedes roten Laufs sofort nach `tests/out/rot-….txt`, noch vor der Wiederholung. Wird die Wiederholung grün, wird daraus `wackelt-….txt`; wieder rot, bleibt `rot-….txt`. Bisher ging die Ausgabe verloren, wenn die Wiederholung abbrach. Der Wackler `hig (Text 23)` selbst trat in vier vollen Läufen nicht mehr auf und gilt damit als erledigt.
2. **APD-181 – Wackler `offline-regeln` in WebKit:** Verliert die Prüfumgebung den Speicher des Service Workers, prüft `tests/offline.mjs` jede Ansicht bis zu dreimal statt zweimal, mit 2 s Pause vor jedem neuen Versuch. Eine weiße Seite bei gefülltem Speicher bleibt sofort rot.
3. **Reiselogbuch 3.73.0:** nur die Fassung 5.16.0, sonst keine Änderung an der App. Ohne das Heben nutzt der Prüflauf des Reiselogbuchs die neuen Prüfwerkzeuge nicht.

**AD-Bean:** keine, weil nur Prüfwerkzeuge geändert werden. **Apple-Abgleich:** nicht betroffen (keine Oberfläche).

## Testfall-Liste (6 weitere Testfälle (automatisch), dazu 2 Gegenproben)

| Testfall | Ausgang | Erwartet |
|---|---|---|
| APD-173/T-1 | Probe-Prüfung rot unter Last | `rot-….txt` ist da, bevor die Wiederholung startet |
| APD-173/T-2 | Wiederholung grün | `wackelt-….txt` mit derselben Ausgabe, `rot-….txt` ist weg |
| APD-173/T-3 | Wiederholung rot | `rot-….txt` bleibt |
| APD-181/T-1 | Speicher zweimal verloren | grün, zwei ℹ-Zeilen (Versuch 2/3 und 3/3) |
| APD-181/T-2 | Speicher dreimal verloren | rot, ‚dreimal verloren … nicht prüfbar‘ |
| APD-181/T-3 | weiße Seite bei gefülltem Speicher | sofort rot, kein neuer Versuch |

**Gegenproben:** ohne das sofortige Sichern wird APD-173/T-1 rot, mit nur 2 Versuchen wird APD-181/T-1 rot.

**Usertest P-144 (Reiselogbuch):** nur P-144/0 ‚Version prüfen‘ (App 3.73.0, AppDesign 5.16.0) auf iPad und iPhone, weil sich die Bedienung nicht ändert.

## Wortlaut

**1. Zusammenarbeit 3.29.0, 0 Nr. 2 (APD-173) – in 0054 schon freigegeben:**

- Alt: „… grün heißt ‚wackelt‘, seine Ausgabe bleibt in `tests/out/wackelt-<Name>-<Browser>.txt`; wieder rot heißt **bestätigt rot**; …“
- Neu: „… die Ausgabe des roten Versuchs sichert das Werkzeug sofort in `tests/out/rot-<Name>-<Browser>.txt`; grün heißt ‚wackelt‘, die Ausgabe bleibt dann in `tests/out/wackelt-<Name>-<Browser>.txt`; wieder rot heißt **bestätigt rot**; …“

**2. AppDesign-`CLAUDE.md` 2.19.0, ‚Tests einrichten‘ (APD-181) – neu, braucht dein ‚Ja‘:** Die Vorlage in 0054 hatte diese Stelle übersehen.

- Alt: „`offline.mjs` erkennt den Absturz des WebKit-Netzprozesses der Prüfumgebung und prüft die Ansicht einmal neu.“
- Neu: „`offline.mjs` erkennt den Absturz des WebKit-Netzprozesses der Prüfumgebung und prüft die Ansicht bis zu zweimal neu.“

## Ablauf

- **Wer setzt um:** ich selbst – 3 Dateien (`tests/lauf.mjs`, `tests/lauf-selbsttest.mjs`, `tests/offline.mjs`), Änderung rund 15 min; das liegt in der Grenze von 0 Nr. 30.
- **Vorprüfung:** knapp, wie in 0054 entschieden: die neuen Testfälle rot gegen den veröffentlichten Stand, in einem Browser. Der Selbsttest von `lauf.mjs` dauert rund 1 min (gerade gemessen).
- **Zweige:** `vorbereitung-5.16.0` in AppDesign und ein Vorbereitungs-Zweig im Reiselogbuch.
- **Veröffentlichung:** nicht Teil dieser Frage. `main` bleibt in beiden Repos unverändert; nach dem Bericht frage ich eigens, dann mit einem vollen Prüflauf (zuletzt 121:52 min).

## Fragen im Fenster

1. Soll ich APD-173 und APD-181 in AppDesign 5.16.0 einbauen und Reiselogbuch 3.73.0 darauf heben, nur auf den Vorbereitungs-Zweigen?
2. Den neuen Wortlaut in der `CLAUDE.md` freigeben?
