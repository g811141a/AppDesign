# Übergabe an die nächste Sitzung

**Stand 22.12.2026** · geschrieben in ‚AppDesign 0056 – Veröffentlichung 5.16.0‘.

## 1. Lagebild

| Teil | Version auf `main` | Commit |
|---|---|---|
| AppDesign | 5.16.0, Zusammenarbeit 3.29.0 | `4c24d69` |
| Reiselogbuch | 3.73.0, Fassung 5.16.0 | `e58d7cb` |

- Voller Prüflauf: 202 Läufe grün in 118:43 min, kein Wackler, beide Pages-Läufe erfolgreich.
- **Usertest P-144:** alles ok (Nutzer 22.12.2026, im Fenster). Kein Usertest offen. Eingetragen ist es im Backlog des Reiselogbuchs auf dem Zweig `vorbereitung-3.73.0`, noch nicht auf `main`.
- **Vorarbeit Priorität 1:** fertig auf dem Zweig `vorarbeit-prio1`. Die Sitzung ‚AppDesign 0061 – Entscheidungen Vorarbeit Priorität 1‘ fragt die 16 Entscheidungen ab (Sammeldatei ‚0060 Entscheidungen Vorarbeit‘ dort im Ordner `arbeit`). Ihre Übergabe steht dort in `UEBERGABE.md`.
- **Chatnummer:** nächste Sitzung **AppDesign 0062**. **Sitzungskette:** 0056 hat Tiefe 1 von 8, 0061 voraussichtlich 6.
- **Modell und Aufwand:** `claude-opus-5-6`, Aufwand hoch. **Arbeitsgrenze:** 331.200.

## 2. Bekannte Fehler in 3.73.0, nicht behoben

- **Betragsfeld** (Vorlage APD-142, Zweig `vorarbeit-prio1`): Wer einen Betrag vorn oder in der Mitte ändert, verliert Ziffern, gespeichert wird ohne Meldung. In 0056 nachgestellt; `bindMoney` ist in 3.72.0 gleich.
- **Tipp am oberen Rand** (APD-118/X-8, iPhone quer): Das Menü bleibt offen. Festgestellt in 0060 mit nachgebildetem Safari.
- Beide sind noch nicht im Backlog, danach fragt 0061.
- **Zum Nachweis Betragsfeld:** In WebKit kommt in einzelnen Durchgängen keine Ziffer an, auch ohne die Behebung. Der Cursor steht dann schon vor dem ersten Tastendruck am Ende, vermutlich durch das Cursor-Ende von AppDesign beim Fokus. Die Prüfungen APD-142/T-41 und APD-142/T-42 müssen nach dem Fokus warten, bis der Cursor am Ende steht, und ihn erst dann setzen, sonst wackeln sie.

## 3. Nächster Schritt

1. Die Antworten des Nutzers in 0061 abwarten, dort geht die Arbeit weiter: vorgeschlagen ist 5.16.1 mit 3.73.1 (Betragsfeld, Vorlage und Katalog aus Beans, Tipp am oberen Rand), nur mit ausdrücklichem Ja.
2. Beim Vorbereiten der nächsten Version des Reiselogbuchs den Zweig `vorbereitung-3.73.0` mit hineinnehmen (nur der Backlog-Eintrag zu P-144).

## 4. Auffällig, nur genannt

- Die Ursache des Wacklers APD-176 ist weiter unbekannt. Tritt er wieder auf, nennt die Prüfung den vorigen Schritt.
- `PRUEF_V=alt` in den Gegenproben wirkt nicht mehr: steht schon im Backlog (RLB-135).
- R-3.3 nennt noch `setOpener(selector)`; toter Code `sideOver` im Reiselogbuch.

## 5. Neue Vereinbarungen

- Keine.

## 6. Zuerst lesen

- Diese Datei, die ganze Zusammenarbeit (3.29.0), die Überschriften der Designrichtlinien, `node werkzeug/backlog.mjs`.

## 7. Starttext für die neue Sitzung

```
AppDesign 0062 – Bau 5.16.1

Arbeite im Repo g811141a/AppDesign, Branch main. Lies zuerst UEBERGABE.md, dann die GANZE Zusammenarbeit allgemein (3.29.0), die Überschriften der Designrichtlinien und die Backlog-Köpfe mit node werkzeug/backlog.mjs. Hole g811141a/ReiseLogBuch dazu. Auftrag: UEBERGABE Abschnitt 3; die Entscheidungen stehen in der Übergabe auf dem Zweig vorarbeit-prio1. Nichts bauen und nichts auf main ohne mein ausdrückliches Ja.
```
