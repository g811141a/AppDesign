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

// Gewollter Unterschied zu 5.26.0 für changes, auch in den Prüfungen anderer Beans: Ein langer Titel steht in zwei Zeilen. Der Kopf ist dadurch 12 px höher,
// das Fenster beginnt 6 px weiter oben, das x rückt mit in die Mitte. high, top: Höhe und Oberkante des Fensters in 5.26.0 · steps: Schritte mit dem
// offenen Fenster · after: Schritte danach, in denen es noch mit dieser Lage im Dokument steht
export const WRAPPED = 'Schritt 2.4, Frage 8 (Nutzer 01.01.2027): Ein langer Titel im Hinweisfenster bricht um, statt mit … zu enden';
export function wrappedTitle({ view, browser, high, top, steps, after = [] }) {
  const [side, right] = { chromium: [53.59, 290.39], webkit: [53.61, 290.41] }[browser], [left, rest] = view === 'iPad' ? [417, [770, '; max-width: none; width: 360px']] : [21, [780, '']];
  const round = n => Math.round(n * 100) / 100, more = round(high + 12), text = round(high - 68), mid = round(side + 28), FORM = 'body > dialog#msg > form', HEAD = 'dialog#msg > form > div > div';
  const size = (path, now, was) => ({ text: `${path}: Lage und Größe [${now}] statt [${was}]`, steps }), style = y => `‚--msg-max: ${rest[0]}px; inset: ${y}px auto auto ${left}px; margin: 0px${rest[1]}‘`;
  return [size('html > body > dialog#msg', [left, top - 6, 360, more], [left, top, 360, high]), { text: `html > body > dialog#msg: style ${style(top - 6)} statt ${style(top)}`, steps: [...steps, ...after] },
    size(`html > ${FORM}`, [0, 0, 360, more], [0, 0, 360, high]), size(`${FORM} > div`, [0, 0, 360, 80], [0, 0, 360, 68]), size(`${FORM} > div`, [0, 80, 360, text], [0, 68, 360, text]),
    size(HEAD, [16, 18, side, 44], [16, 12, side, 44]), size(HEAD, [mid, 12, 196.8, 56], [mid, 20, 196.8, 28]), size(HEAD, [right, 40, 53.61, 0], [right, 34, 53.61, 0]), size('form > div > div > h3#msgTitel', [0, 0, 196.8, 56], [0, 0, 196.8, 28]),
  ].map(c => ({ ...c, why: WRAPPED, view, browser }));
}
