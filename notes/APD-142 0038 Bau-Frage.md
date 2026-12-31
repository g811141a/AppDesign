# Bau-Frage – AppDesign 5.10.0 mit Reiselogbuch 3.67.0

**Sitzung AppDesign 0038 · 11.12.2026**

- **Inhalt:** APD-142 Schritt 3 – AD-Bean `scrollanchor` (neu), nach APD-142/J-8 und J-9 (`arbeit/APD-142 0038 Wortlaut scrollanchor.md`).
  - AppDesign: Bean in `v5/ui.js`, eine Erkennung fürs Drehen (150 px, 600 ms), `schnittstelle.json`, `katalog/scrollanchor.js`, Vorlage nutzt die Bean,
    Designrichtlinie 15 (Zeile), 15.4, 13 im freigegebenen Wortlaut.
  - Reiselogbuch: der eigene Block (`sideScroll` … `sideRestore`, `ResizeObserver` auf `#side`) entfällt, die App legt die Bean an; Verhalten wie 3.66.0;
    lädt danach die Fassung 5.10.0.
  - Prüfungen: APD-142/T-1, T-9, T-10, T-11 neu; Gegenprobe `SPRUNG` zieht nach `v5/ui.js` um.
- **Stufe:** voll (Code in `v5/` und `index.html` geändert).
- **Ablauf:** Bau durch einen Hilfsagenten (Opus 5.5, Aufwand hoch, Stand-Datei, 2-h-Erinnerung), danach `los`.
- **Kontext:** 186.978 – die Übergabe ist bald fällig (200.000).

| Weg | Qualität | Token | Zeit |
|---|---|---|---|
| **Ja – Bau in neuer Sitzung (Empfohlen)** | + Bau und Auswertung des Prüflaufs mit leerem Kontext, keine Zusammenfassung mitten im Bau | sparsam: diese Sitzung endet jetzt | kurze Pause für den Start der neuen Sitzung |
| Ja – Bau hier | ± Kontext überschreitet während des Baus 200.000; übergeben darf ich erst nach der Veröffentlichung | mehr: jeder weitere Schritt trägt den großen Kontext | kein Sitzungswechsel |
