// beans/decimal/handle.mjs – Schritte für Prüfungen, ohne das Innere der Bean zu verraten
export const decimalHandle = (page, id) => {
  const input = page.locator(`#${id}`);
  return {
    type: async text => { await input.click(); await input.pressSequentially(text); },
    leave: () => input.blur(),
    text: () => input.inputValue(),
  };
};
