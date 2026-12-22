// Bean-Katalog (AppDesign katalog/, APD-140, seit 4.65.0) – AD-Bean `navigationbar` (Kopfzeile, seit 5.18.0, APD-149 Stufe 3, R-2.1, R-2.2).
// Kennung, Bereich, Anlegen, Schnittstelle (properties, readOnly, methods, events) und Regeln wie in der Liste der AD-Beans (Designrichtlinie 15);
// checkBeans (R-1.13, tests/doku.mjs) vergleicht beides. Wer die Bean ändert, zieht diese Datei in derselben AppDesign-Version nach.
// demo(el, log, bar) stellt die echte Kopfzeile dieser Seite um (bar, katalog/index.html): langer Titel, Schloss, Schaltflächen und Suchzeile; Zurück (iPhone)
// und panel-left (iPad ohne Seitenleiste) stehen dort ohnehin. Die Wahl bleibt beim Neuaufbau der Seite (Drehen, Seitenleiste) stehen.
'use strict';
{
  const wahl = { lang: false, schloss: false, knoepfe: false, suche: false };
  catalogBean({
    id: 'navigationbar', name: 'Kopfzeile', area: 'Navigation und Suche', icon: 'panel-left', since: '5.18.0', section: '15.3, 15.17',
    abstract: 'Oberste Zeile des Inhalts: links Zurück (iPhone) bzw. panel-left (iPad ohne Seitenleiste), in der Mitte der Titel, rechts die Schaltflächen, darunter die Suchzeile.',
    create: 'AD.createNavigationbar(root, { title, titleSymbol, trailingItems, backTitle, searchfield, commands })',
    properties: [
      ['title', "''", 'Titel als Text, die Bean maskiert ihn; leer = leere Mitte, die Leiste behält ihre Höhe.'],
      ['titleSymbol', 'keins', 'Symbol vor dem Titel mit Namen für VoiceOver – { icon, label }, z. B. ein Schloss.'],
      ['trailingItems', '[]', 'Schaltflächen rechts aus den Befehlen, Einträge wie bei commands.toolbar; ein Feld ist eine Kapsel.'],
      ['backTitle', "'Zurück'", 'Name der Zurück-Schaltfläche (iPhone) – der Titel der Ansicht darunter.'],
      ['searchfield', 'keins', 'AD-Bean searchfield; ihre Suchzeile steht als zweite Zeile, wenn sie aktiv ist.'],
      ['commands', 'keine', 'AD-Bean commands für trailingItems.'],
    ],
    readOnly: [['element', 'Die gezeichnete Kopfzeile oder null.']],
    methods: [['html()', 'HTML der Kopfzeile – die App setzt es vor den Rollbereich.'],
      ['refresh()', 'Nach jedem Aufbau: Schaltflächen, Zurück bzw. panel-left, Suchzeile und Haarlinie; die Schaltflächen des vorigen Aufbaus sind abgemeldet.']],
    events: [],
    rules: [['R-2.1', 'Kopfzeile steht fest'], ['R-2.2', 'Titel in der Leiste'], ['R-2.4', 'iPhone quer niedrige Leisten'], ['R-1.8', 'Namen für VoiceOver'], ['R-1.13', 'AD-Beans']],
    history: [['5.18.0', 'Neu (APD-149 Stufe 3): eine Kopfzeile für iPad und iPhone statt eigener Aufbauten in App, Vorlage und Katalog; Reiselogbuch 3.75.0.']],
    howTo: 'Die Schalter ändern die Kopfzeile oben auf dieser Seite. iPad: Seitenleiste ausblenden – links erscheint panel-left; iPhone: links steht Zurück.',
    demo(el, log, bar) {
      const commands = AD.createCommands().add({ id: 'nb.share', label: 'Teilen', icon: 'share', execute: () => log('nb.share') })
        .menu('nb.more', [[{ items: () => [{ note: 'Mehr-Menü der Kopfzeile' }] }]], { label: 'Mehr', icon: 'ellipsis' });
      const suche = AD.createSearchfield(document.getElementById('app'), { prefix: 'nb', sourceItem: '#bkNbSuche', scrollView: null });
      const schalter = [['lang', 'bkNbLang', 'Langer Titel'], ['schloss', 'bkNbSchloss', 'Schloss'], ['knoepfe', 'bkNbKnoepfe', 'Schaltflächen'], ['suche', 'bkNbSuche', 'Suchzeile']];
      el.innerHTML = `<div class="bk-knoepfe">${schalter.map(([, id, t]) => `<button type="button" id="${id}">${t}</button>`).join('')}</div>`;
      const zeichne = () => {
        suche.active = wahl.suche;
        Object.assign(bar, { title: wahl.lang ? 'Kopfzeile mit einem sehr langen Titel, der in der Mitte gekürzt wird und nicht in die Schaltflächen läuft' : 'Kopfzeile',
          titleSymbol: wahl.schloss ? { icon: 'lock', label: 'Gesperrt' } : null, searchfield: suche, commands,
          trailingItems: wahl.knoepfe ? [[{ command: 'nb.share', id: 'bkNbShare' }, { command: 'nb.more', id: 'bkNbMore' }]] : [] });
        if (bar.element) bar.element.outerHTML = bar.html();
        bar.refresh();
        schalter.forEach(([k, id]) => el.querySelector('#' + id).setAttribute('aria-pressed', String(wahl[k])));
      };
      schalter.forEach(([k, id, t]) => { el.querySelector('#' + id).onclick = () => { wahl[k] = !wahl[k]; log(`${t} ${wahl[k] ? 'an' : 'aus'}`); zeichne(); }; });
      const ab = suche.on('dismiss', () => { wahl.suche = false; log('Suchzeile aus'); zeichne(); });
      zeichne();
      return () => { ab(); Object.assign(bar, { trailingItems: [], searchfield: null, commands: null, titleSymbol: null }); };
    },
  });
}
