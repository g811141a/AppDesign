// Prüf-Griff der Bean alert (Zentralkern-Architektur 15.3): das eine Hinweisfenster der Seite
export const alertHandle = page => {
  const box = page.getByRole('dialog');
  return {
    isOpen: () => box.isVisible(),
    title: () => box.getByRole('heading').textContent(),
    text: () => box.locator('.ad-alert-message').innerText(),
    close: () => box.getByRole('button', { name: 'Schließen' }).click(),
    escape: () => page.keyboard.press('Escape'),
    action: () => box.locator('.ad-alert-button').click(),
    // even: beide Zeilen des Titels etwa gleich lang · cut: word als Titel ragt hinaus. Danach steht wieder der alte da
    titleShape: word => box.evaluate((d, word) => { const h3 = d.querySelector('h3'), range = document.createRange(), old = h3.textContent; range.selectNodeContents(h3); const widths = [...range.getClientRects()].map(r => r.width);
      h3.textContent = word; const cut = h3.scrollWidth > h3.clientWidth; h3.textContent = old; return { even: widths.length === 2 && Math.min(...widths) > Math.max(...widths) * .6, cut }; }, word),
    // Lage im Fenster, Zeilen des Dateinamens, ob der Text rollt
    layout: () => box.evaluate(d => { const r = d.getBoundingClientRect(), n = d.querySelector('.fname'), body = d.querySelector('.dlg-body'), h3 = d.querySelector('h3'), tops = [...n?.querySelectorAll('.fw') ?? []].map(w => w.getBoundingClientRect().top).sort((a, b) => a - b);
      return { width: r.width, height: r.height, centred: Math.abs(r.left + r.right - innerWidth) <= 2 && Math.abs(r.top + r.bottom - innerHeight) <= 2, margin: Math.min(r.left, r.top, innerWidth - r.right, innerHeight - r.bottom),
        titleLines: Math.round(h3.getBoundingClientRect().height / parseFloat(getComputedStyle(h3).lineHeight)), titleCut: h3.scrollWidth > h3.clientWidth,
        lines: tops.filter((t, i) => !i || t - tops[i - 1] > 5).length, textCentred: getComputedStyle(d.querySelector('.ad-alert-message')).textAlign === 'center', scrolls: body.scrollHeight > body.clientHeight + 1 }; }),
  };
};
