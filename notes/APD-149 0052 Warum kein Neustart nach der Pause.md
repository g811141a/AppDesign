# Warum der Hilfsagent nach der Pause nicht von selbst weiterlief (Sitzung AppDesign 0052)

**Ablauf (Sitzungsdatei, UTC):**

| Zeit | Ereignis |
|---|---|
| 19.12. 21:49 | Erinnerung kam an, Hilfsagent lief; nächste 2-h-Erinnerung auf 23:50 gelegt |
| 19.12. 23:16 | Hilfsagent bricht ab: Fünf-Stunden-Grenze, Rücksetzung 00:40. **Meine Sitzung war von derselben Grenze blockiert** – meine Antwort bestand nur aus der Meldung ‚You've hit your 5-hour limit‘; ich konnte keine Erinnerung auf 00:45 anlegen |
| 19.12. 23:50 | 2-h-Erinnerung feuerte – **noch vor der Rücksetzung**, wieder nur die Grenzmeldung; damit riss die Kette der Erinnerungen ab |
| 20.12. 07:22 | erst die nächste Nachricht weckte die Sitzung; Hilfsagent fortgesetzt |

**Ursache:** eine Lücke in meinem Vorgehen nach 0 Nr. 30. Die Erinnerung auf die Rücksetzzeit lege ich nur beim Start eines Hilfsagenten an – und nur, wenn sie vor der nächsten 2-h-Erinnerung liegt. Beim Verlängern um 21:49 habe ich `resetsAt` nicht neu gelesen. Blockiert die Grenze meine Sitzung selbst, kann ich nach dem Abbruch keine neue Erinnerung mehr anlegen. Eine Erinnerung, die vor der Rücksetzung feuert, verpufft.

**Vorschlag (Regel, 0 Nr. 29) – 0 Nr. 30, letzter Satz:**

*alt:* „Beim Start eines Hilfsagenten legt Claude zusätzlich alle 2 h eine Erinnerung (`send_later`) an, solange er läuft, und eine auf die nächste Rücksetzzeit der Nutzungsgrenze plus 5 min (`rate_limit_info.resetsAt` aus `get_session`), wenn sie vor der nächsten 2-h-Erinnerung liegt; beide greifen auch dann, wenn die Nutzungsgrenze Claude selbst blockiert.“

*neu:* „Beim Start eines Hilfsagenten **und bei jeder neuen Erinnerung** legt Claude zusätzlich alle 2 h eine Erinnerung (`send_later`) an, solange er läuft, und **immer** eine auf die nächste Rücksetzzeit der Nutzungsgrenze plus 5 min (`rate_limit_info.resetsAt` aus `get_session`, jedes Mal neu gelesen). **Die Erinnerung auf die Rücksetzzeit bleibt stehen, bis der Hilfsagent fertig ist.** Beide greifen auch dann, wenn die Nutzungsgrenze Claude selbst blockiert – nur eine Erinnerung nach der Rücksetzung kann die Sitzung wieder wecken.“

- Wirkung (0 Nr. 31): Qualität – kein stundenlanger Stillstand mehr; Token – je eine Erinnerung mehr, fast nichts; Zeit – bis zu 7 h gespart wie diesmal.
- Vorschlag Backlog: neues Thema, Priorität 1, AppDesign (Regel); kommt mit der nächsten AppDesign-Version in die Zusammenarbeit.

**Jetzt:** Der Hilfsagent läuft seit 07:23 wieder. Erinnerung auf 09:24 steht; die Rücksetzzeit der laufenden Grenze lese ich gleich und lege die Erinnerung auch darauf.

**⚠ Neu laut `get_session` (20.12. 07:2x):** Die Nutzungsgrenze ist jetzt die **Sieben-Tage-Grenze**, Stand ‚allowed_warning‘ (Warnung), Rücksetzung **24.12.2026 08:00 MEZ**. Wird sie erreicht, stehen Hilfsagent und Sitzungen bis dahin still – eine Erinnerung hilft dann erst ab 24.12. 08:05. Autocompact-Schwelle jetzt gemeldet: 367.000 → Arbeitsgrenze etwa 330.000 (unverändert).
