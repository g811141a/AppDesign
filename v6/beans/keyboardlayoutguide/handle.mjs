// Prüf-Griff der Bean keyboardlayoutguide (Zentralkern-Architektur 15.3): Felder antippen, die Tastatur kommt aus dem Safari-Modell (tests/safari.mjs), weil kein Browser der Prüfumgebung eine hat
import { STILL_LEISTEN, STILL_LINKS } from '../../../tests/ablauf.mjs';
import { safariModell } from '../../../tests/safari.mjs';
import { fingerTipp } from '../../../tests/tippen.mjs';

export const keyboardHandle = page => {
  const field = id => page.locator(`#${id}`);
  return {
    // device: iPhone hoch, iPhone quer, iPad quer, iPad hoch. Ab jetzt öffnet ein Feld mit Fokus die Tastatur, ohne Feld schließt sie sich
    install: device => safariModell(page, device, { auto: true, leisten: STILL_LEISTEN, links: STILL_LINKS }),
    tap: id => fingerTipp(page, field(id)),
    leave: () => page.evaluate(() => document.activeElement?.blur()),
    keyboardKey: () => page.evaluate(() => window.__safari.tastatur(false)),   // Tastatur-Taste am iPad: Die Tastatur geht zu, das Feld merkt nichts
    // Auf die Tastatur warten, bis die Seite ruht, macht danach settle()
    opened: () => page.waitForFunction(() => window.__safari.offen && visualViewport.height < innerHeight + scrollY - 80), closed: () => page.waitForFunction(() => !window.__safari.offen && visualViewport.height >= innerHeight + scrollY - 80),
    // Feld an den unteren Rand des Inhalts: dort läge es am tiefsten unter der Tastatur. Ein Finger beendet vorher das Festhalten nach dem Antippen
    toBottom: id => field(id).evaluate(f => { const c = f.closest('.dlg-body, #app > .rolle'); c.dispatchEvent(new Event('touchstart', { bubbles: true })); c.scrollTop += f.getBoundingClientRect().bottom - (c.getBoundingClientRect().bottom - 24); }),
    toTop: id => field(id).evaluate(f => { const c = f.closest('.dlg-body, #app > .rolle'); c.dispatchEvent(new Event('touchstart', { bubbles: true })); c.scrollTop += f.getBoundingClientRect().top - c.getBoundingClientRect().top - 60; }),
    scrollTo: (id, y) => field(id).evaluate((f, y) => { const c = f.closest('.dlg-body, #app > .rolle'); c.scrollTop = y; }, y),
    // Alles in px auf dem Bildschirm. gap: Luft zwischen Feld und Tastatur, caretGap: dasselbe für die letzte Zeile (Cursor am Ende), space: Platz unter dem Inhalt
    look: id => field(id).evaluate(f => {
      const o = visualViewport.offsetTop, r = f.getBoundingClientRect(), c = f.closest('.dlg-body, #app > .rolle'), b = c.getBoundingClientRect(), s = getComputedStyle(f), d = f.closest('dialog')?.getBoundingClientRect(), v = n => parseFloat(document.documentElement.style.getPropertyValue(n)), h = visualViewport.height;
      return { open: !!window.__safari?.offen, focus: document.activeElement === f, gap: Math.round(h - (r.bottom - o)), caretGap: Math.round(h - (r.bottom - o - parseFloat(s.paddingBottom) - parseFloat(s.borderBottomWidth))), line: parseFloat(s.lineHeight), underTop: r.top >= b.top - 1, header: Math.round((document.querySelector('.ad-navigationbar')?.getBoundingClientRect().top ?? 0) - o),
        scrollTop: c.scrollTop, space: parseFloat(c.style.getPropertyValue('--platz')) || 0, vars: { top: v('--vv-top'), height: v('--vv-h'), bottom: v('--vv-bottom'), dialog: v('--dlg-max') }, visible: h, dialog: d && { top: Math.round(d.top - o), bottom: Math.round(h - (d.bottom - o)), height: Math.round(d.height) } };
    }),
  };
};
