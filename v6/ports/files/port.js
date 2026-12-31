/* ---------- Anschluss files: Datei lesen (R-9.2, Zentralkern-Architektur 10) ---------- */

// filesPort.read(file) → Text der Datei, file kommt aus einem <input type="file">
//   Fehler: NotReadableError (Datei inzwischen weg, geändert oder gesperrt)
// Herunterladen steht im Anschluss share, dort steht auch warum.
const filesPort = {
  async read(file) {
    try { return await file.text(); }
    catch (e) { throw e.name === 'NotFoundError' || e.name === 'SecurityError' ? portError('NotReadableError', e.message) : e; }
  },
};
