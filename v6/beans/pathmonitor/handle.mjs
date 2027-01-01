// Prüf-Griff der Bean pathmonitor (Zentralkern-Architektur 15.3): Netz aus und an wie Safari es meldet, die kurze Meldung unten und die graue Zeile im Fuß der Liste
const TOAST = '.ad-pathmonitor-toast', LINE = '.ad-pathmonitor-line';
export const pathmonitorHandle = page => ({
  // über die Schaltflächen der Vorführung
  tap: on => page.locator(on ? '#bkPmAn' : '#bkPmAus').click(),
  // ohne Schaltfläche, z. B. solange die Startliste oder ein Fenster davor ist
  net: on => page.evaluate(on => { dispatchEvent(new Event(on ? 'online' : 'offline')); }, on),
  close: () => page.locator(TOAST).click(),
  // status, alle Meldungen und alle sichtbaren Zeilen mit ihrem Ort (Vorführung oder Liste)
  state: () => page.evaluate(([TOAST, LINE]) => ({ status: AD.pathmonitor.status, toasts: [...document.querySelectorAll(TOAST)].map(t => t.innerText.replace(/\s+/g, ' ').trim()),
    lines: [...document.querySelectorAll(LINE)].filter(l => l.getClientRects().length).map(l => `${l.closest('#side') ? 'Liste' : 'Seite'}: ${l.innerText.trim()}`) }), [TOAST, LINE]),
  // merkt sich die Meldung bzw. sagt, ob es noch dieselbe ist
  mark: () => page.locator(TOAST).evaluate(t => { t.__marked = true; }), marked: () => page.locator(TOAST).evaluate(t => Boolean(t.__marked)),
  toast: () => page.locator(TOAST).evaluate(t => {
    const r = t.getBoundingClientRect(), side = document.querySelector('#side'), free = document.documentElement.classList.contains('phone') || side.hidden ? 0 : side.getBoundingClientRect().right, c = getComputedStyle(t), s = t.querySelector('svg').getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    const boxes = [...document.querySelectorAll('.ad-scrollview-buttons, .side-foot .bhint, .side-foot .ad-pathmonitor-line, .ad-notice.floating')].filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && !e.matches('.unavailable, .off') && (!e.closest('#side') || !free)).map(e => e.getBoundingClientRect());
    return { offset: Math.abs(r.left + r.width / 2 - (free + innerWidth) / 2), left: r.left - free, right: innerWidth - r.right, bottom: innerHeight - r.bottom, top: r.top, overlaps: boxes.filter(b => b.left < r.right && b.right > r.left && b.top < r.bottom && b.bottom > r.top).length, above: Math.min(...boxes.map(b => b.top - r.bottom)),
      icon: [s.width, s.height], role: t.getAttribute('role'), // front: bis Schritt 2.3 zählte über einem Fenster nur die oberste Ebene, das Fenster sperrte die Meldung für den Finger. hit: Ein Tipp trifft sie
      front: document.querySelector('dialog[open]') ? t.matches(':popover-open') : Boolean(hit && t.contains(hit)), hit: Boolean(hit && t.contains(hit)), width: r.width, background: c.backgroundColor, iconGrey: getComputedStyle(t.querySelector('svg')).color === getComputedStyle(document.querySelector('.ad-pathmonitor-line')).color, cut: [...t.querySelectorAll('b, small')].some(e => e.scrollWidth > e.clientWidth + 1) };
  }),
  // zu sehende Meldungen, auch im Abbild eines Fensters, das gerade hinausgleitet
  shown: () => page.evaluate(TOAST => [...document.querySelectorAll(TOAST)].filter(t => t.getClientRects().length).length, TOAST),
  // Fläche der Meldung samt Schatten für die gewollten Unterschiede im Bild: ein leeres <style>, das übergeht der Vergleich, zu sehen ist es nicht
  area: () => page.evaluate(TOAST => { const r = document.querySelector(TOAST).getBoundingClientRect(), a = document.querySelector('#pmArea') ?? document.body.appendChild(Object.assign(document.createElement('style'), { id: 'pmArea' }));
    a.style.cssText = `display:block;position:fixed;opacity:0;pointer-events:none;left:${r.left - 14}px;top:${r.top - 4}px;width:${r.width + 28}px;height:${r.height + 26}px`; }, TOAST),
  // ‚Nach oben / Ans Ende‘ und die Karte ‚Neue Version‘: Breite, was übereinander liegt, und wie weit die Meldung über ihnen steht
  around: () => page.evaluate(TOAST => { const box = s => { const e = document.querySelector(s); return e?.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' ? e.getBoundingClientRect() : null; }, cross = (a, b) => Boolean(a && b && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top);
    const t = box(TOAST), b = box('.ad-scrollview-buttons'), c = box('.ad-notice.floating'), gap = (a, b) => a && b ? Math.round(b.top - a.bottom) : null;
    return { buttons: Boolean(b), width: t && Math.round(t.width), overlaps: [cross(t, b), cross(t, c), cross(c, b)], aboveButtons: gap(t, b), aboveCard: gap(t, c), beside: t && b ? Math.round(b.left - t.right) : null, cardBeside: c && b ? Math.round(b.left - c.right) : null, cardAbove: gap(c, b), inside: !t || t.left >= 0 && t.right <= innerWidth && t.top >= 0 }; }, TOAST),
  // ein Fenster oder Hinweisfenster über der Seite, der Inhalt des Fensters rollt
  sheet: (title = 'Fenster') => page.evaluate(title => { window.pmSheet = AD.presentation.present('sheet', `<form method="dialog">${AD.dlgHead(title)}<div class="dlg-body"><input aria-label="Titel"><p>${'Inhalt<br>'.repeat(60)}</p></div></form>`, {}); }, title),
  alert: () => page.evaluate(() => { AD.alert.showModal('Hinweis', 'Text'); }),
  card: () => page.evaluate(() => { const e = document.createElement('div'); e.id = 'pmCard'; e.setAttribute('role', 'region'); e.setAttribute('aria-label', 'Neue Version'); document.body.append(e); window.pmCard = AD.createNotice(e, { style: 'floating', message: 'Neue Version', closable: true, buttons: [{ id: 'x', label: 'Neu laden', primary: true }] }); }),
  // graue Zeile in der Liste: Schrift, Icon, Lage und ob der letzte Eintrag darüber endet
  line: () => page.evaluate(async () => { const l = document.querySelector('#side .ad-pathmonitor-line'), list = document.querySelector('#side .side-list'), at = list.scrollTop, r = l.getBoundingClientRect(), s = l.querySelector('svg').getBoundingClientRect(), c = getComputedStyle(l), side = document.querySelector('#side').getBoundingClientRect();
    list.scrollTop = 1e6; await window.__idle(); const last = [...list.querySelectorAll('.side-row')].at(-1).getBoundingClientRect().bottom; list.scrollTop = at; await window.__idle();
    return { font: c.fontSize, icon: [s.width, s.height], centred: Math.abs(r.left + r.right - side.left - side.right) <= 2, bottom: side.bottom - r.bottom, lastAbove: last <= r.top + .5 }; }),
  said: () => page.evaluate(() => [...document.querySelectorAll('.live-region')].map(a => `${a.parentElement.id || a.parentElement.tagName}: ${a.textContent}`)),
});
