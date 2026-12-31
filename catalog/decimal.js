// Bean-Katalog (AppDesign catalog/, APD-140, seit 4.65.0) – AD-Bean `decimal` (Zahlenfeld, seit 5.19.0, APD-149 Stufe 4, R-5.1, R-5.6, R-5.8).
// Kennung, Bereich, Anlegen, Schnittstelle (properties, readOnly, methods, events) und Regeln wie in der Liste der AD-Beans (Designmodell 15);
// checkBeans (R-1.13, tests/doku.mjs) vergleicht beides. Wer die Bean ändert, zieht diese Datei in derselben AppDesign-Version nach.
// demo(el, log) baut ‚Ausprobieren‘ mit der echten Bean aus v5/ und gibt eine Abmelde-Funktion zurück. Die Schaltflächen setzen required, disabled, readOnly und error (APD-149 Schritt 2.1).
// Die Bean in v5/ kennt diese Namen noch nicht: Dort wirkt dasselbe über Attribut und AD.field.setError. Fällt weg, sobald der Katalog v6/ lädt.
// ‚Nur lesen‘ sieht mit v5/ noch aus wie ein Feld zum Eingeben, und ‚Gesperrt‘ lässt dort die Einheit kräftig.
// Geprüft in tests/katalog.mjs (APD-149/S-70 bis APD-149/S-74, APD-149/S-102): #bkDcMoney (Betrag) und #bkDcKm (Kilometer), Werte in el.__decimal.
'use strict';
catalogBean({
  id: 'decimal', name: 'Zahlenfeld', area: 'Eingabe', icon: 'pencil', since: '5.19.0', section: '8, 15.11',
  abstract: 'Ein Feld für Beträge oder andere Zahlen mit Komma. Tausenderpunkte kommen beim Tippen von selbst, ein getippter Punkt gilt als Komma, der Cursor bleibt an seiner Ziffer. Was über die Höchstzahl der Stellen ginge, nimmt das Feld nicht an. Beim Verlassen kommen fehlende Nachkommastellen dazu.',
  create: 'AD.createDecimal(element, { … })',
  properties: [['maximumFractionDigits', '2', 'Höchstzahl der Nachkommastellen; so viele stehen nach dem Verlassen da.'],
    ['maximumIntegerDigits', '9', 'Höchstzahl der Ziffern vor dem Komma.'],
    ['usesGroupingSeparator', 'true', 'Tausenderpunkte.'],
    ['allowsZero', 'true', 'false: eine 0 wird beim Verlassen leer.'],
    ['unit', "''", 'Einheit rechts daneben, z. B. € oder km.'],
    ['placeholder', "''", 'Hellgraues Muster im leeren Feld; ohne Angabe aus den Stellen, z. B. 0,00.'],
    ['minimumWidth', "''", 'Text, der mindestens in das Feld passt, auch mit ⓧ.'],
    ['id', "''", 'Kennung des Eingabefelds.'], ['label', "''", 'Name für VoiceOver, wenn keine Bezeichnung daneben steht.'],
    ['value', 'null', 'Die Zahl oder null; setzen meldet nichts.']],
  readOnly: [['element', 'Das Eingabefeld.']],
  methods: [['string(number)', 'Text wie nach dem Verlassen, ohne Einheit – für Anzeige und Ausgabe. Mit AD.createDecimal(null, { … }) geht das auch ohne Feld.']],
  events: [['change', 'Bei jeder gültigen Eingabe – { value }.']],
  rules: [['R-5.1', 'Datums- und Zahlenfelder'], ['R-5.6', 'ⓧ in Textfeldern'], ['R-5.8', 'Bezeichnungen und Einheiten'], ['R-1.13', 'AD-Beans']],
  history: [['5.19.1', 'Ein eingefügter Betrag ersetzt den ausgewählten ganz, auch wenn beide gleich beginnen, und den vorhandenen, wenn er nicht zu ihm passt (P-148/1).'], ['5.19.0', 'Neu als AD-Bean (APD-149 Stufe 4); ersetzt die beiden Lösungen im Reiselogbuch und zwei Klassen in design.css.']],
  howTo: 'In ‚Betrag‘ eine lange Zahl tippen, dann den Cursor in die Mitte setzen und eine Ziffer ändern · in ‚Kilometer‘ eine dritte Ziffer tippen – das Feld nimmt sie nicht an · das Feld verlassen – die Nachkommastellen kommen dazu · ‚Gesperrt‘, ‚Nur lesen‘ und ‚Fehler‘ – so sieht der Betrag dann aus, ‚Pflichtfeld‘ hört man nur mit VoiceOver',
  demo(el, log) {
    el.innerHTML = `<div class="bk-felder"><div><label for="bkDcMoney">Betrag</label><div id="bkDcMoneyBox"></div></div><div><label for="bkDcKm">Kilometer</label><div id="bkDcKmBox"></div></div></div>
      <div class="bk-knoepfe">${[['required', 'Pflichtfeld'], ['disabled', 'Gesperrt'], ['readOnly', 'Nur lesen'], ['error', 'Fehler']].map(([state, name]) => `<button type="button" id="bkDc-${state}" data-state="${state}" aria-pressed="false">${name}</button>`).join(' ')}</div>`;
    const money = AD.createDecimal(el.querySelector('#bkDcMoneyBox'), { unit: '€', minimumWidth: '100.000,00', id: 'bkDcMoney', value: 4850 });
    const kilometres = AD.createDecimal(el.querySelector('#bkDcKmBox'), { maximumFractionDigits: 1, maximumIntegerDigits: 2, usesGroupingSeparator: false, allowsZero: false, unit: 'km', minimumWidth: '99,9', id: 'bkDcKm', value: 12.5 });
    el.__decimal = { bkDcMoney: money, bkDcKm: kilometres };
    const line = document.createElement('div'); line.className = 'warn'; line.hidden = true;   // nur für v5/
    const inV5 = { required: on => { if (on) money.element.setAttribute('aria-required', 'true'); else money.element.removeAttribute('aria-required'); }, disabled: on => { money.element.disabled = on; }, readOnly: on => { money.element.readOnly = on; },
      error: text => { el.querySelector('#bkDcMoneyBox').after(line); AD.field.setError(money.element, line, text); } };
    el.querySelectorAll('[data-state]').forEach(b => { b.onclick = () => {
      const { state } = b.dataset, on = b.getAttribute('aria-pressed') !== 'true', value = state === 'error' ? on ? 'Bitte den Betrag prüfen.' : '' : on;
      b.setAttribute('aria-pressed', String(on)); if (state in money) money[state] = value; else inV5[state](value); log(state, `Betrag: ${value === '' ? 'leer' : value}`);
    }; });
    const off = [['Betrag', money], ['Kilometer', kilometres]].map(([name, d]) => d.on('change', ({ value }) => log('change', `${name}: ${value === null ? 'null' : value}`)));
    return () => off.forEach(x => x());
  },
});
