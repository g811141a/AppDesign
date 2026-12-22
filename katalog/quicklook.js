// Bean-Katalog (AppDesign katalog/, APD-140, seit 4.65.0) – AD-Bean `quicklook` (Vorschau, Teilen und PDF einer Ausgabe, seit 5.17.0, APD-149 Stufe 2,
// APD-142/J-2, R-6.4). Kennung, Bereich, Anlegen, Schnittstelle (properties, readOnly, methods, events) und Regeln wie in der Liste der AD-Beans
// (Designrichtlinie 15); checkBeans (R-1.13, tests/doku.mjs) vergleicht beides. Wer die Bean ändert, zieht diese Datei in derselben AppDesign-Version nach.
// demo(el, log) baut ‚Ausprobieren‘ mit zwei echten Exemplaren aus v5/ und gibt eine Abmelde-Funktion zurück: ‚Hoch‘ (Standard, Befehle output.…, ohne
// Backup) und ‚Quer‘ (Befehle wide.…, orientation landscape, 960 px breit, mit eigener AD-Bean backup – Schlüssel adkatalog.quicklook.v1). Backup und
// storage entstehen einmal je Seite (wie in backup.js).
'use strict';
let katalogQuicklook = null;
catalogBean({
  id: 'quicklook', name: 'Vorschau und Ausgabe', area: 'Inhalt', icon: 'eye', since: '5.17.0', section: '7, 10, 15.18',
  abstract: 'Der ganze Ablauf einer Ausgabe: Vorschau im breiten Fenster, HTML-Datei über das Teilen-Menü, PDF über das Drucken-Menü, danach die Meldung mit dem Dateinamen und die Erinnerung an ein Backup. Die App gibt nur Inhalt und Dateinamen – die vier Befehle für Menüs und Kopfzeilen meldet die Bean selbst an.',
  create: 'AD.createQuicklook({ item, commands, prefix, orientation, pageWidth, backup })',
  properties: [
    ['item', 'Pflicht', 'Funktion → { title, name, html, css }: Titel der Meldung, Dateiname ohne Endung, Inhalt und sein CSS (unter einer eigenen Klasse) – bei jedem Öffnen, Teilen und Drucken neu gefragt.'],
    ['commands', 'Pflicht', 'Die AD-Bean commands der App – dort meldet die Bean ihre Befehle an.'],
    ['prefix', "'output'", 'Vorsilbe der Befehle: .preview, .html, .pdf und .share.'],
    ['orientation', "'portrait'", "Seitenlage im PDF; 'landscape' = quer, wenn der Inhalt breiter ist als eine Seite im Hochformat."],
    ['pageWidth', '760', 'Mindestbreite des Inhalts in der Vorschau (px) – schmalere Fenster wischen seitlich.'],
    ['backup', 'null', 'Die AD-Bean backup – dann erinnert die Meldung an ein Backup, solange heute keins erstellt wurde.'],
  ],
  readOnly: [['open', 'Die Vorschau ist offen.']],
  methods: [['preview(source)', 'Vorschau im breiten Fenster, immer hell, oben rechts PDF und Teilen.'],
    ['share(source)', 'HTML-Datei über das Teilen-Menü, danach die Meldung; läuft schon ein Teilen, geschieht nichts.'],
    ['print(source)', 'PDF über das Drucken-Menü, der Dateiname ist der Seitentitel; Titel und Druckbereich räumt die Bean wieder auf.']],
  events: [['complete', "Eine Ausgabe ist fertig – { item, activityType: 'share' | 'print', completed }; abgebrochen oder gescheitert: completed false. Beim PDF kommt es, sobald das Drucken-Menü aufgeht."]],
  rules: [['R-6.2', 'Mustertabelle der Ausgabe'], ['R-6.3', 'Umbruch in Tabellen'], ['R-6.4', 'Vorschau und PDF'], ['R-10.8', 'Dateiname in der Meldung'], ['R-1.13', 'AD-Beans']],
  history: [['5.17.0', 'Neu (APD-149 Stufe 2, APD-142 Schritt 5): Vorschau, Teilen und PDF aus dem Reiselogbuch (3.73.1), dem Abgleichbericht und der Vorlage in eine Bean; der Abgleichbericht räumt den Seitentitel jetzt auch auf, wenn iOS das Drucken übergeht.']],
  howTo: '‚Vorschau‘ zeigt die Seite, seitlich wischen, wenn sie breiter ist als das Fenster · dort oder direkt ‚Teilen‘ bzw. ‚PDF‘ – danach die Meldung mit dem Dateinamen · ‚Quer‘ druckt im Querformat und erinnert an ein Backup',
  demo(el, log) {
    if (!katalogQuicklook) {
      const storage = AD.createStorage({ key: 'adkatalog.quicklook.v1', title: 'der Bean-Katalog', normalize: d => ({ deleted: [], ...d,
        items: Array.isArray(d.items) && d.items.length ? d.items : [{ id: 'q1', title: 'Sydney', sub: {} }] }) });
      const sync = AD.createSync({ list: 'items', sub: 'sub', nouns: ['Eintrag', 'Einträge', 'Einträgen'], app: 'Bean-Katalog' });
      katalogQuicklook = { storage, backup: AD.createBackup({ app: 'Bean-Katalog', storage, sync, list: 'items', focus: '#bkQuQuer button' }) };
    }
    const { backup } = katalogQuicklook, commands = AD.createCommands();
    const places = ['Sydney', 'Uluru', 'Cairns', 'Melbourne'];
    const page = (title, columns) => `<div class="rt"><h1>${title}</h1><table class="grid"><thead><tr>${columns.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${places.map((place, i) =>
      `<tr>${columns.map((c, k) => `<td>${k ? `${c} von ${place}, Tag ${i + 1}` : place}</td>`).join('')}</tr>`).join('')}</tbody></table>
      <p class="created">Nur Vorführung · <a href="https://www.apple.com/de/">Link in einem neuen Fenster</a></p></div>`;
    const css = AD.outputCss('.rt');
    const portrait = AD.createQuicklook({ commands, item: () => ({ title: 'Ausgabe hoch', name: 'Vorführung hoch 2026.12.22 V001', html: page('Hochformat', ['Ort', 'Notiz']), css }) });
    const landscape = AD.createQuicklook({ commands, prefix: 'wide', orientation: 'landscape', pageWidth: 960, backup,
      item: () => ({ title: 'Ausgabe quer', name: 'Vorführung quer 2026.12.22 V001', html: page('Querformat', ['Ort', 'Anreise', 'Quartier', 'Ausflug', 'Essen', 'Notiz']), css }) });
    commands.menu('output', [['output.preview', 'output.html', 'output.pdf']], { label: 'Ausgabe hoch', icon: 'share' })
      .menu('wide', [['wide.preview', 'wide.html', 'wide.pdf']], { label: 'Ausgabe quer', icon: 'share' });
    el.innerHTML = `<div class="bk-knoepfe" id="bkQuHoch"></div><div class="bk-knoepfe" id="bkQuQuer"></div>`;
    const bar = (id, prefix, text, label) => commands.toolbar(el.querySelector(id), [{ command: `${prefix}.preview`, title: `${text}: Vorschau` }, { command: `${prefix}.pdf`, title: 'PDF' },
      `${prefix}.share`, { command: prefix, align: 'left' }], { label });
    const off = [bar('#bkQuHoch', 'output', 'Hoch', 'Ausgabe hoch'), bar('#bkQuQuer', 'wide', 'Quer', 'Ausgabe quer'),
      ...[portrait, landscape].map(q => q.on('complete', ({ item, activityType, completed }) => log(`complete – ${activityType}`, `${item.title} · completed ${completed}`)))];
    return () => { off.forEach(f => f()); el.innerHTML = ''; };
  },
});
