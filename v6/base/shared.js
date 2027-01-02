/* ---------- Text zum Ergebnis von Teilen und Drucken (R-10.8, aus dem Anschluss share, Schritt 2.3) ---------- */

// Ergebnis des Teilen-Menüs als Text für das kleine Fenster (✅ bzw. ⚠️ davor).
// Seit 4.57.0 (APD-116, R-10.8): der Dateiname steht allein in einer eigenen Zeile unter dem Satz (.fname, fett, ohne Punkt danach); jedes
// Wort am Stück (.fw), deshalb bricht er nur nach einem Leerzeichen – nie nach ‚-‘ oder ‚.‘.
const fileNameHtml = name => `<b class="fname">${String(name).split(' ').map(w => `<span class="fw">${esc(w)}</span>`).join(' ')}</b>`;
const SHARE_RESULT = {
  shared: name => `Teilen-Menü abgeschlossen für${fileNameHtml(name)}<div class="hint">Wenn du ‚In Dateien sichern‘ gewählt hast, liegt die Datei im gewählten Ordner.</div>`,
  downloaded: name => `Wird geladen:${fileNameHtml(name)}<div class="hint">Du findest die Datei in der Dateien-App unter ‚Downloads‘.</div>`,
  aborted: name => `Teilen-Menü abgebrochen – nicht gespeichert:${fileNameHtml(name)}`,
  error: name => `Konnte nicht übergeben werden:${fileNameHtml(name)}`,
  print: name => `Drucken-Menü geöffnet für${fileNameHtml(name)}<div class="hint">Dort über ‚Teilen‘ → ‚In Dateien sichern‘ als PDF ablegen.</div>`,
};
const shareResultText = (result, name) => `${result === 'aborted' || result === 'error' ? '⚠️' : '✅'} ${SHARE_RESULT[result](name)}`;
// R-6.2 (seit 4.11.3): Mustertabelle der Ausgabe (Designrichtlinie allgemein 10) – eine Quelle für jede Ausgabe, Vorschau und
// jeden Bericht (z. B. HTML-Ausgabe des Reiselogbuchs, Abgleichbericht): Systemschrift 11 pt, h1 20 pt, h2 14 pt, Tabellen
// mit Linien 1 px #999 (außen und Kopf #a5a5a5), Kopf fett mit dem Kopfverlauf von oben Weiß nach unten #d9d9d9 (seit 4.57.0, RLB-120:
// #ffffff 0 %, #ffffff 25 %, #f6f6f6 50 %, #e9e9e9 75 %, #d9d9d9 100 %), jede zweite Zeile #f5f5f5, Zeilen nicht über
// Seitenumbrüche teilen, dezente letzte Zeile 9 pt grau. scope: Klasse des Inhalts (z. B. '.rt').
const outputCss = scope => `
  ${scope} { font: 11pt/1.4 -apple-system, "Segoe UI", Roboto, Arial, sans-serif; color: #000; }
  ${scope}, ${scope} * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  ${scope} h1 { font-size: 20pt; margin: 0 0 8px; }
  ${scope} h2 { font-size: 14pt; margin: 20px 0 6px; break-after: avoid; page-break-after: avoid; }
  ${scope} table { border-collapse: collapse; }
  ${scope} .ict { display: inline-block; max-width: 100%; }
  ${scope} .ict .az-n { white-space: nowrap; }
  ${scope} .meta td { border: none; padding: 1px 16px 1px 0; vertical-align: top; }
  ${scope} table.grid { width: 100%; margin-top: 12px; table-layout: auto; }
  ${scope} table.grid.fit { width: auto; }
  ${scope} table.grid th, ${scope} table.grid td { border: 1px solid #999; padding: 6px 8px; vertical-align: top; text-align: left; }
  ${scope} table.grid thead th { background: linear-gradient(to bottom, #ffffff 0%, #ffffff 25%, #f6f6f6 50%, #e9e9e9 75%, #d9d9d9 100%); border-color: #a5a5a5; font-weight: 700; }
  ${scope} table.grid tr > :first-child { border-left-color: #a5a5a5; }
  ${scope} table.grid tr > :last-child { border-right-color: #a5a5a5; }
  ${scope} table.grid tbody:last-child tr:last-child > * { border-bottom-color: #a5a5a5; }
  ${scope} table.grid tbody tr:nth-child(even) { background: #f5f5f5; }
  ${scope} table.grid td.nw { white-space: nowrap; }
  ${scope} table.grid td.num, ${scope} table.grid th.num { text-align: right; white-space: nowrap; }
  ${scope} table.grid tr { break-inside: avoid; }
  ${scope} .created { margin-top: 28px; font-size: 9pt; color: #6b6b6b; }`;
/* ===== part ===== */
// Seit 4.34.0 (APD-74): fn läuft, sobald ein neuer Kalendertag beginnt – um 0:00 und bei der Rückkehr in die App (im Hintergrund
// hält Safari Zeitgeber an). Die App zeichnet damit die Liste neu (Backup-Kachel kommt wieder).
function onDayChange(fn) {
  let tag = new Date().toDateString(), timer = null;
  const plane = () => { clearTimeout(timer); const n = new Date(); n.setHours(24, 0, 1, 0); timer = setTimeout(pruefe, n - Date.now()); };
  const pruefe = () => { const t = new Date().toDateString(); if (t !== tag) { tag = t; fn(); } plane(); };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pruefe(); });
  plane();
}

/* ===== part ===== */
// ‚Zuletzt gelöscht‘ (seit 5.0.0, APD-152): Restzeit in ganzen Kalendertagen (auch über die Zeitumstellung) – am Tag des Löschens `days`, danach je
// Tag einer weniger, bei 0 endgültig weg; recentlyDeletedDays: Frist je Feld aus der AD-Bean recentlydeleted (für den Hinweis im Abgleichbericht).
const recentlyDeletedDays = new Map();
function recentlyDeletedLeft(at, days = 30) {
  const d = new Date(at), n = new Date();
  return days - Math.round((Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) - Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000);
}

