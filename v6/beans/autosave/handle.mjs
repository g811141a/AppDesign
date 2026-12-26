// Prüf-Griff der Bean autosave (Zentralkern-Architektur 15.3): das Fenster ‚Notiz‘ im Katalog, was darunter gespeichert steht
import { fieldHandle } from '../field/handle.mjs';

export const autosaveHandle = page => {
  const dialog = page.getByRole('dialog', { name: 'Notiz' }), button = name => dialog.getByRole('button', { name, exact: true });
  return {
    text: fieldHandle(page, 'bkAsText'),
    open: () => page.getByRole('button', { name: 'Notiz bearbeiten', exact: true }).click(),
    isOpen: () => dialog.isVisible(),
    done: () => button('Fertig').click(),
    // Mit ⌘. wie an der Tastatur: Beim Finger misst die Sprechblase das x, während es noch kleiner wird, und steht je nach Augenblick 0,02 px anders. Der Finger auf x gehört zu sheet
    cancel: () => page.keyboard.press('Escape'),
    discard: () => page.getByRole('button', { name: 'Änderungen verwerfen', exact: true }).click(),
    keepEditing: () => page.getByRole('button', { name: 'Weiter bearbeiten', exact: true }).click(),
    asks: () => page.getByRole('button', { name: 'Änderungen verwerfen', exact: true }).isVisible(),
    saved: async () => (await page.locator('#bkAsStand').textContent()).replace('Gespeichert: ', ''),
    line: async () => (await dialog.locator('.dlg-head .sub').allTextContents()).join(''),   // Zeile unter dem Titel
    announced: () => page.locator('.live-region').allTextContents(),
    // App geht in den Hintergrund bzw. die Seite wird verlassen
    background: () => page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); delete document.visibilityState; }),
    foreground: () => page.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); }),
    leavePage: () => page.evaluate(() => { dispatchEvent(new Event('pagehide')); }),
  };
};
