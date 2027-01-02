/* ---------- Fehler der Anschlüsse (Umsetzungsplan Schritt 2.3, Zentralkern-Architektur 10) ---------- */

// Ein Anschluss zeigt nichts an. Er gibt ein Ergebnis zurück oder wirft einen Fehler mit einem dieser Namen, es sind die der Web-Plattform.
// Alles andere ist unerwartet und geht unverändert weiter.
const ERROR_NAMES = ['QuotaExceededError', 'NotAllowedError', 'NotReadableError', 'NetworkError', 'TimeoutError', 'AbortError', 'VersionError'];
const portError = (name, message = '') => new DOMException(message, name);
// Der Text zu einem Fehler steht nur hier. null: Es gibt keinen, z. B. bei AbortError, denn wer selbst abbricht, bekommt keine Meldung
const ERROR_TEXTS = {
  QuotaExceededError: 'Der Speicher ist voll oder nicht verfügbar. Bitte ein Backup erstellen.',
  NotReadableError: 'Die Datei konnte nicht gelesen werden. Sie ist nicht mehr da oder wurde geändert. Wähl sie noch einmal.',
  VersionError: 'Die Daten sind inzwischen für eine neuere Fassung der App angehoben.',
};
const errorText = e => ERROR_TEXTS[e?.name] ?? null;

