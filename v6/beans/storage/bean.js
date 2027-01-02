/* ---------- AD-Bean storage: Speicher (seit 5.11.0, APD-142/J-10, J-11, R-1.13, R-9.1) ---------- */

// Mit dem Gerät spricht nur der Anschluss storagePort (ports/storage/port.js). Die Datenbank benutzt nur der Ablauf (flow/data.js), hier bleibt alles im localStorage.
// Seit 5.11.0 (APD-142 Schritt 4 mit APD-148, Möglichkeit a, Wortlaut arbeit/APD-142 0040 Wortlaut backup und storage.md, freigegeben APD-142/J-11): Laden
// und Speichern der Daten der App im localStorage – bis Reiselogbuch 3.67.0 und zur Vorlage von 5.10.0 schrieb jede App load(), save(), db, lastSnap und die
// Anforderung des dauerhaften Speichers selbst. Vorbild die Web-Plattform (Web Storage, navigator.storage; Bestandsaufnahme B-19). Ein Exemplar je Seite
// (AD.storage): ui.js liest daraus Darstellung und Glas (APD-142/W-21), die AD-Bean backup sichert und lädt seine Daten.
//   - Laden: key, ohne key die früheren Schlüssel (formerKeys, in dieser Reihenfolge); unlesbar = leer; dann normalize der App. Beim Laden wird nichts
//     geschrieben – unter key steht es mit dem ersten save().
//   - data ist immer dasselbe Objekt (APD-142/W-22): die App hält es als const db = store.data; replace(data) tauscht den Inhalt darin aus.
//   - Mit sync (createSync) merkt sich die Bean den Stand beim Laden; save() stempelt jede Änderung (sync.stamp), replace(data) übernimmt einen Stand
//     ohne neue Zeitstempel – übernommene Änderungen behalten Zeitpunkt und Gerät von drüben (APD-142/W-23). Ohne sync speichert save() ohne Stempel.
//   - Beim Anlegen fordert die Bean einmal den dauerhaften Speicher an (navigator.storage.persist(), nicht, wenn er schon gewährt ist); das Ergebnis
//     steht in persisted und im Satz zum Speicher (noteItem(), 15.4).
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createStorage({ key, formerKeys, normalize, sync, title }) – key Pflicht; formerKeys []; normalize d => d; sync null; title 'die App' (Name im Satz,
//     mit Artikel) – ein Exemplar je Seite, danach AD.storage (das erste, das die Seite anlegt)
//   s.data · s.persisted (nur lesen) · s.save() → true, scheitert es: Hinweis ‚Nicht gespeichert‘ (bis 5.27.0 ‚Speichern fehlgeschlagen‘), → false · s.replace(data) (gespeichert, → wie save())
//   s.noteItem() → { note } – der Satz zum Speicher fürs Mehr-Menü
// Kein eigenes CSS.
// deviceStores (nur innen, füllt der Ablauf): Unter diesen Schlüsseln liegen nur Darstellung, Glas und das letzte Backup, die Daten der App sind in der Datenbank. Ist der Text unlesbar, kommt
// er wie sonst beiseite, aber ohne Hinweis: Der Rat, das letzte Backup zu laden, wäre falsch, verloren ist nur die Darstellung
const deviceStores = new Set();
function createStorage({ key, formerKeys = [], normalize = d => d, sync = null, title = 'die App' } = {}) {
  const data = {}, deviceOnly = deviceStores.has(key);
  let snap = null, persisted = false, failed = null, said = '';   // failed: der letzte Hinweis ‚Nicht gespeichert‘, said: sein Text
  let unreadable = null;   // Speicher war beim Start nicht lesbar – wird vor dem ersten Speichern beiseitegelegt (0072)
  let written = null;      // was dieses Fenster zuletzt gelesen bzw. geschrieben hat (seit 5.25.0, APD-196)
  let late = false;        // der Text wurde unlesbar, während die App offen ist, und liegt beiseite – gesagt wird es, sobald wirklich gespeichert ist (Schritt 2.3)
  let foreign = null;      // Stand eines anderen Fensters derselben App, der hier noch nicht geladen ist
  if (!key) console.error('storage: key fehlt');
  // normalize der App; settings ist immer ein Objekt (Darstellung, Glas, letztes Backup)
  const prepare = d => {
    const n = normalize(d && typeof d === 'object' && !Array.isArray(d) ? d : {}) || d;
    if (!n.settings || typeof n.settings !== 'object') n.settings = {};
    return n;
  };
  const fill = d => { for (const k of Object.keys(data)) delete data[k]; Object.assign(data, d); };
  // Was lesbar ist, bleibt sichtbar: Scheitert normalize an einzelnen Einträgen der Liste, starten die übrigen; sonst leer (0072)
  const rescue = text => {
    const list = sync?.config?.list, read = () => JSON.parse(text);
    const fits = d => { try { return prepare(d); } catch (e) { return null; } };
    try {
      const n = Array.isArray(read()?.[list]) ? read()[list].length : 0;
      const good = Array.from({ length: n }, (_, i) => i).filter(i => fits({ [list]: [read()[list][i]] }));
      if (good.length) return fits({ ...read(), [list]: good.map(i => read()[list][i]) }) || prepare({ [list]: good.map(i => read()[list][i]) });
    } catch (e) { /* kein lesbares JSON */ }
    return prepare({});
  };
  // Unlesbares nie überschreiben: Es kommt vorher unter `${key}.unreadable`, eine frühere Kopie mit anderem Text bleibt stehen. Passt die Kopie nicht mehr in den
  // Speicher, wird nicht gespeichert und es bleibt beim Alten – mit dem Hinweis wie bei vollem Speicher.
  const setAside = text => { const copy = `${key}.unreadable`, earlier = storagePort.readNow(copy); if (earlier !== text) storagePort.writeNow(earlier === null ? copy : `${copy}.${Date.now()}`, text); };
  let raw = null;
  try {
    raw = written = storagePort.readNow(key);
    for (const k of formerKeys) { if (raw !== null) break; raw = storagePort.readNow(k); }
    fill(prepare(raw ? JSON.parse(raw) : {}));
  } catch (e) { unreadable = raw; fill(rescue(raw)); }
  // seit 5.25.0 (APD-198): sagen, dass etwas fehlt – nach dem Aufbau der Seite, damit das Hinweisfenster über der App steht
  if (unreadable && !deviceOnly) { const tell = () => setTimeout(() => presentation.present('alert', { title: 'Daten nicht lesbar',
    message: 'Ein Teil der gespeicherten Daten konnte nicht gelesen werden. Eine Kopie bleibt auf diesem Gerät erhalten. Bitte dein letztes Backup laden.' }), 0);
    if (document.readyState === 'complete') tell(); else addEventListener('load', tell, { once: true }); }
  if (sync) snap = sync.snapshot(data);
  // Schreibt content unter key → true. Scheitert es: Hinweis ‚Nicht gespeichert‘ → false, mit quiet ohne Hinweis. backup: content kommt aus ‚Backup laden‘
  const write = (content, overwrite, backup = false, quiet = false) => {
    const known = foreign;
    try {
      if (unreadable) { setAside(unreadable); unreadable = null; }
      // Seit 5.25.0 (APD-196): Hat inzwischen ein anderes Fenster derselben App gespeichert, wird sein Stand dazugeführt (sync.merge, je Feld das Neuere) statt
      // überschrieben. Die Daten in diesem Fenster bleiben dieselben Objekte, offene Fenster der App halten sie fest; der gemeinsame Stand erscheint beim nächsten Start.
      // Ist der Text dort inzwischen unlesbar, gilt der Stand hier, und der Text kommt vorher beiseite. Das gilt auch ohne sync und beim Ersetzen (Schritt 2.3).
      const now = storagePort.readNow(key);
      if (overwrite) foreign = null;
      if (now && now !== written) {
        let theirs = null; try { theirs = prepare(JSON.parse(now)); } catch (e) { setAside(now); written = now; late = !deviceOnly; }
        if (sync && theirs && !overwrite) foreign = theirs;
      }
      const text = JSON.stringify(foreign ? sync.merge(content, foreign).data : content);
      storagePort.writeNow(key, text);
      written = text;
      if (late) { late = false; presentation.present('alert', { title: 'Daten nicht lesbar',
        message: 'Der gespeicherte Text konnte nicht gelesen werden. Dein Stand in diesem Fenster ist gespeichert, eine Kopie des alten Texts bleibt auf diesem Gerät.' }); }
      return true;
    } catch (e) {
      if (quiet) return false;
      if (overwrite) foreign = known;   // nicht ersetzt, also gehört der Stand des anderen Fensters beim nächsten Speichern weiter dazu
      const message = backup && e.name === 'QuotaExceededError' ? 'Das Backup passt nicht in den Speicher. Deine bisherigen Daten sind unverändert.' : ERROR_TEXTS.QuotaExceededError;
      // derselbe Hinweis kommt einmal: jedes weitere Speichern, solange er offen ist oder hinter einem anderen wartet, stellt keinen zweiten an (seit 5.18.0, APD-136/Y-12)
      if (said !== message) { failed = null; said = message; }
      if (!failed?.open && !failed?.queued) failed = presentation.present('alert', { title: 'Nicht gespeichert', message });
      return false;
    }
  };
  const bean = {
    get key() { return key; }, get formerKeys() { return [...formerKeys]; }, get normalize() { return normalize; }, get sync() { return sync; },
    get title() { return title; },
    get data() { return data; },
    get persisted() { return persisted; },
    // overwrite (nur innen): ‚Backup laden‘ mit ‚Ersetzen‘ hat den Stand gewählt, dann zählt kein anderer
    // quiet (nur innen): Im Ablauf merkt sich ‚Backup erstellen‘ hier nur den Zeitpunkt (flow/backup.js). ‚Bitte ein Backup erstellen‘ wäre gleich danach falsch
    save({ overwrite = false, quiet = false } = {}) {
      if (sync) snap = sync.stamp(data, snap);
      return write(data, overwrite, false, quiet);
    },
    // amend (nur innen, für ‚Backup laden‘): d => { … } ändert den neuen Stand noch, bevor er gilt. Damit gilt ganz oder gar nicht (seit Schritt 2.3): Zuerst wird der neue Stand
    // als Kopie gespeichert. Scheitert das, kommt der Hinweis wie bei save(), und data, seine Objekte und der Speicher bleiben, wie sie waren
    replace(next, { overwrite = true, amend = null } = {}) {
      if (amend) {
        const trial = prepare(JSON.parse(JSON.stringify(next)));
        amend(trial);
        if (sync) sync.stamp(trial, sync.snapshot(trial));
        if (!write(trial, overwrite, true)) return false;
      }
      fill(prepare(next === data ? { ...data } : next));
      if (sync) snap = sync.snapshot(data);   // ohne neue Zeitstempel
      if (!amend) return bean.save({ overwrite });
      amend(data);
      if (sync) snap = sync.stamp(data, sync.snapshot(data));   // gleicht data der gespeicherten Kopie an
      return true;
    },
    noteItem() {
      return { note: persisted ? `Die Daten bleiben in Safari gespeichert, solange ${title} auf dem Home-Bildschirm nicht entfernt wird.`
        : 'Safari kann die Daten bei Speichermangel löschen – bitte regelmäßig ein Backup erstellen.' };
    },
  };
  // Dauerhaften Speicher anfordern (einmalig, ohne Rückfrage), damit Safari die Daten nicht von selbst löscht
  storagePort.persist().then(p => { persisted = p; }).catch(() => {});
  document.documentElement.dataset.adBean = 'storage';
  storage ||= bean;   // das erste Exemplar der Seite ist AD.storage – ein weiteres (z. B. im Bean-Katalog) bekommt die AD-Bean backup über ihre Eigenschaft storage
  return bean;
}

