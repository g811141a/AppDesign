# Vorschlag für den Backlog (AppDesign 0048)

**Stand 18.12.2026** · eingetragen: P-141 in beiden Backlogs (AppDesign `b0b68ad`, Reiselogbuch `331f3a8`, `doku-regeln` grün)

## Vorschlag (nicht übernommen): Prüfung ‚Menü nach einer Wahl im Untermenü zu‘ (allgemein)

- **Anlass:** P-141/1. Die Prüfung `bean-katalog` (APD-135/T-35) wählt ‚Dunkel‘ und schließt danach alle Menüs mit Escape. Ob das Menü nach der Wahl zu ist, prüft sie nicht. Deshalb hat der falsche Text des Testfalls („das Menü bleibt offen“) niemand bemerkt.
- **Vorschlag:** APD-135/T-35 so erweitern, dass nach ‚Dunkel‘ kein Menü mehr offen ist und der Fokus auf ‚…‘ (Mehr) zurückgeht. Danach eine Gegenprobe: Eine Wahl, die das Menü offen lässt, muss rot werden. Eine vorhandene Prüfung wird erweitert, es kommt keine neue dazu (0 Nr. 1). Im vollen Prüflauf kostet das nur wenige Sekunden (Schätzung).
- **Wann:** beim nächsten Bau, der ohnehin `tests/` ändert, keine eigene Version (0 Nr. 8).
- **So macht es Apple:** In UIKit schließt eine Wahl das Menü, das ist der Standard. Offen bleibt es nur ausdrücklich mit `keepsMenuPresented` (https://developer.apple.com/documentation/uikit/uimenuelement/attributes).
- **Nummer:** keine – **nicht übernommen** (Nutzer 18.12.2026, im Fenster: ‚Nein‘).
- **Priorität, Empfehlung 2 mittel:** Die Prüfung hält ein Verhalten fest, das heute stimmt. Sie verhindert einen künftigen Rückschritt und falsche Testfall-Texte. Dringend ist sie nicht, weil die App richtig arbeitet. Wirkung auf die Prioritäten: mehr Qualität, wenige Token, kaum Prüfzeit.

## Backlog-Erinnerung

Nächste Version AppDesign: keine Punkte bereit · Reiselogbuch: keine Punkte bereit; mit der nächsten Version mitnehmen: Hinweis zu P-141/1 im CHANGELOG.
Offen im Backlog: Priorität 1 APD-135, APD-136, APD-142, APD-147, APD-149 · Priorität 2 APD-139, APD-141, APD-150, APD-155, APD-161, APD-173, APD-174, APD-175, RLB-134, RLB-135 · offene Usertests: keine.

## Danach (laut Übergabe Abschnitt 3)

APD-149, dann APD-142 mit APD-136, APD-147 b/c; dann Priorität 2 (APD-173 zuerst, APD-174, APD-175).
