/* ---------- Backup erstellen und laden (R-9.1, R-9.2, seit 4.10.0) ---------- */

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
/* ===== part ===== */
// Dateien über das Teilen-Menü (iOS) weitergeben, sonst herunterladen. Ergebnis: shared · downloaded · aborted · error.
async function shareFiles(files) {
  const list = files.map(f => new File([f.content], f.name, { type: MIME[f.type] || 'application/octet-stream' }));
  if (navigator.canShare && navigator.canShare({ files: list })) {
    try { await navigator.share({ files: list }); return 'shared'; }
    catch (e) { return e.name === 'AbortError' ? 'aborted' : 'error'; }
  }
  files.forEach(f => downloadFile(f.name, f.content, MIME[f.type]));
  return 'downloaded';
}
