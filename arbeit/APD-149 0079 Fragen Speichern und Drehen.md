# Zwei Fragen: Fehler beim Speichern, Menü nach dem Drehen

**Stand 26.12.2026** · Sitzung AppDesign 0079

Alle drei Fehler stecken schon in 5.26.0, das dein Reiselogbuch lädt. Gemessen ist in Chromium und WebKit in der Prüfumgebung, nicht am Gerät. Einzelheiten: `arbeit/APD-149 0079 Stand 1.3b Gruppe E.md` und `… Gruppe D.md`.

## Frage 1: Fehler beim Speichern jetzt beheben oder beim Umbau?

**a) Backup laden, wenn der Speicher voll ist** (`backup`)

| | |
|---|---|
| **So kommt es dazu** | Der Speicher ist fast voll. Du lädst ein Backup und wählst ‚Ersetzen‘ oder ‚Abgleichen‘ |
| **Was du siehst** | ‚Speichern fehlgeschlagen‘, danach zeigt die App trotzdem das Backup. Bei ‚Abgleichen‘ steht sogar ‚✅ Abgeglichen‘ da |
| **Was gespeichert ist** | der alte Stand, unverändert. Nach dem nächsten Start ist er ohne Meldung wieder da |
| **Was verloren gehen kann** | was du nach dem Laden noch eingibst. Backup und alter Stand bleiben erhalten |
| **Wie wahrscheinlich** | gering: In den Prüfbrowsern passen gut 5,2 Millionen Zeichen hinein. Safari am Gerät ist nicht gemessen |

**b) Beschädigter Speicher bei zwei offenen Fenstern** (`storage`)

| | |
|---|---|
| **So kommt es dazu** | Die App ist in zwei Fenstern offen, und der gespeicherte Text wird währenddessen beschädigt. Dann speichert das erste Fenster |
| **Was verloren gehen kann** | was nur das zweite Fenster geschrieben hat, ohne Kopie und ohne Hinweis. Speichert es noch einmal, ist alles wieder da |
| **Wie wahrscheinlich** | sehr gering. Mit einem Fenster geht nichts verloren |

**Empfehlung: beide beim Umbau beheben, keine eigene Korrekturversion.** In Etappe 2 wird der Speicher ohnehin neu gebaut, und die Prüfungen dafür sind jetzt da. Eine Korrekturversion bräuchte einen vollen Prüflauf und danach deinen Usertest.

**Was dagegen spricht:** Bis zur Umstellung in Etappe 4 bleibt die falsche Meldung ‚✅ Abgeglichen‘ im Reiselogbuch. Erscheint dort je ‚Speichern fehlgeschlagen‘, gib nichts mehr ein und starte die App neu.

## Frage 2: Menü und Sprechblase nach dem Drehen am iPhone

Drehst du das iPhone bei offenem Menü und liegt seine Schaltfläche danach unter dem Bildschirmrand, liegt auch das Menü dort. Gemessen: Die Sprechblase steht bei 605 bis 719 px, der Bildschirm ist nur 402 px hoch. Bei einer Sprechblase mit Frage ist alles gesperrt, ohne dass du die Frage siehst. Ob man am Gerät mit Tippen oder Zurückdrehen herauskommt, ist nicht geprüft.

**Empfehlung: ins Backlog mit Priorität 2,** behoben beim Umbau von `menu` und `presentation`.
