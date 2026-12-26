// Prüf-Griff der Bean validation (Zentralkern-Architektur 15.3): das Fenster ‚Neuer Ausflug‘ im Katalog mit einem Pflichtfeld und einer Pflichtauswahl
import { fieldHandle } from '../field/handle.mjs';

export const validationHandle = page => {
  const dialog = page.getByRole('dialog', { name: 'Neuer Ausflug' }), button = name => dialog.getByRole('button', { name, exact: true });
  return {
    title: fieldHandle(page, 'bkVaTitle'),
    open: () => page.getByRole('button', { name: 'Neuer Ausflug', exact: true }).click(),
    isOpen: () => dialog.isVisible(),
    pick: kind => button(kind).click(),   // Wandern, Stadt, Strand
    done: () => button('Fertig').click(),
    cancel: () => button('Abbrechen').click(),
    discard: () => page.getByRole('button', { name: 'Änderungen verwerfen', exact: true }).click(),
    // Häkchen blau: es gibt etwas zu speichern
    doneBlue: () => button('Fertig').evaluate(b => b.classList.contains('primary')),
    // zu lesende Meldungen: Titel, Art
    warnings: () => dialog.evaluate(d => ['#bkVaTitleWarn', '#bkVaKindWarn'].map(s => { const w = d.querySelector(s); return w.hidden || !w.getClientRects().length ? '' : w.textContent; })),
    // Meldung direkt unter ihrem Abschnitt, Farbe
    warningLayout: () => dialog.evaluate(d => ['#bkVaTitleWarn', '#bkVaKindWarn'].filter(s => !d.querySelector(s).hidden).map(s => { const w = d.querySelector(s), r = w.getBoundingClientRect(), a = w.previousElementSibling.getBoundingClientRect(); return { below: r.top >= a.bottom - 1 && r.top - a.bottom < 60, colour: getComputedStyle(w).color }; })),
    announced: () => dialog.locator('.live-region').textContent({ timeout: 500 }).catch(() => null),
    focused: () => page.evaluate(() => document.activeElement?.id || document.activeElement?.dataset.kind || ''),
    labels: () => dialog.locator('label').allTextContents(),
  };
};
