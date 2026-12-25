// Bean-Katalog (AppDesign katalog/, APD-140, seit 4.65.0) – AD-Bean `searchfield` (Suchfeld, seit 5.6.0, APD-142/J-7, R-2.3).
// Kennung, Bereich, Anlegen, Schnittstelle (properties, readOnly, methods, events) und Regeln wie in der Liste der AD-Beans (Designrichtlinie 15);
// checkBeans (R-1.13, tests/doku.mjs) vergleicht beides. Wer die Bean ändert, zieht diese Datei in derselben AppDesign-Version nach.
// demo(el, log) baut ‚Ausprobieren‘ mit der echten Bean aus v5/ und gibt eine Abmelde-Funktion zurück – oben die Suchzeile mit Trefferführung über
// einem kurzen Text (drei Treffer für ‚Sydney‘), darunter die Listen-Form über drei Kacheln; die Seite des Katalogs rollt dabei nicht (scrollView: null).
'use strict';
catalogBean({
  id: 'searchfield', name: 'Suchfeld', area: 'Navigation und Suche', icon: 'search', since: '5.6.0', section: '15.2, 15.4',
  abstract: 'Suchzeile unter der Kopfzeile: im Inhalt mit ‚3 von 57‘ und Pfeilen ⌃ ⌄, in der Liste ohne Pfeile – die Liste filtert. Rechts x ‚Suche beenden‘.',
  create: 'AD.createSearchfield(root, { placeholder, navigator, hits, row, offset, prefix, sourceItem, scrollView, announcement, text, active, entries, fields, scope, linkedSearchfield, available })',
  properties: [
    ['placeholder', "'Suchen'", 'Platzhalter im Feld (Liste: ‚In allen suchen‘).'],
    ['navigator', 'ein', 'Ein: ‚3 von 57‘ und ⌃ ⌄, die Eingabetaste springt weiter. Aus: Listen-Form ohne Pfeile, die Eingabetaste schließt nur die Tastatur.'],
    ['hits', '() => []', 'Funktion → die markierten Treffer (mark) in Reihenfolge.'],
    ['row', "''", 'Selektor der Zeile, die beim Sprung unter die Suchzeile rollt (z. B. tr); leer = der Treffer selbst.'],
    ['offset', '() => 0', 'Funktion → Höhe über dem Treffer, z. B. ein haftender Tabellenkopf.'],
    ['prefix', "''", 'Vorsilbe der ids: #search, #scount, #sclear, #sprev, #snext, #sclose; mit l: #lsearch, #lsclear, #lsclose.'],
    ['sourceItem', "''", 'Schaltfläche, die nach dismiss() den Fokus bekommt (‚Mehr‘); leer = kein Fokuswechsel.'],
    ['scrollView', 'AD.scrollview', 'Rollbereich, den Öffnen, ⓧ und x ganz nach oben rollen; null = die App rollt selbst.'],
    ['announcement', '‚N Treffer‘', 'Funktion → Text der Ansage 0,7 s nach dem Tippen (sonst ‚N Treffer‘ bzw. ‚Keine Treffer‘).'],
    ['text', "''", 'Suchbegriff; setzen übernimmt ihn 1:1, ohne Ereignis, Sprung und Ansage.'],
    ['active', 'aus', 'Suchzeile eingeblendet; setzen ändert nur den Zustand – die App baut danach neu auf.'],
    ['entries', 'item => [item]', 'Funktion → die Einträge eines Objekts, z. B. die Tage.'],
    ['fields', '() => []', 'Funktion (item, entry) → durchsuchte Felder: Text oder { text, html(term) }; mit html werden die Markierungen im gezeichneten Feld gezählt.'],
    ['scope', "'item'", "'item': jedes Wort irgendwo im Objekt; 'entry': jedes Wort im selben Eintrag."],
    ['linkedSearchfield', 'null', 'Das andere Suchfeld: ist es offen, wird jede Eingabe 1:1 übernommen, in beide Richtungen.'],
    ['available', 'null', 'Funktion → geht die Suche gerade; dann stehen ‚Suchen‘ im Menü und ⌘F bereit. Leer = kein ⌘F.'],
  ],
  readOnly: [['resultCount', 'Zahl der Treffer.'], ['highlightedResultIndex', 'Aktueller Treffer, ab 0.'], ['words', 'Die Wörter der Suche (searchWords).']],
  methods: [['html()', 'HTML der Suchzeile, wenn active – die App setzt es in ihren Aufbau ein.'],
    ['refresh()', 'Nach jedem Aufbau: Schaltflächen anbinden, ‚3 von 57‘, gesperrte Pfeile, aktueller Treffer hellorange.'],
    ['present()', 'Suche öffnen (Mehr-Menü, ⌘F): einblenden, ganz nach oben, Fokus ins Feld; ist sie offen, nur der Fokus.'],
    ['dismiss()', 'x ‚Suche beenden‘: ausblenden, Begriff leer, ganz nach oben, Fokus auf sourceItem.'],
    ['findNext()', 'Nächster Treffer, ohne Umlauf.'], ['findPrevious()', 'Voriger Treffer, ohne Umlauf.'],
    ['scrollToResult({ pause })', 'Aktuellen Treffer direkt unter die Suchzeile rollen; pause: erst nach der Tipp-Pause (0,5 s).'],
    ['matches(item)', 'Passt das Objekt zur Suche?'], ['visibleEntries(item)', 'Die Einträge, die zu zeigen sind; ohne Suche alle.'],
    ['resultCountOf(item)', 'Zahl der Treffer für ‚N Treffer‘ – gezählt wie ‚1 von N‘.'], ['command()', 'Menüpunkt ‚Suchen‘ mit Strich für commands.menu.']],
  events: [['input', 'Der Begriff wurde getippt oder mit ⓧ geleert – { text, linked }; die App baut neu auf.'],
    ['present', 'Suchzeile auf – die App baut neu auf.'], ['dismiss', 'Suchzeile zu – die App baut neu auf.']],
  rules: [['R-2.3', 'Suchfeld'], ['R-2.4', 'iPhone quer niedrige Leisten'], ['R-1.8', 'VoiceOver-Ansagen'], ['R-4.7', 'Tastatur (⌘F, Fokus zurück)'],
    ['R-5.5', 'Eingabetaste'], ['R-1.13', 'AD-Beans']],
  history: [['5.22.0', 'Die Bean sucht, filtert und zählt selbst und stellt ‚Suchen‘, ⌘F und den Abgleich beider Suchfelder (APD-189).'], ['5.6.0', 'Neu (APD-142/J-7): Suchzeile und Trefferführung aus App und Vorlage in eine Bean; Reiselogbuch 3.64.0.']],
  howTo: '‚Suche öffnen‘ antippen, ‚Sydney‘ tippen – ‚1 von 3‘, ⌄ springt weiter, am letzten Treffer ist ⌄ gesperrt; ⓧ leert, x schließt. Unten filtert die Listen-Form die Kacheln.',
  demo(el, log) {
    const zeilen = ['Montag: Ankunft in Sydney, Hafenrundfahrt', 'Dienstag: Wanderung in den Blue Mountains', 'Mittwoch: Abends Oper in Sydney',
      'Donnerstag: Flug von Sydney nach Melbourne'];
    const kacheln = [['Australien', 'Sydney · Melbourne · Cairns'], ['Neuseeland', 'Auckland · Queenstown'], ['Sydney im Winter', 'Juli 2027']];
    el.innerHTML = `<div class="bk-knoepfe"><button type="button" id="bkSfOpen">${AD.ic('search')}Suche öffnen</button></div><div id="bkSf"></div>
      <div class="bk-knoepfe"><button type="button" id="bkSlOpen">${AD.ic('search')}Suche in der Liste öffnen</button></div><div class="bk-liste" id="bkSl"></div>`;
    const oben = el.querySelector('#bkSf'), unten = el.querySelector('#bkSl');
    const s = AD.createSearchfield(oben, { prefix: 'bk', hits: () => [...oben.querySelectorAll('.bk-text mark')], row: '.irow', sourceItem: '#bkSfOpen', scrollView: null, fields: t => [t] });
    const l = AD.createSearchfield(unten, { placeholder: 'In allen suchen', navigator: false, prefix: 'bkl', sourceItem: '#bkSlOpen', scrollView: null, fields: k => k,
      announcement: () => { const n = unten.querySelectorAll('.bk-kachel').length; return n ? `${n} von ${kacheln.length} Kacheln` : 'Keine Treffer'; } });
    const zeichneOben = () => {
      const w = s.active ? s.words : [], z = w.length ? zeilen.filter(s.matches) : zeilen;
      AD.setHtml(oben, `${s.html()}<div class="ilist bk-text">${(z.length ? z : ['Keine Treffer']).map(t => `<div class="irow"><span class="t">${AD.markWords(AD.esc(t), w)}</span></div>`).join('')}</div>`);
      s.refresh();
    };
    const zeichneUnten = () => {
      const w = l.active ? l.words : [], k = w.length ? kacheln.filter(l.matches) : kacheln;
      AD.setHtml(unten, `${l.html()}${k.map(([t, d]) => `<div class="bk-kachel"><span class="t"><b>${AD.markWords(AD.esc(t), w)}</b><small>${AD.markWords(AD.esc(d), w)}</small></span></div>`).join('')
        || '<p class="hint bk-anleitung">Keine Treffer</p>'}`);
      l.refresh();
    };
    el.querySelector('#bkSfOpen').onclick = () => s.present();
    el.querySelector('#bkSlOpen').onclick = () => l.present();
    const ab = [s.on('present', () => { log('present'); zeichneOben(); }), s.on('dismiss', () => { log('dismiss'); zeichneOben(); }),
      s.on('input', ({ text }) => { log(`input – ${text}`); zeichneOben(); }),
      l.on('present', () => { log('present', 'Liste'); zeichneUnten(); }), l.on('dismiss', () => { log('dismiss', 'Liste'); zeichneUnten(); }),
      l.on('input', ({ text }) => { log(`input – ${text}`, 'Liste'); zeichneUnten(); })];
    zeichneOben(); zeichneUnten();
    return () => ab.forEach(f => f());
  },
});
