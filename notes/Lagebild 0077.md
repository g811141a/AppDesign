# Lagebild – AppDesign 0077

**Stand 25.12.2026** · erzeugt mit `node werkzeug/lagebild.mjs 0077`

## Versionen

| Teil | Version | Beleg |
|---|---|---|
| Reiselogbuch | nicht geholt | – |
| AppDesign | Arbeitsstand **5.27.0** (`AD_VERSION`), neueste Fassung **5.27.0**; `main` = `12c608d` (Merge vorbereitung-5.27.0: AppDesign 5.27.0); Pages-Lauf (12c608d) ‚success‘ | `v5/ui.js`, `fassung/`, `git`, `gh api` |
| Zusammenarbeit allgemein | **3.33.0** | Dateikopf |
| `CLAUDE.md` | AppDesign **2.21.0** | Dateiköpfe |

## Offene Usertests

- **Keine** (AppDesign: ‚Auf iPad und iPhone prüfen: keine‘).

## Backlog-Spitze

- **AppDesign – Nächste Version:** 0 Punkte bereit.
- **AppDesign, Priorität 1:** APD-149 Framework mit Steuer-Bean · APD-202 Mehrere Apps unter derselben Adresse · APD-147 Schneller prüfen · APD-136 AD-Beans – allgemeine Elemente gekapselt bauen · APD-142 Allgemeines aus der App nach AppDesign
- **AppDesign, Priorität 2:** APD-204

## Modell, Aufwand, Autocompact, Nutzungsgrenze

- **Modell:** `claude-opus-5-6` (eingestellt `claude-opus-5-6`)
- **Rückfall:** keiner (kein `model_fallback` in der Sitzungsdatei).
- **Aufwand:** eingestellt hoch (`CLAUDE_EFFORT`), tatsächlich hoch 13 von 13.
- `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Autocompact:** an (`CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` = 92 %); Schwelle: nennt `get_session` in dieser Sitzung nicht.
- **Nutzungsgrenze:** frei (`allowed`), Fünf-Stunden-Fenster bis 25.12.2026, 23:40 UTC (`get_session`).
- **Arbeitsgrenze:** 500.000 Token (`messung.mjs`).
- **Kette:** Tiefe 2 von 8 (`get_session`).

## Auffälligkeiten

- keine

## Zuerst: Ist das Konzept als 1.0.0 freigegeben?

Es geht um die Zentralkern-Architektur, heute Version 0.31.0 (Entwurf). Die PDF liegt im Repo unter `katalog/`.

**Was dein Ja bedeutet**
- Aus 0.31.0 wird 1.0.0, der Inhalt bleibt gleich.
- Kapitel und Abschnitte behalten ab dann ihre Nummer.
- Grundsätze, Schichten und Entscheidungen änderst weiter nur du. Neue Erkenntnisse trägt Claude nach.
- Gebaut oder veröffentlicht wird dadurch noch nichts. Vor Etappe 1 brauche ich noch dein Ja zum Umsetzungsplan und deine Antwort zur Sicherung des Projekts.

**Entschieden** sind alle Festlegungen in Kapitel 22.1 und 22.2.

**Offen** bleiben fünf Fragen (22.3). Sie halten die Freigabe nicht auf:

| Frage | Wann sie sich klärt |
|---|---|
| Beans zusätzlich als Web Components? | nach dem Versuch in Schritt 2.1 |
| Typprüfung für alle Beans? | nach dem Versuch mit `decimal` in Schritt 2.1 |
| Oxlint für die Prüfung der Schichten? | nach dem Versuch in Schritt 1.3 |
| Zweck und Einsatzort der Kommerzanwendung | vor ihrem Beginn |
| Technik des Hilfsprogramms für den Desktop-Agenten | vor seinem Beginn |

**Meine Empfehlung:** freigeben. Alle Festlegungen sind entschieden, und die offenen Fragen beantwortet erst der Umbau selbst oder ein späteres Vorhaben.

**Danach** besprechen wir den Umsetzungsplan, beginnend mit Etappe 1.
