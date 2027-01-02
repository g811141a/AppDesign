/* ---------- AD-Bean backup, Teil 2: Abfrage, Ergebnis und Bericht des Abgleichs (R-9.2, R-9.4, bis Schritt 2.3 im Anschluss sync) ---------- */

// Zeitpunkt als ‚12.10.2026 um 13:55‘.
const whenText = ms => dateformatter.string(ms, 'dateTime');

// Wer den Abgleichbericht zeigt: Hat die App auch die Bean quicklook, verbindet der Ablauf beide (connectReport in bean.js). Riefe backup sie, entstünde ein Ring.
// reportViewer(item) → { preview() }; item: Funktion → { title, name, html, css }
let reportViewer = null;

// Wie ein Schlüssel der Unterdaten heißt, z. B. ‚Mo, 12.10.2026‘, je sync.config. Der Abgleichbericht und die Abfrage zu falschen Angaben (problems.js) nennen ihn gleich
const keyTexts = new WeakMap();

// Was createSync zusätzlich zum Rechnen kann (Anmeldung beim Anschluss sync): question, choices, ask, resultText, reportHtml, openReport, showResult, changedLine.
// sync: der rechnende Teil, subLabel: wie ein Schlüssel der Unterdaten heißt
syncViews = (sync, { subLabel = null } = {}) => {
  const { list, nouns, labels, values, protect, app, subNouns = null } = sync.config;
  // subNouns gibt es nur in Apps mit Beschreibung (flow/backup.js): wie ein Untereintrag heißt, in der Form von nouns, leer ohne Untereinträge. Alle anderen sagen wie bisher ‚Tag‘
  const unitNow = subNouns ?? ['Tag', 'Tage'], hasSubs = unitNow.length > 0;
  // Kommt das Backup aus der Zukunft, geht eine der beiden Uhren falsch (Zentralkern-Architektur 11.7, seit Schritt 2.3). Die Uhrzeit des Backups steht schon darüber
  const clockText = savedAt => !clockIsOff(savedAt) ? '' : `<br><br>⚠️ <b>Eine Uhr geht falsch:</b> Auf diesem ${deviceName()} zeigt sie ${whenText(Date.now())}. Beim Abgleichen kann deshalb eine ältere Änderung gelten. Stell die Uhr richtig und erstell das Backup neu.`;
  // incomplete setzt nur der Ablauf (flow/backup.js): Die App oder ihre Notansicht konnte beim Sichern nicht alles lesen
  const INCOMPLETE = '<br><br>In diesem Backup fehlt ein Teil deiner Daten, er war beim Sichern nicht lesbar. Mit ‚Ersetzen‘ ginge er auch hier verloren.';
  // R-9.2: Abfrage beim Laden eines Backups – Zeitpunkt und Gerät, neuer oder älter, kurze Erklärung der Wege.
  function question(local, remote, savedAt, savedOn, unit = 'Tag') {
    const n = remote[list].length, here = deviceName(), mine = sync.latest(local), theirs = sync.latest(remote) || savedAt;
    const cmp = !mine ? '' : `<br>Es ist <b>${theirs > mine ? 'neuer' : theirs < mine ? 'älter' : 'gleich alt'}</b> ${theirs === mine ? 'wie' : 'als'} die Daten auf diesem ${here} (zuletzt geändert am ${whenText(mine)}).`;
    return `Backup vom <b>${whenText(savedAt)}</b>${savedOn ? ` (${esc(savedOn)})` : ''} mit ${n} ${n === 1 ? nouns[0] : nouns[2]}.${cmp}${clockText(savedAt)}${remote.incomplete ? INCOMPLETE : ''}`;
  }
  // R-9.2: je Weg eine Kachel mit Erklärung und Schaltfläche; Abbrechen darunter.
  // Seit 4.68.0 (RLB-125/J-3): mit protect nennt ‚Ersetzen‘ die gesperrten Einträge auf diesem Gerät – ‚Darunter 2 gesperrte Reiselogbücher.‘;
  // die Endung im Singular steht in nouns[3] (‚es‘ für ‚1 gesperrtes Reiselogbuch‘, Standard ‚er‘ für ‚1 gesperrter Eintrag‘).
  const lockedText = local => {
    const n = protect && local ? local[list].filter(e => protect(e)).length : 0;
    return !n ? '' : n === 1 ? ` Darunter 1 gesperrt${nouns[3] || 'er'} ${nouns[0]}.` : ` Darunter ${n} gesperrte ${nouns[1]}.`;
  };
  const choices = (unit = 'Tag', local = null) => [
    { label: 'Abgleichen', cls: 'primary', value: 'merge', desc: `${subNouns ? 'Bei jeder Angabe' : `Je ${nouns[0]} und ${unit}`} gilt die neuere Fassung; gelöschte ${nouns[1]} werden auch hier gelöscht.` },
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
  keyTexts.set(sync.config, keyText);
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
        hasSubs && x.first ? `<td rowspan="${x.r.fields.length}">${x.r.key === null ? '–' : esc(keyText(x.r.key))}</td>` : ''}<td>${x.f.label}</td><td>${x.f.now}</td><td class="old">${x.f.before}</td>${
        x.first ? `<td rowspan="${x.r.fields.length}">${esc(x.r.on || '–')}</td><td rowspan="${x.r.fields.length}">${atText(x.r.at)}</td>` : ''}</tr>`).join('')}</tbody>`;
    }).join('');
    return `<table class="grid"><colgroup>${[1, ...hasSubs ? [2] : [], 3, 4, 5, 6, 7].map(i => `<col class="c${i}">`).join('')}</colgroup><thead><tr><th>${esc(nouns[0])}</th>${hasSubs ? `<th>${esc(unitNow[0])}</th>` : ''}<th>Feld</th><th>${cols[0]}</th><th>${cols[1]}</th><th>Vom Gerät</th><th>Geändert am</th></tr></thead>${body}</table>`;
  }

  const fieldRows = (rows, dflt) => (rows || []).map(r => ({ key: r.key, on: r.on || dflt, at: r.at, fields: r.fields.map(f => ({
    label: esc(labels[f.k] || f.k), now: f.cleared ? '<i>geleert</i>' : esc(valueText(f.v, f.k)).replace(/\n/g, '<br>'), before: esc(valueText(f.old, f.k)).replace(/\n/g, '<br>') })) }));
  const one = (now, n, unit) => [{ key: null, on: null, at: 0, fields: [{ label: '–', now: `${now}${n ? ` (${n} ${esc(n === 1 ? unit[0] : unit[1])})` : ''}`, before: '–' }] }];
  function reportHtml(stats, savedAt, savedOn, here = deviceName(), unit = unitNow, now = Date.now()) {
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
  // Angelegt beim ersten Bericht, danach dasselbe Exemplar. Fehlt die Bean quicklook in der App, sagt es ein Hinweisfenster.
  let reportItem = null, reportView = null;
  function openReport(stats, savedAt, savedOn) {
    if (!reportViewer) {
      console.error('backup: Die Bean quicklook fehlt, sie zeigt den Abgleichbericht');
      presentation.present('alert', { title: 'Abgleichbericht', message: 'Der Abgleichbericht lässt sich nicht anzeigen, in dieser App fehlt die Vorschau.' });
      return;
    }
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
  return { question, choices, ask, resultText, reportHtml, openReport, showResult, changedLine };
};
