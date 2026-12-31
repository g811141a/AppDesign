/* ---------- Abgleich zwischen Geräten (R-9.2 bis R-9.4, seit 4.10.0) ---------- */

// Zeitpunkt als ‚12.10.2026 um 13:55‘.
const whenText = ms => dateformatter.string(ms, 'dateTime');

// Wer den Abgleichbericht zeigt: Die Bean quicklook meldet sich hier an, denn ein Anschluss ruft keine Bean (Zentralkern-Architektur 4.1).
// reportViewer(item) → { preview() }; item: Funktion → { title, name, html, css }, der Bericht, den der Anschluss liefert
let reportViewer = null;

// Gemeinsamer Baustein für den Abgleich zwischen iPad und iPhone über ein Backup. Die App beschreibt ihre Daten:
//   const sync = createSync({ list: 'trips', sub: 'days', subAt: 'dayAt', maxFields: ['outputCounter'],
//                             nouns: ['Reiselogbuch', 'Reiselogbücher', 'Reiselogbüchern'] });
// list = Liste der Einträge (je Eintrag eine id und ein title), sub = Unterdaten je Schlüssel (z. B. Tage), subAt = Feld für deren
// Zeitpunkte (seit 4.66.0 mit Standardwert `${sub}At`, APD-136 b2 – ohne Angabe landeten sie unter ‚undefined‘), maxFields = Felder ohne Zeitpunkt, beim Abgleich gilt der größere Wert (z. B. Dateinummer).
// Jede Änderung bekommt je Feld Zeitpunkt und Gerät (metaAt = { Feld: Zeitpunkt }, subAt = { Schlüssel: { Feld: Zeitpunkt } },
// changedAt/changedOn für ‚geändert am … · Gerät‘). Gelöschte Einträge stehen in data.deleted ({ id, at, on }).
// R-9.3: je Feld gilt die neuere Änderung; gleich alt: das Vorhandene hier bleibt, Fehlendes kommt dazu.
// R-9.3: ein gelöschter Eintrag bleibt gelöscht, solange er danach nicht mehr geändert wurde – mit Hinweisen.
// Seit 4.11.0: labels – Namen der Felder für die Tabelle der Änderungen ({ title: 'Titel', … }); Unterdaten mit einem
// ISO-Datum als Schlüssel erscheinen als ‚Mo 12.10.2026‘, sonst über subLabel(key).
// Seit 4.12.1: values – je Feld, wie ein Wert im Abgleichbericht angezeigt wird ({ transport: v => … }), damit dort dasselbe
// steht wie in der App (R-10.1) und nicht der gespeicherte Wert (z. B. Kürzel).
// Seit 4.68.0 (RLB-125): protect – sagt, welche Einträge gesperrt sind (z. B. e => e.locked). Ein gesperrter Eintrag wird beim Abgleich
// nie gelöscht, auch nicht, wenn das andere Gerät ihn gelöscht hat, ohne die Sperre zu kennen (15.18 Fall 23, R-9.3): auf dem Gerät, das
// gelöscht hat, kommt er gesperrt zurück (restored), auf dem Gerät mit der Sperre bleibt er (keptProtected); sein Eintrag in deleted entfällt.
// Seit 4.71.0 (RLB-126, R-7.10): recentlyDeleted – Name des Felds mit ‚Zuletzt gelöscht‘ (AD-Bean recentlydeleted, z. B. 'recentlyDeleted'). Beim Abgleich
// gilt je Eintrag der jüngere Löschzeitpunkt beider Geräte; er bleibt in ‚Zuletzt gelöscht‘, solange er nach dem Abgleich nicht in der Liste steht
// (wiederhergestellt, danach geändert oder gesperrt), sein Eintrag in deleted besteht und nicht endgültig gelöscht ist (purged – gleich alt: purged gilt).
// Seit 5.0.0 (APD-152, R-7.10, 15.24): snapshot merkt sich mit recentlyDeleted auch die Einträge in ‚Zuletzt gelöscht‘ (deleted: true). Kommt einer von
// dort in die Liste zurück, vergleicht stamp ihn mit seinem Stand beim Löschen: Felder und Unterdaten behalten ihre Zeitpunkte, nur changedAt/changedOn
// sind neu (damit das Wiederherstellen die Löschung auf dem anderen Gerät schlägt); was danach geändert wird, bekommt wie sonst einen neuen Zeitpunkt.
// Löschen schreibt deleted; endgültig löschen und das Ende der Frist schreiben keinen neuen Eintrag. Hinweis keptDeleted (15.18 Fall 2): liegt der
// Eintrag hier noch in ‚Zuletzt gelöscht‘, heißt es ‚Zurückholen in ‚Zuletzt gelöscht‘ → ‚Wiederherstellen‘ (noch N Tage)‘ (Frist aus der AD-Bean
// recentlydeleted desselben Felds, sonst 30 Tage), sonst wie bisher ‚Zurückholen nur mit ‚Backup laden‘ → ‚Ersetzen‘‘.
function createSync({ list, sub, subAt = `${sub}At`, maxFields = [], nouns = ['Eintrag', 'Einträge', 'Einträgen'], labels = {}, values = {}, subLabel = null, protect = null, recentlyDeleted = null, app = document.title }) {
  const STAMPS = [sub, subAt, 'metaAt', 'changedAt', 'changedOn', ...maxFields];
  const metaKeys = e => Object.keys(e).filter(k => !STAMPS.includes(k));
  const metaObj = e => Object.fromEntries(metaKeys(e).map(k => [k, e[k]]));
  // Leere Felder ('' · false · null · []) gelten als nicht vorhanden: ein Fenster, das beim Sichern alle Felder schreibt,
  // überschreibt so beim Abgleich nichts mit ‚leer‘. Wird ein Feld geleert, zählt das als Änderung (es verschwindet).
  const filled = v => !(v === undefined || v === null || v === '' || v === false || (Array.isArray(v) && !v.length));
  const fieldsOf = o => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => filled(v)).map(([k, v]) => [k, JSON.stringify(v)]));
  // Ältere Daten mit nur einem Zeitpunkt je Eintrag bzw. Unterdatum: der gilt für alle Felder.
  const metaTime = (e, k) => typeof e.metaAt === 'number' ? e.metaAt : e.metaAt?.[k] || 0;
  const subTime = (e, key, k) => { const a = e[subAt]?.[key]; return typeof a === 'number' ? a : a?.[k] || 0; };
  const fieldState = e => ({ meta: fieldsOf(metaObj(e)), subs: Object.fromEntries(Object.entries(e[sub] || {}).map(([key, d]) => [key, fieldsOf(d)])) });
  // Seit 5.0.0 (APD-152): mit recentlyDeleted auch die Einträge in ‚Zuletzt gelöscht‘, mit ihrem Stand beim Löschen (deleted: true)
  const snapshot = data => {
    const states = new Map();
    if (recentlyDeleted) for (const x of data[recentlyDeleted] || []) if (x?.id && x.item && typeof x.item === 'object') states.set(x.id, { ...fieldState(x.item), deleted: true });
    for (const e of data[list]) states.set(e.id, fieldState(e));
    return states;
  };
  // Vergleicht mit dem zuletzt gespeicherten Stand und stempelt jedes geänderte Feld; gibt den neuen Stand zurück.
  function stamp(data, before, now = Date.now(), on = deviceName()) {
    data.deleted ||= [];
    const next = snapshot(data);
    for (const e of data[list]) {
      const b = before.get(e.id), a = next.get(e.id);
      e[subAt] ||= {};
      if (typeof e.metaAt !== 'object' || !e.metaAt) e.metaAt = {};
      // APD-152: kommt aus ‚Zuletzt gelöscht‘ zurück – die Zeitpunkte der Felder bleiben, nur changedAt/changedOn sind neu
      let changed = !!b?.deleted;
      for (const k of new Set([...Object.keys(b?.meta || {}), ...Object.keys(a.meta)])) {
        if (!b || b.meta[k] !== a.meta[k]) { e.metaAt[k] = now; changed = true; }
      }
      for (const key of new Set([...Object.keys(b?.subs || {}), ...Object.keys(a.subs)])) {
        const bs = b?.subs[key] || {}, as = a.subs[key] || {};
        for (const k of new Set([...Object.keys(bs), ...Object.keys(as)])) {
          if (bs[k] !== as[k]) { if (typeof e[subAt][key] !== 'object' || !e[subAt][key]) e[subAt][key] = {}; e[subAt][key][k] = now; changed = true; }
        }
      }
      if (changed) { e.changedAt = now; e.changedOn = on; }
    }
    // gelöscht: vorher in der Liste, jetzt nicht mehr (auch nach ‚Zuletzt gelöscht‘ verschoben); endgültig löschen und Ablauf der Frist schreiben nichts
    for (const [id, b] of before) if (!b.deleted && (!next.has(id) || next.get(id).deleted)) data.deleted = [...data.deleted.filter(x => x.id !== id), { id, at: now, on }];
    return next;
  }
  // Letzte Änderung eines Datenbestands (geändert oder gelöscht).
  const latest = data => Math.max(0, ...data[list].map(e => e.changedAt || 0), ...(data.deleted || []).map(x => x.at || 0));
  // Seit 4.11.0 mit Feldlisten: taken – aus dem Backup übernommen (geleert: cleared), kept – hier neuer, das Backup ist älter.
  const same = (a, b) => (filled(a) ? JSON.stringify(a) : '') === (filled(b) ? JSON.stringify(b) : '');
  // stamped (0069, D-3): auch Felder, die nur noch einen Zeitpunkt haben – auf beiden Geräten geleert. Fiele er weg, brächte ein älteres Backup den alten Wert zurück (R-9.3)
  const stampedOf = at => at && typeof at === 'object' ? Object.keys(at) : [];
  function mergeFields(l, r, timeL, timeR, stamped = []) {
    const out = {}, at = {}, taken = [], cleared = [], kept = [];
    for (const k of new Set([...Object.keys(l || {}), ...Object.keys(r || {}), ...stamped])) {
      const la = timeL(k), ra = timeR(k);
      const useR = ra > la || (ra === la && !filled(l?.[k]) && filled(r?.[k]));
      const v = useR ? r?.[k] : l?.[k];
      if (v !== undefined) out[k] = structuredClone(v);
      if (Math.max(la, ra)) at[k] = useR ? ra : la;
      if (same(l?.[k], r?.[k])) continue;
      if (useR) (filled(r?.[k]) ? taken : cleared).push({ k, v: r?.[k], old: l?.[k], at: ra, cleared: !filled(r?.[k]) });
      else kept.push({ k, v: l?.[k], old: r?.[k], at: la, cleared: !filled(l?.[k]) });
    }
    return { out, at, taken, cleared, kept, fromR: taken.length + cleared.length > 0 };
  }
  // Abgleichen: Ergebnis { data, stats } – stats: updated [{ title, subs, rows }] (rows: [{ key (null = Kopfdaten), fields:
  // [{ k, v, at, cleared }], at, on }]), added [{ title, subs, at, on }], removed [{ title, at, on }], keptDeleted [{ id, title, at,
  // on, left }] (left seit 5.0.0, APD-152: Tage in ‚Zuletzt gelöscht‘, nur mit recentlyDeleted), keptChanged [{ title, on }], newer [{ title, rows, only, at, on }] (hier neuer als im Backup), same (Anzahl unverändert),
  // restored [{ title, on }] (hier gelöscht, drüben gesperrt – kommt zurück), keptProtected [{ title, on }] (drüben gelöscht, hier gesperrt).
  // on = Gerät der Änderung, soweit bekannt (sonst null: das Gerät des Backups bzw. dieses Gerät).
  function merge(local, remote) {
    const stats = { updated: [], added: [], removed: [], keptDeleted: [], keptChanged: [], newer: [], same: 0, restored: [], keptProtected: [] };
    const locked = e => !!(protect && protect(e));
    // Zeile der Tabelle: Felder, jüngster Zeitpunkt; Gerät, wenn es die letzte Änderung des Eintrags war.
    const row = (key, fields, e) => { const at = Math.max(0, ...fields.map(f => f.at || 0)); return { key, fields, at, on: at && at === e.changedAt ? e.changedOn : null }; };
    const del = new Map();
    for (const x of [...(local.deleted || []), ...(remote.deleted || [])]) if (!del.has(x.id) || del.get(x.id).at < x.at || (del.get(x.id).at === x.at && x.purged)) del.set(x.id, x);
    const L = new Map(local[list].map(e => [e.id, e])), R = new Map(remote[list].map(e => [e.id, e]));
    // ein Eintrag aus zwei Fassungen: je Feld gilt das Neuere (R-9.3)
    const mergeItem = (l, r) => {
      const meta = mergeFields(metaObj(l), metaObj(r), k => metaTime(l, k), k => metaTime(r, k), [...stampedOf(l.metaAt), ...stampedOf(r.metaAt)]);
      const e = { id: l.id, ...meta.out, metaAt: meta.at, [sub]: {}, [subAt]: {} };
      const rows = [], newerRows = [];
      if (meta.taken.length + meta.cleared.length) rows.push(row(null, [...meta.taken, ...meta.cleared], r));
      if (meta.kept.length) newerRows.push(row(null, meta.kept, l));
      for (const key of [...new Set([...Object.keys(l[sub] || {}), ...Object.keys(r[sub] || {}), ...Object.keys(l[subAt] || {}), ...Object.keys(r[subAt] || {})])].sort()) {
        const d = mergeFields(l[sub]?.[key], r[sub]?.[key], k => subTime(l, key, k), k => subTime(r, key, k), [...stampedOf(l[subAt]?.[key]), ...stampedOf(r[subAt]?.[key])]);
        if (Object.keys(d.out).length) e[sub][key] = d.out;
        if (Object.keys(d.at).length) e[subAt][key] = d.at;
        if (d.fromR) rows.push(row(key, [...d.taken, ...d.cleared], r));
        if (d.kept.length) newerRows.push(row(key, d.kept, l));
      }
      const subs = rows.filter(x => x.key !== null).length;
      const newer = (r.changedAt || 0) > (l.changedAt || 0) ? r : l;
      e.changedAt = newer.changedAt; e.changedOn = newer.changedOn;
      for (const k of maxFields) e[k] = Math.max(l[k] || 0, r[k] || 0);
      return { e, rows, newerRows, subs };
    };
    // die Fassung eines Geräts in ‚Zuletzt gelöscht‘: Bleibt der Eintrag trotz der Löschung (danach geändert oder gesperrt), gehört dazu, was dort vor dem Löschen geschrieben
    // war – sie fällt dabei aus ‚Zuletzt gelöscht‘ und wäre sonst ganz weg (Fund 0069/F-7, R-9.3)
    const trashed = (d, id) => { const i = recentlyDeleted && (d[recentlyDeleted] || []).find(x => x?.id === id)?.item; return i && typeof i === 'object' ? i : null; };
    const out = [];
    // Gesperrt gilt mit dem Stand beider Geräte: Wurde drüben entsperrt und danach gelöscht, schützt die alte Sperre von hier nicht mehr (Fund 0069/F-7)
    const protectedWith = (e, other) => locked(other ? mergeItem(e, other).e : e);
    const keep = (l, id) => {
      const other = trashed(remote, id), m = other && mergeItem(l, other);
      out.push(m ? m.e : l);
      if (m?.rows.length) stats.updated.push({ title: m.e.title, subs: m.subs, rows: m.rows }); else stats.same++;
    };
    for (const id of new Set([...L.keys(), ...R.keys()])) {
      const l = L.get(id), gone = del.get(id);
      let r = R.get(id);
      if (l && r) {
        const { e, rows, newerRows, subs } = mergeItem(l, r);
        out.push(e);
        if (rows.length) stats.updated.push({ title: e.title, subs, rows }); else stats.same++;
        if (newerRows.length) stats.newer.push({ title: e.title, rows: newerRows });
      } else if (l) {
        if (gone && gone.at > (l.changedAt || 0) && protectedWith(l, trashed(remote, id))) {   // Fall 23: drüben gelöscht, hier gesperrt – bleibt
          keep(l, id); stats.keptProtected.push({ title: l.title, on: gone.on }); del.delete(id);
        } else if (gone && gone.at > (l.changedAt || 0)) stats.removed.push({ title: l.title, at: gone.at, on: gone.on });
        else {
          keep(l, id);
          if (gone) stats.keptChanged.push({ title: l.title, on: gone.on });
          else stats.newer.push({ title: l.title, rows: [], only: true, subs: Object.keys(l[sub] || {}).length, at: l.changedAt, on: l.changedOn });   // nur hier
        }
      } else if (gone && gone.at >= (r.changedAt || 0) && !protectedWith(r, trashed(local, id))) {
        stats.keptDeleted.push({ id, title: r.title, at: gone.at, on: gone.on });
      } else {
        if (gone && gone.at >= (r.changedAt || 0)) { stats.restored.push({ title: r.title, on: r.changedOn }); del.delete(id); }   // Fall 23: hier gelöscht, drüben gesperrt – kommt zurück
        const old = trashed(local, id); if (old) r = mergeItem(old, r).e;
        out.push(structuredClone(r)); stats.added.push({ title: r.title, subs: Object.keys(r[sub] || {}).length, at: r.changedAt, on: r.changedOn });
      }
    }
    const result = { ...local, [list]: out, deleted: [...del.values()] };
    if (recentlyDeleted) {
      const rd = new Map(), inList = new Set(out.map(e => e.id));
      for (const x of [...(local[recentlyDeleted] || []), ...(remote[recentlyDeleted] || [])]) if (x?.id && (!rd.has(x.id) || rd.get(x.id).at < x.at)) rd.set(x.id, x);
      // seit 5.25.0 (APD-197): Drüben ist die Frist schon um (oder das Gerät kennt ‚Zuletzt gelöscht‘ noch nicht), hier war der Eintrag bis jetzt da – er kommt hier nach
      // ‚Zuletzt gelöscht‘ statt sofort zu verschwinden, nach der Frist beginnt sie mit dem Abgleich neu. Endgültig Gelöschtes (purged) bleibt weg
      for (const [id, l] of L) { const g = del.get(id); if (!inList.has(id) && g && !g.purged && !rd.has(id)) rd.set(id, { id, item: l, at: recentlyDeletedLeft(g.at, recentlyDeletedDays.get(recentlyDeleted)) > 0 ? g.at : Date.now(), on: g.on }); }
      // der ganze Inhalt (R-7.10): dazu, was das andere Gerät noch in der Liste oder in ‚Zuletzt gelöscht‘ hat, je Feld das Neuere – sonst fehlte nach dem Wiederherstellen,
      // was dort vor dem Löschen geschrieben, aber noch nicht abgeglichen war (Fund 0069/F-6)
      const versions = x => [trashed(local, x.id), trashed(remote, x.id), L.get(x.id), R.get(x.id)].filter(i => i && i !== x.item);
      result[recentlyDeleted] = [...rd.values()].filter(x => !inList.has(x.id) && del.has(x.id) && !del.get(x.id).purged)
        .map(x => structuredClone({ ...x, item: versions(x).reduce((a, b) => mergeItem(a, b).e, x.item) }));
      // APD-152: hier gelöscht und noch in ‚Zuletzt gelöscht‘ – Restzeit für den Hinweis (left > 0: ‚Wiederherstellen‘ statt ‚Ersetzen‘)
      const kept = new Map(result[recentlyDeleted].map(x => [x.id, x]));
      for (const k of stats.keptDeleted) if (kept.has(k.id)) k.left = recentlyDeletedLeft(kept.get(k.id).at, recentlyDeletedDays.get(recentlyDeleted));
    }
    return { data: result, stats };
  }
  // R-9.2: Abfrage beim Laden eines Backups – Zeitpunkt und Gerät, neuer oder älter, kurze Erklärung der Wege.
  function question(local, remote, savedAt, savedOn, unit = 'Tag') {
    const n = remote[list].length, here = deviceName(), mine = latest(local), theirs = latest(remote) || savedAt;
    const cmp = !mine ? '' : `<br>Es ist <b>${theirs > mine ? 'neuer' : theirs < mine ? 'älter' : 'gleich alt'}</b> ${theirs === mine ? 'wie' : 'als'} die Daten auf diesem ${here} (zuletzt geändert am ${whenText(mine)}).`;
    return `Backup vom <b>${whenText(savedAt)}</b>${savedOn ? ` (${esc(savedOn)})` : ''} mit ${n} ${n === 1 ? nouns[0] : nouns[2]}.${cmp}`;
  }
  // R-9.2: je Weg eine Kachel mit Erklärung und Schaltfläche; Abbrechen darunter.
  // Seit 4.68.0 (RLB-125/J-3): mit protect nennt ‚Ersetzen‘ die gesperrten Einträge auf diesem Gerät – ‚Darunter 2 gesperrte Reiselogbücher.‘;
  // die Endung im Singular steht in nouns[3] (‚es‘ für ‚1 gesperrtes Reiselogbuch‘, Standard ‚er‘ für ‚1 gesperrter Eintrag‘).
  const lockedText = local => {
    const n = protect && local ? local[list].filter(e => protect(e)).length : 0;
    return !n ? '' : n === 1 ? ` Darunter 1 gesperrt${nouns[3] || 'er'} ${nouns[0]}.` : ` Darunter ${n} gesperrte ${nouns[1]}.`;
  };
  const choices = (unit = 'Tag', local = null) => [
    { label: 'Abgleichen', cls: 'primary', value: 'merge', desc: `Je ${nouns[0]} und ${unit} gilt die neuere Fassung; gelöschte ${nouns[1]} werden auch hier gelöscht.` },
    { label: 'Ersetzen', cls: 'danger-text', value: 'replace', desc: `Alle Daten auf diesem ${deviceName()} werden durch das Backup ersetzt.${lockedText(local)}` },
    { label: 'Abbrechen', value: null }];
  const ask = (anchor, local, remote, savedAt, savedOn) => presentation.present('popover',
    { message: question(local, remote, savedAt, savedOn), buttons: choices(undefined, local) }, { sourceItem: anchor }).result;
  // R-9.4 (seit 4.11.0): Ergebnis in zwei Stufen. Das kleine Fenster ‚Abgleichen‘ nennt nur Backup (Gerät, Zeitpunkt) und
  // das Ergebnis in einem Satz; gibt es etwas zu berichten, öffnet die Schaltfläche ‚Abgleichbericht anzeigen‘ den Bericht –
  // eine Vorschau wie die Ausgabe der App (weiß, Tabellen mit grauem Kopf, teilbar als HTML). Ohne jede Änderung bleibt es bei
  // ‚Alles war schon auf dem gleichen Stand.‘ ohne Schaltfläche. here: dieses Gerät; savedOn: Gerät des Backups.
  const keyText = key => subLabel ? subLabel(key) : /^\d{4}-\d{2}-\d{2}$/.test(key)
    ? dateformatter.string(key, 'weekday') + key.slice(0, 4) : key;
  const valueText = (v, k) => !filled(v) ? '–' : values[k] ? String(values[k](v)) : typeof v === 'boolean' ? (v ? 'ja' : 'nein') : Array.isArray(v) ? v.join(', ') : String(v);
  const anything = st => st.updated.length + st.added.length + st.removed.length > 0;
  const worthReport = st => anything(st) || (st.newer || []).length + st.keptDeleted.length + st.keptChanged.length + (st.keptProtected || []).length > 0;
  function resultText(stats, savedAt, savedOn, here = deviceName()) {
    const head = `✅ Abgeglichen mit dem Backup ${savedOn ? `vom <b>${esc(savedOn)}</b> ` : ''}(${whenText(savedAt)}).`;
    if (anything(stats)) return `${head}<br><br>Auf diesem ${esc(here)} hat sich etwas geändert – Einzelheiten im Abgleichbericht.`;
    if (worthReport(stats)) return `${head}<br><br>Auf diesem ${esc(here)} hat sich nichts geändert – Hinweise im Abgleichbericht.`;
    return `${head}<br><br>Alles war schon auf dem gleichen Stand.`;
  }
  // Tabellen wie die HTML-Ausgabe der App (R-6.2): Linien 1 px #999, Kopf #d9d9d9 mit Rand #a5a5a5, überall gleich stark.
  // Bericht: Kopf mit Gerät, Backup und Ergebnis; Tabelle ‚Änderungen auf diesem Gerät‘ (je Feld eine Zeile mit neuem Inhalt,
  // vorherigem Inhalt, Gerät und Zeitpunkt), Tabelle ‚Auf diesem Gerät neuer als im Backup – bleibt so‘, Hinweise, Unverändertes.
  // Tabellen und Schrift aus der Mustertabelle der Ausgabe (outputCss, R-6.2); hier nur, was der Bericht zusätzlich braucht:
  // feste Spaltenbreiten, Umbruch mit Silbentrennung (R-6.3), Eintrag-Zelle über ihre Zeilen weiß, Farben für neu/gelöscht.
  const REPORT_CSS = outputCss('.sync-report') + `
    .sync-report table.grid { table-layout: fixed; }
    .sync-report table.grid col.c1 { width: 15%; } .sync-report table.grid col.c2 { width: 13%; } .sync-report table.grid col.c3 { width: 13%; }
    .sync-report table.grid col.c4 { width: 22%; } .sync-report table.grid col.c5 { width: 14%; } .sync-report table.grid col.c6 { width: 10%; } .sync-report table.grid col.c7 { width: 13%; }
    .sync-report table.grid td, .sync-report table.grid th { overflow-wrap: break-word; -webkit-hyphens: auto; hyphens: auto; }
    .sync-report table.grid tbody th { font-weight: 700; }
    /* Grau je Tabellenzeile = je Eintrag (zusammengefasste erste Spalte), nicht je Feldzeile. */
    .sync-report table.grid tbody tr:nth-child(even) { background: none; }
    .sync-report table.grid tbody.z > tr { background: #f5f5f5; }
    .sync-report .new { color: #0a5bd3; font-weight: 600; } .sync-report .del { color: #c0362c; font-weight: 600; }
    .sync-report .old { color: #555; }
    .sync-report p { margin: 8px 0; }`;
  const atText = at => at ? dateformatter.string(at, 'dateTime', { separator: ' ' }) : '–';
  // Eine Gruppe je Eintrag; je Feld eine Zeile; Eintrag und Tag über ihre Zeilen zusammengefasst (rowspan).
  // Je Reiselogbuch (allgemein: Eintrag) eine Tabellenzeile: sein Name ist in der ersten Spalte über alle seine Feldzeilen
  // zusammengefasst, Tag, Gerät und Zeitpunkt je Tag. Zusammengefasste Zellen in der ersten Spalte gelten als eine
  // Tabellenzeile – alle Zellen dahinter haben ihre Farbe, weiß und grau wechseln je Eintrag (R-6.2).
  function reportTable(groups, cols) {
    const body = groups.map((g, k) => {
      const lines = g.rows.flatMap(r => r.fields.map((f, i) => ({ r, f, first: !i })));
      return `<tbody data-kind="${g.kind}" data-title="${esc(g.title)}"${k % 2 ? ' class="z"' : ''}>${lines.map((x, i) => `<tr>${i ? '' : `<th scope="rowgroup" rowspan="${lines.length}">${esc(g.title)}</th>`}${
        x.first ? `<td rowspan="${x.r.fields.length}">${x.r.key === null ? '–' : esc(keyText(x.r.key))}</td>` : ''}<td>${x.f.label}</td><td>${x.f.now}</td><td class="old">${x.f.before}</td>${
        x.first ? `<td rowspan="${x.r.fields.length}">${esc(x.r.on || '–')}</td><td rowspan="${x.r.fields.length}">${atText(x.r.at)}</td>` : ''}</tr>`).join('')}</tbody>`;
    }).join('');
    return `<table class="grid"><colgroup>${[1, 2, 3, 4, 5, 6, 7].map(i => `<col class="c${i}">`).join('')}</colgroup><thead><tr><th>${esc(nouns[0])}</th><th>Tag</th><th>Feld</th><th>${cols[0]}</th><th>${cols[1]}</th><th>Vom Gerät</th><th>Geändert am</th></tr></thead>${body}</table>`;
  }


  const fieldRows = (rows, dflt) => (rows || []).map(r => ({ key: r.key, on: r.on || dflt, at: r.at, fields: r.fields.map(f => ({
    label: esc(labels[f.k] || f.k), now: f.cleared ? '<i>geleert</i>' : esc(valueText(f.v, f.k)).replace(/\n/g, '<br>'), before: esc(valueText(f.old, f.k)).replace(/\n/g, '<br>') })) }));
  const one = (now, n, unit) => [{ key: null, on: null, at: 0, fields: [{ label: '–', now: `${now}${n ? ` (${n} ${n === 1 ? unit[0] : unit[1]})` : ''}`, before: '–' }] }];
  function reportHtml(stats, savedAt, savedOn, here = deviceName(), unit = ['Tag', 'Tage'], now = Date.now()) {
    const { updated, added, removed, keptDeleted, keptChanged, same } = stats, newer = stats.newer || [];
    const withBy = (rows, on, at) => rows.map(r => ({ ...r, on, at }));
    const groups = [
      ...updated.map(u => ({ title: u.title, kind: 'updated', rows: fieldRows(u.rows, savedOn) })),
      ...added.map(a => ({ title: a.title, kind: 'added', rows: withBy(one('<span class="new">neu angelegt</span>', a.subs, unit), a.on || savedOn, a.at) })),
      ...removed.map(r => ({ title: r.title, kind: 'removed', rows: withBy(one('<span class="del">gelöscht</span>', 0, unit), r.on || savedOn, r.at) }))];
    const newerGroups = newer.map(n => ({ title: n.title, kind: 'newer', rows: n.only
      ? withBy(one('<span class="new">nur hier vorhanden</span>', n.subs, unit), n.on || here, n.at) : fieldRows(n.rows, here) }));
    const count = (n, w) => n ? [`${n} ${w}`] : [];
    const result = [...count(updated.length, 'aktualisiert'), ...count(added.length, 'neu'), ...count(removed.length, 'gelöscht'), ...count(same, 'unverändert')].join(' · ') || '–';
    const notes = [];
    // Seit 5.0.0 (APD-152, 15.18 Fall 2): liegt der Eintrag hier noch in ‚Zuletzt gelöscht‘ (left: Tage bis zum Ende der Frist), geht er mit
    // ‚Wiederherstellen‘ zurück – je Restzeit ein Hinweis; sonst nur mit ‚Ersetzen‘
    const keptHead = `<b>Auf diesem ${esc(here)} gelöscht, im Backup vom ${savedOn ? esc(savedOn) : 'anderen Gerät'} noch vorhanden:</b>`;
    const keptList = l => `${l.map(k => `${esc(k.title)} (gelöscht am ${whenText(k.at)})`).join(', ')} – ${l.length === 1 ? 'bleibt' : 'bleiben'} gelöscht.`;
    for (const left of [...new Set(keptDeleted.filter(k => k.left > 0).map(k => k.left))]) notes.push(`${keptHead} ${keptList(keptDeleted.filter(k => k.left === left))} Zurückholen in ‚Zuletzt gelöscht‘ → ‚Wiederherstellen‘ (noch ${left === 1 ? '1 Tag' : `${left} Tage`}).`);
    const replaceOnly = keptDeleted.filter(k => !(k.left > 0));
    if (replaceOnly.length) notes.push(`${keptHead} ${keptList(replaceOnly)} Zurückholen nur mit ‚Backup laden‘ → ‚Ersetzen‘ (ersetzt alle Daten auf diesem ${esc(here)}).`);
    for (const on of [...new Set(keptChanged.map(k => k.on))]) {
      const l = keptChanged.filter(k => k.on === on), other = !(on || savedOn) ? 'dem anderen Gerät' : (on || savedOn) === here ? `dem anderen ${esc(on || savedOn)}` : `dem ${esc(on || savedOn)}`;
      notes.push(`<b>Auf ${other} gelöscht, auf diesem ${esc(here)} danach noch geändert:</b> ${l.map(k => esc(k.title)).join(', ')} – ${l.length === 1 ? 'bleibt' : 'bleiben'} erhalten.`);
    }
    // 15.18 Fall 23 (protect): gesperrt geht vor gelöscht.
    const otherDevice = on => !(on || savedOn) ? 'dem anderen Gerät' : (on || savedOn) === here ? `dem anderen ${esc(on || savedOn)}` : `dem ${esc(on || savedOn)}`;
    const restored = stats.restored || [], keptProtected = stats.keptProtected || [];
    for (const on of [...new Set(restored.map(k => k.on))]) {
      const l = restored.filter(k => k.on === on);
      notes.push(`<b>Auf ${otherDevice(on)} gesperrt, auf diesem ${esc(here)} gelöscht:</b> ${l.map(k => esc(k.title)).join(', ')} – wiederhergestellt.`);
    }
    for (const on of [...new Set(keptProtected.map(k => k.on))]) {
      const l = keptProtected.filter(k => k.on === on);
      notes.push(`<b>Auf ${otherDevice(on)} gelöscht, auf diesem ${esc(here)} gesperrt:</b> ${l.map(k => esc(k.title)).join(', ')} – ${l.length === 1 ? 'bleibt' : 'bleiben'} erhalten.`);
    }
    return `<div class="sync-report" lang="de"><style>${REPORT_CSS}</style>
      <h1>Abgleichbericht</h1>
      <table class="meta"><tr><td><b>Abgeglichen am:</b></td><td>${whenText(now)} auf diesem ${esc(here)}</td></tr>
        <tr><td><b>Backup:</b></td><td>vom ${savedOn ? esc(savedOn) : 'anderen Gerät'}, erstellt am ${whenText(savedAt)}</td></tr>
        <tr><td><b>Ergebnis:</b></td><td>${result} (${esc(nouns[1])})</td></tr></table>
      <h2>Änderungen auf diesem ${esc(here)}</h2>
      ${groups.length ? reportTable(groups, ['Neu', 'Vorher']) : '<p>Keine – hier hat sich nichts geändert.</p>'}
      ${same ? `<p>${same === 1 ? `1 ${esc(nouns[0])} ist` : `${same} ${esc(nouns[1])} sind`} unverändert.</p>` : ''}
      ${newerGroups.length ? `<h2>Auf diesem ${esc(here)} neuer als im Backup – bleibt so</h2>${reportTable(newerGroups, [`Auf diesem ${esc(here)}`, 'Im Backup'])}
        <p>Damit das ${savedOn ? esc(savedOn) : 'andere Gerät'} diesen Stand bekommt: hier ‚Backup erstellen‘, dort ‚Backup laden‘ → ‚Abgleichen‘.</p>` : ''}
      ${notes.length ? `<h2>Hinweise</h2>${notes.map(n => `<p>ℹ️ ${n}</p>`).join('')}` : ''}
      <div class="created">Erstellt mit ${esc(app)} am ${whenText(now)}</div></div>`;
  }
  const reportName = (now = Date.now()) => `Abgleichbericht ${app} ${dateformatter.string(now, 'fileTime')}`;
  // Bericht als Vorschau (wie die Ausgabe der App, immer hell): Hier entstehen nur Inhalt und Dateiname, zeigen, teilen und drucken übernimmt reportViewer.
  // Angelegt beim ersten Bericht, danach dasselbe Exemplar.
  let reportItem = null, reportView = null;
  function openReport(stats, savedAt, savedOn) {
    const now = Date.now();
    reportItem = { title: 'Abgleichbericht', name: reportName(now), html: reportHtml(stats, savedAt, savedOn, deviceName(), undefined, now), css: '' };
    reportView ||= reportViewer(() => reportItem);
    reportView.preview();
  }
  // R-9.4: dritte Zeile der Kachel.
  const changedLine = e => e.changedAt ? `<small class="chg">geändert am ${whenText(e.changedAt)}${e.changedOn ? ' · ' + esc(e.changedOn) : ''}</small>` : '';
  // R-9.4: kleines Fenster nach dem Abgleichen; mit Schaltfläche zum Bericht, wenn es etwas zu berichten gibt.
  const showResult = (stats, savedAt, savedOn, title = 'Abgleichen') => presentation.present('alert', { title, message: resultText(stats, savedAt, savedOn),
    action: worthReport(stats) ? { label: 'Abgleichbericht anzeigen', icon: 'eye', run: () => openReport(stats, savedAt, savedOn) } : null }).result;
  // Seit 5.11.0 (APD-142 Schritt 4, APD-142/W-24, RLB-118): ‚Änderungen verwerfen‘ nach dem automatischen Sichern – stamps(item) merkt beim Öffnen die Zeitstempel
  // eines Eintrags, restoreStamps(item, stamps) stellt sie wieder her (die App: storage.save(), restoreStamps, storage.save() – 15.18). Bis 5.10.0 kannte
  // die App dafür die inneren Felder (SYNC_STAMPS im Reiselogbuch).
  const STAMP_FIELDS = [subAt, 'metaAt', 'changedAt', 'changedOn'];
  const stamps = item => structuredClone(Object.fromEntries(STAMP_FIELDS.map(k => [k, item[k]])));
  function restoreStamps(item, saved) { for (const k of STAMP_FIELDS) if (saved?.[k] === undefined) delete item[k]; else item[k] = structuredClone(saved[k]); }
  return { snapshot, stamp, stamps, restoreStamps, latest, merge, question, choices, ask, resultText, reportHtml, openReport, showResult, changedLine, config: { list, sub, subAt, maxFields, nouns, labels, values, protect, recentlyDeleted, app } };
}

