// Bean-Katalog (AppDesign katalog/, APD-140, seit 4.65.0) – AD-Bean `backup` (Backup erstellen und Backup laden, seit 5.11.0, APD-142/J-10, J-11, APD-148,
// R-9.1, R-9.2). Kennung, Bereich, Anlegen, Schnittstelle (properties, readOnly, methods, events) und Regeln wie in der Liste der AD-Beans (Designrichtlinie 15);
// checkBeans (R-1.13, tests/doku.mjs) vergleicht beides. Wer die Bean ändert, zieht diese Datei in derselben AppDesign-Version nach.
// demo(el, log) baut ‚Ausprobieren‘ mit der echten Bean aus v5/ und gibt eine Abmelde-Funktion zurück: drei Einträge in einer eigenen storage (Schlüssel
// adkatalog.backup.v1, über die Eigenschaft storage – AD.storage bleibt die des Katalogs), ‚Mehr‘ mit menuItems, ‚Erinnerung‘ (remind im Hinweisfenster),
// ‚Kachel zurück‘ (vergisst das letzte Backup) und darunter der Fuß aus tileHtml(). Bean und storage entstehen einmal je Seite (die Bean hört am Dokument
// auf die Kachel und hat eine eigene Dateiauswahl) – jeder Aufbau von ‚Ausprobieren‘ meldet nur seine Hörer an und ab.
'use strict';
let katalogBackup = null;
catalogBean({
  id: 'backup', name: 'Backup', area: 'Dienste', icon: 'folder-open', since: '5.11.0', section: '15.19',
  abstract: 'Der ganze Ablauf von Backup erstellen und Backup laden: gelbe Kachel und Mehr-Menü, Teilen-Menü mit Fenster ‚Backup‘, Erinnerung nach einer Ausgabe, Dateiauswahl, Abfrage, Abgleichen oder Ersetzen mit Ergebnis – die Werte je Gerät bleiben.',
  create: "AD.createBackup({ app, storage, sync, list, perDevice, focus })",
  properties: [
    ['app', 'Pflicht', 'Name in der Datei ‚Ω Backup <App> JJJJ.MM.TT hh.mm.json‘.'],
    ['storage', 'AD.storage', 'Die AD-Bean storage mit den Daten.'],
    ['sync', 'Pflicht', 'Ein createSync – für Abfrage, Abgleich und Ergebnis.'],
    ['list', 'Pflicht', "Feld der Liste, z. B. 'trips'; leer = nichts zu sichern (keine Kachel, ‚Backup erstellen‘ gesperrt)."],
    ['perDevice', '[]', "Weitere Felder in settings, die je Gerät gelten, z. B. ['lastTrip'] (lastBackup und Glas kennt die Bean selbst)."],
    ['focus', "'#sideMore'", 'Fokus, wenn die Kachel nach dem Backup weg ist.'],
  ],
  readOnly: [['last', 'Zeitpunkt des letzten Backups auf diesem Gerät (0 = noch keins).'], ['today', 'Heute schon ein Backup erstellt.']],
  methods: [['create(anchor, { inBox })', 'Teilen-Menü; ‚Letztes Backup‘ zählt nur abgeschlossen; ohne inBox danach das Fenster ‚Backup‘ → Text des Ergebnisses.'],
    ['open(anchor)', 'Dateiauswahl → Abfrage → Abgleichen oder Ersetzen → Ergebnis; anchor bleibt bis zum Ende blau.'],
    ['menuItems(anchor)', 'Die Einträge ‚Backup erstellen‘ (darunter ‚Letztes Backup …‘) und ‚Backup laden‘ fürs Mehr-Menü.'],
    ['tileHtml()', 'Fuß der Seitenleiste: gelbe Kachel (nur ohne Backup heute und mit Einträgen) und Offline-Zeile; die Kachel bindet die Bean selbst.'],
    ['remind(box)', 'Erinnerung nach einer Ausgabe im Kasten box mit ‚Backup erstellen‘ – danach steht dort das Ergebnis.']],
  events: [['change', 'Ein Backup wurde erstellt – die App baut die Liste neu (die Kachel ist weg).'],
    ['load', "Ein Backup wurde geladen – { choice: 'merge' | 'replace' }; die App baut ihre Ansicht neu, bevor das Ergebnis erscheint."]],
  rules: [['R-9.1', 'Backup erstellen'], ['R-9.2', 'Backup laden'], ['R-1.13', 'AD-Beans']],
  history: [['5.11.0', 'Neu (APD-142/J-10, J-11, APD-148): Backup erstellen und laden aus dem Reiselogbuch (3.67.0) und der Vorlage in eine Bean, mit eigener Dateiauswahl und den Werten je Gerät; die Vorlage bekommt die Erinnerung nach der Ausgabe; Reiselogbuch 3.68.0.']],
  howTo: '‚Backup erstellen‘ in der gelben Kachel oder über ‚Mehr‘ – das Fenster ‚Backup‘ erscheint, die Kachel ist weg · ‚Backup laden‘ mit der eben erstellten Datei zeigt die Abfrage · ‚Erinnerung‘ zeigt den Kasten nach einer Ausgabe · ‚Kachel zurück‘ vergisst das letzte Backup.',
  demo(el, log) {
    if (!katalogBackup) {
      const storage = AD.createStorage({ key: 'adkatalog.backup.v1', title: 'der Bean-Katalog', normalize: d => ({ deleted: [], ...d,
        items: Array.isArray(d.items) && d.items.length ? d.items : ['Sydney', 'Uluru', 'Cairns'].map((title, i) => ({ id: `b${i + 1}`, title, sub: {} })) }) });
      const sync = AD.createSync({ list: 'items', sub: 'sub', nouns: ['Eintrag', 'Einträge', 'Einträgen'], app: 'Bean-Katalog' });
      katalogBackup = { storage, backup: AD.createBackup({ app: 'Bean-Katalog', storage, sync, list: 'items', focus: '#bkBuMehr' }) };
    }
    const { storage, backup } = katalogBackup;
    const zeichne = () => {
      el.innerHTML = `<div class="bk-knoepfe"><button type="button" id="bkBuMehr">${AD.ic('ellipsis')}Mehr</button><button type="button" id="bkBuErinnerung">Erinnerung (remind)</button>
        <button type="button" id="bkBuZurueck">Kachel zurück</button></div>
        <div class="ilist">${storage.data.items.map(x => `<div class="irow bk-zeile" data-id="${AD.esc(x.id)}"><span class="t"><b>${AD.esc(x.title)}</b></span></div>`).join('')}</div>
        <div class="bk-fuss" id="bkBuFuss">${backup.tileHtml()}</div>`;
      el.querySelector('#bkBuMehr').onclick = () => AD.presentation.present('menu', backup.menuItems('#bkBuMehr'), { sourceItem: '#bkBuMehr' });
      el.querySelector('#bkBuErinnerung').onclick = () => {
        const boxes = document.createDocumentFragment();
        const box = id => { const b = document.createElement('div'); b.className = 'step'; b.id = id; boxes.append(b); return b; };
        AD.createNotice(box('result'), { message: AD.shareResultText('downloaded', 'Bean-Katalog.html') });
        backup.remind(box('reminder'));
        AD.presentation.present('alert', { title: 'HTML', message: boxes }, { sourceItem: '#bkBuErinnerung' });
        log('remind', backup.today ? 'heute schon ein Backup' : 'heute noch kein Backup');
      };
      el.querySelector('#bkBuZurueck').onclick = () => { delete storage.data.settings.lastBackup; storage.save(); log('Kachel zurück – last 0'); zeichne(); };
    };
    const ab = [backup.on('change', () => { log('change', `last ${new Date(backup.last).toLocaleTimeString('de-DE')}`); zeichne(); }),
      backup.on('load', ({ choice }) => { log(`load – ${choice}`, `${storage.data.items.length} Einträge`); zeichne(); })];
    zeichne();
    return () => { ab.forEach(f => f()); el.innerHTML = ''; };
  },
});
