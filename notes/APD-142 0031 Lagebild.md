# Lagebild – AppDesign 0031 (APD-142 Schritt 2 `searchfield` veröffentlichen)

Stand 06.12.2026, 00:47 UTC

## Versionen

| Teil | Version |
|---|---|
| Reiselogbuch | **3.63.0** veröffentlicht (`main`); **3.64.0** vorbereitet auf `vorbereitung-3.64.0` (`5057dd6`) |
| AppDesign | **5.5.0** veröffentlicht (`main`); **5.6.0** vorbereitet auf `vorbereitung-5.6.0` (`2c914b6`, mit Übergabe 0030) |
| Zusammenarbeit allgemein | 3.22.0 |
| `CLAUDE.md` | AppDesign 2.17.0 |
| ReiseLogBuch-Import | nicht geholt (für diese Aufgabe nicht nötig) |

## Offene Usertests

- Keine veröffentlichten (beide Backlogs: ‚Auf iPad und iPhone prüfen: keine‘).
- P-134 (Reiselogbuch 3.64.0) liegt auf dem Vorbereitungs-Zweig und gilt erst nach dem Veröffentlichen.

## Backlog-Spitze

- **Nächste Version:** AppDesign 5.6.0 und Reiselogbuch 3.64.0 – je 1 Punkt bereit: APD-142 Schritt 2, AD-Bean `searchfield` (bereit seit 05.12.2026).
- **AppDesign in Klärung, Priorität 1:** APD-135, APD-136, APD-142, APD-148, APD-149.
- **Reiselogbuch in Klärung:** RLB-134 (2), RLB-6 (3).
- Noch offen aus 0030: Priorität für APD-166 (‚0 Treffer‘-Kacheln der Vorlage, Empfehlung 3).

## Modell, Aufwand, Nutzungsgrenze, Hooks

- **Modell:** Opus 5.5 – eingestellt (`session_context.model`) und tatsächlich (`last_served_model`, 14 Aufrufe in der Sitzungsdatei) gleich; kein `model_fallback`.
- **Aufwand:** hoch – eingestellt (`effort_level`) und tatsächlich (14× `"effort":"high"`) gleich; `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Nutzungsgrenze:** 7-Tage-Fenster, Status **Warnung** (`allowed_warning`), Rücksetzung 10.12.2026 07:00 UTC.
- **Sitzungskette:** Tiefe 4 von 8.
- **Hooks:** keine eigenen (`.claude/settings.json` nur mit Erlaubnis für `create_session`); nur der Stop-Hook der Umgebung (`stop-hook-git-check.sh`).

## Plan nach deiner Antwort

1. Tests einrichten, auf `vorbereitung-5.6.0` und `vorbereitung-3.64.0` wechseln.
2. Die roten Prüfungen aus Lauf 2 einzeln wiederholen: `ablauf-zuletzt-geloescht` (Chromium), `ablauf-blatt` (iPhone, WebKit), `ablauf-drehen-iphone` in beiden Browsern mehrmals und gegen `main` (3.63.0).
3. Ist alles nur Wackler: `los --app reiselogbuch` voll im Hintergrund (geschätzt rund 100 min nach den letzten Messungen; Start jetzt liegt sicher vor der nächsten Mitternacht UTC).
4. Nach grünem Lauf und beiden Pages-Läufen: Bericht mit Usertest P-134 und Apple-Review.
5. Ist etwas echt rot: Ursache suchen (Hilfsagent Opus 5.5, Aufwand hoch, mit 2-h-Erinnerung) und dich vorher fragen.
