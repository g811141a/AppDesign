# P-154/5 – Ursache und Vorschlag für die Behebung

> **Nachtrag 23.12.2026: Die Ursache unten ist nicht belegt.** Testseite in der Claude-App am iPad: Feld 1 (unveränderter Code 5.19.1) 8 von 8 sofort, Feld 2 10 von 10,
> Feld 3 13 von 13. Die Gegenprobe zeigt den Fehler nicht, die Testseite sagt also nichts über Ursache und Behebung aus. `preventDefault` bei `touchstart` allein
> löst den Fehler nicht aus. Unterschiede zur App: Home-Bildschirm statt Claude-App (eingebettete Seite), Feld im Rollbereich, Aufbau der App.
> Nächster Schritt: Testfassung der echten App 3.76.1 (`0066 P-154-5 Testfassung bauen.py`) vom Home-Bildschirm; Hochladen auf Pages braucht ein Ja des Nutzers.
> Test 1 wie 5.19.1, Test 2 Klick, Test 3 `pointerup`, Test 4 schon beim Aufsetzen (`pointerdown`, kam bei allen 22 Berührungen an). Eigener Speicher nur in der Seite, kein
> Service Worker. In Chromium (iPad, iPhone) und WebKit wirken alle vier.

> **Nachtrag 2, 23.12.2026: Testfassung 1 (echte App, iPad quer, Home-Bildschirm) zeigt den Fehler auch nicht:** Test 1 19 von 19, Test 2 bis 4 je 4 von 4, alle mit
> `pointerup`. Ursache weiter offen. Beide Testseiten hatten zusätzliche Hörer an ⓧ und Fenster (Mitschrift, Varianten), das kann den Fehler verdecken; dazu waren die
> Beispielreisen kurz. Testfassung 2 (`0066 P-154-5 Testfassung 2 bauen.py`): Seite A ist `ui.js` 5.19.1 unverändert, 80 Tage, 25 Reisen; B Klick, C `pointerup`, D `pointerdown`, je
> eigene Seite, ohne Mitschrift. In Chromium (iPad, iPhone) und WebKit wirken alle. Zeigt auch A den Fehler nicht, liegt es an Daten, Einstellungen oder Zustand der echten App.
> Der Nutzer nimmt den Fehler in der echten App als Video auf (nicht ins Repo).

> **Nachtrag 3, 23.12.2026: zweite Messung mit Video (iPad quer, echte App; Video bleibt außerhalb des Repos).** Beide Messungen zusammen: 36 Berührungen von ⓧ und Pfeil,
> 0 mit Ende; 15 andere Berührungen, 15 mit Ende. Jede Berührung direkt nach einer am ⓧ meldet Safari als zweiten Finger (`isPrimary` false, 33 von 33 am ⓧ, 2 von 2 woanders);
> nach einer beendeten Berührung woanders ist wieder alles normal. Für Safari liegt der Finger also noch auf.
> Damit ist das ganze Fehlerbild erklärt: 1. Tippen – kein Ende, groß; 2. Tippen – das alte Ende kommt an, der Text wird geleert, das neue Tippen zählt als zweiter Finger
> (`e.touches.length !== 1`) und wirkt nicht; 3. wie 1. Darum wirken 18 von 36. Das Hochrollen und der neue Fokus (V-3) sind es nicht: in der zweiten Messung gab es sie nicht.
> Weiter offen: warum das Ende in der echten App fehlt und in Testfassung 1 mit demselben Code nicht. Seite A von Testfassung 2 entscheidet, ob Mitschrift bzw. zusätzliche Hörer es verdeckten.

> **Nachtrag 4, 23.12.2026: Testfassung 2, Seiten A bis D ohne Fehler (Nutzer).** Seite A ist `ui.js` 5.19.1 unverändert – der Code allein löst den Fehler am Gerät nicht aus, auch nicht
> `preventDefault` bei `touchstart`; die Mitschrift hat nichts verdeckt. B bis D belegen damit keine Lösung. Verbliebene Unterschiede der echten App: Zustand der laufenden Sitzung (nicht bekannt, ob
> neu gestartet), echte Reisen und Einstellungen, Service Worker, Manifest. Testfassung wieder von `main` entfernt (bb3e95d, `main` inhaltlich gleich 5.19.1).
> Nächster Schritt: drei Fragen an den Nutzer (`0066 P-154-5 Drei kurze Proben.md`). Falls es offen bleibt, Rückfallweg ohne bekannte Ursache: auslösen, auch wenn das Ende fehlt
> (`pointerdown` kam 36 von 36 an), und den Berühr-Effekt zeitlich begrenzen; prüfbar mit der nachgebildeten Messung.

> **Nachtrag 5, 23.12.2026: drei Proben in der echten App ohne Fehler (Nutzer):** nach Neustart ⓧ bei Gesamtausgaben und im Titel, dazu in Safari. Der Fehler braucht also einen Zustand, der erst im
> Lauf der Benutzung entsteht; was ihn auslöst, ist unbekannt. Daten, Service Worker und Manifest allein sind es nicht. Vorschlag jetzt: `0066 Bau-Frage 5.19.2.md`, erprobter Entwurf
> `0066 P-154-5 Entwurf Behebung.py` und `… Entwurf Pruefung.mjs` (bildet die Messung nach; 5.19.1 rot). Beim Entwurf gefunden und berichtigt: Doppelwirkung bei 1000 ms Drücken,
> danach verschluckter Mausklick – beides als Testfall T-5 bzw. T-7 behalten.

## Gemessen (iPad quer, Nutzer 23.12.2026, 3.76.1 / 5.19.1)

- Feld Gesamtausgaben, 22 Berührungen von ⓧ und Pfeil: bei **keiner** kommt das Loslassen an (weder `pointerup` noch `pointercancel`).
- Alle 10 anderen Berührungen (Feld, Listen, ‚…‘, Menü, Kapsel) enden normal mit `up` oder `cancel`.
- 11 Mal wird geleert oder zurückgeholt, immer 4 bis 6 ms **vor** dem `zeiger down` der nächsten Berührung. Das Ende kommt also erst an, wenn der Finger wieder aufsetzt.
- Damit erklärt: `.highlighted` bleibt stehen (kein `pointerup`), geleert wird erst beim zweiten Tippen.

## Ursache (Vermutung, siehe Nachtrag)

- Nur ⓧ/Pfeil der AD-Bean `field` ruft `preventDefault()` schon bei `touchstart` auf und löst bei `touchend` aus (seit 5.19.0, e77bf3f). Keine andere Schaltfläche tut das.
- 5.19.0 begründete das mit einer vermuteten Text-Geste von iOS. 5.19.1 hat als Ursache von P-147/6 die verlorene Lage der Schaltfläche belegt und im CSS behoben. Die Sonderbehandlung blieb stehen.
- Noch nicht belegt: dass das Loslassen ohne diese Sonderbehandlung ankommt. In Chromium und WebKit der Prüfumgebung kommt es immer an. Das klärt die Testseite am Gerät.

## Testseite (privates Artefakt ‚Testseite für das ⓧ‘, gebaut mit `0066 P-154-5 Testseite bauen.py` aus `fassung/5.19.1`)

- Feld 1: wie 5.19.1 (Gegenprobe, muss den Fehler zeigen, sonst sagt die Seite nichts aus)
- Feld 2: nur Klick, wie jede andere Schaltfläche und wie das ⓧ der Suchfelder
- Feld 3: Loslassen über `pointerup`

## Vorschlag 5.19.2 / 3.76.2 (noch keine Freigabe)

1. `field`: Sonderbehandlung entfernen, auslösen wie die Variante, die am Gerät jedes Mal wirkt; bei Gleichstand Klick (Feld 2).
2. `searchfield`: ⓧ über dieselbe Stelle auslösen, damit es überall gleich abläuft. Ob es dort auch einen Pfeil gibt: Frage an den Nutzer.
3. `highlight`: Berühr-Effekt auch bei `touchend` und `touchcancel` beenden, damit keine Schaltfläche groß stehen bleibt.

## Testfälle (Prüfung zuerst rot gegen 5.19.1)

- T-1 Gerätemessung nachgebildet: Das Ende der Berührung fehlt, wenn `touchstart` angehalten wurde, und kommt erst mit der nächsten. ⓧ wirkt beim ersten Tippen, Größe danach 44 px.
- Test 2 ebenso Pfeil; Test 3 zehnmal abwechselnd ⓧ und Pfeil: zehn Wirkungen.
- T-4 alle Feldarten (einzeilig, mehrzeilig, Betrag, im Fenster) und das ⓧ der Suchfelder: gleiche Ereignisfolge, gleiche Wirkung.
- T-5 Tippdauer 15, 60, 100, 200, 500 ms.
- T-6 Finger mehr als 10 px gewandert: nichts passiert, Größe wieder normal.
- T-7 nur `touchend` bzw. nur `touchcancel` ohne `pointerup`: Berühr-Effekt jeder Schaltfläche endet.
- T-8 Tastatur und Fokus bleiben; Maus, Eingabetaste und VoiceOver wirken einmal, nicht doppelt.
- T-9 B-12 bis B-17 (P-147/6, P-148) bleiben grün; Rollen beim Drücken verwirft den Klick nicht.
- Statisch: keine Schaltfläche in `ui.js` und App ruft `preventDefault` bei `touchstart` auf.
