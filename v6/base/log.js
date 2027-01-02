/* ---------- Protokoll: was gerade geschieht (Umsetzungsplan Schritt 2.2) ---------- */

// Grundlage und Beans schreiben hier in einer Zeile auf, was sie tun. Wer aufzeichnet, meldet sich mit eventLog.connect({ active, write }) an,
// die Schreibenden kennen ihn nicht. Läuft keine Aufzeichnung, geschieht nichts: Wo der Text erst zu bilden ist, vorher eventLog.active fragen.
// Keine Texte des Nutzers, nur Zahlen, Längen und Kennungen: messId nennt die id eines Elements, sonst sein Tag.
let logRecorder = null;
const eventLog = {
  connect(recorder) { logRecorder = recorder; },
  get active() { return !!logRecorder?.active; },
  write(text) { logRecorder?.write(text); },
};
const messId = e => !e || e === document.body ? '-' : e.id || e.tagName.toLowerCase();
