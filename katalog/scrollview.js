// Bean-Katalog (AppDesign katalog/, APD-140, seit 4.65.0) – AD-Bean `scrollview` (Rollen und Drehen, seit 5.20.0, APD-136 Paket 3).
// Kennung, Bereich, Anlegen, Schnittstelle (properties, readOnly, methods, events) und Regeln wie in der Liste der AD-Beans (Designrichtlinie 15);
// checkBeans (R-1.13, tests/doku.mjs) vergleicht beides. Wer die Bean ändert, zieht diese Datei in derselben AppDesign-Version nach.
// demo(el, log) baut ‚Ausprobieren‘ mit der echten Bean aus v5/ (eine für die ganze Seite – sie rollt diese Katalogseite) und gibt eine Abmelde-Funktion zurück.
// Geprüft in tests/katalog.mjs (APD-136/Y-34 bis Y-36): #bkSvRows (5 oder 60 Zeilen), #bkSvList [data-keep], #bkSvState, die Schalter #bkSvTop, #bkSvButtons, #bkSvFast.
'use strict';
catalogBean({
  id: 'scrollview', name: 'Rollen und Drehen', area: 'Inhalt', icon: 'chevrons-up-down', since: '5.20.0', section: '15.1, 15.22',
  abstract: 'Der Rollbereich der Seite: Kapsel ‚Nach oben / Ans Ende‘, Schnellroll-Griff, Titel antippen rollt nach oben. Beim Drehen, bei anderer Textgröße und hinter einem offenen Fenster bleibt oben derselbe Eintrag stehen.',
  create: 'ui.js legt die eine Bean der Seite an (AD.scrollview)',
  properties: [['scrollsToTop', 'ein', 'Titel antippen rollt nach oben – Inhalt, Seitenleiste und Fenster.'], ['scrollButtons', 'ein', 'Kapsel ‚Nach oben / Ans Ende‘; ohne rollbaren Inhalt ist sie von selbst weg.'],
    ['fastScroll', 'ein', 'Schnellroll-Griff rechts, ab drei Höhen Inhalt. data-marke an einem Eintrag beschriftet ihn.']],
  readOnly: [['element', 'Der Rollbereich oder null.'], ['y', 'Lage in px, 0 = ganz oben.'], ['max', 'Größte Lage.'], ['remaining', 'Abstand zum Ende.'],
    ['contentSizeCategory', "Textgröße: 'normal', 'xxl' (ab 21 px) oder 'ax' (ab 28 px)."]],
  methods: [['to(y, smooth)', 'Rollt an eine Lage, mit smooth weich.'], ['by(d)', 'Rollt um d px weiter.'], ['end(smooth)', 'Rollt ans Ende des Inhalts.'], ['stop()', 'Hält ein weiches Rollen an.'],
    ['open(element)', 'Lage beim Öffnen: Das Element steht direkt unter dem Kopf; null = ganz oben.'],
    ['keepPlace(change)', 'Ändert die App die Anordnung selbst, bleibt oben derselbe Eintrag. Einträge nennt die App mit data-day oder data-keep.']],
  events: [['scroll', 'Der Inhalt ist gerollt – { y }, höchstens einmal je Bild.'], ['contentSizeCategoryChange', 'Die Textgröße hat eine Grenze überschritten – { contentSizeCategory }.']],
  rules: [['R-2.1', 'Rahmen und Rollbereich'], ['R-2.7', 'Titel antippen'], ['R-3.2', 'Nach oben / Ans Ende'], ['R-7.3', 'Seite still hinter dem Fenster'], ['R-7.4', 'Position beim Öffnen'],
    ['R-8.1', 'Drehen'], ['R-1.10', 'Textgröße'], ['R-1.13', 'AD-Beans']],
  history: [['5.20.0', 'Neu als AD-Bean (APD-136 Paket 3): Umzug ohne sichtbare Änderung; ersetzt AD.scrollView, AD.openAt, AD.keepPlace, AD.fabTop und AD.fabEnd. Die App schreibt das Markup der Kapsel nicht mehr selbst.']],
  howTo: 'Die Schalter nehmen je einen Teil weg und bringen ihn wieder · ‚60 Zeilen‘, dann rollen – rechts erscheint der Griff · Titel oben antippen – nach oben · drehen – oben bleibt dieselbe Zeile',
  demo(el, log) {
    const s = AD.scrollview, flag = (id, prop, text) => [id, prop, text], flags = [flag('bkSvTop', 'scrollsToTop', 'Titel antippen'), flag('bkSvButtons', 'scrollButtons', 'Kapsel'), flag('bkSvFast', 'fastScroll', 'Schnellroll-Griff')];
    let rows = 5;
    el.innerHTML = `<div class="bk-knoepfe">${flags.map(([id, , t]) => `<button type="button" id="${id}" aria-pressed="true">${t}</button>`).join(' ')}
      <button type="button" id="bkSvRows">60 Zeilen</button> <button type="button" id="bkSvBy">200 px weiter</button> <button type="button" id="bkSvOpen">Zeile 4 öffnen</button>
      <button type="button" id="bkSvEnd">Ans Ende</button></div>
      <div class="ilist" id="bkSvState">${['y', 'max', 'remaining', 'contentSizeCategory'].map(k => `<div class="irow bk-zeile"><span class="t"><b><code>${k}</code></b></span><span class="val" data-value="${k}"></span></div>`).join('')}</div>
      <div class="ilist" id="bkSvList"></div>`;
    // je Wert eine Zeile: in einer gemeinsamen Zeile brach der Text beim Rollen um und schob die Liste darunter weg
    const state = () => { for (const v of el.querySelectorAll('[data-value]')) { const x = s[v.dataset.value]; v.textContent = typeof x === 'number' ? Math.round(x) : x; } };
    const list = () => { el.querySelector('#bkSvList').innerHTML = Array.from({ length: rows }, (_, i) => `<div class="irow bk-zeile" data-keep="bkSv${i + 1}" data-marke="Zeile ${i + 1}"><span class="t"><b>Zeile ${i + 1}</b></span></div>`).join('');
      el.querySelector('#bkSvRows').textContent = rows === 5 ? '60 Zeilen' : '5 Zeilen'; state(); };
    list();
    for (const [id, prop] of flags) el.querySelector('#' + id).onclick = e => { s[prop] = !s[prop]; e.currentTarget.setAttribute('aria-pressed', String(s[prop])); log(prop, s[prop] ? 'ein' : 'aus'); };
    el.querySelector('#bkSvRows').onclick = () => { rows = rows === 5 ? 60 : 5; list(); log('Zeilen', String(rows)); };
    el.querySelector('#bkSvBy').onclick = () => s.by(200);
    el.querySelector('#bkSvOpen').onclick = () => s.open(el.querySelector('[data-keep="bkSv4"]'));
    el.querySelector('#bkSvEnd').onclick = () => s.end(true);
    const off = [s.on('scroll', state), s.on('contentSizeCategoryChange', e => { state(); log('contentSizeCategoryChange', e.contentSizeCategory); })];
    return () => { off.forEach(f => f()); for (const [, prop] of flags) s[prop] = true; };
  },
});
