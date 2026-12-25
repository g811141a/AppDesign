# Zentralkern-Architektur: Entscheidungen für Version 0.4.0 (Sitzung AppDesign 0063)

**Stand 24.12.2026** · Diskussion mit dem Nutzer im Chat, eingearbeitet in Version 0.4.0, nach dem vollständigen Abgleich 0.5.0.

## Entschieden (Nutzer 24.12.2026, im Chat)

1. **Zwei Dokumente:** Das Konzept ist das Zielbild und beschreibt AppDesign nach der Umstellung, ohne Verweise auf alte Regeln und ohne ‚heute‘ und ‚geplant‘. Danach entsteht ein eigener Umsetzungsplan (Etappen, Beans mit Stand, 89 Regeln mit neuem Platz, Aufgaben des Nutzers).
2. **Reiselogbuch ruht** nach 3.83.0, bis das Konzept umgesetzt ist.
3. **Daten:** Jede App arbeitet zuerst auf dem Gerät. Der Abgleich ist ein austauschbarer Anschluss: Backup-Datei für die privaten Apps, Server für die Kommerzanwendung.
4. **Vorhandene Beans behalten ihre Namen** (in 0.3.0).
5. **Aussehen austauschbar:** Basis-CSS und kleine Dateien für Form und Farben (in 0.3.0).
6. **Elf Punkte aufnehmen,** wie im Chat beschrieben:
   1. Mehrere Apps unter derselben Adresse: gemeinsamer Speicher von 5,24 Mio. Zeichen (gemessen, Chromium und WebKit), Daten gegenseitig lesbar, `serviceworker.js` löscht beim Aktivieren alle fremden Zwischenspeicher. Vor der zweiten App lösen, eigener Backlog-Eintrag
   2. Fehlerprotokoll auf dem Gerät, das der Nutzer schicken kann (heute fängt nichts unerwartete Fehler ab)
   3. Rückweg nach einer fehlerhaften Version, auch für schon geänderte Daten
   4. Neue App mit einem Befehl anlegen, Anleitung, Hilfe beim Heben einer Fassung
   5. Daten: große Mengen und Fotos, ganz oder gar nicht speichern, Prüfungen über mehrere Felder
   6. Navigation: nach dem Neuladen an derselben Stelle, Links auf einen Eintrag, Nachfrage bei ungesicherten Eingaben
   7. Texte getrennt vom Code, Sprachen
   8. Einstellungen: Rangfolge AppDesign, App, Benutzer, Gerät
   9. Längere Vorgänge: Fortschritt, Abbrechen, Wiederholen
   10. Kommerz und Agent, kurz: Rollen, Protokoll der Änderungen, gleichzeitiges Bearbeiten, große Tabellen, Diagramme; Agent zeigt vorher, was er tun will, alles rückgängig zu machen
   11. Prüfen: Bildvergleich, Grenzwerte für Startzeit und Größe
   - Bewusst weggelassen: Nachrichtensysteme, Container, reaktive Programmierung, Aspekte
7. **Neue App:** Sie besteht aus einer Beschreibung und kleinen Fachregeln, alles Übrige bringt AppDesign mit. Reicht das nicht: zuerst eine Bean anders einstellen, dann eine eigene Ansicht in der App, eine neue Bean erst, wenn eine zweite App dasselbe braucht. Beim Agenten ist der programmierte Teil größer.
8. **Kommerzanwendung:** Oberfläche mit AppDesign, Server mit Spring Boot und Datenbank. Die App arbeitet auch ohne Netz weiter und prüft Eingaben sofort, verbindlich prüft der Server, dort auch Anmeldung, Rechte und Protokoll der Änderungen. Zwei Benutzer am selben Datensatz: verschiedene Felder gelten beide, beim selben Feld fragt die App nach. Tabellen und Diagramme werden erst mit der Anwendung gebaut, im Konzept nur Platz dafür. Offen: Zweck und Einsatzort (unterwegs oder Schreibtisch).
9. **Agent:** Drei Stufen: ansehen (nur freigegebene Ordner), vorschlagen (Liste, der Nutzer bestätigt alles, einen Teil oder nichts), selbst erledigen (nur einzeln freigegebene Regeln, jederzeit widerrufbar). Nie endgültig löschen, nur Papierkorb; nie überschreiben; jede Aktion im Protokoll und rückgängig zu machen; nichts außerhalb der freigegebenen Ordner; Inhalte verlassen den Mac nur mit Zustimmung. Oberfläche AppDesign, dazu ein Hilfsprogramm auf dem Mac (Technik offen, Java möglich). Vorschlagen, bestätigen, protokollieren und rückgängig machen als allgemeine Beans.
10. **Sprachen:** Deutsch und Englisch von Anfang an. Der Benutzer entscheidet selbst, die Vorgabe ist die aktuelle Spracheinstellung des Geräts. Ist dort keine der angebotenen Sprachen eingestellt, gilt Deutsch.

## Festlegungen aus Kapitel 22.2 einzeln besprochen (Nutzer, Sitzung AppDesign 0063, im Chat)

- **Nucleus/E-8 Prüfen: ja** (‚Ja, geänderte und abhängige Beans prüfen genügt‘). Geprüft werden geänderte Beans und alle, die sie benutzen, dazu immer das Zusammenspiel; voller Lauf bei geänderter Grundlage, neuem Prüf-Browser, nicht zuzuordnender Änderung und spätestens nach fünf Versionen. Gilt ab AppDesign 6, der Wortlaut für Zusammenarbeit 0 Nr. 2 wird in Etappe 1 vorgelegt.

- **Nucleus/E-24 Speicher: ja** (‚Ja, die Daten sollen in die Datenbank umziehen‘). Je App eine eigene Datenbank im Browser (IndexedDB); die Packliste nutzt sie zuerst, das Reiselogbuch zieht in Schritt 4.2 um, die alten Daten bleiben als Kopie.
- **Nucleus/E-17 Stil: ja** (‚Ja‘ auf ‚Soll der Stil je Gerät gelten?‘). Die Wahl gilt je Gerät und je App und wandert nicht mit dem Abgleich; Vorschau, HTML und PDF bleiben im neutralen, hellen Aussehen; ein Stil ändert nur das Aussehen.
- **Nucleus/E-27 Fehlerprotokoll: ja** (‚Ja, mit Fehlerprotokoll ohne meine Inhalte‘). Nur Zeitpunkt, Version, Bean, Art und Stelle im Code, nie Eingaben oder Meldungstexte; verlässt das Gerät nur durch Teilen; Hinweis nach drei gleichen Fehlern an einem Tag; 50 Einträge.
- **Nucleus/E-26 Adresse: ja** (‚Ja, private Apps gemeinsam, Kommerzanwendung mit eigener Adresse‘). Der Desktop-Agent bekommt ebenfalls eine eigene, dem Nutzer im selben Zug genannt.
- **Typprüfung beim Bauen: als Versuch** (‚Ja, zuerst als Versuch an der Bean decimal‘). Normales JavaScript, Typen im Steckbrief, Werkzeug nur beim Bauen; Umstieg auf TypeScript nicht vorgesehen. In Konzept 0.11.0 und Umsetzungsplan 0.4.2.
- **Nucleus/E-30 Mehrere Chats: ein Chat je Bean** (‚Ja, ein Chat je Bean ins Konzept‘). In Konzept 0.12.0 (21.4) und Umsetzungsplan 0.4.4. 
- **Nucleus/E-31 Sicherung des Projekts: auf Nachfrage** (‚dass ich nach jeder Etappe aktiv vom System gefragt werde, ob ich nun eine Sicherung erstellen möchte‘). In Konzept 0.14.0 (16.5) und Umsetzungsplan 0.4.5. Die Frage auch nach jeder neuen Hauptversion hat Claude ergänzt. 
- **Nucleus/E-32 Ordner englisch: ja** (Nutzer 25.12.2026: ‚Ich möchte die ganze Ordnerstruktur auf Englisch haben‘, ‚Ja‘ zu Namen und Reihenfolge). In Konzept 0.15.0 (7.8, 14.1) und Umsetzungsplan 0.4.6 (1.6, 4.5). 
- **Nucleus/E-33 Meldungen: ja** (Nutzer 25.12.2026: ‚Ja, die vier Regeln für Meldungen ins Konzept aufnehmen‘). In Konzept 0.16.0 (8.11) und Umsetzungsplan 0.4.10 (2.5, Kapitel 7).
- **Nucleus/E-34 Testversion mit Kopie der Daten, Nucleus/E-35 bisherige Regeln ins Framework: ja** (Nutzer 25.12.2026: ‚Ja‘ auf ‚Soll ich alle sieben Punkte ins Konzept aufnehmen und Punkt 1 auch in den Umsetzungsplan?‘). In Konzept 0.17.0 (8.12 bis 8.16, 11.7, 16.6) und Umsetzungsplan 0.4.11 (2.3, 2.5, 3.3, 3.7, 3.8, 4.4, Kapitel 7). Einzelheiten der Regeln hat Claude ergänzt. Wann es eine Testversion gibt, hat der Nutzer danach entschieden (25.12.2026: ‚Ja nur bei großen änderungen und vorheriger rückfrage bei mir‘), in Konzept 0.17.1 und Umsetzungsplan 0.4.12. Nächste freie Nummer: Nucleus/E-36.
- **Nucleus/E-36 bis Nucleus/E-42 Funde aus den fünf Fachbüchern: ja** (Nutzer 25.12.2026, einzeln besprochen: Lebensdauer ‚Ja‘, Eingabefelder ‚Ja‘, ‚jeder Befehl geht denselben festen Weg‘, ‚jede App bekommt eine Notansicht‘, ‚mit technischer Auskunft und den letzten Schritten‘, ‚alle sechs kleineren Punkte ins Konzept‘, Style Guide ‚Ja‘). Wortlaut und Code in `arbeit/APD-149 0063 Kompendien Funde.md`. In Konzept 0.18.0 und Umsetzungsplan 0.4.13.
- **Nucleus/E-43 Innerer Code im Konzept: erst nach dem Bauen heraus** (Nutzer 25.12.2026: ‚Ja, wir können den inneren Code herausnehmen aber erst wenn er in beans etc. schon umgesetzt wurde. Kannst du das so einrichten und wie?‘). Werkzeug `concept-code.mjs`, Dateien in `arbeit/umbau/code/`. In Konzept 0.19.0 (21.2) und Umsetzungsplan 0.4.14 (3).
- **Nucleus/E-44 Zusammenarbeit: eigenes Dokument, nach dem Umbau kürzer, mit fünf Sicherungen** (Nutzer 25.12.2026: ‚du musst 100% garantieren dass wir nichts aus dem mühsam erarbeiteten zusammenarbeitsmodell verlieren außer es wurde obsolet‘, ‚Ja, mit diesen fünf Sicherungen aufnehmen‘). In Konzept 0.20.0 (21.5) und Umsetzungsplan 0.4.15 (4.5, Kapitel 7 und 9).
- **Nucleus/E-45 Kurze Designrichtlinie, Nucleus/E-46 Nachweis für jeden Satz: ja** (Nutzer 25.12.2026: ‚mit nachdruck auch hier sicherstellen dass sich jeder kleinste satz oder kommentar unbedingt in den konzepten bzw. Zukünftigen dokumenten wiederfindet und die chats damit richtig perfekt arbeiten können‘; ‚Die Kommentare habe ich nicht gemeint‘, also ohne Kommentare im Code). `werkzeug/sentences.mjs`, 4.412 Sätze. In Konzept 0.21.0 (21.6 bis 21.8) und Umsetzungsplan 0.4.17 (0.5, 1.2, 2, 4.5).
- **Arbeitsmodell nur im eigenen Dokument, Name ‚Zusammenarbeitsmodell‘** (Nutzer 25.12.2026: ‚für das Arbeitsmodell eine eigene Dokumentation‘, ‚benennen wir bitte die Zusammenarbeit in Zusammenarbeitsmodell‘). Hauptsitzung, Hilfsagenten und Übergabe bleiben wie bisher, der Kontext darf nie gekürzt werden. Alle Dokumente auf GitHub sollen über den Bean-Katalog erreichbar sein. Wortlaut 3.33.0 mit APD-149/Z-1 bis APD-149/Z-3 freigegeben (Nutzer 25.12.2026, Sitzung AppDesign 0075, im Fenster) und eingesetzt. Konzept 0.22.0 (13.1, 21.2, 21.4, 21.7, Nucleus/E-30), Umsetzungsplan 0.4.18 (0.6, 1.2, Kapitel 7).
- **Namen der Dokumente: ohne ‚README - ‘, Designrichtlinie wird Designmodell** (Nutzer 25.12.2026, Sitzung AppDesign 0075, im Fenster: ‚Ja, ohne vorsatz. Weitere änderung: Designrichtlinie in Designmodell umbenennen‘). Umbenannt wird in Schritt 1.6. Aufstellung in `arbeit/APD-149 0075 Dokumentnamen.md`. In Konzept 0.23.0 (5.1, 7.8, 14.1, 21.3, 21.6) und Umsetzungsplan 0.4.19 (1.6).
- **Zusammenarbeitsmodell 1:1 übernehmen, im Betrieb weiterschauen** (Nutzer 25.12.2026, Sitzung AppDesign 0075, im Fenster: ‚Genau diese themen habe ich in den letzten monaten mit dir erarbeitet und nun fangst du wieder von vorne an. Das kann doch nicht sein. Baue es einfach 1:1 nach und im betrieb schauen wir weiter‘). Ersetzt die kürzere Neufassung aus Nucleus/E-44. Regeln nicht von selbst neu aufrollen. In Konzept 0.24.0 (21.5) und Umsetzungsplan 0.4.20 (4.5, Kapitel 7).
- **Nucleus/E-47 Werkzeugliste und Übungsordner für den Desktop-Agenten: ja** (Nutzer 25.12.2026, Sitzung AppDesign 0075, im Fenster: ‚Ja, beides‘, nach dem Hinweis eines Kollegen des Nutzers). Erklärung und Quellen in `arbeit/APD-149 0075 Hinweis Harness Engineering.md`. In Konzept 0.25.0 (19.5, 19.6).
- **Nucleus/E-48 Schichten automatisch prüfen: ja** (Nutzer 25.12.2026, Sitzung AppDesign 0075, im Fenster: ‚Nur A‘). Die Vorschläge B (Typprüfung mit dem fertigen TypeScript-Prüfer) und C (Regel für neue Browser-Versionen) hat der Nutzer nicht übernommen; der Versuch zur Typprüfung bleibt wie in 22.3. `arbeit/APD-149 0075 Bewertung Grok.md`. In Konzept 0.26.0 (4.1, 15.1, 15.10) und Umsetzungsplan 0.4.21 (1.3, 2.3, 2.5).
- **Nucleus/E-49 Speicher neu fassen, Stil ohne `document.write`, Vergleich ohne Reihenfolge: ja** (Nutzer 25.12.2026, Sitzung AppDesign 0075, im Fenster: ‚1, 2 und 3‘, nach dem Gutachten von Gemini). Befund und Proben: `arbeit/APD-149 0075 Gutachten Gemini.md`. In Konzept 0.27.0 (8.3, 8.4, 11.2, 11.3, 14.2, 14.3) und Umsetzungsplan 0.4.22 (2.3, 3.1), eingearbeitet in Sitzung AppDesign 0076; dabei ergänzt: endgültig Gelöschtes wird mit Zeitpunkt gemerkt, damit eine alte Notiz es nicht zurückholt.
- **Dateinamen mit Version** (Nutzer 25.12.2026: ‚bitte halte fest, dass du bei den dateinamen die versionsnummer wieder angibst‘). Gilt für jede Datei an den Nutzer. In Konzept 0.20.1 (21.2), `werkzeug/architektur.mjs` legt die Kopien so ab; Regel für die Zusammenarbeit (2.3) kommt mit Etappe 1 zur Freigabe.
- **Eingearbeitet** in Konzept 0.10.0 und Umsetzungsplan 0.4.1; dabei die doppelte Aussage zu zwei offenen Fenstern entfernt.

## Beim Einarbeiten berichtigt

- Grundsätze heißen G-1 bis G-15, `G-n` ist aber für Gestaltungsregeln vergeben (Zusammenarbeit 2.4): umbenennen.
- Namen zuerst nach der Web-Plattform, dann nach Apple (Zusammenarbeit 1). Antippflächen 44, in Kapseln und Schaltern mindestens 28 (R-3.1).
- Aus der Zusammenarbeit als Ablaufplan aufnehmen: Apple-Abgleich, Muster und Testfall-Liste vor dem Bau; Safari nachbilden, zuerst am Gerät messen.

## Vorschlag für den Umsetzungsplan (besprochen, noch nicht entschieden)

Vier Etappen: ordnen, entkoppeln, beweisen (Stile, Packliste), umstellen (Reiselogbuch einmal). Neues AppDesign als Version 6 in eigenem Ordner. Usertests nur in Etappe 2 bis 4, ein Ja je Etappe (Ausnahme von Zusammenarbeit 0 Nr. 21 und 22, Wortlaut vorlegen). Jede der 89 Regeln zieht zu der Bean um, die sie erfüllt, oder wird vom Nutzer gestrichen.

**Aus Fassung 0.3.0 zu übernehmen** (Commit 724d1c4, `README - Zentralkern-Architektur.md`): Ausgangslage (3), Ring und seine Auflösung (8.7), Schritte und ‚Wohin die Teile von heute gehen‘ (19), Wortlaut für Zusammenarbeit und `CLAUDE.md` (20.3), Zahlen zum Paket je App (14.3), Liste der Beans mit Abhängigkeiten (Anhang).

**Regeln, die sich mit dem Zielbild ändern** (Wortlaut im Umsetzungsplan vorlegen): Apple-Look für alles (Designrichtlinie 1 bis 4, R-3.2, Zusammenarbeit 0 Nr. 23) · Prüfen mit jeder App (0 Nr. 10) · Stufen des Prüflaufs (0 Nr. 2) · kein Build-Werkzeug, eine HTML-Datei (Designrichtlinie 1) · eine Person, kein Login (Designrichtlinie 1) · Einträge nie als Tabelle, Ausnahme Desktop (R-6.6) · Neuladen zeigt im iPhone-Aufbau die Liste (R-7.2, künftig dieselbe Stelle) · Texte nur deutsch (R-10.1) · ein Speicher in `localStorage` (Designrichtlinie 1) · Fassung aus dem gemeinsamen Ordner (R-10.3) · Regeln einer Bean in ihrem Steckbrief (R-1.13, R-1.14).
