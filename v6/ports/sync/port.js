/* ---------- Anschluss sync: Stände zweier Geräte zusammenführen (R-9.3, seit 4.10.0, Zentralkern-Architektur 10 und 11.3) ---------- */

// Gemeinsamer Baustein für den Abgleich zwischen iPad und iPhone über ein Backup. Die App beschreibt ihre Daten:
//   const sync = AD.createSync({ list: 'trips', sub: 'days', subAt: 'dayAt', maxFields: ['outputCounter'],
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
// Hier steht nur, was rechnet: syncPort.create(Beschreibung) → { snapshot, stamp, stamps, restoreStamps, latest, merge, config }, ohne Seite und ohne Gerät. Die Stände kommen über
// eine Backup-Datei, die liest und schreibt die Bean backup. Es antwortet sofort, denn storage stempelt damit in save(), das bis Schritt 2.4 sofort antwortet.
// Was der Benutzer davon sieht (Abfrage, Ergebnis, Bericht, ‚geändert am‘), meldet die Bean backup bei syncViews an. AD.createSync gibt beides zusammen zurück.
// Leere Felder ('' · false · null · []) gelten als nicht vorhanden: ein Fenster, das beim Sichern alle Felder schreibt,
// überschreibt so beim Abgleich nichts mit ‚leer‘. Wird ein Feld geleert, zählt das als Änderung (es verschwindet).
const filled = v => !(v === undefined || v === null || v === '' || v === false || (Array.isArray(v) && !v.length));
const syncPort = {
  create({ list, sub, subAt = `${sub}At`, maxFields = [], nouns = ['Eintrag', 'Einträge', 'Einträgen'], labels = {}, values = {}, protect = null, recentlyDeleted = null, app = '' }) {
    const STAMPS = [sub, subAt, 'metaAt', 'changedAt', 'changedOn', ...maxFields];
    const metaKeys = e => Object.keys(e).filter(k => !STAMPS.includes(k));
    const metaObj = e => Object.fromEntries(metaKeys(e).map(k => [k, e[k]]));
    const fieldsOf = o => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => filled(v)).map(([k, v]) => [k, JSON.stringify(v)]));
    // Ältere Daten mit nur einem Zeitpunkt je Eintrag bzw. Unterdatum: der gilt für alle Felder.
    const metaTime = (e, k) => typeof e.metaAt === 'number' ? e.metaAt : e.metaAt?.[k] || 0;
    const subTime = (e, key, k) => { const a = e[subAt]?.[key]; return typeof a === 'number' ? a : a?.[k] || 0; };
    const fieldState = e => ({ meta: fieldsOf(metaObj(e)), subs: Object.fromEntries(Object.entries(e[sub] || {}).map(([key, d]) => [key, fieldsOf(d)])) });
    // der späteste lesbare Zeitpunkt, und je Kennung der vom Löschen
    const latestOf = (...times) => Math.max(0, ...times.filter(Number.isFinite)), goneAt = data => new Map((data.deleted || []).map(x => [x?.id, x?.at]));
    // Seit 5.0.0 (APD-152): mit recentlyDeleted auch die Einträge in ‚Zuletzt gelöscht‘, mit ihrem Stand beim Löschen (deleted: true)
    const snapshot = data => {
      const states = new Map(), gone = goneAt(data);
      if (recentlyDeleted) for (const x of data[recentlyDeleted] || []) if (x?.id && x.item && typeof x.item === 'object') states.set(x.id, { ...fieldState(x.item), deleted: true, at: latestOf(x.item.changedAt, gone.get(x.id)) });
      for (const e of data[list]) states.set(e.id, { ...fieldState(e), at: latestOf(e.changedAt) });
      return states;
    };
    // Vergleicht mit dem zuletzt gespeicherten Stand und stempelt jedes geänderte Feld; gibt den neuen Stand zurück.
    // Geht die Uhr nach, bekommt auch die Änderung eines späteren Stands den späteren Zeitpunkt (changedAt in base/days.js, 11.7, seit Schritt 2.3): je Feld und Unterpunkt gegenüber
    // dessen Zeitpunkt, je Eintrag und beim Löschen gegenüber allem, was hier über den Eintrag bekannt ist (at im Stand davor, Vermerk in deleted)
    function stamp(data, before, now = Date.now(), on = deviceName()) {
      data.deleted ||= [];
      const next = snapshot(data), gone = goneAt(data);
      const later = previous => changedAt(previous, now);
      for (const e of data[list]) {
        const b = before.get(e.id), a = next.get(e.id);
        // die Zeitpunkte vor dieser Änderung, auch ein einziger für den ganzen Eintrag oder Tag (ältere Daten)
        const was = { metaAt: e.metaAt, [subAt]: { ...e[subAt] } };
        let newest = 0;   // neu angelegt mit einer schon gelöschten Kennung: neuer als das Löschen
        const give = previous => { const at = later(latestOf(previous, b ? 0 : gone.get(e.id))); newest = Math.max(newest, at); return at; };
        e[subAt] ||= {};
        if (typeof e.metaAt !== 'object' || !e.metaAt) e.metaAt = {};
        // APD-152: kommt aus ‚Zuletzt gelöscht‘ zurück – die Zeitpunkte der Felder bleiben, nur changedAt/changedOn sind neu
        let changed = !!b?.deleted;
        for (const k of new Set([...Object.keys(b?.meta || {}), ...Object.keys(a.meta)])) {
          if (!b || b.meta[k] !== a.meta[k]) { e.metaAt[k] = give(metaTime(was, k)); changed = true; }
        }
        for (const key of new Set([...Object.keys(b?.subs || {}), ...Object.keys(a.subs)])) {
          const bs = b?.subs[key] || {}, as = a.subs[key] || {};
          for (const k of new Set([...Object.keys(bs), ...Object.keys(as)])) {
            if (bs[k] !== as[k]) { if (typeof e[subAt][key] !== 'object' || !e[subAt][key]) e[subAt][key] = {}; e[subAt][key][k] = give(subTime(was, key, k)); changed = true; }
          }
        }
        if (changed) { e.changedAt = Math.max(later(latestOf(e.changedAt, b?.at)), newest); e.changedOn = on; a.at = e.changedAt; }
      }
      // gelöscht: vorher in der Liste, jetzt nicht mehr (auch nach ‚Zuletzt gelöscht‘ verschoben); endgültig löschen und Ablauf der Frist schreiben nichts
      for (const [id, b] of before) if (!b.deleted && (!next.has(id) || next.get(id).deleted)) {
        const at = later(latestOf(b.at, gone.get(id)));
        data.deleted = [...data.deleted.filter(x => x.id !== id), { id, at, on }];
        if (next.has(id)) next.get(id).at = at;
      }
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
    // Seit 5.11.0 (APD-142 Schritt 4, APD-142/W-24, RLB-118): ‚Änderungen verwerfen‘ nach dem automatischen Sichern – stamps(item) merkt beim Öffnen die Zeitstempel
    // eines Eintrags, restoreStamps(item, stamps) stellt sie wieder her (die App: storage.save(), restoreStamps, storage.save() – 15.18). Bis 5.10.0 kannte
    // die App dafür die inneren Felder (SYNC_STAMPS im Reiselogbuch).
    const STAMP_FIELDS = [subAt, 'metaAt', 'changedAt', 'changedOn'];
    const stamps = item => structuredClone(Object.fromEntries(STAMP_FIELDS.map(k => [k, item[k]])));
    function restoreStamps(item, saved) { for (const k of STAMP_FIELDS) if (saved?.[k] === undefined) delete item[k]; else item[k] = structuredClone(saved[k]); }
    return { snapshot, stamp, stamps, restoreStamps, latest, merge, config: { list, sub, subAt, maxFields, nouns, labels, values, protect, recentlyDeleted, app } };
  },
};

// Anmeldung für alles Sichtbare, denn ein Anschluss ruft keine Bean (Zentralkern-Architektur 4.1). syncViews(sync, options) → weitere Methoden für createSync
let syncViews = () => ({});
function createSync({ app = document.title, ...options }) {
  const sync = syncPort.create({ ...options, app });
  return { ...sync, ...syncViews(sync, options) };
}
