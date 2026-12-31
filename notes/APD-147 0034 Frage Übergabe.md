# Warum übergeben bei Kontext 105.080?

**P-136:** als geprüft ins Backlog des Reiselogbuchs eingetragen (Commit `dd0f383`).

**Der Grund für die Übergabe ist nicht die Größe, sondern die Zusammenfassung.** Der Kontext lag während des Prüflaufs schon bei 230.085 und damit über der
Grenze von 200.000. Danach hat die Sitzung den älteren Verlauf automatisch zusammengefasst; darum steht jetzt nur noch 105.080 da.

Die Regel (Zusammenarbeit 2.2, `werkzeug/messung.mjs`, APD-20/H-7): **nach einer automatischen Zusammenfassung ist die Übergabe immer fällig**, egal wie klein
der Kontext danach ist. In der Zusammenfassung fehlen Einzelheiten (genaue Wortlaute, Zwischenstände, deine Formulierungen); eine neue Sitzung, die
`UEBERGABE.md` und die Regeln frisch liest, arbeitet verlässlicher (Priorität 1: Qualität).

**Was das für dich heißt:** Kleine Restarbeiten wie diese hier kann ich noch erledigen. Für den nächsten größeren Schritt, das Zählen bei APD-147 (jede Prüfung
Bean oder App, mit Zeiten), empfehle ich die neue Sitzung 0035.

Willst du die Regel ändern (z. B. erst ab einer Größe nach der Zusammenfassung), ginge das nur mit Wortlaut und deinem Ja (0 Nr. 29).
