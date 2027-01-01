/* ---------- Datei von außen ganz prüfen, bevor sich etwas ändert (Zentralkern-Architektur 11.5) ---------- */

// Benutzt von ‚Backup laden‘ (readBackup in beans/backup/bean.js). Was ‚Ohne sie weiter‘ weglässt und was der Benutzer dazu liest, steht in beans/backup/problems.js
// checkData(text, Beschreibung wie bei createSync) → { error, data, problems, clockOff }
//   more(data, wrong, latest) → null oder ein error: was nur diese App prüft. wrong(path, reason, title) meldet einen falschen Wert, nach latest liegt ein Zeitpunkt in der Zukunft
//   error     null oder der Grund, nichts zu übernehmen: 'size' (zu groß) · 'content' (kein lesbarer Inhalt) · 'app' (nicht von dieser App)
//   data      der ganze Inhalt, auch mit falschen Werten. Unbekanntes ist kein Fehler und bleibt darin
//   problems  alle falschen Werte auf einmal: [{ path, reason, title }], path z. B. ['trips', 2, 'metaAt', 'start'], title der Name des Eintrags
//             reason: 'type' (falsche Art) · 'missing' (fehlt) · 'twice' (Kennung doppelt) · 'future' (Zeitpunkt nach dem Backup und nach jetzt)
//   clockOff  das Backup selbst kommt aus der Zukunft, eine der beiden Uhren geht falsch (11.7)
// largest: Zeichen, rund zehnmal so viel, wie der Speicher des Browsers fasst
function checkData(text, { list, sub, subAt = `${sub}At`, maxFields = [], recentlyDeleted = null, largest = 50_000_000, now = Date.now(), more = null }) {
  const none = error => ({ error, data: null, problems: [], clockOff: false });
  if (text.length > largest) return none('size');
  let data; try { data = JSON.parse(text); } catch { return none('content'); }
  const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v), absent = v => v === undefined || v === null;
  if (!isObject(data) || !Array.isArray(data[list])) return none('app');
  const problems = [], wrong = (path, reason, title) => problems.push({ path, reason, title });
  const isTime = v => Number.isFinite(v) && v >= 0, latest = Math.max(now, isTime(data.savedAt) ? data.savedAt : 0);
  // Was fehlt, ist kein Fehler: Ältere Dateien kennen nicht jedes Feld. needed: ohne diesen Wert wirkt der Eintrag nicht
  const time = (v, path, title, needed = false) => {
    if (absent(v)) { if (needed) wrong(path, 'missing', title); } else if (!isTime(v)) wrong(path, 'type', title); else if (clockIsOff(v, latest)) wrong(path, 'future', title);
  };
  // ein Zeitpunkt für alles (ältere Daten) oder einer je Feld
  const times = (v, path, title) => { if (isObject(v)) for (const k of Object.keys(v)) time(v[k], [...path, k], title); else time(v, path, title); };
  const objects = (v, path, title, each) => { if (isObject(v)) for (const k of Object.keys(v)) each(v[k], [...path, k]); else if (!absent(v)) wrong(path, 'type', title); };
  const id = (v, path, title) => { if (absent(v) || v === '') wrong(path, 'missing', title); else if (typeof v !== 'string' && typeof v !== 'number') wrong(path, 'type', title); };
  const entry = (e, path) => {
    if (!isObject(e)) return wrong(path, 'type', null);
    const title = typeof e.title === 'string' ? e.title : null, at = k => [...path, k];
    id(e.id, at('id'), title);
    objects(e[sub], at(sub), title, (day, p) => { if (!isObject(day)) wrong(p, 'type', title); });
    objects(e[subAt], at(subAt), title, (v, p) => times(v, p, title));
    times(e.metaAt, at('metaAt'), title); time(e.changedAt, at('changedAt'), title);
    for (const k of maxFields) if (!absent(e[k]) && !Number.isFinite(e[k])) wrong(at(k), 'type', title);
  };
  const each = (key, check) => { if (Array.isArray(data[key])) data[key].forEach((x, i) => check(x, [key, i])); else if (!absent(data[key])) wrong([key], 'type', null); };
  const seen = new Set();
  each(list, (e, path) => { entry(e, path); if (!isObject(e) || absent(e.id) || e.id === '') return; if (seen.has(e.id)) wrong([...path, 'id'], 'twice', typeof e.title === 'string' ? e.title : null); seen.add(e.id); });
  const gone = (x, path) => { if (!isObject(x)) return wrong(path, 'type', null), false; id(x.id, [...path, 'id'], null); time(x.at, [...path, 'at'], null, true); return true; };
  each('deleted', gone);
  if (recentlyDeleted) each(recentlyDeleted, (x, path) => { if (gone(x, path)) entry(x.item, [...path, 'item']); });
  if (!absent(data.settings) && !isObject(data.settings)) wrong(['settings'], 'type', null);
  if (!absent(data.savedAt) && !isTime(data.savedAt)) wrong(['savedAt'], 'type', null);
  const other = more?.(data, wrong, latest); if (other) return none(other);
  return { error: null, data, problems, clockOff: isTime(data.savedAt) && clockIsOff(data.savedAt, now) };
}
