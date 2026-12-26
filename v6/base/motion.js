// ‚Bewegung reduzieren‘ (R-1.9) – die eine Abfrage für alle Bausteine (seit 4.64.0, APD-135/B-4.2; vorher fünfmal eigens gebaut)
const bewegungRuhig = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
/* ===== part ===== */
// R-1.12 (seit 4.57.0, APD-127, gemessen an der Seitenleiste in Notizen): Gleitbewegungen – öffnen, hinein und nach oben mit einer Feder ohne
// Nachschwingen, Antwortzeit 0,35 s (1 − (1 + ωt)·e^(−ωt), ω = 2π/0,35 s; als linear()-Kurve über GLEIT_AUF_MS 0,5 s, 99 % nach 370 ms – dieselbe
// Kurve steht in design.css bei dialog.gleitet); schließen und hinaus ease-in-out in GLEIT_ZU_MS 0,25 s; nach einer Geste der Rest anteilig,
// mindestens GLEIT_MIN_MS 0,15 s. Menü und Sprechblase (R-4.13) bleiben bei WACHS_KURVE.
const gleitWert = t => 1 - (1 + 2 * Math.PI / 0.35 * t) * Math.exp(-2 * Math.PI / 0.35 * t);
const GLEIT_AUF_MS = 500, GLEIT_ZU_MS = 250, GLEIT_MIN_MS = 150, GLEIT_ZU = 'ease-in-out';
const GLEIT_FEDER = 'linear(' + Array.from({ length: 31 }, (_, i) => (gleitWert(i / 30 * 0.5) / gleitWert(0.5)).toFixed(4)).join(', ') + ')';
// dieselbe Feder für eigenes Rollen Bild für Bild (Titel antippen): k = Anteil der 0,5 s
const gleitFeder = k => k >= 1 ? 1 : gleitWert(k * 0.5) / gleitWert(0.5);
