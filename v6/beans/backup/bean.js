/* ---------- AD-Bean backup: Backup erstellen und Backup laden (seit 5.11.0, APD-142/J-10, J-11, APD-148, R-9.1, R-9.2, R-1.13) ---------- */

// Seit 5.11.0 (APD-142 Schritt 4 mit APD-148, Wortlaut freigegeben APD-142/J-11): der ganze Ablauf von 15.19 – bis Reiselogbuch 3.67.0 und zur Vorlage von
// 5.10.0 schrieb jede App ihn selbst mit den Bausteinen backupFileOf, backupTileHtml, backupMenuEntries, readBackup und glassFromBackup. Kein direktes
// Vorbild bei Apple, nach der Aufgabe benannt (Bestandsaufnahme B-84); Teilen-Menü und Dateien-App wie HIG ‚Activity views‘ und ‚File management‘.
// Die Daten kommen aus der AD-Bean storage, das Zusammenführen aus createSync (15.18). Abfrage, Ergebnis und Bericht dazu stehen in report.js.
//   - Kachel und Mehr-Menü (R-9.1): tileHtml() setzt die App in den Fuß der Seitenleiste bzw. Startliste – die Kachel steht nur, solange heute auf diesem
//     Gerät noch kein Backup erstellt wurde und die Liste list nicht leer ist; ihre Schaltfläche (#hintBackup) bindet die Bean selbst (APD-142/W-27).
//     menuItems(anchor): ‚Backup erstellen‘ (darunter ‚Letztes Backup …‘, bei leerer Liste gesperrt) und ‚Backup laden‘.
//   - create(anchor, { inBox }): Teilen-Menü (shareFiles); ‚Letztes Backup‘ (settings.lastBackup, je Gerät) zählt nur, wenn das Teilen abgeschlossen
//     wurde – dann speichert die Bean und meldet change (die App baut die Liste neu); ohne inBox danach das Fenster ‚Backup‘. anchor bleibt bis dahin blau;
//     ist anchor danach weg (die Kachel), geht der Fokus auf focus. → Text des Ergebnisses (für inBox).
//   - remind(box): Erinnerung nach einer Ausgabe im Kasten box (AD-Bean notice, Designrichtlinie 10) mit ‚Backup erstellen‘ (#backupNow); danach steht dort
//     das Ergebnis statt der Erinnerung.
//   - open(anchor): eigene Dateiauswahl (APD-142/W-25) → readBackup → normalize der AD-Bean storage → Abfrage (sync.ask) → Abgleichen (sync.merge) oder Ersetzen
//     → storage.replace (ohne neue Zeitstempel, Werte je Gerät bleiben, APD-142/W-28: lastBackup, Glas aus der Datei nur, wenn hier noch nicht gewählt, perDevice), scheitert das,
//     endet es hier, der alte Stand bleibt in App und Speicher
//     → Darstellung, das offene Fenster dlg zu → load ({ choice }) → Ergebnis (sync.showResult). anchor bleibt blau bis zum Ende, bei Abbrechen wird er
//     frei; unlesbare Datei: Fenster ‚Backup laden‘ mit ⚠️ und dem Grund; einzelne falsche Angaben: vor der Abfrage ‚Ohne sie weiter‘ (problems.js, seit Schritt 2.3).
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createBackup({ app, storage, sync, list, perDevice, focus }) – app, sync, list Pflicht; storage AD.storage; perDevice []; focus '#sideMore'
//   b.last · b.today (nur lesen) · b.create(anchor, { inBox }) · b.open(anchor) · b.menuItems(anchor) · b.tileHtml() · b.remind(box)
//   b.on('change' | 'load', fn) → abmelden; load meldet { choice: 'merge' | 'replace' }
// Kein eigenes CSS (die Kachel .bhint im Fuß .side-foot wie bisher).
function createBackup({ app, storage = null, sync, list, perDevice = [], focus = '#sideMore' } = {}) {
  const hoerer = { change: new Set(), load: new Set() };
  const melde = (name, info) => hoerer[name].forEach(fn => { try { fn(info); } catch (e) { console.error(e); } });
  const store = () => storage || pageStorage();
  const data = () => store()?.data || {};
  const last = () => data().settings?.lastBackup || 0;
  const empty = () => !(data()[list] || []).length;
  // seit 5.20.0 (APD-136 Paket 4) hier innen: ‚Letztes Backup erstellt am …‘ (je Gerät) und ob heute schon eins erstellt wurde (sonst steht die Kachel da)
  const lastText = () => last() ? `Letztes Backup erstellt am ${dateformatter.string(last(), 'dateTime')}` : 'Noch kein Backup erstellt.';
  const today = () => Boolean(last()) && new Date(last()).toDateString() === new Date().toDateString();
  const element = a => typeof a === 'string' ? document.querySelector(a) : a instanceof Element ? a : null;
  // Dateiauswahl der Bean (bis 5.10.0 <input id="importFile"> der App)
  const input = document.createElement('input');
  Object.assign(input, { type: 'file', accept: 'application/json,.json', hidden: true });
  input.dataset.adBean = 'backup';
  (document.body || document.documentElement).append(input);
  // Schaltfläche, von der ‚Backup laden‘ kommt – bleibt bis zum Ende blau: seit 5.14.0 (APD-149/J-10) eine laufende Aktion auf dem Stapel der Seite (AD-Bean
  // presentation, Art activity), die mit loadEnd endet (abgebrochen, keine Wahl, fertig); bis 5.13.0 hold/release hier
  let loadAnchor = null, loadDone = null, loading = false;
  const loadEnd = () => { const f = loadDone; loadDone = null; f?.(); };
  input.addEventListener('cancel', loadEnd);
  input.onchange = async () => {
    const file = input.files[0], anchor = loadAnchor, fromSheet = dlg.open;
    input.value = '';
    if (!file) return loadEnd();
    try {
      const s = store(); loading = Boolean(s.prepare);   // im Ablauf kann man dabei weiterarbeiten, aber nicht noch einmal laden
      const { data: d, problems, savedAt, savedOn } = await readBackup(file, list, { ...sync.config, now: Math.max(Date.now(), sync.latest(s.data)) });
      // Falsche Angaben zuerst (Zentralkern-Architektur 11.5, seit Schritt 2.3): ohne sie weiter oder abbrechen, dann ist nichts geschehen
      if (problems.length && !await presentation.present('popover', { message: leaveOut(d, problems, sync.config, s.data),
        buttons: [{ label: 'Ohne sie weiter', cls: 'primary', value: true }, { label: 'Abbrechen', value: false }] }, { sourceItem: element(anchor) }).result) return loadEnd();
      // Im Ablauf kann das Anheben länger dauern und sich abbrechen lassen (flow/backup.js). Dann ist nichts geschehen
      const incoming = s.prepare ? await s.prepare(d, { sourceItem: anchor }) : s.normalize(d) || d; if (!incoming) return loadEnd();
      // Abfrage (R-9.2): Zeitpunkt und Gerät des Backups, neuer oder älter – Abgleichen · Ersetzen · Abbrechen
      const choice = await sync.ask(element(anchor), s.data, incoming, savedAt, savedOn);
      if (!choice) return loadEnd();
      // Werte je Gerät (APD-142/W-28): das letzte Backup und perDevice bleiben die dieses Geräts; Glas (seit 4.54.0, APD-120) aus der Datei nur, wenn hier noch
      // nicht gewählt (Neuinstallation)
      const vorher = s.data.settings || {}, lastBackup = vorher.lastBackup, glas = vorher.glas, eigene = perDevice.map(k => [k, vorher[k]]);
      let stats = null, next = incoming;
      if (choice === 'merge') ({ data: next, stats } = sync.merge(s.data, incoming));
      // übernommene Änderungen behalten Zeitpunkt und Gerät von drüben. Reicht der Speicher nicht, sagt es storage, und hier bleibt alles, wie es war (Schritt 2.3)
      const amend = ({ settings }) => {
        for (const [k, v] of [['lastBackup', lastBackup], ...eigene]) if (v === undefined) delete settings[k]; else settings[k] = v;
        if (typeof glas === 'boolean') settings.glas = glas; else if (typeof settings.glas !== 'boolean') delete settings.glas;
      };
      // Im Ablauf schreibt replace in die Datenbank und antwortet später (flow/backup.js), sonst sofort
      let done = s.replace(next, { overwrite: choice !== 'merge', amend, sourceItem: anchor }); if (typeof done?.then === 'function') done = await done;
      if (!done) return loadEnd();
      appearance.refresh();
      if (fromSheet && dlg.open) dlg.close();   // im Ablauf kann inzwischen ein anderes aufgegangen sein, das bleibt offen
      // die App baut ihre Ansicht neu: Abgleichen bleibt in der aktuellen Ansicht, Ersetzen beginnt wie beim Start (APD-142/W-26)
      melde('load', { choice });
      // R-9.4: Ergebnis mit Tabelle der Änderungen auf diesem Gerät (breites Fenster)
      if (stats) await sync.showResult(stats, savedAt, savedOn);
      loadEnd();
    } catch (e) {
      // userText: Der Ablauf weiß genauer, was zu tun ist (flow/backup.js)
      await presentation.present('alert', { title: 'Backup laden', message: '⚠️ ' + (e.userText ?? errorText(e) ?? 'Die Datei konnte nicht gelesen werden. ' + esc(e.message)) }).result;
      loadEnd();
    } finally { loading = false; }
  };
  const bean = {
    get last() { return last(); },
    get today() { return today(); },
    async create(anchor, { inBox = false } = {}) {
      const file = backupFileOf(app, store()?.contents?.() ?? data());   // contents: im Ablauf ist die Datei mehr als data
      const sharing = shareFiles([file]);   // direkt aus dem Antippen heraus, sonst blockiert Safari das Teilen-Menü
      const run = async () => {
        const result = await sharing;
        if (result === 'shared' || result === 'downloaded') {
          const s = store();
          if (s) { s.data.settings.lastBackup = Date.now(); s.save(); }
          melde('change');
        }
        const text = shareResultText(result, file.name);
        if (!inBox) await presentation.present('alert', { title: 'Backup', message: text }).result;
        return text;
      };
      // seit 5.14.0 (APD-149/J-10): anchor bleibt blau als laufende Aktion auf dem Stapel (Art activity) bis zum Ende, auch über dem Fenster ‚Backup‘
      // (bis 5.13.0 hold/release hier); läuft schon eine Aktion (H-8), läuft das Backup ohne Tönung
      const h = presentation.present('activity', run, { sourceItem: anchor || null });
      const text = await (h ? h.result : run());
      // RLB-105: nach dem Backup ist die Kachel weg – der Fokus geht auf focus (‚Mehr‘) statt ins Leere
      if (anchor && !element(anchor)?.isConnected) document.querySelector(focus)?.focus({ preventScroll: true });
      return text;
    },
    open(anchor = focus) {
      loadEnd();   // eine vorige Auswahl ohne ‚cancel‘ (älteres Safari) endet hier
      loadAnchor = anchor;
      const fertig = new Promise(r => { loadDone = r; });
      presentation.present('activity', () => fertig, { sourceItem: anchor || null });
      input.click();   // direkt aus dem Antippen heraus (Safari)
    },
    menuItems(anchor = focus) {
      return [{ icon: 'save', label: 'Backup erstellen', sub: lastText(), disabled: empty(), act: () => bean.create(anchor) },
        { icon: 'folder-open', label: 'Backup laden', disabled: loading, act: () => bean.open(anchor) }];
    },
    // Fuß der Seitenleiste bzw. Startliste. Seit 4.34.0 (R-9.1, APD-74): die gelbe Backup-Kachel steht nur, solange heute auf diesem
    // Gerät noch kein Backup erstellt wurde und es etwas zu sichern gibt (leer = keine Einträge); danach verschwindet sie (wie die
    // Hinweise in den Einstellungen) – ‚Backup erstellen‘ und ‚Letztes Backup …‘ bleiben im Mehr-Menü. Um 0:00 kommt sie wieder
    // (onDayChange). Seit 4.15.0 (R-1.5): darunter grau die Zeile ‚Offline – …‘, solange die App offline arbeitet – seit 4.34.0 auch
    // ohne Kachel; die App setzt den Fuß deshalb immer, auch bei leerer Liste.
    tileHtml() {
      return `<div class="side-foot">${empty() || today() ? '' : `<div class="bhint"><div>${lastText()}</div>
      <button type="button" id="hintBackup">${ic('save')}Backup erstellen</button></div>`}${pathmonitor.lineHtml()}</div>`;
    },
    remind(box) {
      const n = createNotice(box, { message: '<strong>💾 Denk daran, auch ein Backup zu erstellen.</strong>', detail: lastText(),
        buttons: [{ id: 'backupNow', label: 'Backup erstellen', icon: 'save', primary: true }] });
      n.on('action', async () => {
        const text = await bean.create(undefined, { inBox: true });
        if (text && box.isConnected) { n.detail = ''; n.buttons = []; n.message = text; }
      });
    },
    on(name, fn) { const h = hoerer[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
  // Die Schaltfläche der Kachel (#hintBackup, aus tileHtml) – ein Hörer am Dokument (APD-142/W-27)
  document.addEventListener('click', e => { if (e.target.closest?.('#hintBackup')) bean.create('#hintBackup'); });
  return bean;
}

// Die Datei des Backups schreiben und lesen – nur innen für createBackup und für die Prüfungen (schnittstelle.json, Teil pruefungen)
// Backup-Datei: ‚Ω Backup <App> JJJJ.MM.TT hh.mm.json‘, mit Zeitpunkt und Gerät (für den Abgleich, R-9.2).
function backupFileOf(app, data) {
  return { name: `Ω Backup ${app} ${dateformatter.string(Date.now(), 'fileTime')}.json`, type: 'json',
    content: JSON.stringify({ ...data, savedAt: Date.now(), savedOn: deviceName() }, null, 2) };
}
// Backup-Datei lesen und ganz prüfen (base/checkdata.js); Ergebnis { data, problems, savedAt, savedOn } – Fehler mit verständlichem Grund.
// options: sub, subAt, maxFields und recentlyDeleted wie bei createSync, now: bis wann ein Zeitpunkt nicht aus der Zukunft ist
async function readBackup(file, list, { now = Date.now(), ...options } = {}) {
  let text;
  try { text = await filesPort.read(file); } catch (e) { throw portError('NotReadableError', e.message); }
  const { error, data, problems } = checkData(text, { ...options, list, now: Math.max(now, file.lastModified || 0) });
  if (error === 'size') throw new Error('Sie ist zu groß für diese App.');
  if (error === 'content') throw new Error('Die Datei ist kein Backup (kein lesbarer Inhalt).');
  // Ist kein einziger Eintrag lesbar, gehört sie auch nicht zu dieser App: ‚Ersetzen‘ leerte sonst alles
  if (error || data[list].length && !data[list].some(e => e && typeof e === 'object')) throw new Error('Die Datei ist kein Backup dieser App.');
  const savedAt = problems.some(p => p.path[0] === 'savedAt') ? file.lastModified : data.savedAt || file.lastModified, savedOn = data.savedOn;
  delete data.savedAt; delete data.savedOn;
  return { data, problems, savedAt, savedOn };
}
// Für den Ablauf: wer den Abgleichbericht zeigt, siehe report.js
function connectReport(viewer) { reportViewer = viewer; }
