/* ---------- Anschluss share: Datei teilen, sonst herunterladen (R-9.1, R-6.4, Zentralkern-Architektur 10) ---------- */

// sharePort.share([{ name, content, type }]) – type: 'json', 'html' oder 'txt'
//   → 'shared' (Teilen-Menü abgeschlossen) oder 'downloaded' (kein Teilen-Menü für diese Dateien, der Browser lädt sie herunter)
//   Fehler: AbortError (Benutzer bricht ab), NotAllowedError (nicht aus einem Tipp heraus, oder es ist schon ein Teilen-Menü offen)
// Herunterladen gehört hierher und nicht zum Anschluss files: Es ist nur der Ersatz fürs Teilen, und ein Anschluss kennt keinen anderen.
const MIME = { json: 'application/json', html: 'text/html', txt: 'text/plain' };
function downloadFile({ name, content, type }) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([content], { type: MIME[type] }));
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
const sharePort = {
  async share(files) {
    const list = files.map(f => new File([f.content], f.name, { type: MIME[f.type] || 'application/octet-stream' }));
    if (!navigator.canShare?.({ files: list })) { files.forEach(downloadFile); return 'downloaded'; }
    // Safari öffnet das Teilen-Menü nur direkt aus einem Tipp heraus: Bis hierher steht kein await, auch nicht bei denen, die share() rufen
    try { await navigator.share({ files: list }); return 'shared'; }
    catch (e) { throw e.name === 'InvalidStateError' ? portError('NotAllowedError', e.message) : e; }
  },
};
// Für Beans und Apps (AD.shareFiles), Ergebnis wie immer: shared · downloaded · aborted · error. Prüfungen ersetzen diese Funktion, deshalb rufen die Beans sie und nicht sharePort
async function shareFiles(files) {
  try { return await sharePort.share(files); }
  catch (e) { return e.name === 'AbortError' ? 'aborted' : 'error'; }
}
