/* ---------- Notansicht: wenn die App nicht startet (Zentralkern-Architektur 16.7) ---------- */

// Eigene Datei rescue.js neben ui.js. Sie steht ganz in index.html, vor allem anderen, und läuft auch, wenn ui.js oder app.js fehlt oder fehlerhaft ist. tools/assemble.mjs setzt sie zusammen, mit
// base/merge.js, errorinfo.js und rescuefile.js, damit dieselben Regeln gelten wie in der App. In der Seite danach: createRescue({ app: 'packliste', version: '1.0.0' })
//   list       Name der Liste im Backup, wenn die App beans.backup.list nennt · wait, patience, hang: Zeiten in ms, für Prüfungen
// Sie erscheint, wenn vor ‚ad-ready‘ (launch.js) ein Fehler auftritt und die App 2 Sekunden später nicht läuft, ohne Fehler nach 15 Sekunden. Dann steht im Protokoll ‚Start hängt‘. Wird die App danach doch noch fertig, geht sie wieder weg.
// Sie liest nur, und nur Schlüssel und Datenbank der eigenen App, und zeigt nichts an, was aus den Daten kommt. Gelesen wird, bevor jemand tippt: Safari öffnet das Teilen-Menü nur sofort nach dem Tipp.
// Antwortet die Datenbank nicht, z. B. weil ein anderes Fenster sie hält, gibt es nach 5 Sekunden ein Backup ohne sie, mit Hinweis, und ein ganzes, sobald sie antwortet
const createRescue = (() => {
/* ===== part ===== */
const RESCUE_TEXTS = {
  de: { title: 'Die App konnte nicht starten', found: 'Deine Daten sind noch auf diesem Gerät.', reload: 'Neu laden', backup: 'Backup sichern', log: 'Protokoll teilen', failed: 'Das Sichern hat nicht geklappt.', logFailed: 'Das Teilen hat nicht geklappt.',
    partial: 'Ein Teil davon ist gerade nicht lesbar und fehlt im Backup.', unread: 'Deine Daten sind gerade nicht lesbar. Schließ andere Fenster dieser App und lade neu.' },
  en: { title: 'The app could not start', found: 'Your data is still on this device.', reload: 'Reload', backup: 'Save backup', log: 'Share log', failed: 'Saving did not work.', logFailed: 'Sharing did not work.',
    partial: 'Part of it cannot be read right now and is missing from the backup.', unread: 'Your data cannot be read right now. Close other windows of this app and reload.' },
};
// Die Datenbank der App, nur gelesen. Jeder Bereich und notfalls jeder Eintrag für sich: Was sich nicht lesen lässt, hält den Rest nicht auf → { database, missing }
async function readDatabase(app) {
  const answer = r => new Promise((done, failed) => { r.onsuccess = () => done(r.result); r.onerror = e => { e.preventDefault(); e.stopPropagation(); failed(r.error); }; });
  // Gibt es sie nicht, darf auch keine leere entstehen. Abbrechen allein genügt nicht, WebKit lässt dabei eine ohne Inhalt zurück
  const names = await indexedDB.databases?.().catch(() => null); if (names && !names.some(({ name }) => name === app)) return { database: null, missing: false };
  const db = await new Promise((done, failed) => {
    let empty = false; const r = indexedDB.open(app); r.onupgradeneeded = () => { empty = true; r.transaction.abort(); };
    r.onsuccess = () => done(r.result); r.onerror = e => { e.preventDefault(); if (empty) done(null); else failed(r.error); };
  });
  if (!db) return { database: null, missing: false };
  let missing = false;
  const read = async (part, way, ...key) => answer(db.transaction(part).objectStore(part)[way](...key)), lost = () => { missing = true; };
  const all = async part => {
    if (!db.objectStoreNames.contains(part)) return {};
    const ids = await read(part, 'getAllKeys').catch(lost) ?? [], values = await read(part, 'getAll').catch(() => null), found = [];
    for (const [i, id] of ids.entries()) { const value = values ? values[i] : await read(part, 'get', id).catch(lost); if (value !== undefined) found.push([id, value]); }
    return Object.fromEntries(found);
  };
  const info = async key => db.objectStoreNames.contains('info') ? read('info', 'get', key).catch(lost) : undefined;
  try { return { database: { entries: await all('entries'), deleted: await all('deleted'), info: { format: await info('format'), outdated: await info('outdated') } }, missing }; } finally { db.close(); }
}

function createRescue({ app, version, list, wait = 2000, patience = 5000, hang = 15000 }) {
  const T = RESCUE_TEXTS[navigator.language.startsWith('en') ? 'en' : 'de'], errors = []; let ready = false, box = null, waiting = false, shown = '';
  const device = /iPhone|iPad/.exec(navigator.userAgent)?.[0] ?? (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1 ? 'iPad' : 'Browser');
  const own = () => { try { return Object.fromEntries(Object.keys(localStorage).filter(key => key.startsWith(`${app}.`)).map(key => [key, localStorage.getItem(key)]).filter(([, text]) => text !== null)); } catch { return null; } };   // null: gesperrt
  const fileOf = (name, content) => new File([JSON.stringify(content, null, 2)], name, { type: 'application/json' });
  // Kein await vor navigator.share, auch nicht beim Aufrufer
  const send = file => {
    if (navigator.canShare?.({ files: [file] })) return navigator.share({ files: [file] });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: file.name }); box.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); return null;
  };

  function show() {
    box = document.createElement('main'); box.lang = T === RESCUE_TEXTS.en ? 'en' : 'de'; box.dataset.rescue = '';
    box.style.cssText = 'position:fixed;inset:0;z-index:2147483647;overflow:auto;background:Canvas;color:CanvasText;color-scheme:light dark;font:17px/1.45 -apple-system,system-ui,sans-serif;text-align:center;padding:max(20vh,env(safe-area-inset-top)) 20px 20px';
    const add = (tag, text, css) => { const e = box.appendChild(Object.assign(document.createElement(tag), { textContent: text })); e.style.cssText = `display:block;max-width:22em;margin:12px auto;${css ?? ''}`; return e; };
    add('h1', T.title, 'font-size:22px;line-height:1.25'); const found = add('p', ''), note = add('p', ''); note.setAttribute('role', 'status');
    const button = (text, failed, run) => {
      const b = add('button', text, 'width:100%;min-height:44px;font:inherit;border:0;border-radius:12px;background:color-mix(in srgb,CanvasText 10%,Canvas);color:inherit'); b.type = 'button';
      b.onclick = () => { note.textContent = shown; const no = e => { if (e?.name !== 'AbortError') note.textContent = failed; }; try { run()?.catch(no); } catch (e) { no(e); } }; return b;
    };
    button(T.reload, '', () => location.reload()); let backup = null, log = null;
    const save = button(T.backup, T.failed, () => send(backup)), able = on => { save.disabled = !on; save.style.opacity = on ? 1 : .4; }; able(false);
    button(T.log, T.logFailed, () => { log = logFile(); return send(log); });
    const prepare = ({ database, missing }) => {
      const texts = own(), now = Date.now(), { file, any, partial } = rescueFile({ app, list, now, device, database, texts: texts ?? {}, missing: missing || !texts }), two = n => String(n).padStart(2, '0'), d = new Date(now);
      backup = any ? fileOf(`Backup ${app} ${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}.json`, file) : null;
      able(any); found.textContent = any ? T.found : ''; shown = note.textContent = !partial ? '' : any ? T.partial : T.unread;
    };
    const late = setTimeout(() => prepare({ database: null, missing: true }), patience);
    readDatabase(app).catch(() => ({ database: null, missing: true })).then(result => { clearTimeout(late); prepare(result); }).catch(() => { shown = note.textContent = T.unread; });
    // Ein offenes Fenster der App ließe sonst keinen Tipp durch, auch wenn es nicht zu sehen ist
    for (const open of document.querySelectorAll('dialog[open]')) open.close(); document.body?.style.setProperty('display', 'none', 'important'); document.documentElement.append(box);
  }
  // Was im Protokoll der App schon steht, kommt mit: Dort sind auch Fehler von früher, mit den Schritten davor
  const logFile = () => fileOf(`Protokoll ${app}.json`, { app, version, errors, journal: Object.entries(own() ?? {}).filter(([key]) => key.startsWith(journalKey(app))).map(([, text]) => journalEntry(text)).filter(Boolean).sort((a, b) => a.n - b.n) });

  const failed = event => {
    const { target } = event, script = target?.tagName === 'SCRIPT'; if (!script && (target !== window || isHarmless(event))) return;   // ein fehlendes Bild hält den Start nicht auf
    const error = event.type === 'error' ? event.error : event.reason; if (errors.length < 20) errors.push(script ? { type: 'Datei fehlt', where: [fileName(target.src)] } : { type: errorType(error), where: errorPlaces(error, { event }) });
    if (!waiting) { waiting = true; setTimeout(showLate, wait); }
  };
  const showLate = () => { if (!ready && !box) show(); }; setTimeout(() => { if (!ready && !errors.length) errors.push({ type: 'Start hängt', where: [] }); showLate(); }, hang);
  addEventListener('error', failed, true); addEventListener('unhandledrejection', failed);
  addEventListener('ad-ready', () => { ready = true; if (box) { box.remove(); box = null; document.body?.style.removeProperty('display'); dispatchEvent(new Event('resize')); } }, { once: true });   // gemessen hat die App bisher nichts, z. B. die Breite der Seitenleiste
}
return createRescue; })();
