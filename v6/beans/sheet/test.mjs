// Prüfungen der Bean sheet (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs sheet
// NUR EIN ANFANG: Er zeigt, wie man eine Bean ohne eigene Vorführung prüft (catalog). Noch offen: alle Zeilen in rules bis auf Kopfzeile, Lage und Breite, dazu handle.mjs.
const sheet = page => page.getByRole('dialog', { name: 'Eintrag bearbeiten' });

export default {
  catalog: 'field',   // dort öffnet ‚Im Fenster öffnen‘ ein Fenster
  steps: [
    ['Fenster offen', async t => {
      await t.page.locator('#bkFiOpen').click(); await t.settle();
      t.is('R-4.4 x links, Titel, Häkchen rechts', await sheet(t.page).locator('.dlg-head').evaluate(h => [...h.querySelectorAll('button, h3')].map(e => e.getAttribute('aria-label') ?? e.textContent)), ['Abbrechen', 'Eintrag bearbeiten', 'Fertig']);
      const r = await sheet(t.page).evaluate(d => { const r = d.getBoundingClientRect(); return { centred: Math.abs(r.left + r.right - innerWidth) <= 2, top: r.top, bottom: innerHeight - r.bottom, share: r.width / innerWidth, width: r.width }; });
      t.ok(`R-4.6, R-4.8 mittig, mindestens 10 px Rand, höchstens 90 % breit (${JSON.stringify(r)})`, r.centred && r.top >= 10 && r.bottom >= 10 && r.share <= 0.901 && (t.phone || r.width >= 480));
    }],
    ['Fenster zu', async t => { await sheet(t.page).getByRole('button', { name: 'Abbrechen' }).click(); await t.settle(); t.is('ohne Änderung schließt x sofort', await t.page.locator('dialog[open]').count(), 0); }],
  ],
  counterchecks: {
    rule: { red: ['test'], both: true, file: 'beans/sheet/bean.js', from: "aria-label=\"${check ? 'Abbrechen' : 'Schließen'}\"", to: "aria-label=\"${check ? 'Schließen' : 'Abbrechen'}\"", steps: ['Fenster offen'] },
    structure: { red: ['compare'], file: 'beans/sheet/bean.js', from: "if (s) { s.id ||= d.id + 'Zusatz'; d.setAttribute('aria-describedby', s.id); } else d.removeAttribute('aria-describedby');", to: "d.setAttribute('aria-describedby', 'x');", steps: ['Fenster offen'] },
    appearance: { red: ['picture'], file: 'beans/sheet/bean.css', from: 'dialog::backdrop { background: rgba(0,0,0,.35); }', to: 'dialog::backdrop { background: rgba(0,0,0,.35); } .dlg-head h3 { color: #060; }', steps: ['Fenster offen'] },
    contrast: { red: ['accessibility'], both: true, file: 'beans/sheet/bean.css', from: 'dialog::backdrop { background: rgba(0,0,0,.35); }', to: 'dialog::backdrop { background: rgba(0,0,0,.35); } .dlg-head h3 { color: #aaa; }', steps: ['Fenster offen'], theme: 'light' },   // im Fenster misst axe-core nicht, die eigene Rechnung schon
  },
};
