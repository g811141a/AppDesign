// Prüf-Griff der Bean dateformatter (Zentralkern-Architektur 15.3): im Katalog ein Datum wählen, die acht Texte lesen
export const dateformatterHandle = page => ({
  choose: date => page.locator('#bkDfDate').fill(date),
  texts: () => page.locator('#bkDfList .irow').evaluateAll(l => Object.fromEntries(l.map(r => [r.querySelector('small').textContent, r.querySelector('b').textContent]))),
  // [[date, style, { separator }], …] → Texte
  strings: list => page.evaluate(l => l.map(a => AD.dateformatter.string(...a)), list),
});
