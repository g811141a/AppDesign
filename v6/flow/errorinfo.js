/* ---------- Was von einem Fehler aufgeschrieben werden darf (Zentralkern-Architektur 16.2) ---------- */

// Ein Meldungstext kann einen Namen enthalten, ein eigener Fehlername und eine Adresse auch. Deshalb kommt nur durch, was im Code steht: bekannte Arten und die Dateien, die diese Seite geladen hat.
// Das Protokoll (journal.js) und die Notansicht (rescue.js) benutzen dasselbe
//   errorType(error) → Art, 'Error' für jede andere · errorPlaces(error, { event, scripts }) → bis zu drei Stellen wie ‚app.js:12:3‘, die innerste zuerst. event: nennt die Stelle, wenn der Fehler sie nicht kennt
//   journalKey(app)  → so beginnen die Schlüssel des Protokolls · journalEntry(text) → geprüfter Eintrag oder null: Auch was schon gespeichert ist, wird vor dem Zeigen und Teilen so geprüft
//   isHarmless(event) → true: kein Fehler der App. Ohne Fehler und ohne Stelle meldet der Browser z. B. nur, dass er das Messen von Größen auf das nächste Bild verschiebt
const ERROR_KINDS = ['Error', 'TypeError', 'RangeError', 'ReferenceError', 'SyntaxError', 'URIError', 'EvalError', 'AggregateError', 'DescriptionError', 'QuotaExceededError', 'NotAllowedError', 'NotReadableError', 'NetworkError', 'TimeoutError', 'AbortError', 'VersionError',
  'UnknownError', 'InvalidStateError', 'DataError', 'DataCloneError', 'ConstraintError', 'TransactionInactiveError', 'ReadOnlyError', 'NotFoundError', 'NotSupportedError', 'SecurityError', 'OperationError', 'InvalidAccessError', 'FileError'];
const errorType = error => { try { const { name } = error; return ERROR_KINDS.includes(name) ? name : 'Error'; } catch { return 'Error'; } };
const isHarmless = ({ type, error, lineno }) => type === 'error' && (error === null || error === undefined) && !lineno;

const plainUrl = url => url.split(/[?#]/)[0], fileName = url => plainUrl(url).split('/').at(-1) || 'index.html';
function errorPlaces(error, { event, scripts = [location.href, ...[...document.scripts].map(s => s.src)] } = {}) {
  const known = new Map(scripts.filter(Boolean).map(url => [plainUrl(url), fileName(url)])), place = (url, line, column) => known.has(plainUrl(url)) ? [`${known.get(plainUrl(url))}:${line}:${column}`] : [];
  let stack = ''; try { stack = String(error.stack ?? '').replace(String(error.message || '\n'), '\n'); } catch { /* kein Fehler, sondern z. B. ein Text */ }   // die Meldung steht mit darin
  const places = [...stack.matchAll(/(?:^|[\s(@])([a-z][a-z-]*:\/\/[^\s()]+):(\d{1,7}):(\d{1,7})\)?$/gm)].flatMap(([, ...at]) => place(...at));
  return places.length ? places.slice(0, 3) : event?.filename ? place(event.filename, event.lineno, event.colno) : [];
}

const journalKey = app => `${app}.journal.`, isFileName = text => typeof text === 'string' && /^[\w.-]{1,80}$/.test(text);
function journalEntry(text) {
  let e; try { e = JSON.parse(text); } catch { return null; }
  const all = (list, fits, max) => Array.isArray(list) ? list.filter(x => typeof x === 'string' && fits.test(x)).slice(-max) : [];
  if (!Number.isSafeInteger(e?.n) || !Number.isFinite(Date.parse(e.at))) return null;
  return { n: e.n, at: new Date(e.at).toISOString(), version: /^\d+\.\d+\.\d+$/.test(e.version) ? e.version : '', bean: isFileName(e.bean) ? e.bean : '', type: ERROR_KINDS.includes(e.type) ? e.type : 'Error',
    where: all(e.where, /^[\w.-]{1,80}:\d{1,7}:\d{1,7}$/, 3), count: Number.isSafeInteger(e.count) && e.count > 0 ? e.count : 1, steps: all(e.steps, /^\d{1,9}\.\d s [\w.-]{1,80}( [\w.-]{1,80})?$/, 20) };
}
