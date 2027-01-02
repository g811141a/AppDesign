# Warum wir langsamer werden – Sitzungen, Übergaben, Token

**Sitzung AppDesign 0038 · 11.12.2026** · auf Frage des Nutzers. Quellen: Sitzungsdatei dieser Sitzung, `git log`, `arbeit/APD-158 0014 Klärung.md`,
Zusammenarbeit 0 Nr. 13, 15, 2.2, `werkzeug/messung.mjs`, `get_session`.

## 1. Befund (gemessen)

| Was | Zahl | Quelle |
|---|---|---|
| Kontext beim ersten Aufruf (Systemtext, Werkzeuge – fest) | 50.794 | Sitzungsdatei |
| Kontext nach dem Pflichtlesen und dem Lagebild | rund 119.000 | `messung.mjs` |
| Grenze für die Übergabe | 200.000 (seit 04.12.2026, 0014, Zusammenarbeit 3.22.0) | `GRENZE` in `messung.mjs` |
| **Raum für echte Arbeit je Sitzung** | **rund 80.000** | Differenz |
| Kontextfenster dieser Sitzung | 1.000.000 | `get_session` (`max_tokens`) |
| Sitzungen 0023 bis 0038 | 16 Sitzungen für 6 Versionen (5.4.0 bis 5.9.0) – rund 2,7 je Version | `git log` |
| `searchfield` (APD-142 Schritt 2) | 0027 bis 0031: Möglichkeiten, Fragen, Wortlaut, Bau – je eine Sitzung | `git log` |
| `scrollanchor` (Schritt 3) | 0037 Möglichkeiten, 0038 Wortlaut, 0039 Bau | `git log` |

**Du hast recht:** Diese Sitzung hat 77 Modell-Aufrufe gebraucht, für drei Entscheidungen von dir. Rund 60 % des Kontexts gingen für den Start drauf
(Pflichtlesen, Lagebild, Rückfrage), nicht für die Arbeit.

## 2. Ursachen

1. **Die 200.000-Grenze rechnet falsch (meine Rechnung aus 0014).** Sie nahm an, jeder Aufruf kostet den ganzen Kontext voll. Tatsächlich wird der
   gleichbleibende Teil zwischengespeichert und kostet beim Wiederlesen nur einen Bruchteil (Vermutung zur genauen Höhe – die Preise habe ich in
   dieser Sitzung nicht nachgesehen). Teuer sind der **Neuaufbau** des Speichers beim Start und neues Lesen. Jede Übergabe erzeugt beides neu
   (rund 120.000 Start) und wirft das Verständnis des Codes weg, das die nächste Sitzung wieder lesen muss. Die Schätzung ‚17 % weniger‘ hat also
   die Ersparnis überschätzt und die Kosten des Neustarts unterschätzt.
2. **Der Start ist schwer und hat einen Pflicht-Halt:** Nach dem Lagebild beginnt die Arbeit erst nach deiner Antwort (0 Nr. 15), auch wenn
   der Starttext einen klaren Auftrag hat. Das ist jedes Mal eine Runde mehr.
3. **Ein Schritt je Sitzung:** Möglichkeiten, Wortlaut und Bau-Frage sind getrennte Fenster; mit 80.000 Raum passt oft nur einer davon in eine Sitzung.
   Bei einem Umzug ohne neues Verhalten (wie `scrollanchor`) hätten alle drei in eine gepasst.
4. **Das Zusammenfassen:** Bei einem Fenster von 1.000.000 sollte es erst sehr spät kommen. Wann es in deinen Chats kam, kann ich von hier nicht
   sehen (weiß ich nicht – Vermutung: Sitzungen mit kleinerem Fenster oder sehr großen Werkzeug-Ausgaben).

## 3. Maßnahmen (Vorschlag)

| Nr. | Maßnahme | Qualität | Token | Zeit |
|---|---|---|---|---|
| M-1 | **Übergabe nach Thema statt nach Zahl:** eine Sitzung arbeitet ein Thema bis zur veröffentlichten Version mit Bericht; übergeben wird danach, nach einer automatischen Zusammenfassung oder ab 500.000 (`GRENZE`) | + kein Verlust des Code-Verständnisses mitten im Thema | **−** viel weniger Neustarts (je rund 120.000 neu) | **+** etwa eine Sitzung je Version statt 2–3 |
| M-2 | **Kein Halt nach dem Lagebild, wenn der Starttext einen Auftrag hat:** Lagebild kurz an den Anfang der ersten Arbeitsantwort; das Fenster kommt erst bei der ersten echten Frage | ± Lagebild bleibt, nur ohne eigene Runde | − eine Runde je Sitzung | + |
| M-3 | **Kleine Themen in einem Fenster:** bei einem Umzug ohne neues Verhalten Möglichkeiten (mit Empfehlung), Wortlaut und Bau-Frage in **einer** Datei und einem Fenster mit bis zu 3 Fragen | ± jede Entscheidung bleibt deine | − | + |
| M-4 | **Weniger Ballast im Kontext:** große Werkzeug-Ausgaben nur gekürzt lesen; Code liest der Hilfsagent, nicht die Hauptsitzung | ± | − | ± |

Empfehlung: **M-1, M-2 und M-3 zusammen** (M-4 ist Arbeitsweise, keine Regel). Die Regeln (0 Nr. 13, 15, 2.2, 2.5) und `messung.mjs` (`GRENZE`,
Prüfung `tests/messung.mjs`) ändere ich erst nach Wortlaut und deinem Ja (0 Nr. 29); `messung.mjs` braucht dazu eine AppDesign-Version.

## 4. Sitzung 0039

Sie läuft schon und liest gerade nach den alten Regeln ein (rund 120.000). Sie hält danach mit dem Lagebild an und wartet auf dich. Wenn du die
Maßnahmen willst, schlage ich vor: Wortlaut **hier** schreiben, du gibst frei, und 0039 baut 5.10.0 mit M-1 (dann ohne neue Übergabe bis zum Bericht).

## 5. Entscheidung

- **APD-170/J-1 (Nutzer 11.12.2026, Sitzung AppDesign 0038, im Fenster):** Wortlaut für M-1 bis M-3 schreiben; ins Backlog als APD-170, Priorität 1.

- **APD-170/J-2 (Nutzer 11.12.2026, Sitzung AppDesign 0038, im Fenster):** Wortlaut 6a bis 6d **Ja**; Bau als zweites Thema in AppDesign 5.10.0 mit Reiselogbuch 3.67.0, Stufe voll, in 0039 **Ja**.

## 6. Wortlaut (0 Nr. 29)

### 6a. Zusammenarbeit 0 Nr. 13 (M-1)

**Alt:**
> 13. **Automatische Übergabe ab etwa 200.000 Token:** Hat der Kontext etwa **200.000 Token** erreicht (‚⚠ Übergabe fällig‘ meldet
>     `messung.mjs`) oder wurde die Sitzung schon zusammengefasst, übergibt Claude **ohne Rückfrage**, sobald der laufende Schritt
>     abgeschlossen ist (Version veröffentlicht und Bericht gegeben bzw. Auswertung eingetragen) – nie mitten in einem Bau oder
>     Prüflauf: Übergabe schreiben (Nr. 14) und die neue Sitzung selbst starten (2.5). Eine offene Frage an den Nutzer (z. B. Rückmeldung zu Usertests) geht mit in die
>     Übergabe und wird in der neuen Sitzung gestellt. Ist ein Thema vorher abgeschlossen, schlägt Claude die Übergabe vor. Prüfung:
>     Selbstkontrolle anhand von `messung.mjs`.

**Neu:**
> 13. **Übergabe nach dem Thema:** Eine Sitzung arbeitet ihr Thema bis zum Ende (Version veröffentlicht und Bericht gegeben bzw. Entscheidung
>     eingetragen); ist es abgeschlossen, schlägt Claude die Übergabe vor. Vorher übergibt Claude **ohne Rückfrage** nur, wenn die Sitzung
>     zusammengefasst wurde oder der Kontext etwa **500.000 Token** erreicht hat (beides meldet `messung.mjs` mit ‚⚠ Übergabe fällig‘) – dann
>     nach dem laufenden Schritt, nie mitten in einem Bau oder Prüflauf: Übergabe schreiben (Nr. 14) und die neue Sitzung selbst starten (2.5).
>     Eine offene Frage an den Nutzer (z. B. Rückmeldung zu Usertests) geht mit in die Übergabe und wird in der neuen Sitzung gestellt.
>     Prüfung: Selbstkontrolle anhand von `messung.mjs`.

### 6b. Zusammenarbeit 2.2, Absatz ‚Kontext‘ (M-1) – nur der zweite Satz

**Alt:** ‚Ab 200.000 oder nach einer automatischen Zusammenfassung hängt das Werkzeug ‚⚠ Übergabe fällig‘ an; dann übergibt Claude nach dem laufenden
Schritt von selbst (0 Nr. 13).‘

**Neu:** ‚Ab 500.000 oder nach einer automatischen Zusammenfassung hängt das Werkzeug ‚⚠ Übergabe fällig‘ an; dann übergibt Claude nach dem laufenden
Schritt von selbst (0 Nr. 13).‘

Dazu im Code (kein Regeltext): `werkzeug/messung.mjs` `GRENZE = 500000`, `tests/messung.mjs` APD-20/H-2/K-3 mit 499.999 / 500.000.

### 6c. Zusammenarbeit 0 Nr. 15 (M-2) – Satz ab ‚Dann das Lagebild‘

**Alt:**
> Dann das **Lagebild** (Versionen, offene Usertests, Backlog-Spitze, Modell und Aufwand, Nutzungsgrenze – 2.5) als **eigene Antwort** vor jeder
> Arbeit, auch wenn der Starttext einen Auftrag hat: das Lagebild im Chat und als Datei, danach das Fenster (2.1); die Arbeit beginnt erst nach der
> Antwort des Nutzers.

**Neu:**
> Dann das **Lagebild** (Versionen, offene Usertests, Backlog-Spitze, Modell und Aufwand, Nutzungsgrenze – 2.5) im Chat und als Datei. Ohne Auftrag
> ist es eine **eigene Antwort** mit der Startfrage (Nr. 19). Hat der Starttext einen Auftrag und gibt es keinen offenen Usertest, beginnt die Arbeit
> sofort: das Lagebild steht kurz am Anfang der ersten Antwort und in ihrer Datei, das Fenster kommt mit der ersten Frage zur Arbeit. Gibt es
> offene Usertests, fragt das Lagebild als eigene Antwort zuerst danach (Nr. 22).

### 6d. Zusammenarbeit 0 Nr. 25 (M-3) – neuer Satz nach ‚… die Empfehlung zuerst‘

**Alt:** keiner.

**Neu:**
> **Kleines Thema in einem Fenster:** Bei einem Umzug ohne neues Verhalten oder einem einfachen Einbau stehen Möglichkeiten (mit Empfehlung),
> Testfall-Liste, Wortlaut (Nr. 29) und Bau-Frage (Nr. 21) in **einer** Datei und **einem** Fenster mit je einer Frage; der Wortlaut gilt für die
> empfohlene Möglichkeit – wählt der Nutzer eine andere, folgen neuer Wortlaut und neue Bau-Frage.

## 7. Einbau

- Zusammenarbeit 3.26.0 und `messung.mjs` als **zweites Thema in AppDesign 5.10.0** (0 Nr. 8: höchstens 2 Themen) – neue Bau-Frage, weil sich der
  Inhalt ändert. Bis zur Veröffentlichung gilt die Vereinbarung schon (0 Nr. 16): 0039 übergibt nicht wegen 200.000, sondern nach dem Bericht zu 5.10.0.

## 8. Automatisches Zusammenfassen (Autocompact) – auf Frage des Nutzers

**Gemessen in dieser Sitzung** (`get_session`, `env`, `get_environment`):

| Was | Wert |
|---|---|
| Autocompact | **an** (`autocompact_state.enabled`, `enforced`) |
| Kontextfenster (wirksam) | 980.000 (`effective_window`; Modell 1.000.000) |
| **Schwelle** | **784.000** = 80 % (`threshold`; Umgebungsvariable `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=80`, kommt von der Cloud, nicht aus unserer Umgebung ‚Standard‘ – die setzt keine Variablen) |
| Quelle | `model-default` |
| Diese Sitzung bisher | 0,196 Mio. Kontext · 5,69 Mio. aus Zwischenspeicher · 0,17 Mio. geschrieben · 37.000 Ausgabe · 3,27 $ (`usage`) |

**Ja, beim Zusammenfassen gehen Einzelheiten verloren** – es bleibt eine Zusammenfassung statt des Wortlauts (Dateiinhalte, genaue Ausgaben,
Zwischenstände). Darum ist es nur ein Notnetz.

**Meinung:** Die Schwelle 784.000 liegt weit über unserer neuen Grenze 500.000 (0 Nr. 13). Damit kommt das Zusammenfassen bei uns praktisch nie –
wir übergeben vorher geordnet. Ein Lauf mit 400.000 ist so kein Problem mehr.

| Möglichkeit | Qualität | Token | Zeit |
|---|---|---|---|
| **a) So lassen (784.000), im Lagebild nennen (Empfohlen)** | + Notnetz bleibt, greift erst weit nach unserer Übergabe; das Lagebild zeigt, wenn sich die Schwelle ändert | 0 | 0 |
| b) Schwelle senken (z. B. 600.000 mit `CLAUDE_CODE_AUTO_COMPACT_WINDOW` bzw. `/autocompact`) | − das Zusammenfassen käme früher, also eher Verlust | ± | ± |
| c) Ausschalten | − ohne Notnetz endet eine Sitzung am vollen Fenster mit Fehler | ± | − |

Eine Einstellung beim Start braucht es bei a) nicht. Vorab einstellen lohnt nur, falls die Cloud die Schwelle einmal unter 500.000 setzt – das zeigt
dann das Lagebild.

### Wortlaut 2.5 (zu a)

**Alt:** ‚Die Nutzungsgrenze liest Claude mit `get_session` (`rate_limit_info`) und nennt sie im Lagebild.‘

**Neu:** ‚Die Nutzungsgrenze (`rate_limit_info`) und das automatische Zusammenfassen (`autocompact_state`: an/aus und `threshold`) liest Claude mit
`get_session` und nennt beide im Lagebild; liegt die Schwelle unter der Grenze für die Übergabe (0 Nr. 13), sagt Claude es mit Empfehlung.‘

Einbau: mit APD-170 in Zusammenarbeit 3.26.0 (AppDesign 5.10.0).

- **APD-170/J-3 (Nutzer 11.12.2026, Sitzung AppDesign 0038, im Fenster):** Autocompact **so lassen** (Schwelle 784.000); Wortlaut 2.5 **Ja**, mit Zusammenarbeit 3.26.0 in AppDesign 5.10.0.

## 9. Was kostet das Lagebild? (auf Frage des Nutzers)

**Gemessen in dieser Sitzung** (Sitzungsdatei, Kontext je Modell-Aufruf, Uhrzeit):

| Abschnitt beim Start | Kontext danach | Zuwachs | Zeit |
|---|---|---|---|
| Systemtext und Werkzeuge (fest) | 50.794 | – | – |
| `UEBERGABE.md` lesen, dazu die Liste der Cloud-Werkzeuge (kommt von selbst) | 87.460 | 36.666 | ~5 s |
| Zusammenarbeit ganz lesen (41 KB) | 111.050 | **22.365** | ~5 s |
| Überschriften, Backlog-Köpfe, `get_session`, ReiseLogBuch holen | 116.721 | 5.671 | ~10 s |
| **Nur fürs Lagebild:** Versionen, Aufwand in der Sitzungsdatei, Hooks, Pages, Datei schreiben und senden, `messung.mjs`, Fenster | 124.905 | **rund 8.200** | **rund 50 s** (07:54:48 → 07:55:39) |

**Einschätzung:** Das Lagebild selbst kostet wenig – rund 8.000 Kontext (unter 7 % des Starts) und knapp eine Minute. Diese 8.000 liest danach
jeder Aufruf aus dem Zwischenspeicher mit (billig). Teuer war bisher vor allem die **Runde mit dem Fenster** (warten auf dich) – die fällt mit M-2 schon
weg, wenn der Starttext einen Auftrag hat. Die großen Brocken des Starts sind fest (Systemtext, Werkzeugliste) bzw. die ganze Zusammenarbeit (22.365).

**Was das Lagebild schützt:** offener Usertest zuerst (0 Nr. 22), Modell-Rückfall, Aufwand anders als eingestellt, Nutzungsgrenze, jetzt auch die
Schwelle für das Zusammenfassen. Fällt es ganz weg, merkt das niemand mehr am Anfang.

| Möglichkeit | Qualität | Token | Zeit |
|---|---|---|---|
| **a) Lagebild per Werkzeug** `node werkzeug/lagebild.mjs`: sammelt Versionen, offene Usertests, Backlog-Spitze, `main`/Pages, Modell und Aufwand (Sitzungsdatei), Autocompact (Umgebung) und schreibt die Datei selbst; Claude ergänzt nur `get_session` (Nutzungsgrenze) und zeigt sie. Am Start kurz, auf Abruf jederzeit (‚Lagebild‘). **(Empfohlen)** | + immer gleich vollständig und belegt, mit Prüfung | − rund 4.000–5.000 je Sitzung (ein Aufruf statt rund zehn) | − rund 30 s |
| b) Am Start nur **eine Warnzeile** (offener Usertest, Rückfall, Aufwand, Grenze, Schwelle – nur wenn etwas auffällt), das ganze Lagebild nur auf Abruf | ± Schutz bleibt, Übersicht nur auf Wunsch | − rund 6.000 | − rund 40 s |
| c) Lagebild ganz weglassen | − keine Prüfung mehr am Anfang | − rund 8.000 | − rund 50 s |

**Größerer Hebel daneben:** die ganze Zusammenarbeit (22.365 je Sitzung). Mit weniger Übergaben (M-1) fällt sie seltener an; kürzer würde sie mit
APD-135 (Konsolidierung 3).

- **APD-170/J-4 (Nutzer 11.12.2026, Sitzung AppDesign 0038, im Fenster):** Möglichkeit **a) Lagebild per Werkzeug**, Einbau **mit 5.10.0** (Teil von APD-170).

### Wortlaut 2.5 – neuer Absatz (zu J-4)

**Alt:** keiner.

**Neu** (nach ‚Lagebild prüft Modell und Aufwand‘):
> - **Lagebild per Werkzeug:** `node werkzeug/lagebild.mjs <Chatnummer>` schreibt das Lagebild als `arbeit/Lagebild <Chatnummer>.md` – Versionen (App,
>   AppDesign, Fassung, Zusammenarbeit, `CLAUDE.md`), offene Usertests vollständig, Backlog-Spitze, `main` und Pages-Lauf, Modell, Aufwand und Rückfall
>   aus der Sitzungsdatei, Autocompact aus der Umgebung – und setzt ‚⚠ …‘ vor jede Auffälligkeit. Claude ergänzt nur, was nur `get_session` weiß
>   (Nutzungsgrenze, Schwelle), zeigt die Datei und nennt die Auffälligkeiten im Chat. Auf Abruf (‚Lagebild‘) jederzeit. Prüfung: `tests/lagebild.mjs`
>   (Gegenprobe: fehlender Usertest bzw. Rückfall bleibt rot).

- **APD-170/J-5 (Nutzer 11.12.2026, Sitzung AppDesign 0038, im Fenster):** Wortlaut 2.5 ‚Lagebild per Werkzeug‘ **Ja**, Bau mit 5.10.0.
