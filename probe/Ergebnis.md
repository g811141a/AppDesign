# Ergebnis der Probe PreCompact (APD-149, Auftrag 0078)

Stand 25.12.2026, 22:29:53 UTC · Claude Code 2.1.358 · autoCompactEnabled true, Fenster 100.000

**Befund:** In dieser Sitzung wurde nicht zusammengefasst, obwohl der Kontext bis 172.398 stieg. Der Hook wurde dabei 8-mal aufgerufen.

## Kontextstand (werkzeug/messung.mjs)

| Zeitpunkt | Kontext |
|---|---|
| vor der ersten Datei | 78.190 |
| nach fuell-01 | 102.372 |
| nach fuell-02 | 125.632 |
| nach fuell-03 | 148.542 |
| nach fuell-04 | 172.398 |

Danach aufgehört: über 150.000, und die Bremse hat sich gemeldet. fuell-05 bis fuell-14 wurden nicht gelesen.

## probe/precompact.log

8 Zeilen beim Schreiben dieser Datei, alle mit "trigger":"auto". Der erste Eintrag kam schon bei rund 78.000, also vor dem Erreichen von 100.000. Weitere Einträge nach dem Commit sind möglich und hier nicht enthalten.

Erste Zeile:

```
22:29:11 {"session_id":"e7d2a111-1cb7-58d9-bff3-3e81c83a8cf3","transcript_path":"/root/.claude/projects/-home-user-AppDesign/e7d2a111-1cb7-58d9-bff3-3e81c83a8cf3.jsonl","cwd":"/home/user/AppDesign","scratchpad_dir":"/tmp/claude-0/s/864355827114/scratchpad","prompt_id":"12682d18-efb2-466b-854d-ec0dadcdac05","hook_event_name":"PreCompact","trigger":"auto","custom_instructions":null}
```

Letzte Zeile:

```
22:29:35 {"session_id":"e7d2a111-1cb7-58d9-bff3-3e81c83a8cf3","transcript_path":"/root/.claude/projects/-home-user-AppDesign/e7d2a111-1cb7-58d9-bff3-3e81c83a8cf3.jsonl","cwd":"/home/user/AppDesign","scratchpad_dir":"/tmp/claude-0/s/864355827114/scratchpad","prompt_id":"12682d18-efb2-466b-854d-ec0dadcdac05","hook_event_name":"PreCompact","trigger":"auto","custom_instructions":null}
```

## get_session

Ein Feld autocompact_state fehlt in der Antwort. Vorhanden ist context_usage mit max_tokens 100000 und used_tokens 0 (die 0 passt nicht zum gemessenen Stand).

## Wurde zusammengefasst?

Nein.

- Sitzungsdatei unter /root/.claude/projects/-home-user-AppDesign/: 0 Einträge mit compact_boundary oder isCompactSummary.
- Der Kontextstand ist zwischendurch nie gefallen: 78.190, 79.594, 102.372, 125.632, 126.054, 148.542, 149.702, 172.398.

## Gesehene Meldungen

- Bremse (PreToolUse, bei get_session): "Kontext 172.398, Arbeitsgrenze 180.000: Bring den laufenden Schritt zu Ende und beginne nichts Langes mehr. Übergib danach. (Zusammenarbeitsmodell 0 Nr. 13)"
- Der Text des Hooks ("Automatisches Zusammenfassen ist gesperrt …") kam im Gespräch nicht an.
- Eine Fehlermeldung oder ein Abbruch wegen des abgelehnten Zusammenfassens trat nicht auf.

## Nicht geprüft

- Was über 172.398 hinaus geschieht, besonders nahe am echten Fenster des Modells.
- Ob ohne den Hook zusammengefasst worden wäre (keine Gegenprobe in dieser Sitzung).
