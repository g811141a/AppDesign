# Fehler selbst beheben und Tempo (Sitzung AppDesign 0061)

**Stand 22.12.2026** · Sitzung AppDesign 0061

## 1. Was gerade läuft

- **5.16.1 mit 3.73.1:** Gebaut, alle Vorprüfungen sind grün. Der volle Prüflauf läuft, einmal mit 4 statt 3 Läufen gleichzeitig. Bei Grün geht beides von selbst auf `main`, dann bekommst du den Bericht mit dem Usertest P-145. Vorher ist nichts zu testen.
- **Hilfsagent 1:** bereitet 5.17.0 mit 3.74.0 vor (Vorschau, Teilen und PDF als Bean, Prüfstufe ‚Werkzeug‘).
- **Hilfsagent 2:** schreibt die Vorlagen für die übrigen offenen Punkte und sichtet ‚Später‘. Du bekommst daraus ein Fenster mit allen Fragen.

**Beim Bau dazugekommen:** Auch wer bei 1.000,00 die 1 löscht und 5 tippt, bekam einen falschen Betrag (0,00 statt 5.000,00). Das ist in 3.73.1 mit behoben.

## 2. Meine Meinung: Fehler selbst beheben

**Ja, das ist sinnvoll, mit klaren Grenzen.** Beim Betragsfeld stand das richtige Verhalten fest, trotzdem hat die Frage Stunden gekostet. Bei Aussehen und Bedienung ist es anders: Was ich für einen Fehler halte, kann von dir gewollt sein. Deshalb behebe ich nur ohne Frage, was eindeutig falsch ist.

**Zusammenarbeit 0 Nr. 21, alt:** „**Nie ohne ‚Ja‘ bauen:** Claude entscheidet nie selbst, eine Version zu bauen oder hochzuladen – auch nicht bei kleinen Korrekturen oder wenn die Bitte ‚korrigieren‘, ‚verbessern‘, ‚ausbessern‘ lautet.“

**Neu:** derselbe Satz, danach: „**Ausnahme – selbst gefundene Fehler:** Einen Fehler, den Claude selbst findet, behebt Claude ohne Frage, wenn alles zutrifft: das richtige Verhalten steht fest (Regel, `PROMPT.md` oder eindeutig, z. B. ein falsch gespeicherter Betrag); Aussehen, Bedienung, Regeln und das Format gespeicherter Daten ändern sich nicht; eine feste Prüfung ist vorher rot und danach grün. Verliert oder verfälscht der Fehler Daten, veröffentlicht Claude ihn sofort als eigene Korrekturversion nach vollem, grünem Prüflauf; sonst kommt er in die nächste freigegebene Version. Der nächste Bericht nennt ihn zuerst: was falsch war, seit wann, Ursache, Prüfung, dazu ein Testfall (User). Im Zweifel fragt Claude.“

## 3. Meine Meinung: Alles in 24 Stunden

**Alles schaffen wir in 24 Stunden nicht, das Wichtigste vorbereiten schon.**

- **Rechnung:** Nach den Entscheidungen von heute bleiben etwa 8 Versionen (5.17.0, Stufe 3 in zwei Teilen, `field`, Stufe 4, Stufe 5, Pakete 1 bis 4 in etwa zwei). Ein voller Prüflauf dauerte zuletzt rund 119 min. Das sind allein etwa 16 Stunden Prüfen, nacheinander, ohne Bau und ohne rote Läufe.
- **Dazu kommst du:** Nach jeder Version ist erst der Usertest dran (0 Nr. 22). Das ist keine Formsache: P-139/1 und P-142/4 hat erst dein Test am Gerät gezeigt.
- **Nicht dabei:** Mehrsprachfähigkeit, Geführte Erfassung und das Bearbeiten-Menü brauchen Muster und deine Entscheidung zur Gestaltung.

**Zwei Wege**

- **a) Vorausbauen (Empfohlen):** Während du testest, baue ich die nächste Version schon auf ihrem Zweig fertig. Veröffentlicht wird sie erst nach deiner Rückmeldung zur vorigen. Qualität wie bisher, du brauchst pro Version ein paar Minuten am Gerät.
- **b) Durchveröffentlichen:** Ich veröffentliche eine Version nach der anderen, du testest am Ende alles zusammen. Schneller, aber ein Fehler am Gerät steckt dann in mehreren Versionen, und die Suche kostet mehr Zeit und Token.

Für jede Version nach 5.17.0 bleibt es bei der Bau-Frage. Ich stelle sie gesammelt, sobald die Vorlagen fertig sind.

## 4. Entscheidungen des Nutzers (22.12.2026, Sitzung AppDesign 0061, im Fenster)

- **Regel 0 Nr. 21:** ‚Ja, so übernehmen‘ – Wortlaut aus Abschnitt 2, kommt mit der Zusammenarbeit in 5.17.0 (während des Prüflaufs von 5.16.1 bleibt dessen Zweig unverändert). Die Ausnahme gilt ab sofort.
- **Tempo:** ‚a) Vorausbauen‘ – die nächste freigegebene Version liegt fertig auf ihrem Zweig, veröffentlicht wird nach der Rückmeldung zur vorigen.
- **Hilfsagenten** (Nutzer, im Chat): parallel die Vorarbeit für die nächsten offenen Punkte, so viel wie möglich selbst erledigen.
