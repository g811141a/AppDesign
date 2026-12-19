# APD-149 Schritt 2 – ‚alles über Beans‘ (Sitzung AppDesign 0051)

**Deine Antwort:** Möglichkeit a, aber nur, wenn alles über Beans läuft.
**Eingetragen:** APD-178 (Priorität 3, `ALTE_NAMEN`); `lagebild.mjs` nicht ins Backlog.

## Was in a schon über Beans läuft

| Teil der App | Bean |
|---|---|
| Kopfzeile, Seitenleiste, gesperrte Seite, Vorschau: Schaltflächen | `commands.toolbar` |
| Mehr, Teilen, Mehr der Seitenleiste, Kontextmenü, Wischen | `commands` (Menüs, `items`), erscheinen über `presentation` |
| Teilen mit Teilen-Menü, Meldung danach | `presentation` (`activity`, `alert` mit `from`) – auch Abgleichbericht und ‚Messung teilen‘ |

## Was in a noch **nicht** über Beans liefe (nachgesehen in `index.html`)

| Nr. | Stelle | heute |
|---|---|---|
| N-1 | die 4 Fenster (Reiselogbuch einstellen, Tag, Fazit, Vorschau) | `AD.openDialog(html)` – liegt seit 5.14.0 zwar auf dem Stapel, aber auf dem **alten Weg**; die Quelle wählt die App von Hand |
| N-2 | Quelle eines Fensters | `AD.sourcehighlight.sourceItem = '…'` und `sourcehighlight.refresh()` – **13 Stellen** in `index.html` |
| N-3 | 2 Sprechblasen (Smiley entfernen, Smileys zurücksetzen) | `AD.confirmPop` – alter Weg |
| N-4 | Meldung nach der Ausgabe | `AD.inform` – alter Weg (in a schon `present('alert')`) |

**Lücke im Stapel dafür** (nachgesehen in `createPresentation`): Ein Fenster bekommt neuen Inhalt, ohne zu schließen (Blättern zum nächsten Tag), heute nur auf dem alten Weg; auf dem neuen ersetzt ein Fenster das alte (H-3). Dafür braucht `presentation` eine neue Eigenschaft (Arbeitsname: Inhalt des offenen Fensters ersetzen, wie `show(_:sender:)` bzw. ein neuer Inhalt im selben Sheet bei Apple – Vermutung, prüfe ich vor dem Muster). Ebenso das breite Fenster (`wide`).

## Vorschlag

**a+ (Empfohlen): a und dazu N-1 bis N-4** – die App öffnet Fenster und Sprechblasen über `presentation` (`present('sheet' | 'popover' | 'alert', …, { command | from })`), die Quelle folgt aus dem Befehl; `sourcehighlight` und die alten Wege kommen in `index.html` nicht mehr vor. `presentation` bekommt dafür die neue Eigenschaft (Inhalt ersetzen, `wide`). Die alten Wege bleiben in `ui.js` für andere Apps.
- Neue Testfälle (automatisch): zu den rund 20 aus a rund 8 (Fenster, Blättern, Sprechblase, Quelle nach dem Neuaufbau) – Schätzung; voller Prüflauf rund +7 min statt +5 (Schätzung).
- Umsetzung: Hilfsagent; größer als a (alle Fenster der App).
- Wirkung (0 Nr. 31): Qualität am höchsten (ein Weg in der App, keine Tönung von Hand mehr), Token und Zeit etwas mehr als a.

**Nicht in diesem Schritt** (eigene Schritte von APD-142, schon festgelegt): Ausgabe und PDF selbst (`quicklook`, Schritt 5), Kopfzeile und Seitenleiste als Ganzes (`navigationbar`, `splitview`, Schritt 6). Was die App darin selbst rechnet (Inhalt der Ausgabe, Daten), bleibt App.

**Nach deinem Ja:** Schnittstelle der neuen Eigenschaften (`commands` L-1 bis L-6, `presentation` Inhalt ersetzen und `wide`) mit Testfall-Liste, dann Wortlaut und Bau-Frage.
