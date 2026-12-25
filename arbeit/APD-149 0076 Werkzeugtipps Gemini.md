# Einschätzung der Werkzeugtipps von Gemini

**Stand 25.12.2026** · Sitzung AppDesign 0076 · Vorschlag, **freigegeben** (Nutzer 25.12.2026, im Fenster), Konzept 0.30.0

## Kurz

**Eine gute Liste für ein übliches Webprojekt, für uns passen zwei Punkte: Gitleaks und Oxlint.** Der Grundgedanke stimmt: Feste Prüfungen fangen ab, was eine KI falsch macht. Viele Werkzeuge der Liste lösen aber Probleme, die wir nicht haben. Deine Apps enthalten keine fremden Pakete, und `ui.js` hat keinen einzigen Import.

## Übernehmen

| Werkzeug | Warum | Probe |
|---|---|---|
| **Gitleaks** (sucht Passwörter und Schlüssel) | AppDesign und Reiselogbuch sind öffentlich. Was einmal hochgeladen ist, lässt sich kaum zurückholen | Ganze Geschichte beider Repos durchsucht: 60 Treffer, **alle Fehlalarme** (Namen von Speicherplätzen wie `….v1`). Die letzten 20 Commits dauern 0,2 Sekunden, die ganze Geschichte von AppDesign rund 100 |
| **Oxlint statt ESLint** für den Versuch in Schritt 1.3 | findet dasselbe und bringt 2 statt 77 Pakete mit | Vier versteckte Zugriffe auf Speicher und Gerät: beide finden alle vier, beide ohne Fehlalarm |

**Damit korrigiere ich meinen eigenen Vorschlag von vorhin.** ESLint hatte ich genannt, ohne Oxlint zu vergleichen.

## Schon da

| Tipp | Stand |
|---|---|
| `tsc --noEmit` | Versuch mit `decimal` (22.3) |
| Playwright, Prüfung der Bedienungshilfen | im Einsatz, axe-core kommt dazu (15.11) |
| Schichten und Ringe prüfen | geplant (15.10, 7.7) |
| Daten an den Grenzen prüfen | geregelt (11.5) |

## Nicht übernehmen

| Tipp | Warum |
|---|---|
| **Zod, Valibot, ArkType** | Sie würden mit der App ausgeliefert. Du hast entschieden: kein fremdes Framework im ausgelieferten Code (Nucleus/E-3). Unsere Felder stehen schon mit Art und Pflicht in der Beschreibung der App, daraus prüfen wir selbst |
| **Biome als Formatierer** | würde `ui.js` von 6.611 auf 10.882 Zeilen aufblähen und fast jede Zeile ändern. Schritt 1.1 verlangt, dass der zerlegte Code Zeichen für Zeichen gleich bleibt |
| **Knip, Dependency Cruiser, Madge** | arbeiten mit Importen und Paketen, die es bei uns nicht gibt. Beans nennen im Steckbrief, was sie brauchen, das liest nur unser Werkzeug. Nicht ausprobiert |
| **ast-grep** | findet auch alle vier Zugriffe, meldet aber zusätzlich zwei harmlose Stellen |
| **tsrs** | gibt es wirklich, gilt laut den gelesenen Quellen aber noch als experimentell. Bei unserer Codegröße bringt mehr Tempo nichts |
| **Vitest** | Unsere Prüfungen ohne Browser laufen schon mit Node allein |

## Später, mit der Kommerzanwendung

**Semgrep, OSV-Scanner und OWASP Dependency-Check** suchen Sicherheitslücken in Servercode und fremden Paketen. Mit Spring Boot haben wir beides, dann werden sie wichtig. Semgrep konnte ich hier nicht ausprobieren, weil die Umgebung den Zugriff auf seine Regeln sperrt.

## Zum vorgeschlagenen Ablauf

Die Reihenfolge ist richtig: erst die schnellen Prüfungen, dann die langsamen. So steht es bei uns schon in 15.1. Statt eines Pre-Commit-Hooks würde ich Gitleaks an zwei Stellen fest einbauen: vor jedem Hochladen auf den Arbeitszweig und in `los`. Ein Hook fehlt nämlich in jeder neuen Cloud-Sitzung, weil Git ihn beim Klonen nicht mitnimmt.

## Mein Vorschlag

1. **Gitleaks** ins Konzept (15.11) und in den Plan (Schritt 1.3), mit den drei Grenzen und einer kurzen Ausnahmeliste für die Speichernamen.
2. **Oxlint statt ESLint** im Versuch von Schritt 1.3.
3. **Sicherheitsprüfung für den Server** als Punkt bei der Kommerzanwendung (18) vormerken.

**Nachteil:** Gitleaks ist ein eigenes Programm und kein npm-Paket, es muss in der Umgebung eingerichtet werden. **Alternative:** nur 2 und 3.

**Quellen:** [Oxlint, typbewusste Regeln](https://oxc.rs/docs/guide/usage/linter/type-aware.html), [tsgolint](https://github.com/oxc-project/tsgolint), [Better Stack zu tsrs](https://betterstack.com/community/guides/scaling-nodejs/typescript-rust-compiler.md), Zusammenfassung der Suche gelesen am 25.12.2026. Versionen im Versuch: Oxlint 1.99.0, ESLint 10.17.0, ast-grep 0.51.4, Biome 2.6.12, Gitleaks 8.
