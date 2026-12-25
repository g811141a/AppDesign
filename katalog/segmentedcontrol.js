// Bean-Katalog (AppDesign katalog/, APD-140, seit 4.65.0) – AD-Bean `segmentedcontrol` (Auswahl-Kapsel und Wischzeile, seit 5.13.0, APD-135 Schritt 4).
// Kennung, Bereich, Anlegen, Schnittstelle (properties, readOnly, methods, events) und Regeln wie in der Liste der AD-Beans (Designrichtlinie 15);
// checkBeans (R-1.13, tests/doku.mjs) vergleicht beides. Wer die Bean ändert, zieht diese Datei in derselben AppDesign-Version nach.
// demo(el, log) baut ‚Ausprobieren‘ mit der echten Bean aus v5/ (eine für die ganze Seite) und gibt eine Abmelde-Funktion zurück. Geprüft in tests/katalog.mjs
// (APD-135/T-38 bis T-41): Kapsel mit 14 Tagen #bkScKapsel (wischt; Antippen schaltet aria-pressed), Kapsel mit 3 Einträgen #bkScPasst (passt ganz) und
// Wischzeile #bkScZeile (row: true, eine Zeile Text) – je die Rollfläche (id an .ad-segmentedcontrol-scroll); refresh(el) nach dem Aufbau.
'use strict';
catalogBean({
  id: 'segmentedcontrol', name: 'Auswahl-Kapsel', area: 'Eingabe', icon: 'ellipsis', since: '5.13.0', section: '15.5, 15.12',
  abstract: 'Mehrere Auswahl-Schaltflächen in einer Kapsel; ist sie zu schmal, wischt der Inhalt seitlich – Verlauf und kleiner Pfeil am Rand zeigen, wo es weitergeht. Als Wischzeile (row: true) dasselbe für eine Zeile Text ohne Kapsel-Form.',
  create: 'ui.js legt die eine Bean der Seite an (AD.segmentedcontrol)',
  properties: [],
  readOnly: [],
  methods: [['html(buttons, { id, row })', 'Kapsel mit den Schaltflächen (HTML); id an der Rollfläche; row: true = Wischzeile ohne Kapsel-Form, z. B. Reisemittel im Kopf am iPhone.'],
    ['refresh(root)', 'Verlauf und Pfeile für neue Kapseln und Zeilen in root, nach dem Aufbau; Rollen, Drehen und Größenänderung stellen beides von selbst neu (ein Fenster stellt ui.js selbst).'],
    ['control(element, { attribute, selection, allowsMultipleSelection })', 'Die Schaltflächen in element als Auswahl; Ergebnis mit selection (lesen und setzen) und on(\'change\', ({ value, selected })).']],
  events: [],
  rules: [['R-5.4', 'Auswahl-Kapsel und Wischzeile'], ['R-3.1', 'Kapsel'], ['R-1.13', 'AD-Beans']],
  history: [['5.26.0', 'Neu: control – Auswahl mit selection und change (APD-200); Reiselogbuch 3.83.0 nutzt es für Wetter und Reisemittel.'], ['5.13.0', 'Neu als AD-Bean (APD-135 Schritt 4); ersetzt AD.capHtml, AD.scrollRowHtml und AD.mountCap; Klassen englisch: ad-segmentedcontrol, ad-segmentedcontrol-row, ad-segmentedcontrol-scroll, ad-segmentedcontrol-arrow; Reiselogbuch 3.70.0.']],
  howTo: 'Die obere Kapsel seitlich wischen – am Anfang steht nur ›, in der Mitte beide Pfeile, am Ende nur ‹ · antippen wählt einen Tag (auch unter dem Pfeil), die Breite bleibt · die Kapsel mit drei Einträgen passt ganz: weder Verlauf noch Pfeil · die Wischzeile darunter wischt wie die Kapsel, ohne Kapsel-Form.',
  demo(el, log) {
    const s = AD.segmentedcontrol;
    const TAGE = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag', 'Feiertag', 'Brückentag', 'Urlaubstag', 'Reisetag', 'Ruhetag', 'Markttag', 'Wandertag'];
    const knoepfe = (liste, vorsilbe) => liste.map((t, i) => `<button type="button" data-${vorsilbe}="${i}">${AD.esc(t)}</button>`).join('');
    el.innerHTML = `<div class="bk-sc chips">${s.html(knoepfe(TAGE, 'tag'), { id: 'bkScKapsel' })}</div>
      <div class="bk-sc chips">${s.html(knoepfe(['Hell', 'Dunkel', 'Automatisch'], 'wahl'), { id: 'bkScPasst' })}</div>
      <p class="hint bk-anleitung">Wischzeile (row: true):</p>
      <div class="bk-sc">${s.html(AD.esc('🚗 Pkw, 🚆 Zug, 🚲 Fahrrad, ✈️ Flugzeug, 🚙 Leihwagen, 🚢 Schiff, 🚐 Wohnmobil, 🚶 zu Fuß, 🚌 Bus, 🚕 Taxi'), { id: 'bkScZeile', row: true })}</div>`;
    const name = (id, value) => el.querySelector(`${id} [data-tag="${value}"], ${id} [data-wahl="${value}"]`)?.textContent || value;
    s.control(el.querySelector('#bkScKapsel'), { attribute: 'tag', selection: ['0'] }).on('change', ({ value, selected }) => log(selected ? 'gewählt' : 'abgewählt', name('#bkScKapsel', value)));
    s.control(el.querySelector('#bkScPasst'), { attribute: 'wahl', selection: ['0'], allowsMultipleSelection: false }).on('change', ({ value }) => log('gewählt', name('#bkScPasst', value)));
    s.refresh(el);
    return () => { el.innerHTML = ''; };
  },
});
