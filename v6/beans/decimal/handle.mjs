// Prüf-Griff der Bean decimal (Zentralkern-Architektur 15.3): was ein Nutzer mit dem Zahlenfeld tut und sieht, ohne das Innere der Bean
import { fingerTipp } from '../../../tests/tippen.mjs';

// object: Ausdruck, der in der Seite die Bean liefert, für alles über ihre Schnittstelle
export const decimalHandle = (page, id, object = `document.querySelector('#bkProbe').__decimal['${id}']`) => {
  const input = page.locator(`#${id}`), button = page.locator(`#${id} + .ad-field-clear`), box = input.locator('..');
  // Eine Anfrage je Aufruf statt fünf: In WebKit kostet jede rund 25 ms
  const inPage = (work, arg) => page.evaluate(`(${work})(${object}, document.getElementById('${id}'), ${JSON.stringify(arg ?? null)})`);
  return {
    // wie die App: Wert setzen und lesen
    set: value => inPage('(d, f, v) => { d.value = v; }', value),
    value: () => inPage('d => d.value'),
    // verlassen, Wert setzen, Cursor hinein, warten, bis field ihn ans Ende gesetzt hat
    start: value => inPage('(d, f, v) => { document.activeElement?.blur(); d.value = v; f.focus(); return window.__idle(); }', value),
    // [Text mit | am Cursor, value] und dasselbe ohne Cursor
    read: () => inPage('(d, f) => [`${f.value.slice(0, f.selectionStart)}|${f.value.slice(f.selectionStart)}`, d.value]'),
    readPlain: () => inPage('(d, f) => [f.value, d.value]'),
    // die Seite setzt value am Eingabefeld und meldet input, ohne Auswahl und Text
    replace: text => inPage("(d, f, x) => { f.value = x; f.dispatchEvent(new Event('input', { bubbles: true })); }", text),
    tap: () => input.click(),
    focus: () => input.focus(),
    leave: () => input.blur(),
    type: text => page.keyboard.type(text),
    press: key => page.keyboard.press(key),
    paste: text => page.keyboard.insertText(text),   // ersetzt die Auswahl wie Einfügen
    select: (from, to = from) => input.evaluate((f, [a, b]) => f.setSelectionRange(a, b), [from, to]),
    selectAll: () => input.evaluate(f => f.select()),
    clear: () => button.click(),
    undo: () => button.and(page.locator('.undo')).click(),
    // wie ein Finger, 130 ms: Ergebnis ist, was beim Halten zu sehen war (tests/tippen.mjs)
    pressClear: () => fingerTipp(page, button),
    text: () => input.inputValue(),
    // Text mit | am Cursor, z. B. ‚12|,5‘
    textWithCursor: () => input.evaluate(f => `${f.value.slice(0, f.selectionStart)}|${f.value.slice(f.selectionStart)}`),
    pattern: () => input.evaluate(f => f.matches(':placeholder-shown') ? f.placeholder : ''),
    // Meldung unter dem Feld und was VoiceOver dazu sagt
    error: () => input.evaluate(f => { const e = document.getElementById(f.getAttribute('aria-describedby')); return [e?.checkVisibility() ? e.textContent : '', f.getAttribute('aria-invalid')]; }),
    required: async () => await input.getAttribute('aria-required') === 'true',
    blocked: () => input.isDisabled(),
    unit: () => box.locator('.ad-decimal-unit').textContent(),
    // Lage: rechtsbündig, passt die Zahl ins Feld, liegt ⓧ darin, bleibt alles in der Seite
    layout: () => input.evaluate(f => { const r = f.getBoundingClientRect(), x = f.parentElement.querySelector('.ad-field-clear')?.getBoundingClientRect(), u = f.parentElement.querySelector('.ad-decimal-unit').getBoundingClientRect();
      return { width: r.width, right: getComputedStyle(f).textAlign === 'right', fits: f.scrollWidth <= f.clientWidth + 1, clearInside: !!x?.width && x.left >= r.left && x.right <= r.right + 1, clearAt: x ? [Math.round(r.right - x.right), Math.round(x.top + x.height / 2 - r.top)] : null, unitBeside: u.left >= r.right && u.top < r.bottom && u.bottom > r.top, inPage: u.right <= innerWidth - 16 }; }),
  };
};
