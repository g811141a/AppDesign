# Nachtrag aus 0075: Typprüfung

**Stand 25.12.2026** · Sitzung AppDesign 0076 · Konzept 0.28.0, Umsetzungsplan 0.4.23, beide Entwurf

**Der Nachtrag ist eingearbeitet.** Du hattest in 0075 gesagt, dass du für den Prüfer bist, aber keine Abhängigkeit willst. Die Entscheidung über den Versuch hast du an Claude übertragen. Sie lautet: ja, mit drei Grenzen.

| | Vorher | Jetzt |
|---|---|---|
| **Versuch mit `decimal`** (Plan 2.1) | mit einem eigenen Werkzeug | mit dem fertigen Prüfer von TypeScript |

**Die drei Grenzen** (22.3, Nucleus/E-50):

1. Der Prüfer wird nie ausgeliefert. Deine Apps hängen nicht von ihm ab.
2. Seine Version ist festgelegt.
3. Der Code bleibt JavaScript und läuft auch ohne ihn.

**Ob er für alle Beans kommt, entscheidest du nach dem Versuch.** Der ist in Etappe 2, vorher geschieht nichts.

**Berichtigt:** In der Übergabe und in drei Arbeitsdateien stand, du hättest die Typprüfung abgelehnt. Das war falsch.
