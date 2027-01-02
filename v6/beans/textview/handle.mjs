// Prüf-Griff der Bean textview (Zentralkern-Architektur 15.3): alles, was ein Textfeld kann (field), dazu Vorschlag, leere Zeile und Smiley antippen. prefix: bkTv auf der Seite, bkTw im Fenster
import { fieldHandle } from '../field/handle.mjs';

export const textviewHandle = (page, prefix) => {
  const input = page.locator(`#${prefix}Text`), tap = k => page.locator(`#${prefix}${k}`).click();
  return {
    ...fieldHandle(page, `${prefix}Text`),
    suggest: () => tap('Line'), emptyLine: () => tap('Empty'), smiley: () => tap('Symbol'),
    // Ende des Felds: ganz im Rollbereich zu sehen
    endVisible: () => input.evaluate(f => f.getBoundingClientRect().bottom <= f.closest('.dlg-body, .rolle').getBoundingClientRect().bottom + 1),
    // Der Inhalt der Seite meldet ein Rollen, ohne sich zu bewegen
    contentScrolled: () => page.evaluate(() => AD.scrollview.element?.dispatchEvent(new Event('scroll'))),
    scrollTop: to => input.evaluate((f, to) => { const c = f.closest('.dlg-body, .rolle'); if (to !== undefined) c.scrollTop = to; return c.scrollTop; }, to),
  };
};
