// Bean-Katalog (AppDesign katalog/, APD-140, seit 4.65.0) – AD-Bean `scrollanchor` (Lage der Liste, seit 5.10.0, APD-142/J-8, J-9, R-8.1).
// Kennung, Bereich, Anlegen, Schnittstelle (properties, readOnly, methods, events) und Regeln wie in der Liste der AD-Beans (Designrichtlinie 15);
// checkBeans (R-1.13, tests/doku.mjs) vergleicht beides. Wer die Bean ändert, zieht diese Datei in derselben AppDesign-Version nach.
// demo(el, log) baut ‚Ausprobieren‘ mit der echten Bean aus v5/ und gibt eine Abmelde-Funktion zurück – eine Liste mit 30 Kacheln, die bei jedem Aufbau
// neu geschrieben wird (wie die Seitenleiste der App), darüber je eine Schaltfläche für hold, Neuaufbau mit restore, reset, reveal und top.
'use strict';
catalogBean({
  id: 'scrollanchor', name: 'Lage der Liste', area: 'Navigation und Suche', icon: 'panel-left', since: '5.10.0', section: '15.4, 13',
  abstract: 'Die Liste der Seitenleiste behält beim Neuaufbau und beim Drehen ihre Lage: oben bleibt derselbe Eintrag, der gewählte Eintrag rückt ganz ins Bild – nicht unter Kopf oder Backup-Kachel.',
  create: "AD.createScrollanchor(list, { rows, current, insetBottom })",
  properties: [
    ['rows', "'[data-id]'", 'Selektor der Kacheln; ihr data-id ist der Schlüssel.'],
    ['current', "'.current'", 'Selektor des gewählten Eintrags.'],
    ['insetBottom', "''", 'Selektor eines festen Elements über dem unteren Rand der Liste, z. B. der Backup-Kachel; eine Kachel ist erst über seiner Oberkante ganz sichtbar.'],
  ],
  readOnly: [['top', 'Oberster sichtbarer Eintrag { id, offset }, null = keiner.'], ['turning', 'Gerade gedreht – bis 600 ms nach dem letzten resize eines Drehens.']],
  methods: [['hold(change)', 'Baut mit change um, ohne dass die Liste sich bewegt – auch wenn der gewählte Eintrag außerhalb liegt; beim Drehen bleibt oben derselbe Eintrag.'],
    ['restore()', 'Nach jedem Aufbau: die Liste steht, wo sie stand, der gewählte Eintrag rückt ganz ins Bild.'],
    ['reset()', 'Beim nächsten Aufbau ganz nach oben (Suche ein/aus, Eingabe in der Suche).'],
    ['reveal(row)', 'Rollt die Liste nur so weit, dass die Kachel row ganz sichtbar ist.']],
  events: [],
  rules: [['R-7.1', 'Seitenleiste'], ['R-8.1', 'Drehen'], ['R-1.13', 'AD-Beans']],
  history: [['5.10.0', 'Neu (APD-142/J-8, J-9): die Lage der Liste aus dem Reiselogbuch (3.66.0) in eine Bean; die Vorlage legt sie an; Reiselogbuch 3.67.0.']],
  howTo: 'Die Liste rollen und ‚top‘ antippen – oben steht der gemerkte Eintrag · ‚hold‘ baut neu auf, die Liste bleibt stehen · ‚Neu aufbauen‘ holt den gewählten Eintrag ins Bild · ‚reset‘ stellt sie ganz nach oben · ‚reveal‘ zeigt Eintrag 25.',
  demo(el, log) {
    const ids = Array.from({ length: 30 }, (_, i) => `k${String(i + 1).padStart(2, '0')}`);
    let gewaehlt = 'k01';
    el.innerHTML = `<div class="bk-knoepfe"><button type="button" id="bkSaHold">hold – neu aufbauen</button><button type="button" id="bkSaRestore">Neu aufbauen (restore)</button>
      <button type="button" id="bkSaReset">reset</button><button type="button" id="bkSaReveal">reveal – Eintrag 25</button><button type="button" id="bkSaTop">top</button></div>
      <div id="bkSaBox"></div>`;
    const box = el.querySelector('#bkSaBox');
    const a = AD.createScrollanchor('#bkSaListe');
    // die Liste wird bei jedem Aufbau neu geschrieben (wie die Seitenleiste der App) – danach restore()
    const zeichne = () => {
      box.innerHTML = `<div class="bk-rollliste" id="bkSaListe">${ids.map((id, i) => `<button type="button" class="bk-kachel${id === gewaehlt ? ' current' : ''}" data-id="${id}">
        <span class="t"><b>Eintrag ${i + 1}</b><small>${id === gewaehlt ? 'gewählt' : 'antippen wählt'}</small></span></button>`).join('')}</div>`;
      box.querySelectorAll('[data-id]').forEach(k => k.onclick = () => { gewaehlt = k.dataset.id; log(`gewählt – ${gewaehlt}`); zeichne(); });
      a.restore();
    };
    const oben = () => { const t = a.top; return t ? `${t.id} · ${Math.round(t.offset)} px` : 'keiner'; };
    el.querySelector('#bkSaHold').onclick = () => { a.hold(zeichne); log('hold', `oben ${oben()}`); };
    el.querySelector('#bkSaRestore').onclick = () => { zeichne(); log('restore', `oben ${oben()}`); };
    el.querySelector('#bkSaReset').onclick = () => { a.reset(); zeichne(); log('reset'); };
    el.querySelector('#bkSaReveal').onclick = () => { a.reveal('[data-id="k25"]'); log('reveal – k25'); };
    el.querySelector('#bkSaTop').onclick = () => log(`top – ${oben()}`, a.turning ? 'gedreht' : '');
    zeichne();
    return () => { box.innerHTML = ''; };
  },
});
