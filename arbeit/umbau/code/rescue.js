// Notansicht: steht direkt in index.html, vor allem anderen, und braucht keine Bean. Sie liest nur und ändert nichts
// ready() meldet der Ablauf nach der ersten Ansicht. Ein Fehler davor zeigt die Notansicht, wenn die App 2 Sekunden später nicht läuft
function createRescue({ app, version, wait = 2000 }) {
  const T = navigator.language.startsWith('en')
    ? ['The app could not start', 'Your data is still on this device.', 'Reload', 'Save backup', 'Share log', 'Saving did not work.']
    : ['Die App konnte nicht starten', 'Deine Daten sind noch auf diesem Gerät.', 'Neu laden', 'Backup sichern', 'Protokoll teilen', 'Das Sichern hat nicht geklappt.'];
  let ready = false, waiting = false;
  const errors = [];
  const own = () => Object.fromEntries(Object.keys(localStorage).filter(k => k.startsWith(`${app}.`)).map(k => [k, localStorage.getItem(k)]));
  const entries = async () => {
    if (!(await indexedDB.databases()).some(d => d.name === app)) return {};         // nie eine leere Datenbank anlegen
    const get = r => new Promise((done, failed) => { r.onsuccess = () => done(r.result); r.onerror = () => failed(r.error); });
    const db = await get(indexedDB.open(app)), store = db.transaction('entries').objectStore('entries');
    const [keys, values] = await Promise.all([get(store.getAllKeys()), get(store.getAll())]);
    db.close();
    return Object.fromEntries(keys.map((k, i) => [k, values[i]]));
  };
  const send = async (name, content) => {
    const file = new File([JSON.stringify(content)], name, { type: 'application/json' });
    if (navigator.canShare?.({ files: [file] })) return navigator.share({ files: [file] });
    Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: name }).click();
  };
  const show = () => {
    const box = document.createElement('main'), add = (tag, text) => box.appendChild(Object.assign(document.createElement(tag), { textContent: text }));
    box.style.cssText = 'max-width:22em;margin:20vh auto 0;padding:0 20px;font:17px/1.45 -apple-system,sans-serif;text-align:center';
    add('h1', T[0]).style.fontSize = '22px'; 
    const line = add('p', '');                                                        // der Satz steht nur da, wenn wirklich Daten da sind
    entries().then(e => { if (Object.keys({ ...e, ...own() }).length) line.textContent = T[1]; }, () => {});
    const note = add('p', ''); note.setAttribute('role', 'status');
    const button = (text, run) => {
      const b = add('button', text); b.style.cssText = 'display:block;width:100%;min-height:44px;margin:12px 0;font:inherit';
      b.onclick = async () => { note.textContent = ''; try { await run(); } catch (e) { if (e?.name !== 'AbortError') note.textContent = T[5]; } };
    };
    button(T[2], () => location.reload());
    button(T[3], async () => send(`Backup ${app} ${new Date().toISOString().slice(0, 10)}.json`, { app, version, rescue: true, entries: await entries(), local: own() }));
    button(T[4], () => send(`Protokoll ${app}.json`, { app, version, errors }));
    document.body.replaceChildren(box);
  };
  const failed = e => {
    if (ready) return;
    const error = e.error ?? e.reason;                                               // nur Art und Stelle, nie der Meldungstext
    errors.push({ type: error?.name ?? 'Datei fehlt', where: String(error?.stack ?? e.target?.src ?? '').match(/[\w.-]+\.(?:js|html)(?::\d+:\d+)?/g)?.slice(0, 3) ?? [] });
    if (!waiting) { waiting = true; setTimeout(() => ready || show(), wait); }
  };
  addEventListener('error', failed, true); addEventListener('unhandledrejection', failed);
  return { ready: () => { ready = true; } };
}
