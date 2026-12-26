# Die sechs Festlegungen aus 22.2

**Stand 25.12.2026** · Sitzung AppDesign 0076 · Konzept 0.30.0 · **entschieden: ja, alle sechs** (Nutzer 25.12.2026, im Fenster)

**Meine Empfehlung: alle sechs so festlegen.** Die wichtigste ist Nucleus/E-4, auf ihr bauen die anderen auf. Am ehesten zu überlegen sind Nucleus/E-5 und Nucleus/E-14, weil sie später Mehrarbeit bedeuten können.

## Nucleus/E-4: Vier Schichten, benutzt wird nur nach unten

**Heißt:** App → Ablauf → Beans → Anschlüsse. Eine Bean ruft nie die App auf, sie meldet nur, dass etwas passiert ist. In Java kennst du das von Controller, Service und Repository.

- **Vorteil:** Jeder Teil lässt sich allein prüfen und austauschen. Eine Bean funktioniert in jeder App.
- **Nachteil:** Manchmal ein Umweg, wo ein direkter Zugriff kürzer wäre.
- **Alternative:** freie Zugriffe wie heute in `ui.js`. Am Anfang schneller, aber dann hängt bald wieder alles zusammen.

## Nucleus/E-5: Gemeinsamer Kern in JavaScript, Java nur auf einem Server

**Heißt:** Alles, was auf iPad und iPhone läuft, ist JavaScript. Java kommt erst mit der Kommerzanwendung dazu.

- **Vorteil:** Läuft im Browser ohne Übersetzen und ohne Netz.
- **Nachteil:** Regeln, die auch der Server verbindlich prüft, gibt es dann zweimal, in JavaScript und in Java. Dagegen hilft, dass die Prüffälle als Daten vorliegen und beide Seiten dieselben bestehen müssen.
- **Alternative:** auch den Server in JavaScript schreiben. Dann gäbe es jede Regel nur einmal, aber Spring Boot fiele weg, und das hast du schon gewählt (Nucleus/E-21).

## Nucleus/E-7: Der Steckbrief ist die einzige Quelle

**Heißt:** Was eine Bean kann, braucht und welche Regeln für sie gelten, steht nur in ihrer `bean.json`. Bean-Katalog, Prüfungen und die Seite ‚Regeln‘ entstehen daraus.

- **Vorteil:** Nichts steht doppelt, nichts widerspricht sich. Ein Chat findet alles an einer Stelle.
- **Nachteil:** einmalig viel Arbeit, denn alle 35 Beans brauchen einen (Schritt 1.2).
- **Alternative:** Regeln weiter in der Designrichtlinie sammeln. Dann muss jeder Chat wieder suchen, was zu einer Bean gehört.

## Nucleus/E-9: Anschlüsse immer asynchron

**Heißt:** Wer etwas speichert, liest oder überträgt, bekommt die Antwort etwas später und wartet darauf, ohne dass die Oberfläche stehen bleibt. In Java wäre das ein `CompletableFuture`.

- **Vorteil:** Derselbe Code passt zu Datenbank, Server und nativer App.
- **Nachteil:** Der Code muss mit dem Warten umgehen, das ist etwas anspruchsvoller. Der Ablauf nimmt das der App ab.
- **Alternative:** direkt lesen und schreiben wie heute. Mit der beschlossenen Datenbank (Nucleus/E-24) geht das gar nicht mehr, sie antwortet immer später.

## Nucleus/E-14: Das Paket einer App liegt in ihrem eigenen Repo

**Heißt:** Jede App enthält ihr AppDesign fertig zusammengebaut, aus einer festen Fassung. Heute lädt sie es aus dem Repo AppDesign.

- **Vorteil:** Die App ist unabhängig. Ein Umbau an AppDesign kann sie nie kaputt machen.
- **Nachteil:** Eine Verbesserung kommt nicht von selbst an. Jede App muss einzeln gehoben werden.
- **Alternative:** weiter gemeinsam laden. Spart Platz, bindet aber alle Apps an ein Repo und dessen Adresse.

## Nucleus/E-16: Für die Usability ist das Framework zuständig

**Heißt:** Die App sagt, was etwas ist, zum Beispiel ‚Pflichtfeld‘ oder ‚Löschen‘. AppDesign entscheidet, wie es sich bedient.

- **Vorteil:** Alle Apps bedienen sich gleich. Eine Verbesserung gilt für alle.
- **Nachteil:** Will eine App bewusst etwas anderes, braucht sie eine eigene Ansicht (5.5) oder eine neue Einstellung der Bean.
- **Alternative:** Jede App regelt es selbst. Mehr Freiheit, aber jede müsste einzeln geprüft werden.

## Wie es weitergeht

Die sechs gelten seit Konzept 0.31.0 (22.2). Das ist noch nicht die Freigabe von Konzept 1.0.0, die bleibt eine eigene Frage.
