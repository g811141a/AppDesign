# Neuer Wunsch: Quartierliste (Sitzung AppDesign 0027)

Stand 05.12.2026

## P-133 erledigt

- **P-133: alles in Ordnung.** /2 und /4 am iPad liefen erst beim Wiederholen mit WLAN aus, weil im Flugmodus WLAN noch an war.
  Im Backlog des Reiselogbuchs steht P-133 unter ‚Erledigt‘ (Commit `65a1621`, `main`).
- **Lehre für die nächsten Testfälle ohne Netz:** ‚Flugmodus ein **und** im Kontrollzentrum WLAN aus‘ statt nur ‚Flugmodus ein‘.

## Dein Wunsch (zu P-133/1)

> Die Quartierliste soll nur so breit sein wie die breiteste Zeile und die Linien sollen wie bei einer Tageskachel formatiert sein und
> rechts nicht bis zum Rahmen reichen.

## Was es heute gibt (aus dem Code)

| Ansicht | Quartierliste | Breite | Linien |
|---|---|---|---|
| iPad, normale Schrift | Tabelle (`table-wrap fit`) | schon so breit wie der Inhalt | Tabellenlinien |
| **iPhone und iPad ab AX1** | **Liste** (`.ilist`, `phoneStaysHtml`) | **ganze Breite** | links 16 px eingerückt, **rechts bis zum Rahmen** (`design.css` Z. 763: `left: 16px; right: 0`) |
| Tageskachel (zum Vergleich) | Kasten (`.box`) | ganze Breite | links **und rechts** 16 px eingerückt (Innenabstand 16 px, Z. 778–783) |

Dein Wunsch passt also zur **Liste** (iPhone bzw. iPad mit großer Schrift): schmaler und Linien wie in der Tageskachel.

## Vorschlag

- **RLB-134 · Quartierliste als Liste: nur so breit wie die breiteste Zeile, Linien wie in der Tageskachel (rechts nicht bis zum Rahmen)** ·
  Status offen.
- **Priorität:** Ich empfehle **2 (mittel)**. Es ist dir im Usertest aufgefallen und betrifft jede Reise mit Quartieren, ist aber kein Fehler.
- **Allgemein oder App?** Das kläre ich vor dem Muster (0 Nr. 4, 25). Die Linien von `.ilist` stehen in AppDesign und gelten auch für andere Listen,
  zum Beispiel die Startliste am iPhone. Die Breite betrifft nur die Quartierliste.
- **So macht es Apple:** Den Apple-Abgleich mache ich vor dem Muster (0 Nr. 23). Dafür habe ich in dieser Sitzung noch keine Quelle.
- Gebaut wird erst nach Muster, Testfall-Liste und Bau-Frage (0 Nr. 21, 25).

## Fragen im Fenster

1. RLB-134 ins Backlog übernehmen?
2. Mit welcher Priorität?
3. Auf welchem Gerät hast du die Quartierliste gesehen?

## Entschieden (05.12.2026, im Fenster)

- RLB-134 ins Backlog übernommen, **Priorität 2**, gesehen auf **iPhone und iPad** (Backlog Reiselogbuch, Commit `09f9093`).

## Nächste Frage: Versuch `arbeit/APD-142/` löschen?

- **Inhalt:** `app/` (index.html, manifest.json, sw.js), `basis-1/` und `basis-2/` (je probe.js, serviceworker.js), zusammen 7 Dateien und 44 KB.
- **Wozu er diente:** Versuch in Safari für die AD-Bean `serviceworker`. V/1–V/5 sind am iPhone bestätigt, die Bean ist in 5.5.0 gebaut,
  und P-133 ist jetzt auf iPad und iPhone ok.
- **Verweise:** Der Kommentar in `v5/serviceworker.js` (auch in der festen Fassung 5.5.0) und der Backlog-Eintrag APD-142 nennen
  `arbeit/APD-142/basis-2/`. Nach dem Löschen findet man die Dateien weiter im Git-Verlauf (letzter Stand Commit `d120ac0`). Den Commit nenne ich in der Übergabe.
- **Meine Empfehlung: löschen.** Der Versuch ist abgeschlossen und am Gerät bestätigt. Für `searchfield` und `scrollanchor` (APD-142 Schritte 2 und 3) brauchen wir ihn nicht.
