# Wie wichtig sind die Werkzeuge wirklich?

**Stand 25.12.2026** · Sitzung AppDesign 0076 · Konzept 0.30.0, Umsetzungsplan 0.4.25, beide Entwurf

**Alle sechs sind quelloffen und kostenlos, und keines wird mit einer App ausgeliefert.** Unbedingt empfehle ich zwei, zwei sind sinnvoll, zwei müssen sich erst im Versuch beweisen.

| Werkzeug | Meine Empfehlung | Warum | Lizenz |
|---|---|---|---|
| **fast-check** | **unbedingt** | fand sofort einen echten Fehler im Abgleich und ist sehr klein | MIT |
| **Gitleaks** | **unbedingt** | Deine Repos sind öffentlich. Ein hochgeladenes Passwort lässt sich nicht sicher zurückholen | MIT |
| **axe-core** | **sinnvoll** | gute zweite Meinung zu VoiceOver und Kontrast. Vieles prüfen wir schon selbst, bisher fand es nur Kleinigkeiten | MPL 2.0 |
| **Stryker** | **sinnvoll** | fand ungeprüfte Regeln, taugt aber nur für Code, der ohne Browser geprüft wird. Gelegentlich genügt | Apache 2.0 |
| **Prüfer von TypeScript** | **erst Versuch** | könnte viel bringen, kostet aber Kommentare im ganzen Code | Apache 2.0 |
| **Oxlint** | **so lala, erst Versuch** | fand in `ui.js` keinen echten Fehler. Lohnt sich nur, wenn es uns das eigene Werkzeug für die Schichten erspart | MIT |

**Müsste ich mich beschränken,** nähme ich nur fast-check und Gitleaks. Ohne die anderen fehlt nichts Wesentliches, wir finden manches nur später.
