// AppDesign 4.11.0 · Prüfung des Abgleichs zwischen iPad und iPhone (Regeln R-9.2 bis R-9.4, Designrichtlinie allgemein 15.18 und 17).
// Prüft für jede App, die den gemeinsamen Baustein createSync (ui.js) nutzt, alle Anwendungsfälle der Tabelle ‚Abgleich‘ in beiden
// Richtungen (iPhone lädt das Backup vom iPad und umgekehrt) – mit neutralen Testdaten nach der Beschreibung der App (sync.config).
// Einbinden im Prüfskript der App (Seite mit geladener App, globales `sync`):
//   import { checkSync } from '../../AppDesign/tests/abgleich.mjs';
//   const fehler = await checkSync(page);   // [] = alles richtig
// Seit 4.68.0 (RLB-125, 15.18 Fälle 21–23): mit sync.config.protect auch die Sperre; die Prüfung sperrt mit `locked: true`.
// Gegenprobe: checkSync(page, { gegenprobe: 'abgleich:23' }) sperrt in Fall 23 nicht – der gelöschte Eintrag muss fehlen, die Prüfung rot werden.
// Seit 5.0.0 (APD-152, 15.18 Fall 24, R-7.10): mit sync.config.recentlyDeleted Fall 24 – Wiederherstellen aus ‚Zuletzt gelöscht‘ behält die Zeitpunkte
// der Felder (APD-152/T-1 bis T-6) – und der Hinweis ‚bleibt gelöscht‘ mit bzw. ohne ‚Zuletzt gelöscht‘ (APD-152/T-10, T-11). Gegenprobe
// checkSync(page, { gegenprobe: 'abgleich:24' }) (in der App PRUEF_GEGENPROBE=abgleich:24): snapshot ohne ‚Zuletzt gelöscht‘ – die Erkennung ‚kommt
// aus Zuletzt gelöscht zurück‘ fehlt, APD-152/T-1 wird rot (APD-152/T-9).
export async function checkSync(page, { gegenprobe = '' } = {}) {
  return page.evaluate(gegenprobe => {
    const errors = [];
    if (typeof sync === 'undefined' || !sync.config) return ['R-9.2 die App nutzt den Baustein createSync nicht (globales sync fehlt)'];
    const { list, sub, maxFields } = sync.config;
    const T = h => new Date(`2026-10-12T${h}:00`).getTime();
    const clone = x => structuredClone(x);
    const base = { [list]: [
      { id: 'x', title: 'Eintrag X', a: 'eins', b: 'zwei', [sub]: { k1: { p: 'P1', q: 'Q1' } }, ...Object.fromEntries(maxFields.map(k => [k, 1])) },
      { id: 'y', title: 'Eintrag Y', a: 'eins', [sub]: {} }], deleted: [] };
    // Gemeinsamer Ausgangsstand um 09:00 auf dem iPad, das iPhone übernimmt ihn (wie ‚Ersetzen‘).
    const start = clone(base); sync.stamp(start, new Map(), T('09:00'), 'iPad');
    const dev = name => { const d = { name, data: clone(start) }; d.snap = sync.snapshot(d.data); return d; };
    const act = (d, time, fn) => { fn(d.data); d.snap = sync.stamp(d.data, d.snap, T(time), d.name); };
    const E = (data, id) => data[list].find(e => e.id === id);
    const add = (id, title) => data => data[list].push({ id, title, a: 'neu', [sub]: {} });
    const del = id => data => { data[list] = data[list].filter(e => e.id !== id); };
    const setF = (id, k, v) => data => { E(data, id)[k] = v; };
    const setS = (id, key, k, v) => data => { const e = E(data, id); e[sub][key] ||= {}; if (v === null) { delete e[sub][key][k]; if (!Object.keys(e[sub][key]).length) delete e[sub][key]; } else e[sub][key][k] = v; };
    const legacy = d => { d.data[list].forEach(e => { delete e.metaAt; delete e[sync.config.subAt]; delete e.changedAt; delete e.changedOn; }); d.data.deleted = []; d.snap = sync.snapshot(d.data); };
    const S = (d, key) => d?.[sub]?.[key] || {};
    // Je Fall: Änderungen auf iPad und iPhone, dann Abgleich in beide Richtungen; erwartet je Richtung eine Prüffunktion (Rückgabe: Fehlertext oder '').
    function fall(nr, name, onIpad, onIphone, expect, opts = {}) {
      const ipad = dev('iPad'), iphone = dev('iPhone');
      if (opts.legacy) { legacy(ipad); legacy(iphone); }
      onIpad.forEach(([t, fn]) => opts.legacy ? fn(ipad.data) : act(ipad, t, fn));
      onIphone.forEach(([t, fn]) => opts.legacy ? fn(iphone.data) : act(iphone, t, fn));
      for (const [who, here, there] of [['iPhone', iphone, ipad], ['iPad', ipad, iphone]]) {
        const { data, stats } = sync.merge(clone(here.data), clone(there.data));
        // Seit 4.11.0: kurzes Fenster (resultText) und Abgleichbericht (reportHtml) zusammen geprüft.
        const text = sync.resultText(stats, T('12:00'), there.name, here.name) + sync.reportHtml(stats, T('12:00'), there.name, here.name);
        const msg = expect[who]({ data, stats, text, has: s => text.includes(s), e: id => E(data, id),
          row: (kind, title) => text.includes(`<tbody data-kind="${kind}" data-title="${title}"`) });
        if (msg) errors.push(`Abgleich Fall ${nr} (${name}) – ${who} lädt das Backup vom ${there.name}: ${msg}`);
      }
    }
    const same = r => r.has('Alles war schon auf dem gleichen Stand') ? '' : 'Meldung ‚Alles war schon auf dem gleichen Stand‘ fehlt';
    // Seit 4.11.0: hier neuer als im Backup – keine Meldung ‚gleicher Stand‘, sondern ‚nichts geändert‘ und der Hinweis ‚neuer‘.
    const newer = r => r.has('hat sich nichts geändert') && r.has('neuer als im Backup') && !r.has('gleichen Stand') ? '' : 'Meldung ‚hier neuer als im Backup‘ fehlt (R-9.4)';
    fall(1, 'nur auf dem iPad neu angelegt', [['10:00', add('n', 'Neu N')]], [],
      { iPhone: r => r.e('n') && r.row('added', 'Neu N') ? '' : 'neuer Eintrag kommt nicht dazu', iPad: r => r.e('n') ? newer(r) : 'eigener neuer Eintrag verloren' });
    fall(2, 'auf dem iPad gelöscht, iPhone unverändert', [['10:00', del('y')]], [],
      { iPhone: r => !r.e('y') && r.row('removed', 'Eintrag Y') ? '' : 'wird nicht gelöscht', iPad: r => !r.e('y') && r.has('Auf diesem iPad gelöscht, im Backup vom iPhone noch vorhanden:</b> Eintrag Y') ? '' : 'kommt zurück oder Hinweis (mit Gerätenamen) fehlt (R-9.3)' });
    fall(3, 'auf dem iPad gelöscht, auf dem iPhone danach geändert', [['10:00', del('y')]], [['11:00', setF('y', 'a', 'später')]],
      { iPhone: r => r.e('y') && r.has('Auf dem iPad gelöscht, auf diesem iPhone danach noch geändert:</b> Eintrag Y') ? '' : 'verschwindet oder Hinweis (mit Gerätenamen) fehlt (R-9.3)', iPad: r => r.e('y')?.a === 'später' && r.row('added', 'Eintrag Y') ? '' : 'kommt nicht mit der Änderung zurück' });
    fall(4, 'auf dem iPad gelöscht, auf dem iPhone vorher geändert', [['11:00', del('y')]], [['10:00', setF('y', 'a', 'früher')]],
      { iPhone: r => !r.e('y') ? '' : 'wird nicht gelöscht', iPad: r => !r.e('y') && r.has('Auf diesem iPad gelöscht, im Backup vom iPhone noch vorhanden') ? '' : 'kommt zurück oder Hinweis fehlt' });
    fall(5, 'auf beiden gelöscht', [['10:00', del('y')]], [['11:00', del('y')]],
      { iPhone: r => !r.e('y') && !r.has('Eintrag Y') ? '' : 'taucht auf', iPad: r => !r.e('y') && !r.has('Eintrag Y') ? '' : 'taucht auf' });
    fall(6, 'nur auf dem iPad Unterdaten erfasst', [['10:00', setS('x', 'k2', 'p', 'neu')]], [],
      { iPhone: r => S(r.e('x'), 'k2').p === 'neu' && r.row('updated', 'Eintrag X') ? '' : 'nicht übernommen', iPad: r => S(r.e('x'), 'k2').p === 'neu' ? newer(r) : 'verloren' });
    fall(7, 'verschiedene Unterdaten auf beiden', [['10:00', setS('x', 'k2', 'p', 'iPad')]], [['11:00', setS('x', 'k3', 'p', 'iPhone')]],
      { iPhone: r => S(r.e('x'), 'k2').p === 'iPad' && S(r.e('x'), 'k3').p === 'iPhone' ? '' : 'eines fehlt', iPad: r => S(r.e('x'), 'k2').p === 'iPad' && S(r.e('x'), 'k3').p === 'iPhone' ? '' : 'eines fehlt' });
    fall(8, 'gleiche Unterdaten, verschiedene Felder', [['10:00', setS('x', 'k1', 'p', 'P-iPad')]], [['11:00', setS('x', 'k1', 'q', 'Q-iPhone')]],
      { iPhone: r => S(r.e('x'), 'k1').p === 'P-iPad' && S(r.e('x'), 'k1').q === 'Q-iPhone' ? '' : 'ein Feld verloren (R-9.3)', iPad: r => S(r.e('x'), 'k1').p === 'P-iPad' && S(r.e('x'), 'k1').q === 'Q-iPhone' ? '' : 'ein Feld verloren (R-9.3)' });
    // Fenster, die beim Sichern alle Felder schreiben (leere mit ''), dürfen beim Abgleich nichts mit ‚leer‘ überschreiben.
    fall('8b', 'neue Unterdaten auf beiden, verschiedene Felder, leere Felder mitgespeichert', [['10:00', d => { E(d, 'x')[sub].k5 = { p: 'P iPad', q: '' }; }]], [['11:00', d => { E(d, 'x')[sub].k5 = { p: '', q: 'Q iPhone' }; }]],
      { iPhone: r => S(r.e('x'), 'k5').p === 'P iPad' && S(r.e('x'), 'k5').q === 'Q iPhone' ? '' : 'ein Feld durch ein leeres Feld überschrieben (R-9.3)', iPad: r => S(r.e('x'), 'k5').p === 'P iPad' && S(r.e('x'), 'k5').q === 'Q iPhone' ? '' : 'ein Feld durch ein leeres Feld überschrieben (R-9.3)' });
    fall(9, 'gleiches Feld auf beiden (iPhone später)', [['10:00', setS('x', 'k1', 'p', 'iPad')]], [['11:00', setS('x', 'k1', 'p', 'iPhone')]],
      { iPhone: r => S(r.e('x'), 'k1').p !== 'iPhone' ? 'neuere Fassung nicht behalten' : !r.row('newer', 'Eintrag X') || !r.has('hat sich nichts geändert') ? 'Tabelle ‚hier neuer als im Backup‘ fehlt (R-9.4, P-26/9)' : '',
        iPad: r => S(r.e('x'), 'k1').p !== 'iPhone' ? 'neuere Fassung nicht übernommen' : !r.row('updated', 'Eintrag X') ? 'Zeile in der Tabelle der Änderungen fehlt (R-9.4)' : '' });
    fall(10, 'Feld auf dem iPad geleert', [['10:00', setS('x', 'k1', 'p', null)]], [],
      { iPhone: r => !S(r.e('x'), 'k1').p && S(r.e('x'), 'k1').q === 'Q1' ? '' : 'nicht geleert oder Rest verloren', iPad: r => !S(r.e('x'), 'k1').p ? '' : 'wieder da' });
    fall(11, 'Feld auf dem iPad geleert, auf dem iPhone danach neu', [['10:00', setS('x', 'k1', 'p', null)]], [['11:00', setS('x', 'k1', 'p', 'neu')]],
      { iPhone: r => S(r.e('x'), 'k1').p === 'neu' ? '' : 'neuer Eintrag verloren', iPad: r => S(r.e('x'), 'k1').p === 'neu' ? '' : 'neuer Eintrag nicht übernommen' });
    fall(12, 'Kopfdaten: verschiedene Felder', [['10:00', setF('x', 'title', 'Titel iPad')]], [['11:00', setF('x', 'b', 'B iPhone')]],
      { iPhone: r => r.e('x').title === 'Titel iPad' && r.e('x').b === 'B iPhone' ? '' : 'ein Feld verloren (R-9.3)', iPad: r => r.e('x').title === 'Titel iPad' && r.e('x').b === 'B iPhone' ? '' : 'ein Feld verloren (R-9.3)' });
    fall(13, 'Kopfdaten: gleiches Feld (iPad später)', [['11:00', setF('x', 'title', 'iPad')]], [['10:00', setF('x', 'title', 'iPhone')]],
      { iPhone: r => r.e('x').title === 'iPad' ? '' : 'neueres Feld nicht übernommen', iPad: r => r.e('x').title === 'iPad' ? '' : 'neueres Feld nicht behalten' });
    fall(14, 'gleicher Name auf beiden neu angelegt', [['10:00', add('n1', 'Gleich')]], [['11:00', add('n2', 'Gleich')]],
      { iPhone: r => r.e('n1') && r.e('n2') ? '' : 'nicht beide da', iPad: r => r.e('n1') && r.e('n2') ? '' : 'nicht beide da' });
    fall(15, 'nichts geändert', [], [], { iPhone: same, iPad: same });
    fall(16, 'ohne Zeitpunkte (ältere Daten)', [['10:00', d => { E(d, 'x')[sub].k1.p = 'alt iPad'; E(d, 'x')[sub].k9 = { p: 'nur iPad' }; }]], [['10:00', d => { E(d, 'x')[sub].k1.p = 'alt iPhone'; }]],
      { iPhone: r => S(r.e('x'), 'k1').p === 'alt iPhone' && S(r.e('x'), 'k9').p === 'nur iPad' ? '' : 'Vorhandenes überschrieben oder Fehlendes nicht dazu', iPad: r => S(r.e('x'), 'k1').p === 'alt iPad' ? '' : 'Vorhandenes überschrieben' }, { legacy: true });
    if (maxFields.length) { const k = maxFields[0];
      fall(17, `${k}: größerer Wert`, [['10:00', setF('x', k, 5)]], [['11:00', setF('x', k, 3)]],
        { iPhone: r => r.e('x')[k] === 5 ? '' : 'größerer Wert nicht übernommen', iPad: r => r.e('x')[k] === 5 ? '' : 'größerer Wert verloren' }); }
    // Seit 4.68.0 (RLB-125): Sperre (protect) – Fälle 21–23 der Tabelle 15.18; gesperrt wird mit `locked: true`.
    if (sync.config.protect) {
      const lock = (id, v) => data => { if (v) E(data, id).locked = true; else delete E(data, id).locked; };
      if (!sync.config.protect({ id: 't', locked: true }) || sync.config.protect({ id: 't' })) errors.push('R-9.3 protect erkennt die Sperre (locked: true) nicht – Fälle 21–23 nicht prüfbar');
      else {
        const isLocked = e => !!e && sync.config.protect(e);
        fall(21, 'auf dem iPad gesperrt, iPhone unverändert', [['10:00', lock('y', true)]], [],
          { iPhone: r => isLocked(r.e('y')) && r.row('updated', 'Eintrag Y') ? '' : 'wird nicht gesperrt oder Zeile im Abgleichbericht fehlt',
            iPad: r => isLocked(r.e('y')) ? newer(r) : 'Sperre verloren' });
        fall(22, 'auf dem iPad gesperrt, auf dem iPhone danach entsperrt', [['10:00', lock('y', true)]], [['11:00', lock('y', true)], ['11:30', lock('y', false)]],
          { iPhone: r => r.e('y') && !isLocked(r.e('y')) ? newer(r) : 'wieder gesperrt (entsperren ist neuer)',
            iPad: r => r.e('y') && !isLocked(r.e('y')) && r.row('updated', 'Eintrag Y') ? '' : 'wird nicht entsperrt oder Zeile im Abgleichbericht fehlt' });
        const gp = gegenprobe === 'abgleich:23';
        fall(23, 'auf dem iPad gesperrt, auf dem iPhone danach gelöscht', [['10:00', gp ? setF('y', 'a', 'zehn') : lock('y', true)]], [['11:00', del('y')]],
          { iPhone: r => !isLocked(r.e('y')) ? 'gesperrter Eintrag bleibt gelöscht (soll gesperrt zurückkommen)'
              : !r.row('added', 'Eintrag Y') || !r.has('Auf dem iPad gesperrt, auf diesem iPhone gelöscht:</b> Eintrag Y – wiederhergestellt') ? 'Zeile ‚neu angelegt‘ oder Hinweis ‚… wiederhergestellt‘ fehlt'
              : r.data.deleted.some(x => x.id === 'y') ? 'Eintrag steht weiter unter deleted' : '',
            iPad: r => !isLocked(r.e('y')) ? 'gesperrter Eintrag wird gelöscht'
              : !r.has('Auf dem iPhone gelöscht, auf diesem iPad gesperrt:</b> Eintrag Y – bleibt erhalten') ? 'Hinweis ‚… bleibt erhalten‘ fehlt'
              : r.data.deleted.some(x => x.id === 'y') ? 'Eintrag steht weiter unter deleted' : '' });
        // J-3: ‚Ersetzen‘ nennt die gesperrten Einträge dieses Geräts
        const two = clone(start); two[list].forEach(e => { e.locked = true; });
        const n = sync.config.nouns, d1 = sync.choices(undefined, two).find(c => c.value === 'replace').desc, d0 = sync.choices(undefined, start).find(c => c.value === 'replace').desc;
        if (!d1.includes(`Darunter 2 gesperrte ${n[1]}.`) || /gesperrt/.test(d0)) errors.push(`R-9.2 ‚Ersetzen‘ nennt die gesperrten ${n[1]} nicht bzw. ohne Sperre trotzdem: ‚${d1}‘`);
        const one = clone(start); one[list][0].locked = true;
        const d2 = sync.choices(undefined, one).find(c => c.value === 'replace').desc;
        if (!d2.endsWith(`ersetzt. Darunter 1 gesperrt${n[3] || 'er'} ${n[0]}.`)) errors.push(`R-9.2 ‚Ersetzen‘ mit einem gesperrten Eintrag: ‚${d2}‘`);
      }
    }
    // Seit 5.0.0 (APD-152): ‚Zuletzt gelöscht‘ (sync.config.recentlyDeleted) – Löschen und Wiederherstellen wie die AD-Bean recentlydeleted: der Eintrag
    // wandert mit ganzem Inhalt als { id, item, at, on } in das Feld, Wiederherstellen holt item zurück und nimmt den Eintrag aus deleted.
    const rdField = sync.config.recentlyDeleted;
    if (rdField) {
      const F24 = (nr, msg) => errors.push(`Abgleich Fall 24 (auf dem iPad gelöscht und wiederhergestellt, auf dem iPhone dazwischen geändert) – ${nr} ${msg}`);
      // Gegenprobe APD-152/T-9: der gemerkte Stand ohne die Einträge aus ‚Zuletzt gelöscht‘ (deleted: true)
      const keep = m => gegenprobe === 'abgleich:24' ? new Map([...m].filter(([, v]) => !v.deleted)) : m;
      const snap = data => keep(sync.snapshot(data));
      const devR = name => { const d = { name, data: clone(start) }; d.data[rdField] = []; d.snap = snap(d.data); return d; };
      const actR = (d, at, fn) => { fn(d.data, at, d.name); d.snap = keep(sync.stamp(d.data, d.snap, at, d.name)); };
      const trash = id => (data, at, on) => { const e = E(data, id); data[list] = data[list].filter(x => x.id !== id);
        data[rdField] = [{ id, item: clone(e), at, on }, ...(data[rdField] || []).filter(x => x.id !== id)]; };
      const restore = id => data => { const x = data[rdField].find(y => y.id === id); data[rdField] = data[rdField].filter(y => y.id !== id);
        data.deleted = (data.deleted || []).filter(y => y.id !== id); data[list] = [...data[list].filter(e => e.id !== id), x.item]; };
      const subAt = sync.config.subAt, J = x => JSON.stringify(x);
      // APD-152/T-1, T-2, T-3, T-5, T-6: iPad löscht x (10:00), iPhone ändert ohne Abgleich ein Feld und ein Unterdatum (10:30), iPad stellt wieder her (11:00)
      { const ipad = devR('iPad'), iphone = devR('iPhone'), before = clone(E(ipad.data, 'x'));
        actR(ipad, T('10:00'), trash('x'));
        const d1 = ipad.data.deleted.filter(y => y.id === 'x');
        if (d1.length !== 1 || d1[0].at !== T('10:00') || d1[0].on !== 'iPad') F24('APD-152/T-6', `Löschen schreibt deleted nicht ({ id, at, on } vom Löschen): ${J(d1)}`);
        actR(iphone, T('10:30'), d => { setF('x', 'b', 'B iPhone')(d); setS('x', 'k1', 'p', 'P iPhone')(d); });
        actR(ipad, T('11:00'), restore('x'));
        const e = E(ipad.data, 'x');
        if (J(e?.metaAt) !== J(before.metaAt) || J(e?.[subAt]) !== J(before[subAt])) F24('APD-152/T-3', `nach dem Wiederherstellen metaAt ${J(e?.metaAt)} und ${subAt} ${J(e?.[subAt])} – sollen wie vor dem Löschen sein (${J(before.metaAt)}, ${J(before[subAt])})`);
        if (e?.changedAt !== T('11:00') || e?.changedOn !== 'iPad') F24('APD-152/T-3', `nach dem Wiederherstellen changedAt/changedOn ${e?.changedAt}/${e?.changedOn} – sollen neu sein (${T('11:00')}/iPad)`);
        for (const [nr, who, here, there] of [['APD-152/T-1', 'iPhone', iphone, ipad], ['APD-152/T-2', 'iPad', ipad, iphone]]) {
          const x = E(sync.merge(clone(here.data), clone(there.data)).data, 'x');
          if (x?.b !== 'B iPhone' || S(x, 'k1').p !== 'P iPhone') F24(nr, `${who} lädt das Backup vom ${there.name}: Feld ‚${x?.b}‘, Unterdatum ‚${S(x, 'k1').p}‘ – die Änderungen vom iPhone (‚B iPhone‘, ‚P iPhone‘) sollen gelten (R-9.3)`);
        }
        actR(ipad, T('11:30'), setF('x', 'a', 'später'));
        const e2 = E(ipad.data, 'x'), neu = Object.keys(e2.metaAt).filter(k => e2.metaAt[k] !== before.metaAt?.[k]);
        if (neu.join() !== 'a' || e2.metaAt.a !== T('11:30') || J(e2[subAt]) !== J(before[subAt])) F24('APD-152/T-5', `nach dem Wiederherstellen ein Feld geändert: neu gestempelt ${neu.join(', ') || '–'}${J(e2[subAt]) !== J(before[subAt]) ? ` und Unterdaten ${J(e2[subAt])}` : ''} – soll nur ‚a‘ sein`);
      }
      // APD-152/T-4: das iPhone kennt die Löschung schon (hat abgeglichen) – nach dem Abgleich ist der Eintrag zurück, ‚Zuletzt gelöscht‘ leer
      { const ipad = devR('iPad'), iphone = devR('iPhone');
        actR(ipad, T('10:00'), trash('x'));
        iphone.data = sync.merge(clone(iphone.data), clone(ipad.data)).data; iphone.snap = snap(iphone.data);
        if (E(iphone.data, 'x') || !(iphone.data[rdField] || []).some(y => y.id === 'x')) F24('APD-152/T-4', 'Vorbedingung: das iPhone übernimmt die Löschung nicht (Eintrag in der Liste bzw. nicht in ‚Zuletzt gelöscht‘)');
        actR(ipad, T('11:00'), restore('x'));
        for (const [who, here, there] of [['iPhone', iphone, ipad], ['iPad', ipad, iphone]]) {
          const { data } = sync.merge(clone(here.data), clone(there.data));
          if (!E(data, 'x') || (data[rdField] || []).length) F24('APD-152/T-4', `${who} lädt das Backup vom ${there.name} (das iPhone kannte die Löschung): Eintrag ${E(data, 'x') ? 'zurück' : 'fehlt'}, ‚Zuletzt gelöscht‘ ${J((data[rdField] || []).map(y => y.id))} – soll zurück und leer sein`);
        }
      }
      // APD-152/T-6: endgültig löschen und Ablauf der Frist schreiben keinen neuen Eintrag in deleted
      { const ipad = devR('iPad');
        actR(ipad, T('10:00'), trash('x')); actR(ipad, T('10:00'), trash('y'));
        actR(ipad, T('11:00'), data => { data[rdField] = data[rdField].filter(y => y.id !== 'x'); const t = data.deleted.find(y => y.id === 'x'); if (t) t.purged = true; });
        actR(ipad, T('11:30'), data => { data[rdField] = data[rdField].filter(y => y.id !== 'y'); });
        const dx = ipad.data.deleted.filter(z => z.id === 'x'), dy = ipad.data.deleted.filter(z => z.id === 'y');
        if (dx.length !== 1 || dx[0].at !== T('10:00') || dx[0].purged !== true) F24('APD-152/T-6', `endgültig löschen: deleted ${J(dx)} – soll der Eintrag vom Löschen bleiben, mit purged`);
        if (dy.length !== 1 || dy[0].at !== T('10:00') || dy[0].purged) F24('APD-152/T-6', `Ablauf der Frist: deleted ${J(dy)} – soll der Eintrag vom Löschen bleiben`);
      }
      // APD-152/T-10, T-11 (15.18 Fall 2): auf dem iPad gelöscht, im Backup vom iPhone noch vorhanden – Hinweis je nach ‚Zuletzt gelöscht‘ (Löschzeit heute bzw.
      // Tage zurück, Frist der App: N aus dem Hinweis von heute, gestern muss es N − 1 sein)
      const noon = back => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate() - back, 12).getTime(); };
      const hint = (back, { s = sync, empty = false } = {}) => { const ipad = devR('iPad'), iphone = devR('iPhone');
        actR(ipad, noon(back), trash('y'));
        if (empty) ipad.data[rdField] = [];
        return s.reportHtml(s.merge(clone(ipad.data), clone(iphone.data)).stats, T('12:00'), 'iPhone', 'iPad'); };
      const head = 'Auf diesem iPad gelöscht, im Backup vom iPhone noch vorhanden:</b> Eintrag Y (gelöscht am ';
      const restoreRe = /\(gelöscht am [^)]*\) – bleibt gelöscht\. Zurückholen in ‚Zuletzt gelöscht‘ → ‚Wiederherstellen‘ \(noch (\d+) Tage?\)\./;
      const replaceText = ') – bleibt gelöscht. Zurückholen nur mit ‚Backup laden‘ → ‚Ersetzen‘ (ersetzt alle Daten auf diesem iPad).';
      const h0 = hint(0), m0 = restoreRe.exec(h0), n = m0 ? +m0[1] : 0;
      if (!h0.includes(head) || !m0 || n < 2 || h0.includes('Zurückholen nur mit')) F24('APD-152/T-10', `Hinweis mit ‚Zuletzt gelöscht‘ fehlt – soll ‚… (gelöscht am …) – bleibt gelöscht. Zurückholen in ‚Zuletzt gelöscht‘ → ‚Wiederherstellen‘ (noch N Tage).‘: ${(h0.match(/Auf diesem iPad gelöscht[^]*?<\/p>/) || ['–'])[0]}`);
      else if (!hint(1).includes(`Wiederherstellen‘ (noch ${n - 1 === 1 ? '1 Tag' : `${n - 1} Tage`}).`)) F24('APD-152/T-10', `einen Tag nach dem Löschen nicht ‚noch ${n - 1} Tage‘`);
      if (n) {
        const last = hint(n - 1), over = hint(n);
        if (!last.includes('Wiederherstellen‘ (noch 1 Tag).')) F24('APD-152/T-10', 'am letzten Tag der Frist nicht ‚(noch 1 Tag)‘');
        if (!over.includes(head) || !over.includes(replaceText) || restoreRe.test(over)) F24('APD-152/T-11', 'nach der Frist nicht der Hinweis ‚… Zurückholen nur mit ‚Backup laden‘ → ‚Ersetzen‘ …‘');
      }
      const empty = hint(0, { empty: true });
      if (!empty.includes(head) || !empty.includes(replaceText) || restoreRe.test(empty)) F24('APD-152/T-11', 'nicht in ‚Zuletzt gelöscht‘: nicht der Hinweis ‚… Zurückholen nur mit ‚Backup laden‘ → ‚Ersetzen‘ …‘');
      const plain = (typeof AD === 'object' ? AD : self).createSync({ ...sync.config, recentlyDeleted: null }), ohne = hint(0, { s: plain });
      if (!ohne.includes(head) || !ohne.includes(replaceText) || restoreRe.test(ohne)) F24('APD-152/T-11', 'ohne recentlyDeleted: nicht der Hinweis ‚… Zurückholen nur mit ‚Backup laden‘ → ‚Ersetzen‘ …‘');
    }
    // Seit 5.24.0 (0072, Datensicherheit): Fälle 25 bis 27 und gewürfelte Abläufe – beim Löschen, Wiederherstellen und Leeren geht je Feld nichts still verloren
    if (rdField) {
      const FN = (nr, msg) => errors.push(`Abgleich Fall ${nr} – ${msg}`), J = x => JSON.stringify(x), subAt = sync.config.subAt;
      const devR = name => { const d = { name, data: clone(start) }; d.data[rdField] = []; d.snap = sync.snapshot(d.data); return d; };
      const actR = (d, at, fn) => { fn(d.data, at, d.name); d.snap = sync.stamp(d.data, d.snap, at, d.name); };
      const load = (here, there) => { here.data = sync.merge(clone(here.data), clone(there.data)).data; here.snap = sync.snapshot(here.data); };
      const trash = id => (data, at, on) => { const e = E(data, id); data[list] = data[list].filter(x => x.id !== id);
        data[rdField] = [{ id, item: clone(e), at, on }, ...data[rdField].filter(x => x.id !== id)]; };
      const restore = id => data => { const x = data[rdField].find(y => y.id === id); data[rdField] = data[rdField].filter(y => y.id !== id);
        data.deleted = data.deleted.filter(y => y.id !== id); data[list] = [...data[list], x.item]; };
      const inBin = (d, id) => d.data[rdField].find(x => x.id === id)?.item;
      const now = Date.now() - 36e5, at = n => now + n * 1000;   // Löschzeit von heute, damit die Frist läuft
      // Fall 25: das iPhone trägt etwas ein, das iPad löscht später, ohne es zu kennen – ‚Zuletzt gelöscht‘ enthält auf beiden Geräten die Eintragung
      for (const first of ['iPhone', 'iPad']) {
        const ipad = devR('iPad'), iphone = devR('iPhone');
        actR(iphone, at(1), d => { setF('x', 'b', 'B iPhone')(d); setS('x', 'k2', 'p', 'P iPhone')(d); });
        actR(ipad, at(2), trash('x'));
        const [a, b] = first === 'iPhone' ? [iphone, ipad] : [ipad, iphone]; load(a, b); load(b, a);
        for (const d of [ipad, iphone]) { const x = inBin(d, 'x');
          if (E(d.data, 'x') || x?.b !== 'B iPhone' || S(x, 'k2').p !== 'P iPhone') FN(25, `auf dem iPhone geändert, danach auf dem iPad gelöscht (zuerst lädt das ${first}): in ‚Zuletzt gelöscht‘ auf dem ${d.name} fehlt die Eintragung vom iPhone (${J(x?.b)}, ${J(S(x, 'k2').p)}; R-9.3)`); }
      }
      // seit 5.25.0 (APD-197): mit einer Version ohne ‚Zuletzt gelöscht‘ gelöscht, oder vor mehr als 30 Tagen – hier kommt der Eintrag nach ‚Zuletzt gelöscht‘; endgültig Gelöschtes bleibt weg
      for (const [was, wann, purged, da] of [['mit einer Version ohne ‚Zuletzt gelöscht‘', at(2), false, true], ['vor 40 Tagen', Date.now() - 40 * 864e5, false, true], ['endgültig', at(2), true, false]]) {
        const ipad = devR('iPad'), iphone = devR('iPhone');
        for (const g of [ipad, iphone]) { const e = E(g.data, 'x'); if (e) { e.changedAt = Math.min(e.changedAt || 0, wann - 1000); } }
        actR(ipad, wann, del('x')); delete ipad.data[rdField]; const g = ipad.data.deleted.find(y => y.id === 'x'); if (g && purged) g.purged = true;
        load(iphone, ipad); const b = inBin(iphone, 'x');
        if (E(iphone.data, 'x') || !!b !== da) FN(25, `${was} auf dem iPad gelöscht: der Eintrag ${da ? 'fehlt auf dem iPhone in' : 'steht auf dem iPhone noch in'} ‚Zuletzt gelöscht‘ (APD-197/T-1)`);
      }
      // Fall 26: das iPhone trägt etwas ein und löscht, das iPad ändert danach – der Eintrag bleibt, mit beidem
      for (const first of ['iPhone', 'iPad']) {
        const ipad = devR('iPad'), iphone = devR('iPhone');
        actR(iphone, at(1), setS('x', 'k2', 'p', 'P iPhone')); actR(iphone, at(2), trash('x')); actR(ipad, at(3), setF('x', 'a', 'A iPad'));
        const [a, b] = first === 'iPhone' ? [iphone, ipad] : [ipad, iphone]; load(a, b); load(b, a);
        for (const d of [ipad, iphone]) { const x = E(d.data, 'x');
          if (x?.a !== 'A iPad' || S(x, 'k2').p !== 'P iPhone' || inBin(d, 'x')) FN(26, `auf dem iPhone geändert und gelöscht, auf dem iPad danach geändert (zuerst lädt das ${first}): auf dem ${d.name} ${J(x?.a)}, ${J(S(x, 'k2').p)} – beides soll bleiben (R-9.3)`); }
      }
      // Fall 26: entsperrt und dann gelöscht, das andere Gerät kennt nur die Sperre – gelöscht (die Sperre gilt nach dem neueren Stand)
      if (sync.config.protect) { const ipad = devR('iPad'), iphone = devR('iPhone'), lock = v => d => { if (v) E(d, 'x').locked = true; else delete E(d, 'x').locked; };
        actR(ipad, at(1), lock(true)); load(iphone, ipad); actR(iphone, at(2), lock(false)); actR(iphone, at(3), trash('x')); load(iphone, ipad); load(ipad, iphone);
        for (const d of [ipad, iphone]) if (E(d.data, 'x') || !inBin(d, 'x')) FN(26, `auf dem iPhone entsperrt und gelöscht: auf dem ${d.name} ${E(d.data, 'x') ? 'wieder da' : 'nicht in ‚Zuletzt gelöscht‘'}`); }
      // Fall 27: geleert und auf beiden abgeglichen – ein älteres Backup bringt den alten Wert nicht zurück
      { const ipad = devR('iPad'), iphone = devR('iPhone'), old = clone(ipad);
        actR(ipad, at(1), d => { delete E(d, 'x').b; delete E(d, 'x')[sub].k1; }); load(iphone, ipad); load(ipad, iphone); load(ipad, old);
        const x = E(ipad.data, 'x'); if (x.b || Object.keys(S(x, 'k1')).length) FN(27, `geleert, abgeglichen, danach ein älteres Backup: ${J(x.b)} und ${J(S(x, 'k1'))} sind wieder da`); }
      // Gewürfelt mit festen Startwerten: zwei Geräte ändern, leeren, sperren, löschen, stellen wieder her und gleichen ab. Am Ende steht auf beiden je Feld
      // der zuletzt eingetragene Wert, und die Reise ist genau dann gelöscht, wenn das Löschen das Letzte war.
      let bad = 0;
      for (let seed = 1; seed <= 200 && bad < 3; seed++) {
        let s = seed; const rnd = n => { s = Math.imul(s ^ s >>> 15, 1 | s) + 0x6D2B79F5 | 0; const t = s ^ s >>> 7; return ((t ^ t >>> 14) >>> 0) % n; };
        const devs = [devR('iPad'), devR('iPhone')], want = { x: { f: {}, s: {}, edit: 0, del: 0 }, y: { f: {}, s: {}, edit: 0, del: 0 } }, log = [];
        for (let i = 1; i <= 40; i++) {
          const d = devs[rnd(2)], o = devs.find(q => q !== d), id = ['x', 'y'][rnd(2)], w = want[id], e = E(d.data, id), t = at(i), v = rnd(3) ? `v${i}` : '';
          const op = rnd(8);
          if (op < 2) { load(o, d); log.push(`${d.name}→${o.name}`); continue; }
          if (!e) { if (op < 5 && inBin(d, id)) { actR(d, t, restore(id)); w.edit = i; log.push(`${d.name} ${id} zurück`); } continue; }
          if (op === 7) { if (e.locked) continue; actR(d, t, trash(id)); w.del = i; log.push(`${d.name} ${id} weg`); continue; }
          if (op === 6 && sync.config.protect) { const on = !e.locked; actR(d, t, () => { if (on) e.locked = true; else delete e.locked; }); w.f.locked = on || ''; w.edit = i; log.push(`${d.name} ${id} ${on ? 'zu' : 'auf'}`); continue; }
          if (e.locked) continue;
          const k = ['a', 'b'][rnd(2)], key = `k${rnd(3)}`, isSub = rnd(2), before = isSub ? S(e, key)[k] : e[k];
          if ((before || '') === v) continue;
          actR(d, t, () => { if (isSub) (e[sub][key] ||= {})[k] = v; else e[k] = v; });
          if (isSub) (w.s[key] ||= {})[k] = v; else w.f[k] = v; w.edit = i; log.push(`${d.name} ${id} ${isSub ? `${key}.` : ''}${k}=${v || '–'}`);
        }
        for (let i = 0; i < 2; i++) { load(devs[1], devs[0]); load(devs[0], devs[1]); }
        const diff = [];
        for (const d of devs) for (const [id, w] of Object.entries(want)) {
          const e = E(d.data, id), x = e || inBin(d, id);
          if (!x) { diff.push(`${d.name}: ${id} ganz weg`); continue; }
          for (const [k, v] of Object.entries(w.f)) if ((x[k] || '') !== v) diff.push(`${d.name}: ${id}.${k} ${J(x[k])} statt ${J(v)}`);
          for (const [key, o] of Object.entries(w.s)) for (const [k, v] of Object.entries(o)) if ((S(x, key)[k] || '') !== v) diff.push(`${d.name}: ${id}.${key}.${k} ${J(S(x, key)[k])} statt ${J(v)}`);
          if (!w.f.locked && w.del && (w.del > w.edit) === !!e) diff.push(`${d.name}: ${id} ${e ? 'noch da' : 'gelöscht'}, zuletzt ${w.del > w.edit ? 'gelöscht' : 'geändert'}`);
        }
        if (diff.length) { bad++; errors.push(`Abgleich gewürfelt (Startwert ${seed}) – ${diff.slice(0, 3).join(' · ')} – Ablauf: ${log.join(', ')}`); }
      }
    }
    // R-9.4 (seit 4.11.0): kurzes Fenster mit Schaltfläche ‚Abgleichbericht anzeigen‘ (nur, wenn es etwas zu berichten gibt),
    // Bericht wie die Ausgabe: Kopf (abgeglichen am, Backup mit Gerät, Ergebnis), Tabelle der Änderungen (Eintrag · Tag · Feld ·
    // Neu · Vorher · Vom Gerät · Geändert am) ohne Unverändertes, dessen Anzahl darunter, Tabelle ‚hier neuer‘.
    { const ipad = dev('iPad'), iphone = dev('iPhone'), R = t => errors.push('R-9.4 ' + t);
      act(ipad, '10:00', setS('x', '2026-10-12', 'p', 'neu')); act(ipad, '10:00', add('n', 'Neu N'));
      const { stats } = sync.merge(clone(iphone.data), clone(ipad.data));
      const short = sync.resultText(stats, T('10:05'), 'iPad', 'iPhone');
      if (/<table/.test(short)) R('das kurze Fenster enthält Einzelheiten – die gehören in den Abgleichbericht');
      if (!short.includes('vom <b>iPad</b>')) R('Gerät des Backups fehlt im kurzen Fenster');
      const box = document.createElement('div'); box.innerHTML = sync.reportHtml(stats, T('10:05'), 'iPad', 'iPhone');
      const tbl = box.querySelector('table.grid');
      if (!tbl) R('Abgleichbericht ohne Tabelle der Änderungen');
      else {
        const heads = [...tbl.querySelectorAll('thead th')].map(t => t.textContent).join('|'), want = `${sync.config.nouns[0]}|Tag|Feld|Neu|Vorher|Vom Gerät|Geändert am`;
        if (heads !== want) R(`Spaltenköpfe ‚${heads}‘ statt ‚${want}‘`);
        const titles = [...tbl.querySelectorAll('tbody')].map(t => t.dataset.title);
        if (titles.join('|') !== 'Eintrag X|Neu N') R(`Zeilen ‚${titles.join(', ')}‘ statt ‚Eintrag X, Neu N‘ (Unverändertes gehört nicht in die Tabelle)`);
        const cells = [...(tbl.querySelector('tbody[data-kind="updated"] tr')?.cells || [])].map(c => c.textContent);
        if (!/12\.10\./.test(cells[1]) || cells[2] !== (sync.config.labels?.p || 'p') || cells[3] !== 'neu' || cells[5] !== 'iPad' || !/12\.10\.2026 10:00/.test(cells[6])) R(`Zeile mit Tag, Feld, neuem Inhalt, Gerät und Zeitpunkt falsch: ${cells.join(' | ')}`);
        if (!tbl.querySelector('tbody[data-kind="added"] .new')) R('Neu nicht gekennzeichnet');
        if (!/unverändert/.test(tbl.nextElementSibling?.textContent || '')) R('Anzahl der unveränderten Einträge fehlt unter der Tabelle');
        if (!box.querySelector('.meta')?.textContent.includes('vom iPad')) R('Gerät des Backups fehlt im Kopf des Berichts');
      }
      const none = sync.merge(clone(iphone.data), clone(iphone.data)).stats;
      if (!sync.resultText(none, T('10:05'), 'iPhone', 'iPhone').includes('Alles war schon auf dem gleichen Stand')) R('ohne Änderung fehlt ‚Alles war schon auf dem gleichen Stand‘');
    }
    // R-9.2: Abfrage und Wege; R-9.4: ‚geändert am … · Gerät‘
    const q = sync.question(start, start, T('09:00'), 'iPhone');
    if (!/Backup vom <b>12\.10\.2026 um 09:00<\/b> \(iPhone\)/.test(q) || !/gleich alt|neuer|älter/.test(q)) errors.push('R-9.2 Abfrage nennt Zeitpunkt, Gerät oder neuer/älter nicht');
    if (sync.choices().map(c => `${c.label}:${c.cls || ''}:${c.desc ? 'Kachel' : ''}`).join('|') !== 'Abgleichen:primary:Kachel|Ersetzen:danger-text:Kachel|Abbrechen::') errors.push('R-9.2/R-9.2 Wege nicht Abgleichen (blau, Kachel) · Ersetzen (rot, Kachel) · Abbrechen');
    if (!sync.changedLine(start[list][0]).includes('geändert am 12.10.2026 um 09:00 · iPad')) errors.push('R-9.4 Zeile ‚geändert am … · Gerät‘ fehlt');
    return errors;
  }, gegenprobe);
}
