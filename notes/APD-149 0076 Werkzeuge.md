# Welche fertigen Werkzeuge helfen uns noch?

**Stand 25.12.2026** · Sitzung AppDesign 0076 · Vorschlag, **freigegeben** und die zwei Funde behoben (Nutzer 25.12.2026, im Fenster), Konzept 0.29.0

## Kurz

**Ja, drei lohnen sich: fast-check, Stryker und axe-core.** Ich habe sie an unserem Code ausprobiert, und die ersten beiden haben sofort echte Lücken gefunden. ESLint könnte uns zusätzlich ein eigenes Werkzeug ersparen. Alle sind kostenlos und quelloffen. Sie laufen nur beim Entwickeln, deine Apps hängen nie davon ab.

Sie steigern vor allem die Qualität. Schneller werden wir dadurch, dass Fehler früher auffallen. Den größten Zeitgewinn bringt weiter die geplante Prüfauswahl (15.2).

## Empfohlen

| Werkzeug | Was es tut | Was es bei uns gefunden hat | Lizenz |
|---|---|---|---|
| **fast-check** | denkt sich Tausende Testfälle aus und kürzt einen Fehler auf das kleinste Beispiel | **Fehler im Entwurf des Abgleichs:** Haben zwei Geräte dasselbe Feld mit demselben Zeitpunkt verschieden geändert, behält jedes seinen Wert. Sie werden nie gleich | MIT |
| **Stryker** | baut selbst kleine Fehler in den Code ein und zeigt, welche keine Prüfung bemerkt, also unsere Gegenprobe automatisch | 231 von 265 Fehlern bemerkt. **Lücke:** Die Regeln ‚Grundlage geändert, alles prüfen‘ und ‚neuer Prüf-Browser, alles prüfen‘ sind selbst nicht geprüft | Apache 2.0 |
| **axe-core** | prüft Bedienungshilfen: Namen für VoiceOver, Rollen, Kontrast | Startansicht des Reiselogbuchs ohne Daten: nichts. Bean-Katalog: ein Element außerhalb der Bereiche. Vorlage: keine Hauptüberschrift. Dazu Kontraste, bei denen axe-core strenger ist als unsere Regel für Schaltflächen (3 : 1) | MPL 2.0 |

**Zum Fehler im Abgleich:** Er steckt im Konzept (11.3), nicht in einer fertigen App. Er kann auftreten, wenn die Uhren beider Geräte nachgehen, denn `changedAt` vergibt dann auf beiden denselben Zeitpunkt. Im heutigen Reiselogbuch müssten zwei Geräte dasselbe Feld in derselben Millisekunde ändern, das ist praktisch ausgeschlossen.

**Grenze von Stryker:** Es lohnt sich für Code, der ohne Browser geprüft wird. Dort dauerte es rund eine halbe Minute. Mit Browser-Prüfungen wäre es viel zu langsam, weil für jeden eingebauten Fehler alles neu läuft.

## Vielleicht: ESLint

ESLint findet verdächtige Stellen im Code. In `ui.js` meldete es vor allem unbenutzte Namen, aber keinen echten Fehler. Interessant ist es für die **Prüfung der Schichten** (15.10, Plan 1.3): Im Versuch erkannte es mit wenigen Zeilen Einstellung, dass eine App auf `document` und eine Bean auf `navigator` zugreift, und nannte den richtigen Weg. Das könnte einen Teil unseres geplanten eigenen Werkzeugs ersetzen. Lizenz MIT.

## Nicht nötig

| Werkzeug | Warum |
|---|---|
| **jscpd** (doppelter Code) | fand in 9.311 Zeilen nur 3 kleine Stellen, zusammen 15 Zeilen |
| **Stylelint** (CSS) | 18 Meldungen, die meisten zu mehrfach genannten Selektoren, kein Fehler erkannt. Unsere eigenen Stilregeln kennt es nicht |

## Mein Vorschlag

1. **fast-check, Stryker und axe-core ins Konzept aufnehmen,** mit denselben drei Grenzen wie beim Prüfer von TypeScript: nie ausgeliefert, feste Version, der Code läuft auch ohne sie.
2. **ESLint in Schritt 1.3 versuchen,** bevor wir ein eigenes Werkzeug für die Schichten bauen.
3. **Die zwei Funde beheben:** Bei gleichem Zeitpunkt wählen beide Geräte nach derselben festen Regel denselben Wert, und der Bericht nennt beide. Dazu Prüfungen für die zwei ungeprüften Regeln.

**Nachteil:** Mehr fremde Pakete auf dem Entwicklungsrechner, vor allem durch Stryker und ESLint, und ab und zu eine Aktualisierung. **Alternative:** nur fast-check und axe-core. Beide bringen fast keine weiteren Pakete mit.

**Versionen im Versuch:** fast-check 5.0.1, Stryker 10.2.0, axe-core 4.14.1, ESLint 10.17.0, jscpd 5.4.4, Stylelint 18.3.0. Lizenzen laut npm-Verzeichnis, abgefragt am 25.12.2026.
