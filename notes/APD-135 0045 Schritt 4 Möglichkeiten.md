# APD-135 Schritt 4 Rest – Klärung und Möglichkeiten (AppDesign 0045)

**Stand 18.12.2026** · Es ist nichts geändert. Lagebild: `arbeit/Lagebild 0045.md`. Kein offener Usertest.

## 0. Lagebild kurz

- Reiselogbuch **3.69.1** (Fassung 5.12.1), AppDesign **5.12.1**, Zusammenarbeit **3.27.0**, `CLAUDE.md` 2.18.0 / 3.12.0. `main` von AppDesign `b174dec`, Pages ‚success‘. Nächste Version: AppDesign keine Punkte, Reiselogbuch 1 (RLB-136, zurückgestellt).
- ⚠ **Modell Sonnet 5.5**, 0044 lief mit Opus 5.5, Aufwand hoch. Aufwand, Nutzungsgrenze, Autocompact-Schwelle und Kontextstand sind nicht ablesbar (`get_session` fehlt, `messung.mjs`: ‚keine Sitzungsdaten gefunden‘). Autocompact laut Umgebung 80 %, laut UEBERGABE 0044 92 %.

## 1. Was „Schritt 4 Rest“ umfasst (belegt)

- **Im Backlog steht nur das Stichwort** ‚Schritt 4 Rest‘ (APD-135, letzter Teil). Die einzige Beschreibung steht in `arbeit/0149 APD-135 B-3.3 Schritt 2 Vorschlag.md` (Tabelle ‚die übrigen 16 in drei Schritten‘): **Schritt 4 – Rest: Neuaufbau 10, Darstellung 16, Auswahl-Kapsel 38**, neue Teile `darstellung` und `kapsel`, Regeln R-5.4 u. a.
- Von den 16 offenen Bausteinen aus 0149 sind erledigt:
  - Schritt 2, Felder (7 Bausteine): AppDesign 4.69.0.
  - Schritt 3, Bedienung (Langes Drücken, Berühren, Klicksperre, Ansage; Fokus und Gedrückt entfielen): AD-Beans `highlight`, `longpress`, `liveregion` in 5.12.0 (Möglichkeit c, du am 12.12.2026).
  - Baustein-Anteil der App streichen (Nachweis-Tabelle, Möglichkeit b) und APD-135/T-14: AppDesign 5.12.1 (CHANGELOG 5.12.1).
- **Bleiben drei Bausteine:** Neuaufbau 10, Darstellung 16, Auswahl-Kapsel 38.
- **Nicht Teil von Schritt 4:** B-3.4 (Gruppe C mit 11 und Gruppe D mit 2 Bausteinen), B-5 (`ui.js` in Module), die Lücke bei Mehr-Schaltfläche und Wachsen (bei APD-142 vermerkt, 0044), RLB-135.
- **Backlog hinter 5.12.1:** Der Eintrag APD-135 sagt am Ende noch ‚als Nächstes den Baustein-Anteil der App … streichen‘ und ‚APD-135/T-14 bisher nur von Hand geprüft‘. Das ist mit 5.12.1 gebaut. Ein Nachtrag fehlt (Backlog, keine Regel).

## 2. Stand der drei Bausteine (belegt aus Code und Prüfungen dieser Sitzung)

| Baustein | Code | Wo geprüft heute | Befund |
|---|---|---|---|
| **Neuaufbau 10** (R-2.3, APD-24) | `setHtml` in `v5/ui.js` Zeile 310, in sich geschlossen | Katalog `searchfield` (`tests/katalog.mjs`, APD-142/Q-10, R-2.3) und Teil `suche` der Prüfseite; die App ruft `setHtml` 6-mal | `setHtml` wird von der Bean `searchfield` und der Vorlage genutzt. Keine Prüfdatei nennt `setHtml` mit Namen. *Vermutung:* Katalog und Teil `suche` decken es ab – mit einem eingeschleusten Fehler in `setHtml` zu belegen |
| **Darstellung 16** | `applyTheme`, `setAppearance`, `setGlas`, `appearanceMenuItem` in `v5/ui.js` Zeilen 617–642; die Vorlage nutzt `AD.appearanceMenuItem()` | nur die App: `ablauf-glas` (`checkGlas`, `tests/hig.mjs` Zeile 257; Gegenprobe `masse`); Dateizeit gesamt 1:21 (Zählung 0035) | kein Teil, kein Katalog. Der Name `appearanceMenuItem` ist schon englisch (Zuordnung in `schnittstelle.mjs`) |
| **Auswahl-Kapsel 38** (R-5.4) | `capHtml` Zeile 2839, `mountCap` Zeile 2844 in `v5/ui.js` | nur die App: `ablauf-kapsel-pfeile` (`checkKapsel`, `tests/ablauf.mjs` Zeile 2568); Dateizeit gesamt 2:30 (Zählung 0035) | **Die Vorlage hat keine Auswahl-Kapsel** (kein `capHtml` in `vorlage/index.html`). Die App nutzt sie für Reisemittel, Wetter und Smileys (3 `capHtml`, 2 `mountCap`) |

Die Zeiten sind Browser-Minuten beider Browser aus der Zählung 0035, nicht neu gemessen. Würden beide Dateien ganz entfallen, wären das höchstens 3:51 Browser-Minuten. Sie entfallen nicht ganz: Reisemittel, Wetter und Smileys der App bleiben als App-Fälle.

## 3. Möglichkeiten (0 Nr. 25)

### b) Beide als AD-Beans mit Prüfung im Bean-Katalog, wie Schritt 3 (Empfohlen)

- **Was sie kann:** Darstellung (mit Glas) und Auswahl-Kapsel werden je eine gekapselte AD-Bean mit Katalogseite und Gegenprobe. Eine Bean wird einmal geprüft (0 Nr. 2), eine zweite App erbt die Prüfung. Das ist der Weg, den du für Schritt 3 gewählt hast (12.12.2026), und das Ziel von APD-136 und R-1.13.
- **Einbau:** je Bean eine Kennung (englisch, Namen im Wortlaut), Schnittstelle in `v5/ui.js`, CSS-Klassen der Kapsel englisch, Katalogdatei in `katalog/`, Prüfung in `tests/katalog.mjs`, Wortlaut in Designrichtlinie 15 und R-5.4 nach 0 Nr. 29. Die Vorlage bekommt die Kapsel, damit die Prüfseite sie zeigen kann. Die App wird auf die neue Schnittstelle gestellt (Reiselogbuch-Version). **Neuaufbau** bekommt keinen eigenen Teil: eine Gegenprobe in `searchfield` (Fehler in `setHtml`) belegt oder widerlegt die Vermutung aus Abschnitt 2.
- **Neue Testfälle (automatisch), Schätzung:** etwa 16 – Darstellung etwa 7 (Automatisch, Hell, Dunkel, Menüpunkt, Glas ein/aus, Glas im Backup), Kapsel etwa 8 (Verlauf, Pfeile, Pfeil am Ende weg, `aria-hidden`, Drehen, ‚Bewegung reduzieren‘, dunkel), Neuaufbau 1. Die genaue Liste kommt mit dem Wortlaut.
- **Voller Prüflauf:** nicht belegt. Netto etwa gleich, bis der Baustein-Anteil der App danach mit Nachweis-Tabelle gestrichen wird (eigener Schritt wie 5.12.1).
- **Qualität:** langfristig am höchsten (ein Prüfort, Gegenprobe je Bean). **Risiko im Bau höher** als bei a: `v5/ui.js`, `v5/design.css` und die App ändern sich. Dagegen helfen Gegenprobe rot vor grün und voller Lauf. **Token:** hoch. **Zeit:** längerer Bau.
- **Wer setzt um (0 Nr. 30):** Hilfsagent (Opus 5.5, Aufwand hoch), weil weit mehr als 3 Dateien. Die Hauptsitzung schreibt Wortlaut, CHANGELOG, Backlog.

### a) Teile `darstellung` und `kapsel` auf der Prüfseite, wie im Plan von 0149

- **Was sie kann:** Dieselben Prüffunktionen (`checkGlas`, `checkKapsel`) laufen auf der Vorlage in Chromium und WebKit, je Baustein eine Gegenprobe. Kein Umbau von `ui.js`, kein neues Verhalten.
- **Einbau:** `ablaufDarstellung` und `ablaufKapsel` in `tests/pruefseite.mjs`, Gegenproben in `GEGENPROBEN_PRUEFSEITE`, `tests/README.md`, `alle.mjs` des Reiselogbuchs. Die Vorlage braucht für die Kapsel ein Beispiel. Die App bleibt unverändert (‚nur ergänzt‘ wie Schritt 2).
- **Neue Testfälle, Schätzung:** etwa 15, dazu 2 neue Prüfläufe (2 Teile × 2 Browser, *Schätzung:* 2–4 min mehr Rechenzeit).
- **Qualität:** die kleinste Gefahr für die App. **Token:** mittel. **Zeit:** etwas länger je Lauf, bis der Baustein-Anteil gestrichen wird.
- **Nachteil:** Die Prüfungen ziehen später mit den Beans (APD-136/APD-142) ein zweites Mal um. Das ist wieder Mehrgleisigkeit, die APD-135 abbauen soll. Die Prüffunktionen bleiben dabei erhalten.

### c) Nichts umziehen, Rest an APD-136 übergeben

- **Was sie kann:** Neuaufbau, Darstellung und Auswahl-Kapsel kommen als Beans mit APD-136/APD-142. APD-135 gilt bis auf B-3.4 und B-5 als erledigt (Backlog-Nachtrag).
- **Qualität:** gleich wie heute, die zwei Prüfdateien der App bleiben. **Token:** keine jetzt. **Zeit:** keine Ersparnis.
- **Nachteil:** Der Plan von 0149 bleibt für diese drei Bausteine offen, und ein Fehler in ihnen fällt weiter erst im Reiselogbuch auf.

**Empfehlung b.** Grund: Dein Beschluss für Schritt 3 gilt für dieselbe Gruppe, und R-1.13 und APD-136 verlangen die Beans ohnehin. a würde die Prüfungen zweimal verschieben. Der Preis von b sind mehr Token und das höhere Bau-Risiko, das die Gegenproben und der volle Prüflauf auffangen.

## 4. Offene Fragen vor dem Wortlaut

1. **Umfang:** nur die drei Bausteine (Empfehlung), oder dazu B-3.4 (Gruppe C mit 11 Bausteinen)?
2. **Möglichkeit:** a, b oder c.
3. Wortlaut (Kennungen, Regeltexte), Testfall-Liste, Bau-Frage (0 Nr. 21) und Backlog-Nachtrag folgen nach deiner Wahl.
4. **Modell:** Diese Sitzung läuft mit Sonnet 5.5. Willst du für den Wortlaut und die Hilfsagenten Opus 5.5? Ändern kannst du es mit `/model` bzw. `/effort`.

Nächste Version: AppDesign keine Punkte bereit, Reiselogbuch 1 Punkt bereit (RLB-136) · Offen im Backlog: APD-135, APD-136, APD-142, APD-147, APD-149 (Priorität 1), RLB-134, RLB-135, RLB-6 (zurückgestellt).
