# Wortlaut: Vorarbeit und selbständige Übergabe (Sitzung AppDesign 0051)

**Anlass:** Deine Frage – kann Claude alle APD-Themen bis zur Bau-Frage selbständig vorbereiten, die Übergabe selbst starten und nur bei Entscheidungen fragen; Themen mit Entscheidungen erst nach den selbständigen. Zwei Regeln (0 Nr. 13 und 0 Nr. 25); damit nichts widerspricht, sind auch 0 Nr. 12, 0 Nr. 28, 2.2 und 2.5 betroffen. Kommt mit APD-177 in Zusammenarbeit **3.28.0** (nächste AppDesign-Version). Vorschlag Backlog: **APD-179** (Priorität 1, allgemein, Regel).

Geänderte Stellen sind **fett**.

---

## Regel 1 – selbständige Übergabe an der Arbeitsgrenze

### 0 Nr. 13 – alt
> 13. **Übergabe nach dem Thema:** Eine Sitzung arbeitet ihr Thema bis zum Ende (Version veröffentlicht und Bericht gegeben bzw. Entscheidung eingetragen); ist es abgeschlossen, schlägt Claude die Übergabe vor. Vorher übergibt Claude **ohne Rückfrage** nur, wenn die Sitzung zusammengefasst wurde oder der Kontext etwa **500.000 Token** erreicht hat (beides meldet `messung.mjs` mit ‚⚠ Übergabe fällig‘) – dann nach dem laufenden Schritt, nie mitten in einem Bau oder Prüflauf: Übergabe schreiben (Nr. 14) und die neue Sitzung selbst starten (2.5). Eine offene Frage an den Nutzer (z. B. Rückmeldung zu Usertests) geht mit in die Übergabe und wird in der neuen Sitzung gestellt. Prüfung: Selbstkontrolle anhand von `messung.mjs`.

### 0 Nr. 13 – neu
> 13. **Übergabe nach dem Thema:** Eine Sitzung arbeitet ihr Thema bis zum Ende (Version veröffentlicht und Bericht gegeben bzw. Entscheidung eingetragen); ist es abgeschlossen, schlägt Claude die Übergabe vor – **in der Vorarbeit (Nr. 25) übergibt Claude dann selbst**. Vorher übergibt Claude **ohne Rückfrage**, wenn die Sitzung zusammengefasst wurde oder der Kontext die **Arbeitsgrenze** erreicht hat: **etwa 90 % der Autocompact-Schwelle (`get_session`, sonst aus der Umgebung), höchstens 500.000 Token** (beides meldet `messung.mjs` mit ‚⚠ Übergabe fällig‘). **Würde der nächste Schritt (z. B. eine Schnittstelle mit viel Lesearbeit oder `los`) die Arbeitsgrenze voraussichtlich überschreiten, übergibt Claude vor diesem Schritt.** Immer nach dem laufenden Schritt, nie mitten in einem Bau oder Prüflauf: Übergabe schreiben (Nr. 14) und die neue Sitzung selbst starten (2.5). Eine offene Frage an den Nutzer (z. B. Rückmeldung zu Usertests) geht mit in die Übergabe und wird in der neuen Sitzung gestellt. Prüfung: Selbstkontrolle anhand von `messung.mjs` **und `get_session`**.

### 2.2 Kontextstand, Punkt ‚Kontext‘ – alt
> - **Kontext:** Größe der Sitzung = Eingabe + Zwischenspeicher + geschrieben des letzten eigenen Modell-Aufrufs. Ab 500.000 oder nach einer automatischen Zusammenfassung hängt das Werkzeug ‚⚠ Übergabe fällig‘ an; dann übergibt Claude nach dem laufenden Schritt von selbst (0 Nr. 13). …

### 2.2 – neu
> - **Kontext:** Größe der Sitzung = Eingabe + Zwischenspeicher + geschrieben des letzten eigenen Modell-Aufrufs. Ab **der Arbeitsgrenze (0 Nr. 13)** oder nach einer automatischen Zusammenfassung hängt das Werkzeug ‚⚠ Übergabe fällig‘ an; dann übergibt Claude nach dem laufenden Schritt von selbst (0 Nr. 13). …

### 2.5 ‚Neue Sitzung starten‘ – neu angehängt
> … **Die Kette selbst gestarteter Sitzungen ist begrenzt (`lineage` in `get_session`: `depth` und `limit`); bei der letzten möglichen Sitzung sagt Claude es im Lagebild, und ist das Limit erreicht, schreibt Claude die Übergabe und bittet den Nutzer, einen neuen Chat mit dem Starttext zu öffnen.**

**Werkzeug:** `messung.mjs` kennt heute nur 500.000 (`GRENZE`). Es soll die Arbeitsgrenze aus der Umgebung ableiten (`CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` und Fenster) – das ist Code und kommt mit der nächsten AppDesign-Version (Testfall in `tests/messung.mjs` mit Gegenprobe); bis dahin Selbstkontrolle mit `get_session`. Heute: Fenster 400.000 × 92 % ≈ 368.000 → Arbeitsgrenze ≈ 330.000.

---

## Regel 2 – Vorarbeit

### 0 Nr. 25 – neu angehängt (vor ‚Prüfung: Selbstkontrolle; …‘)
> **Vorarbeit:** Ordnet der Nutzer sie an (Starttext oder Fenster), bereitet Claude die offenen Themen des Backlogs der Reihe nach vor, **ohne Zwischenfenster**: zuerst die, die ohne Gestaltungs- oder Geräteentscheidung auskommen (Befund, Werkzeuge, Prüfungen), danach die übrigen, jeweils nach Priorität. Je Thema entsteht eine **Entscheidungsvorlage** `arbeit/<Thema> <Chatnummer> Entscheidungsvorlage.md`: Befund mit Quellen, Blick in den Bean-Katalog, Apple-Abgleich, Möglichkeiten mit Empfehlung; bei einem kleinen Thema dazu Testfall-Liste, Wortlaut-Entwurf und Bau-Frage. Ein Thema, das auf einem noch nicht gebauten aufbaut, bekommt nur Befund und Möglichkeiten. Die Entscheidungen legt Claude **gesammelt** vor – eine Datei mit allen Vorlagen, dann ein Fenster (bis 4 Fragen, sonst Antwortzeile, 2.1) –, sobald die selbständigen Themen vorbereitet sind, vor jeder Übergabe und sofort, wenn eine Bau-Frage einen offenen Usertest behebt (Nr. 22). Bauen, Wortlaut und Regeln bleiben bei Nr. 21 und 29; die Bau-Fragen bündelt Claude nach Nr. 8.

### 0 Nr. 12 – alt
> 12. **Ein Thema je Sitzung.** Lange Sitzungen werden langsam und automatisch zusammengefasst – dabei gehen Einzelheiten verloren. Prüfung: Selbstkontrolle.

### 0 Nr. 12 – neu
> 12. **Ein Thema je Sitzung** – **in der Vorarbeit (Nr. 25) mehrere nacheinander bis zur Arbeitsgrenze (Nr. 13)**. Lange Sitzungen werden langsam und automatisch zusammengefasst – dabei gehen Einzelheiten verloren. Prüfung: Selbstkontrolle.

### 0 Nr. 28 – alt (Anfang)
> 28. **Jede Frage im Fenster:** Jede Frage an den Nutzer kommt ins Auswahlfenster, und jede Antwort, nach der der Nutzer etwas tun soll, endet mit einem (Kasten Punkt 3) – nie ‚Sag Bescheid …‘ oder eine offene Frage im Text; Ausnahme: die Übergabe (Nr. 14). …

### 0 Nr. 28 – neu (Anfang)
> 28. **Jede Frage im Fenster:** Jede Frage an den Nutzer kommt ins Auswahlfenster, und jede Antwort, nach der der Nutzer etwas tun soll, endet mit einem (Kasten Punkt 3) – nie ‚Sag Bescheid …‘ oder eine offene Frage im Text; Ausnahme: die Übergabe (Nr. 14). **In der Vorarbeit (Nr. 25) sammelt Claude die Fragen und stellt sie gemeinsam.** …

---

## Wirkung (0 Nr. 31)

- **Qualität:** gleich hoch – Bauen, Wortlaut und Regeln brauchen weiter dein Ja; die Übergabe kommt vor dem automatischen Zusammenfassen statt danach (weniger verlorene Einzelheiten).
- **Token:** weniger Fenster und Rückfragen; Risiko: eine vorbereitete Testfall-Liste ist umsonst, wenn du eine andere Möglichkeit wählst – deshalb nur bei kleinen Themen so weit.
- **Zeit:** ich arbeite weiter, während du nicht da bist; du entscheidest gebündelt.

**Prüfung:** Selbstkontrolle; Arbeitsgrenze in `messung.mjs` nach der Anpassung (`tests/messung.mjs`, Gegenprobe).
