// Bean-Katalog (AppDesign katalog/, APD-140, seit 4.65.0) – AD-Bean `splitview` (Spalten, seit 5.18.0, APD-149 Stufe 3, R-7.1, R-7.5).
// Kennung, Bereich, Anlegen, Schnittstelle (properties, readOnly, methods, events) und Regeln wie in der Liste der AD-Beans (Designrichtlinie 15);
// checkBeans (R-1.13, tests/doku.mjs) vergleicht beides. Wer die Bean ändert, zieht diese Datei in derselben AppDesign-Version nach.
// Der Katalog selbst ist das Beispiel (ein Exemplar je Seite, AD.splitview): demo zeigt seinen Zustand und seine Ereignisse und blendet die Seitenleiste
// aus und ein bzw. geht am iPhone zurück zur Startliste.
'use strict';
catalogBean({
  id: 'splitview', name: 'Spalten', area: 'Navigation und Suche', icon: 'panel-left', since: '5.18.0', section: '15.4, 15.17',
  abstract: 'Liste und Inhalt: am iPad nebeneinander, die Seitenleiste lässt sich aus- und einblenden; am iPhone eine Spalte, der Inhalt schiebt sich herein und lässt sich zurückwischen.',
  create: 'AD.createSplitview({ primary, secondary, hasDetail, scrollanchor })',
  properties: [
    ['primary', 'Pflicht', 'Funktion der App: zeichnet die Liste in #side (iPad Seitenleiste, iPhone Startliste).'],
    ['secondary', 'Pflicht', 'Funktion der App: zeichnet den Inhalt in #app.'],
    ['hasDetail', '() => true', 'Ist ein Eintrag offen? Ohne Eintrag steht am iPhone die Startliste da.'],
    ['scrollanchor', 'keine', 'AD-Bean scrollanchor der Liste – sie bleibt beim Neuaufbau und Drehen stehen.'],
  ],
  readOnly: [['isCollapsed', 'iPhone-Aufbau: eine Spalte.'], ['topColumn', "Was im iPhone-Aufbau zu sehen ist: 'primary' (Liste) oder 'secondary' (Inhalt)."],
    ['displayMode', "iPad: 'twoBesideSecondary' (Seitenleiste neben dem Inhalt) oder 'secondaryOnly' (ohne)."],
    ['opened', 'Seit dem Neuladen wurde ein Eintrag geöffnet – vorher ist am iPhone keiner blau (R-7.2).'], ['primaryColumnWidth', 'Breite der Seitenleiste in px.']],
  methods: [['render({ primary, secondary, keepWidth })', 'Neu aufbauen, ohne Angabe beide Spalten. keepWidth: true hält die Breite der Hauptliste, solange eine Unterliste zu sehen ist; false misst wieder.'],
    ['show(column, change, { animated })', "'secondary' öffnet einen Eintrag: change ändert den Zustand der App und baut neu auf, am iPhone schiebt er sich herein. 'primary' geht am iPhone zurück und blendet am iPad die Seitenleiste ein. animated: false ohne Bewegung."],
    ['hide(column)', "'primary' blendet die Seitenleiste aus (iPad)."], ['toggle()', 'Seitenleiste aus- bzw. einblenden (iPad).']],
  events: [['willShow', 'Eine Spalte erscheint – { column }; nicht bei einem abgebrochenen Wischen.'], ['willHide', 'Eine Spalte verschwindet – { column }.'],
    ['collapse', 'Wechsel zwischen iPhone- und iPad-Aufbau – { isCollapsed }.']],
  rules: [['R-7.1', 'Seitenleiste'], ['R-7.2', 'Start im iPhone-Aufbau in der Startliste'], ['R-7.5', 'Navigation und Gesten'], ['R-8.1', 'Drehen ändert nur die Anordnung'], ['R-1.13', 'AD-Beans']],
  history: [['5.18.0', 'Neu (APD-149 Stufe 3): ein Zustand statt drei Merkern in jeder App; Breite der Seitenleiste bleibt in Unterlisten stehen (APD-156); die am iPad darübergelegte Seitenleiste mit Abdunkelung entfällt; Reiselogbuch 3.75.0.']],
  howTo: 'Der Katalog selbst ist das Beispiel. iPad: Seitenleiste aus- und einblenden, bei ausgeblendeter Seitenleiste von überall nach rechts wischen; iPhone: zurück und zurückwischen; Fenster schmaler ziehen oder drehen.',
  demo(el, log) {
    const s = AD.splitview, phone = s.isCollapsed;
    el.innerHTML = `<div class="ilist"><div class="irow bk-zeile"><span class="t"><b>Zustand</b><small id="bkSvStand"></small></span></div></div>
      <div class="bk-knoepfe"><button type="button" id="bkSv">${phone ? 'Zurück zur Startliste' : 'Seitenleiste aus- und einblenden'}</button></div>`;
    const stand = () => { const z = el.querySelector('#bkSvStand');
      if (z) z.textContent = `isCollapsed ${s.isCollapsed} · topColumn ${s.topColumn} · displayMode ${s.displayMode} · opened ${s.opened} · ${Math.round(s.primaryColumnWidth)} px`; };
    const ab = [s.on('willShow', e => { log(`willShow ${e.column}`); setTimeout(stand); }), s.on('willHide', e => { log(`willHide ${e.column}`); setTimeout(stand); }),
      s.on('collapse', e => log(`collapse ${e.isCollapsed}`))];
    el.querySelector('#bkSv').onclick = () => phone ? s.show('primary') : s.toggle();
    stand();
    return () => ab.forEach(f => f());
  },
});
