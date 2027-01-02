# P-147/7 – ‚Entsperren‘ und x neben dem Text (Sitzung AppDesign 0062)

**Stand 23.12.2026** · Behebung für AppDesign 5.19.0 und Reiselogbuch 3.76.0. Rückmeldung des Nutzers zu 3.75.0: ‚entsperren und x stehen nicht unter dem text sondern rechts daneben.‘

## 1. Gemessen

- **iPad des Nutzers** (RLB-130, 28.11.2026, Home-Bildschirm): 1194 × 802 quer, 834 × 1162 hoch. Feste Elemente bekommen beim Drehen ihre neue **Höhe** erst rund 4 ms nach `resize`.
- **Prüfumgebung, 3.75.0 mit 5.18.0:** neun Wege bei 744, 820, 834, 1024 und 1032 px in Chromium, bei 744, 834 und 1032 px in WebKit, dazu Hereinwischen bei 834 px. Steht die Seitenleiste daneben,
  stehen ‚Entsperren‘ und x immer unter dem Text. Ohne Seitenleiste stehen sie neben dem Text; das ist gewollt.

## 2. Angenommen, am Gerät nicht gemessen

- Safari gibt festen Elementen auch die neue **Breite** erst nach `resize`. `#app` ist neben der Seitenleiste ein festes Element.
- Dann zählt im `resize` noch die alte Breite (827 statt 467 px), die AD-Bean `splitview` baut nicht neu auf. In der Prüfumgebung ergibt das genau die Rückmeldung.
- Offen ist auch, ob der Nutzer quer geöffnet und danach gedreht hat und ob die Seitenleiste zu sehen war. War sie ausgeblendet, war das Bild gewollt und der Testfall ungenau.

## 3. Seit wann, warum durchgerutscht

- Trifft die Annahme zu, betrifft sie offene Reiselogbücher seit der 700-px-Grenze (R-6.6, Reiselogbuch 3.43.0): hoch bleibt die Tabelle. Bei der gesperrten Vorschau besteht sie seit 3.75.0.
- Die Prüfungen drehen mit sofort neuer Breite; das Safari-Modell `festNachResize` hält nur die Höhe der Seitenleiste zurück.
- In 5.19.0 bricht der Hinweis (AD-Bean `notice`) nach seiner eigenen Breite um und stimmt auch in diesem Fall. Die Vorschau blieb dort ohne die Behebung aber ohne 960 px.

## 4. Behebung

`splitview` prüft beim Drehen die Grenze noch einmal, sobald der Inhalt seine neue Breite hat (`ResizeObserver` an `#app`, bis 600 ms
nach dem `resize` der neuen Größe, nie davor (APD-133) und nicht während die Seitenleiste fährt).
Prüfung `ablauf-zuletzt-geloescht` APD-149/S-79: ohne die Behebung rot (Chromium), mit ihr grün in Chromium und WebKit.

## 5. Entwurf CHANGELOG

**AppDesign 5.19.0:**
- **Drehen am iPad (P-147/7, R-6.6):** Die AD-Bean `splitview` prüft die Grenze von 700 px noch einmal, sobald der Inhalt nach dem Drehen seine neue Breite hat. Anlass ist die Annahme, dass Safari
  festen Elementen auch die Breite erst nach `resize` gibt; gemessen ist das nur für die Höhe (RLB-130).

**Reiselogbuch 3.76.0:**
- **Nach dem Drehen passt der Inhalt zum Platz (P-147/7, AppDesign 5.19.0):** Vermutlich blieb am iPad nach dem Drehen ins Hochformat manchmal der Aufbau vom Querformat stehen. Die App prüft die Breite
  jetzt nach dem Drehen noch einmal. Prüfung `ablauf-zuletzt-geloescht` APD-149/S-79.

**Testfälle (P-148, Nummer vergibt 0063):**

**P-148/… – Gesperrtes Reiselogbuch drehen**
1. Am iPad im Querformat, hell, mit eingeblendeter Seitenleiste ein gesperrtes Reiselogbuch öffnen.
2. Ins Hochformat drehen.
3. Erwartet: Die Seitenleiste ist noch da. Im Hinweis ‚gesperrt‘ stehen ‚Entsperren‘ und das x unter dem Text.
4. Mit dem Finger auf der Vorschau nach links wischen. Erwartet: Die Vorschau rollt seitlich.
5. Zurück ins Querformat drehen. Erwartet: ‚Entsperren‘ und das x stehen neben dem Text. Automatisch geprüft in `ablauf-zuletzt-geloescht`.

**P-148/… – Offenes Reiselogbuch drehen**
1. Am iPad im Querformat, hell, mit eingeblendeter Seitenleiste ein Reiselogbuch öffnen, das nicht gesperrt ist. Erwartet: Die Tage stehen in einer Tabelle.
2. Ins Hochformat drehen. Erwartet: Die Seitenleiste ist noch da, und die Tage stehen als Kästen untereinander.
3. Zurück ins Querformat drehen. Erwartet: Die Tage stehen wieder in der Tabelle. Automatisch geprüft in `ablauf-zuletzt-geloescht`.
