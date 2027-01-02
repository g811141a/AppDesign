/* ---------- AD-Bean textview: Mehrzeiliges Textfeld (seit 5.19.0, APD-149 Stufe 4, R-5.2, R-4.5, R-1.13) ---------- */

// Vorschläge und Smileys in ein mehrzeiliges Feld setzen; bis 5.18.0 appendLine und insertEmoji im Reiselogbuch (RLB-123, RLB-94, APD-126/W-4).
// ⓧ, Mitwachsen, Cursor am Ende und Großbuchstabe kommen aus der AD-Bean field.
// Namen nach Vorbild (Zusammenarbeit 1): UIKit UITextView.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createTextview(textarea, { text }) – für ein vorhandenes mehrzeiliges Feld (AD.createTextview); ohne text bleibt sein Inhalt
//   t.text – lesen und setzen; das Feld wächst mit, setzen meldet nichts
//   t.appendLine(text) – Vorschlag als neue Zeile nach der letzten, auch wenn der Cursor woanders steht; leerer Text hängt eine leere Zeile an, ist die
//     letzte schon leer, keine zweite. Danach steht der Cursor am Ende; liegt die Zeile unter dem Bereich, rollt er zu ihr (R-4.5)
//   t.insertSymbol(symbol) – Smiley an der Stelle des Cursors: in einer leeren Zeile und hinter Smileys daneben, sonst in einer neuen Zeile
//   t.on('change', ({ text }) => …) – bei jeder Eingabe und nach beiden Methoden; on gibt eine Abmelde-Funktion zurück
function createTextview(textarea, { text } = {}) {
  const hoerer = { change: new Set() }, f = textarea instanceof HTMLTextAreaElement ? textarea : null;
  const melde = () => hoerer.change.forEach(fn => { try { fn({ text: f.value }); } catch (e) { console.error(e); } });
  // Die Eingabe meldet sich wie beim Tippen (input): das Feld wächst mit, das ⓧ steht richtig, ein Rückgängig nach dem Leeren verfällt (R-5.6)
  const put = (text, pos, preventScroll) => {
    f.value = text;
    f.focus({ preventScroll });
    f.setSelectionRange(pos, pos);
    f.dispatchEvent(new Event('input', { bubbles: true }));
  };
  // liegt das Ende des Felds unter dem Bereich (bei offener Tastatur endet er über ihr), rollt er so weit, dass es zu sehen ist
  const reveal = () => {
    const c = f.closest('.dlg-body, .rolle'), d = c ? f.getBoundingClientRect().bottom - (c.getBoundingClientRect().bottom - 16) : 0;
    if (d > 0) c.scrollTop += d;
  };
  const bean = {
    get text() { return f ? f.value : ''; },
    set text(v) { if (!f) return; f.value = v ?? ''; field.sizeToFit(f); },
    appendLine(text = '') {
      if (!f) return;
      const v = f.value, next = v + (v && !v.endsWith('\n') ? '\n' : '') + text;
      put(next, next.length, true);
      reveal();
    },
    insertSymbol(symbol) {
      if (!f || !symbol) return;
      const v = f.value, pos = f.selectionStart ?? v.length, start = pos ? v.lastIndexOf('\n', pos - 1) + 1 : 0, head = v.slice(start, pos);
      const alone = graphemes(head).every(g => isEmoji(g) || /^\s+$/.test(g));
      const before = alone ? v.slice(0, start) + head.trimEnd() + symbol + ' ' : v.slice(0, pos) + '\n' + symbol + ' ';
      put(before + v.slice(pos).replace(/^[ \t]+/, ''), before.length, false);   // seit 5.25.0 (APD-149/S-84, R-5.2): stand der Cursor vor einem Leerzeichen, blieben sonst zwei
    },
    on(name, fn) { const h = hoerer[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
  if (!f) { console.error('textview: textarea fehlt'); return bean; }
  f.dataset.adBean = 'textview';
  if (text !== undefined) bean.text = text;
  f.addEventListener('input', melde);
  return bean;
}

