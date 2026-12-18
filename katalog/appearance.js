// Bean-Katalog (AppDesign katalog/, APD-140, seit 4.65.0) – AD-Bean `appearance` (Darstellung mit Glas, seit 5.13.0, APD-135 Schritt 4).
// Kennung, Bereich, Anlegen, Schnittstelle (properties, readOnly, methods, events) und Regeln wie in der Liste der AD-Beans (Designrichtlinie 15);
// checkBeans (R-1.13, tests/doku.mjs) vergleicht beides. Wer die Bean ändert, zieht diese Datei in derselben AppDesign-Version nach.
// demo(el, log) baut ‚Ausprobieren‘ mit der echten Bean aus v5/ (eine für die ganze Seite; gespeichert in den Daten des Katalogs, AD.storage) und gibt eine
// Abmelde-Funktion zurück. Geprüft in tests/katalog.mjs (APD-135/T-34, T-35): #bkApAuto, #bkApHell, #bkApDunkel (preferredColorScheme), #bkApGlas
// (reducedTransparency), #bkApMenu (Menü mit menuItem()), darunter die Werte #bkApWerte; jedes change steht im Protokoll.
'use strict';
catalogBean({
  id: 'appearance', name: 'Darstellung', area: 'Dienste', icon: 'sun-moon', since: '5.13.0', section: '2, 4, 15.6',
  abstract: 'Hell oder dunkel wie das Gerät, im Mehr-Menü übersteuerbar (Automatisch · Hell · Dunkel), dazu der Schalter ‚Glas‘: aus macht Schwebendes deckend. Die Wahl bleibt in den Daten der App (AD.storage).',
  create: 'ui.js legt die eine Bean der Seite an (AD.appearance)',
  properties: [
    ['preferredColorScheme', "'auto'", "'auto' folgt dem Gerät, 'light' und 'dark' übersteuern; gespeichert über AD.storage (ohne storage gilt die Wahl nur auf dieser Seite)."],
    ['reducedTransparency', 'aus', 'Ein = Schwebendes deckend wie ‚Transparenz reduzieren‘ (Schalter ‚Glas‘ aus); gilt je Gerät, ein Backup bringt die Wahl nur mit, wenn das Gerät noch keine hat.'],
  ],
  readOnly: [['colorScheme', "'light' oder 'dark' – was gerade gilt (an <html> die Klasse ad-appearance-light bzw. ad-appearance-dark)."]],
  methods: [['menuItem()', '‚Darstellung ›‘ fürs Mehr-Menü: rechts grau der Wert, Untermenü Automatisch · Hell · Dunkel mit Häkchen, darunter der Schalter ‚Glas‘ – das Menü bleibt beim Umschalten offen.'],
    ['refresh()', 'Darstellung aus den Einstellungen neu anwenden (beim Start, nach dem Laden eines Backups).']],
  events: [['change', 'Nach jedem Umschalten und wenn das Gerät bei ‚Automatisch‘ wechselt – { colorScheme, preferredColorScheme, reducedTransparency }; die App baut neu auf.']],
  rules: [['R-1.2', 'Darstellung'], ['R-3.9', 'Schwebendes aus Glas'], ['R-1.13', 'AD-Beans']],
  history: [['5.13.0', 'Neu als AD-Bean (APD-135 Schritt 4); ersetzt AD.appearanceMenuItem und AD.applyTheme, meldet change statt render() der App aufzurufen; Klassen englisch: ad-appearance-light bzw. ad-appearance-dark (statt eines Attributs) und ad-appearance-reduced-transparency; Reiselogbuch 3.70.0.']],
  howTo: '‚Automatisch‘, ‚Hell‘, ‚Dunkel‘ schalten die ganze Seite um – bei ‚Automatisch‘ folgt sie dem Gerät · ‚Glas‘ aus macht Menü und Kapsel ‚Nach oben / Ans Ende‘ deckend · ‚Menü Darstellung‘ zeigt den Menüpunkt, wie die App ihn ins Mehr-Menü stellt. Die Wahl gilt für den ganzen Katalog.',
  demo(el, log) {
    const a = AD.appearance;
    const WERTE = { auto: 'Automatisch', light: 'Hell', dark: 'Dunkel' };
    const zeile = (id, titel, text) => `<div class="irow bk-zeile" id="${id}"><span class="t"><b>${AD.esc(titel)}</b><small>${AD.esc(text)}</small></span></div>`;
    const werte = () => `${zeile('bkApWahl', 'Gewählt (preferredColorScheme)', `${a.preferredColorScheme} – ${WERTE[a.preferredColorScheme]}`)}
      ${zeile('bkApGilt', 'Gilt gerade (colorScheme)', a.colorScheme)}${zeile('bkApDeckend', 'Glas aus (reducedTransparency)', a.reducedTransparency ? 'ein – deckend' : 'aus – Glas')}`;
    el.innerHTML = `<div class="bk-knoepfe">${Object.entries({ bkApAuto: 'auto', bkApHell: 'light', bkApDunkel: 'dark' })
      .map(([id, k]) => `<button type="button" id="${id}" aria-pressed="${a.preferredColorScheme === k}">${WERTE[k]}</button>`).join('')}
      <button type="button" id="bkApGlas" aria-pressed="${!a.reducedTransparency}">Glas</button>
      <button type="button" id="bkApMenu" aria-haspopup="menu" aria-expanded="false">${AD.ic('sun-moon')}Menü Darstellung</button></div>
      <div class="ilist" id="bkApWerte">${werte()}</div>`;
    const zeichne = () => {
      for (const [id, k] of Object.entries({ bkApAuto: 'auto', bkApHell: 'light', bkApDunkel: 'dark' })) el.querySelector(`#${id}`)?.setAttribute('aria-pressed', String(a.preferredColorScheme === k));
      el.querySelector('#bkApGlas')?.setAttribute('aria-pressed', String(!a.reducedTransparency));
      const w = el.querySelector('#bkApWerte'); if (w) w.innerHTML = werte();
    };
    for (const [id, k] of Object.entries({ bkApAuto: 'auto', bkApHell: 'light', bkApDunkel: 'dark' })) el.querySelector(`#${id}`).onclick = () => { a.preferredColorScheme = k; };
    el.querySelector('#bkApGlas').onclick = () => { a.reducedTransparency = !a.reducedTransparency; };
    el.querySelector('#bkApMenu').onclick = e => AD.openMenu(e.currentTarget, [a.menuItem()]);
    const ab = a.on('change', e => { log('change', `${e.preferredColorScheme} · gilt ${e.colorScheme} · Glas ${e.reducedTransparency ? 'aus' : 'ein'}`); zeichne(); });
    return () => { ab(); };
  },
});
