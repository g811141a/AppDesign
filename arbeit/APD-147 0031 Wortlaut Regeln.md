# Wortlaut: Prioritäten, Gleichzeitigkeit, Warten auf den Zustand (0 Nr. 29)

Stand 10.12.2026 · Ort: Zusammenarbeit allgemein (3.22.0 → 3.23.0). Eingetragen und veröffentlicht wird das mit der nächsten AppDesign-Version.
Im Regeltext steht nur, was heute gilt (0 Nr. 3). Deshalb kommen A und B **erst mit ihrem Bau** in den Text. Ihren Wortlaut lege ich dann vor.

## W-1 – neue Pflicht 0 Nr. 31 ‚Prioritäten‘ (oben, nach Nr. 29)

**Alt:** –

**Neu:**
> 31. **Prioritäten:** 1. Qualitätssicherung · 2. Token sparen · 3. Geschwindigkeit. Jede Abwägung (Werkzeuge, Prüfläufe, Arbeitsweise) folgt dieser
>     Reihenfolge: schneller nur, wenn es die Qualität nicht senkt und nicht mehr Token kostet. Vorschläge nennen die Wirkung auf alle drei. Prüfung:
>     Selbstkontrolle.

Dazu im Kasten ‚Immer‘ am Ende: ‚· Qualität vor Token vor Zeit (Nr. 31)‘.

## W-2 – 0 Nr. 2 Gleichzeitigkeit (Variante C)

**Alt:** ‚… – rot bricht sofort ab; dann parallel, die längsten zuerst, Abbruch ab dem dritten roten Lauf, …‘

**Neu:** ‚… – rot bricht sofort ab; dann parallel mit **höchstens Kerne − 1 Läufen gleichzeitig** (unter Volllast erzeugt WebKit Fehlalarme; im
Veröffentlichungs-Skript `--jobs`), die längsten zuerst, Abbruch ab dem dritten roten Lauf, …‘

(Bis `lauf.mjs` das von selbst tut, gebe ich `--jobs 3` bei jedem `los` mit.)

## W-3 – 0 Nr. 1 Warten auf den Zustand (Variante F)

**Alt:** – (Satz neu am Ende von Nr. 1, vor ‚Prüfung:‘)

**Neu:**
> **Messen nach einer Bewegung:** Eine Prüfung misst einen Endzustand (Maß, Lage, oberster Eintrag) erst, wenn die Bewegung fertig ist. Sie wartet
> auf den Zustand (keine laufende Animation, Maß über zwei Bilder gleich, Obergrenze), nicht nur eine feste Zeit. Prüfungen auf Springen oder Zittern
> messen absichtlich während der Bewegung. Jede Umstellung mit Gegenprobe (falsches Maß bleibt rot).

## Danach mit dir durchgehen (nächste Sitzung, nach dem Veröffentlichen)

1. F an den vier Wacklern: Testfall-Liste und Umfang.
2. A (rote Läufe sofort allein wiederholen, Meldepflicht): Wortlaut und Selbsttest.
3. B (grüne Ergebnisse wiederverwenden): was in die Prüfsumme gehört.
4. E (Bean einmal prüfen) und G (Browser wiederverwenden): erst messen.
5. D2 (GitHub Actions): zurückgestellt; nach A und B neu bewerten.
6. Eigene Arbeitsweise: weniger Zwischenschritte, früher übergeben, bei langen Läufen still warten.

## W-4 – 0 Nr. 2 ‚Kein blinder Neustart‘ (genehmigt 10.12.2026, im Fenster)

**Alt:** – (neu nach ‚… Gegenprobe `--gegenprobe`).‘)

**Neu:**
> **Kein blinder Neustart:** Ist der Prüflauf einer Version zum zweiten Mal rot, startet Claude ihn nicht neu, bevor die Ursache geklärt ist: Muster über
> alle Läufe (welche Prüfungen, Browser, Art), jede rote Prüfung allein **und** unter Last gegen `main`. Ergebnis und Vorschlag kommen vorher in einer
> Datei und im Fenster. Prüfung: Selbstkontrolle.

Genehmigt: W-1 bis W-3 und W-4 (10.12.2026, Sitzung AppDesign 0031, im Fenster); eingetragen werden sie mit der nächsten AppDesign-Version zusammen mit F.

## W-5 – 0 Nr. 1 ‚Fehlverhalten der Prüfungen‘ (genehmigt 10.12.2026, im Fenster)

**Alt:** – (neu in Nr. 1, nach W-3)

**Neu:**
> **Fehlverhalten der Prüfungen:** Zeigt eine Prüfung oder ein Werkzeug Fehlalarme, Lücken oder einen Abbruch ohne Aussage, sucht Claude von selbst die Ursache,
> nennt sie im nächsten Bericht und schlägt die Behebung vor: als Korrektur mit Bau-Frage (Nr. 8, 21), als Backlog-Punkt (Nr. 24) oder als Regel (Nr. 29).
> Prüfung: Selbstkontrolle; Neustart nach rotem Lauf `veroeffentlichen.mjs` (W-4).

**Mit F bauen (genehmigt):** `los` merkt sich rote Läufe je Version; ein dritter Start nach zwei roten bricht ab, solange
`arbeit/<Thema> <Chatnummer> Ursache Prüflauf.md` fehlt; mit Selbsttest (W-4 wird Prüfung statt Selbstkontrolle).
