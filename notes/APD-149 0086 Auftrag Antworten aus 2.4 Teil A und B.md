# Auftrag: die Antworten aus Schritt 2.4, Teil A und B, einbauen

**Stand 01.01.2027** · Sitzung AppDesign 0086 · ein Hilfsagent, nach Teil D und vor Teil E (Nr. 3 e und der Hinweis nach einem Befehl werden in Teil E gebraucht). Dazu gilt der gemeinsame Auftrag (`notes/APD-149 0081 Auftrag Hilfsagenten.md`).

**Entschieden** (Nutzer 01.01.2027, Sitzung AppDesign 0086, im Fenster, Vorlage mit Bildern und Wortlauten: `notes/APD-149 0086 Fragen aus 2.4 Teil A und B.html`): alle Empfehlungen.

| Nr. | Entschieden | Einbauen |
|---|---|---|
| 1 | ‚Noch nicht gespeichert‘: Variante A, Leiste oben im Inhalt, mit den vier Texten | an `app.unsaved` (`v6/flow/unsaved.js`). Ginge die Änderung beim Schließen verloren (`kept: false`), dazu einmal ein Hinweisfenster |
| 2 a | Nach einem Befehl: bei Erfolg nichts, sonst ein Hinweisfenster mit dem Namen des Befehls als Titel | `failed` und `gone` aus `app.commands.on('end', …)` |
| 2 b | ‚Daten nicht lesbar‘ bei einem unlesbaren Eintrag, einmal bei jedem Start | `data.unreadable`. Ein unlesbarer Eintrag steht auch nicht im Backup |
| 2 c | Sind nur die Einstellungen des Geräts unlesbar, kein Hinweis, nur in Apps mit Beschreibung | Bean `storage` |
| 2 d | Wortlaute beim Laden eines Backups | schon eingebaut |
| 2 e | Wortlaute beim Laden in Apps mit eigenen Wörtern (`notes/APD-149 0084 Stand 2.4 Teil B3.md`, ‚Muster‘), nur für Apps mit Beschreibung | `backup`, `v6/flow/backup.js` |
| 3 a | Regel im Designmodell 8, genau so: ‚Ein leeres Feld, das man nur lesen kann, zeigt einen Strich ‚–‘ ohne Einheit, kein hellgraues Muster. VoiceOver sagt ‚nicht eingetragen‘.‘ | Regeltext durch die Hauptsitzung, mit Nachweis (`sentences.mjs --add`, `catalog-pages.mjs`). **Eingetragen** in 0087 (Zweig). Weder der Strich noch ‚nicht eingetragen‘ sind gebaut (`v6/beans/decimal/bean.js` zeigt weiter das hellgraue Muster), beides gehört zu Schritt 2.5 mit dem Umbau von `field`, wie am 31.12.2026 entschieden |
| 3 b | `AD.define` erst mit 6.0.0 freischalten | nichts, beim Bau von 6.0.0 |
| 3 c | Ersetzte Beans gelten auch für andere Beans | Schritt 2.5, je Bean |
| 3 d | `VersionError` in Kapitel 10 der Zentralkern-Architektur und in `v6/base/errors.js` | Wortlaut: ‚Die Daten sind inzwischen für eine neuere Fassung der App angehoben.‘ |
| 3 e | Der Ablauf merkt sich bei jeder Änderung das Gerät, damit ‚geändert am … · iPhone‘ wie heute geht | `v6/flow/entry.js`, `data.js`, `backupfile.js`. Muss Abgleich, zwei Fenster, Anheben und Backup überstehen |

**Fertig, wenn:** je Punkt Fall und Gegenprobe in beiden Browsern, Bilder aus dem fertigen Stand neben den Mustern, `tests/flow.mjs`, geänderte Beans und `--check` grün.
