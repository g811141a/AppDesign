# Korrektur 5.19.3 / 3.76.3 gegen Datenverlust – Entwurf (Sitzung AppDesign 0063)

**Stand 24.12.2026, 03:50** · **nicht freigegeben, nicht veröffentlicht.** Lokal gebaut auf `main` (5.19.2 fea192d / 3.76.2 b2385e6), damit der Nutzer nur entscheiden muss.

- **Inhalt:** 0069/F-1 bis F-9 und 0072/D-1, D-3, D-5; nicht dabei F-10 und F-11 (kein Datenverlust). Einzelheiten im CHANGELOG der Patches, Belege in `arbeit/0069 Ergebnis Fehlersuche.md` (Zweig bau-0069-fehlersuche)
  und `arbeit/0072 Ergebnis Datensicherheit.md` (Zweig bau-0072-rlb6).
- **Geprüft:** Chromium 112 von 112 grün (vor D-3, danach die Abgleich-Prüfungen neu), WebKit 112 von 112 grün mit allem; zwei bekannte Wackler beim Drehen (`ablauf-zuletzt-geloescht`, `hig (Text 23)`), allein grün, behoben ab 5.20.0
  (APD-192, APD-193). Jede neue Prüfung ist gegen 3.76.2 rot.
- **Nicht geprüft:** Geräte, iCloud.
- **Anwenden:** `git apply "arbeit/0063 Korrektur 5.19.3/<Repo>.patch"` auf main, danach in AppDesign `node werkzeug/veroeffentlichen.mjs fassung`. Vorläufige Themennummern: APD-142, APD-167, RLB-126 mit Zusatz; Usertest P-156.
