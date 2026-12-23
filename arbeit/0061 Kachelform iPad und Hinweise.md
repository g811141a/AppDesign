# Tage am iPad als Kacheln, Hinweise beim Drehen – Wunsch des Nutzers

Nutzer 23.12.2026, Sitzung AppDesign 0061, im Chat, mit drei Videos vom iPad (private Inhalte, nicht im Repo). Wortlaut:

> Ich habe gerade entdeckt, dass im Reiselogbuch die Tage als Tabelle und interessanterweise manchmal als Kachel angezeigt werden. Siehe Anhang. Grundsätzlich können wir das sowieso umgestalten, dass wir hier am iPad und dann iPhone dieselbe Darstellung haben, und zwar in Kachelform. Ein Reiselogbuch soll somit in Kachelform dargestellt werden. Und du kannst im Prinzip überall die gleiche Technologie verwenden, am iPad und beim iPhone, sodass wir hier nicht auseinanderlaufen mit der Darstellung. Des Weiteren habe ich noch gesehen, dass wir bei einem gesperrten Reiselogbuch, wenn man das hochdreht, dass hier die Schaltfläche für Entsperren genau darunter unter dem Mistkübel-Icon liegt. Aber bei den gelöschten Reiselogbüchern ist es dann im Hochformat, sind diese Schaltflächen wiederherstellen und das X sind, wenn man es hochdreht, dann sehr unterschiedlich. Ich kann dazu auch ein video machen. Also analysieren auch einmal bei den gelöschten Reiselogbüchern und auch bei den gesperrten, dass wir hier vorm Schön oben diese Schaltflächen beim Hochdrehen unterhalb des Texts platzieren oder bei beiden auch unterhalb, also ganz links unterhalb vom Text. Schauen wir mal, was am besten passt.

## Was die Videos zeigen (aufgenommen 08:54 bis 09:00 Uhr Ortszeit)

- **Video 1, quer:** ein Reiselogbuch als Tabelle, ein anderes (mit Kilometer-Spalte und Preisen über 1.000 €) als Kästen.
- **Video 2, gesperrt, mehrmals gedreht, Seitenleiste zu sehen:** hoch steht ‚Entsperren‘ einmal neben dem Text und die Vorschau ist zusammengedrückt, ein anderes Mal unter dem Text und die Vorschau 960 px breit.
  Das bestätigt P-147/7: nach dem Drehen fehlt manchmal `.compact`.
- **Video 3, gelöscht, mehrmals gedreht:** ‚Wiederherstellen‘ steht beide Male unter dem Text, aber bündig mit dem Symbol; die Vorschau ist einmal zusammengedrückt, einmal 960 px breit. Das Aussehen ist noch das von 3.75.0.

## Ergebnis der Analyse

- **Tabelle oder Kästen:** `renderContent` baut zuerst die Tabelle und wechselt zu Kästen, wenn der Inhalt schmaler als 700 px ist (R-6.6) oder die Tabelle nicht in ihren Platz passt. Im Querformat bleibt laut
  Code nur der zweite Weg. **Nicht nachgestellt:** mit erfundenen Reisen (alle Spalten, Preis, fehlende Tage, lange Wörter) blieb es bei 1194 × 834 eine Tabelle. Mit ‚immer Kacheln‘ entfallen beide Wege.
- **Hinweise:** In 3.76.0 bauen ‚gesperrt‘ und ‚gelöscht‘ auf dieselbe Bean `notice` auf: hoch steht die Schaltfläche bei beiden unter dem Text, bündig mit ihm, das x rechts (nur ‚gesperrt‘ hat eines).

## Vorschlag (Muster an den Nutzer geschickt, 23.12.2026; Antwort offen)

1. Tage am iPad immer als Kacheln, hoch und quer, derselbe Code wie am iPhone; die Tabelle in der App entfällt. Ebenso Quartierliste in der Form des iPhones (RLB-134).
2. Eine Spalte (empfohlen) oder zwei Spalten im Querformat.
3. Gesperrte und gelöschte Reiselogbücher zeigen dieselben Kacheln statt der Vorschau, nur zum Lesen (empfohlen). PDF, HTML und Drucken bleiben Tabellen (R-6.2). `.lockpage` mit 960 px und seitlichem Wischen entfällt dann.
4. Hinweise so lassen wie in 3.76.0 (empfohlen).

Betroffene Regeln, Wortlaut nach dem Ja vorlegen (0 Nr. 29): R-6.6, R-6.1, R-1.10, Abschnitt 15.13, R-7.10 bzw. RLB-125/J-7 (gesperrt zeigt nur die Vorschau).
Muster nachbauen: `renderContent` mit `const ax = true`; Bilder nur im Chat, nicht im Repo.

## Festlegung des Nutzers (23.12.2026, Sitzung 0061, im Chat)

> Die vorschau und das teilen als html und pdf soll unveränderte bleiben

Damit bleiben Vorschau, HTML und PDF Tabellen (R-6.2). Rückfrage gestellt: Gilt das auch für die Ansicht gesperrter und gelöschter Reiselogbücher (heute die Vorschau, Punkt 3)? Ja zum Bau noch offen.

## Festlegung zu Punkt 3 (Nutzer 23.12.2026, Sitzung 0061, im Chat)

> in aktiven, gelöschten und gesperrten reiselogbüchern sollen die tage in Kacheln angezeigt werden und beim teilen (vorschau, html, pdf) als tabelle. Was hast du nun verstanden bzw. Vor?

Also Kacheln in allen drei Zuständen, Tabelle nur beim Teilen.
