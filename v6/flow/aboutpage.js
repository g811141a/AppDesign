/* ---------- ‚Über diese App‘ und die technische Auskunft (Zentralkern-Architektur 16.2) ---------- */

// openAbout(flow, info, quelle) zeigt das Fenster, info kommt von app.about.read() (about.js). Langes Drücken auf ‚Version‘ öffnet die technische Auskunft, das ist der einzige Weg dorthin.
// shareJournal(flow, info) teilt alles als Datei. Nur direkt aus einem Tipp heraus rufen, davor kein await: Safari öffnet das Teilen-Menü sonst nicht
// Was unbekannt ist oder fehlt, steht als – da. Jeder Wert ist Text und kein HTML
const ORIGIN_WORDS = { appdesign: 'AppDesign', app: 'App', user: 'Benutzer', device: 'dieses Gerät' };
function shareJournal(flow, info) {
  const file = flow.app.about.file(info);
  shareFiles([file]).then(result => { if (result === 'error' || result === 'downloaded') presentation.present('alert', { title: 'Protokoll teilen', message: shareResultText(result, file.name) }); });
}
function openAbout(flow, info, source = '#sideMore') {
  const number = (n, digits = 0, unit) => n === null || n === undefined ? '–' : n.toLocaleString(flow.language, { maximumFractionDigits: digits, ...unit ? { style: 'unit', unit } : {} });
  const bytes = n => n !== null && n >= 1e6 ? number(n / 1e6, 1, 'megabyte') : number(n === null ? null : n / 1e3, 0, 'kilobyte');
  const isToday = at => new Date(at).toDateString() === new Date().toDateString(), when = at => !at ? '–' : isToday(at) ? `heute, ${dateformatter.string(at, 'time')}` : dateformatter.string(at, 'dateTime');
  // Zeilen [Name, Wert], ohne Wert steht nur der Name da. Nach einem Punkt darf ein langer Name umbrechen
  const list = rows => `<dl class="ilist ad-about">${rows.map(([name, value, id]) => `<div class="irow"${id ? ` id="${id}"` : ''}><dt>${esc(name).replaceAll('.', '.<wbr>')}</dt><dd>${value === undefined ? '' : esc(String(value))}</dd></div>`).join('')}</dl>`;
  const hint = text => `<p class="hint ad-about-hint">${text}</p>`, heading = text => `<h4 class="ad-about-title">${text}</h4>`, page = (title, body, right = '') => `<form method="dialog">${dlgHead(title, { check: false, right })}<div class="dlg-body">${body}</div></form>`;

  const about = () => page('Über diese App', list([[document.title], ['Version', info.version, 'aboutVersion'], ['AppDesign', info.appdesign], ['Offline', info.offlineReady === null ? '–' : info.offlineReady ? 'bereit' : 'nicht bereit'], ...info.beans.includes('backup') ? [['Letztes Backup', when(info.lastBackup)]] : []])
    + list([['Belegter Speicher', bytes(info.storage.usage)]]) + hint('Alle Apps unter dieser Adresse zusammen.')
    + list([['Fehler', number(info.errors)]]) + `<div class="ad-about-action"><button type="button" id="aboutShare">${ic('share')}Protokoll teilen</button></div>` + hint('Das Protokoll nennt nur Zeitpunkt, Version und Stelle im Programm, nie deine Eingaben. Es verlässt dieses Gerät nur, wenn du es teilst.'));
  // Der neueste Fehler steht oben. Ein Schritt ist ‚12.3 s open trip‘ (trail.js)
  const step = text => { const [, time, what] = /^([\d.]+) s (.*)$/.exec(text) ?? [null, null, text]; return [time === null ? '–' : `${number(Number(time), 1)} s`, what]; };
  const errorHtml = e => list([[e.type, when(e.at)], [`Version ${e.version || '–'}`, e.bean || '–'], [e.where[0] ?? '–', `${number(e.count)}-mal`]]) + (e.steps.length ? heading('Schritte davor') + list(e.steps.map(step)) : '');
  const technical = () => page('Technische Auskunft', list([['Datenformat', info.format], ['Letzte Umstellung', info.raised ? `${dateformatter.string(info.raised.at)}, von ${info.raised.from}` : '–'], ['Einträge', number(info.entries)], ['Zuletzt gelöscht', number(info.recentlyDeleted)],
    ['Noch nicht gespeichert', number(info.unsaved)], ['Dauer des Starts', info.launch === null ? '–' : `${number(info.launch / 1000, 1)} s`]])
    + heading('Einstellungen und woher sie kommen') + list(Object.entries(info.settings ?? {}).map(([name, { value, from }]) => [name, `${value === null || value === '' ? '–' : value} · ${ORIGIN_WORDS[from]}`])) + hint('Ein freier Text steht hier nie, nur seine Art.')
    + (info.journal.length ? heading('Fehler') + [...info.journal].reverse().map(errorHtml).join('') : ''), `<button type="button" class="round" id="aboutShare" aria-label="Teilen">${ic('share')}</button>`);

  const options = { sourceItem: source }, handle = presentation.present('sheet', about(), options), { el } = handle, find = id => el.querySelector(`#${id}`);
  const connect = () => { find('aboutShare').onclick = () => shareJournal(flow, info); const version = find('aboutVersion'); if (version) createLongpress(version).on('longpress', showTechnical); };
  function showTechnical() {
    handle.replace(technical(), options); connect();
    const back = find('dlgX'); back.id = 'aboutBack'; back.setAttribute('aria-label', 'Zurück'); back.innerHTML = ic('chevron-left'); back.onclick = () => { handle.replace(about(), options); connect(); };   // Escape und Ziehen schließen weiter das ganze Fenster
  }
  connect(); return handle;
}
