# Lagebild – AppDesign 0048

**Stand 18.12.2026** · erzeugt mit `node werkzeug/lagebild.mjs 0048`

## Versionen

| Teil | Version | Beleg |
|---|---|---|
| Reiselogbuch | **3.70.0**, lädt Fassung **5.13.0** | `index.html`: `APP_VERSION`, `AD_NEEDED` |
| AppDesign | Arbeitsstand **5.13.0** (`AD_VERSION`), neueste Fassung **5.13.0**; `main` = `d4142a8` (Übergabe an AppDesign 0043 (Sitzung 0042: 5.12.0 veröffentli); Pages-Lauf (073dad4) ‚in_progress‘ | `v5/ui.js`, `fassung/`, `git`, `gh api` |
| Reiselogbuch `main` | `6b801db` (Merge claude/gracious-albattani-vwau19: Reiselogbuch 3.70.0) | `git` |
| Zusammenarbeit allgemein | **3.27.0** | Dateikopf |
| `CLAUDE.md` | AppDesign **2.18.0** · Reiselogbuch **3.13.0** | Dateiköpfe |

## Offene Usertests

- ⚠ Offener Usertest Reiselogbuch: | P-141 | 1 | **Reiselogbuch 3.70.0 mit AppDesign 5.13.0 – Darstellung und Auswahl-Kapsel über AD-Beans** (AppDesign APD-135 Schritt 4, mit RLB-136): P-141/0 Version prüfen, P-141/1 Darstellung umschalten (iPad), P-141/2 Glas aus und ein (iPhone), P-141/3 Eine Kapsel wischen (iPhone) – jeweils ‚sieht aus wie vorher‘; Schritte im CHANGELOG 3.70.0 | prüfen |

## Backlog-Spitze

- **AppDesign – Nächste Version:** Keine Punkte bereit.
- **AppDesign, Priorität 1:** APD-135 Konsolidierung 3 über alle Repos · APD-136 AD-Beans – allgemeine Elemente gekapselt bauen · APD-149 Framework mit Steuer-Bean · APD-142 Allgemeines aus der App nach AppDesign · APD-147 Schneller prüfen
- **AppDesign, Priorität 2:** APD-139, APD-141, APD-150, APD-155, APD-161, APD-173, APD-174, APD-175
- **Reiselogbuch – Nächste Version:** Keine Punkte bereit.
- **Reiselogbuch, Priorität 2:** RLB-134, RLB-135

## Modell, Aufwand, Autocompact, Nutzungsgrenze

- **Modell:** `claude-opus-5-5` (eingestellt `claude-opus-5-5`)
- **Rückfall:** keiner (kein `model_fallback` in der Sitzungsdatei).
- **Aufwand:** eingestellt hoch (`CLAUDE_EFFORT`), tatsächlich hoch 15 von 15.
- `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Autocompact:** an (`CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` = 92 %); `get_session` nennt diesmal keinen `autocompact_state`, nur das Fenster **400.000** (`context_usage.max_tokens`) – gerechnet 92 % = **368.000**. Liegt unter der Übergabe-Grenze 500.000 (0 Nr. 13); Arbeitsgrenze dieser Sitzung **330.000** (Starttext). Empfehlung: bei 330.000 übergeben, wie vereinbart.
- **Nutzungsgrenze (get_session):** Fünf-Stunden-Grenze, Status ‚allowed‘, keine Überziehung; Rücksetzung 18.12.2026 18:50 MEZ.
- **Sitzung:** `get_session` – Modell `claude-opus-5-5`, zuletzt bedient `claude-opus-5-5`, Aufwand `high`, Umgebung ‚anthropic_cloud‘.

## Auffälligkeiten

- ⚠ Offener Usertest Reiselogbuch: **P-141** – Rückmeldung erbeten (0 Nr. 22), Testfälle unten.
- ⚠ AppDesign `main`: das Werkzeug nennt `d4142a8` – das ist der veraltete lokale Zweig `main` des Klons (bekannt, APD-171). Tatsächlich `origin/main` = **`073dad4`** (Übergabe nach 0048); Pages-Lauf dazu läuft noch (nur `UEBERGABE.md` geändert). Reiselogbuch `main` `6b801db`, Pages **success**.

## Usertest P-141 – Testfälle (wörtlich aus dem CHANGELOG des Reiselogbuchs 3.70.0)

Link der App: https://g811141a.github.io/ReiseLogBuch/ – bitte in der **App vom Home-Bildschirm**, zuerst die App ganz schließen und neu öffnen.

**P-141/0 – Version prüfen**
1. Auf iPhone und iPad die App ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und mit Netz neu öffnen; steht danach noch die alte Version da, die App noch einmal ganz schließen und neu öffnen.
2. In der Startliste (iPhone) bzw. Seitenleiste (iPad) ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
3. Erwartet auf beiden Geräten: unten grau ‚Reiselogbuch · Version 3.70.0 · erstellt am … · AppDesign 5.13.0‘ und kein Fenster ‚Neue Version wird geladen‘. Automatisch geprüft in `version-regeln`.

**P-141/1 – Darstellung umschalten (iPad)**
1. iPad quer; in der Seitenleiste ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) und dann auf ‚Darstellung‘ tippen.
2. Nacheinander ‚Dunkel‘, ‚Hell‘ und ‚Automatisch‘ antippen. Erwartet: Die App wechselt jedes Mal sofort in die gewählte Darstellung und sieht aus wie vorher; das Häkchen steht beim gewählten Eintrag, das Menü bleibt offen; bei ‚Automatisch‘ folgt die App wieder der Einstellung des iPads. Automatisch geprüft in `hig` (R-1.2) und im Bean-Katalog (APD-135/T-34, T-35).

**P-141/2 – Glas aus und ein (iPhone)**
1. iPhone hoch; in der Startliste oben auf ‚…‘ (Mehr) und dann auf ‚Darstellung‘ tippen.
2. Den Schalter ‚Glas‘ ausschalten. Erwartet: Das Menü bleibt offen und ist jetzt deckend (kein durchscheinender Hintergrund).
3. Den Schalter wieder einschalten. Erwartet: Das Menü ist wieder aus Glas (leicht durchscheinend) – wie vorher. Automatisch geprüft in `ablauf-glas`.

**P-141/3 – Eine Kapsel wischen (iPhone)**
1. iPhone hoch; ein Reiselogbuch öffnen, oben auf ‚…‘ (Mehr) und dann auf ‚Reiselogbuch einstellen‘ tippen.
2. In der Kapsel ‚Reisemittel‘ nach links wischen, bis zum Ende, und wieder zurück. Erwartet: Am Rand, wo es weitergeht, ein Verlauf und ein kleiner Pfeil; am jeweiligen Ende verschwinden beide; ein Eintrag lässt sich antippen und ist dann markiert – es sieht aus wie vorher. Das Fenster ohne Änderung schließen. Automatisch geprüft in `ablauf-kapsel-pfeile`.

Weitere offene Usertests: keine (AppDesign ‚Auf iPad und iPhone prüfen‘: keine).
