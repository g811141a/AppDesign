// Bean-Katalog (AppDesign katalog/, APD-140, seit 4.65.0) – AD-Bean `sidebarlist` (Liste der Seitenleiste bzw. Startliste, seit 5.26.0, APD-201).
// Kennung, Bereich, Anlegen, Schnittstelle (properties, readOnly, methods, events) und Regeln wie in der Liste der AD-Beans (Designrichtlinie 15);
// checkBeans (R-1.13, tests/doku.mjs) vergleicht beides. Wer die Bean ändert, zieht diese Datei in derselben AppDesign-Version nach.
// demo(el, log) baut ‚Ausprobieren‘ mit der echten Bean aus v5/ in #bkSlBox (nicht die Seitenleiste des Katalogs). Geprüft in tests/katalog.mjs (APD-201/T-1 bis APD-201/T-3).
'use strict';
catalogBean({
  id: 'sidebarlist', name: 'Liste der Seitenleiste', area: 'Navigation und Suche', icon: 'panel-left', since: '5.26.0', section: '15.4',
  abstract: 'Die Liste in der Seitenleiste (iPhone: Startliste): Kopf mit Titel und Anzahl, Suchzeile, Zeilen mit Abschnitten, leerer Zustand und Fuß. Kurz tippen wählt aus, lange drücken meldet das Kontextmenü.',
  create: 'AD.createSidebarlist(element, { title, subtitle, items, searchfield, placeholder, accessory, footer, replacement })',
  properties: [['title', "''", 'Titel im Kopf.'], ['subtitle', '–', 'Funktion (Zeilen aus items) → Anzahl unter dem Titel; so zählt eine Suche nur einmal.'],
    ['items', '–', 'Pflicht: Funktion → Liste { id, titleHtml, detailHtml, section, current }; section steht als Kopf vor der ersten Zeile des Abschnitts.'],
    ['searchfield', 'null', 'AD-Bean der Suche in der Liste.'], ['placeholder', '–', 'Funktion → leerer Zustand.'], ['accessory', '–', 'Funktion → Inhalt hinter den Zeilen, z. B. ‚Zuletzt gelöscht‘.'],
    ['footer', '–', 'Funktion → Inhalt unter der Liste, z. B. die Backup-Kachel.'], ['replacement', '–', 'Funktion (hideButton) → ersetzt Kopf, Suche und Liste, leer = nichts.']],
  readOnly: [],
  methods: [['refresh()', 'Neu zeichnen.']],
  events: [['select', 'Zeile angetippt – { id }.'], ['contextmenu', 'Zeile lange gedrückt – { id, row }.'], ['refresh', 'Neu gezeichnet, z. B. für die Schaltflächen im Kopf.']],
  rules: [['R-3.5', 'Langes Drücken'], ['R-4.2', 'Kontextmenü'], ['R-7.6', 'Abschnitte'], ['R-7.7', 'Leerer Zustand'], ['R-1.13', 'AD-Beans']],
  history: [['5.26.0', 'Neu als AD-Bean (APD-201); bis dahin in Reiselogbuch und Vorlage einzeln gebaut.']],
  howTo: 'Eine Zeile antippen – sie ist gewählt · lange drücken – die Meldung contextmenu steht im Protokoll · ‚Leeren‘ zeigt den leeren Zustand.',
  demo(el, log) {
    let rows = [['a', 'Hafen', '2026'], ['b', 'Markt', '2026'], ['c', 'Leuchtturm', '2025']], current = 'a';
    el.innerHTML = '<div id="bkSlBox"></div><div class="bk-knoepfe bk-liste"><button type="button" id="bkSlEmpty">Leeren</button></div>';
    const list = AD.createSidebarlist(el.querySelector('#bkSlBox'), { title: 'Ausflüge', subtitle: shown => `${shown.length} Ausflüge`,
      items: () => rows.map(([id, t, y]) => ({ id, titleHtml: AD.esc(t), detailHtml: `<small>${y}</small>`, section: y, current: id === current })),
      placeholder: () => AD.contentUnavailableHtml({ icon: 'book-open', title: 'Noch kein Ausflug', compact: true }) });
    list.on('refresh', () => el.querySelector('#bkSlBox #sideHide')?.remove());   // im Katalog gibt es diese Spalte nicht zum Ausblenden
    list.on('select', ({ id }) => { current = id; log('select', id); list.refresh(); });
    list.on('contextmenu', ({ id }) => log('contextmenu', id));
    el.querySelector('#bkSlEmpty').onclick = () => { rows = []; list.refresh(); log('refresh', 'leer'); };
    list.refresh();
    return () => { el.innerHTML = ''; };
  },
});
