const popoverHoles = new WeakMap();   // Schaltfläche → () => Rechteck, das beim Grau der Sprechblase frei bleibt. swipeactions trägt hier die offene Kachel samt Kapseln ein
// Abfrage als Sprechblase an der angetippten Schaltfläche. Seit 4.60.0 (APD-30/V-7, V-8, R-1.4): alles daneben ist eingegraut (Schwarz 20 %)
// und gesperrt – daneben tippen ändert nichts; Esc bzw. ⌘. = ‚Abbrechen‘.
// Schaltflächen ohne Icons wie in Apple-Abfragen: die Aktion rot gefüllt, darunter der Weg zurück in normaler Schrift.
// Seit 4.9.0: Abfrage mit mehreren Wegen (wie eine Apple-Abfrage mit drei Schaltflächen): die bevorzugte Aktion blau
// gefüllt (cls 'primary'), eine zerstörende in roter Schrift (cls 'danger-text'), zuletzt der Weg zurück.
// Ergebnis: value der gewählten Schaltfläche; Esc bzw. ⌘. ergibt null. Seit 4.60.0 (APD-30/V-7, V-8, R-1.4) graut die Ebene dahinter alles daneben ein
// (Schwarz 20 %, .layer.schleier) und daneben tippen ändert nichts (bis 4.59.x: ergab null). Gehört der Anker zu einer offenen Kachel der
// Wischaktionen (popoverHoles), bleiben Kachel und Kapseln frei (ein Loch im Grau, APD-30/W-22).
// Seit 4.41.0 (APD-81/F-2): feld – die Abfrage gehört zu diesem Textfeld (ⓧ); Fokus und Tastatur bleiben darin, solange sie offen ist
// (nichts wird gesperrt oder fokussiert, Antippen der Blase und daneben nimmt dem Feld den Fokus nicht).
// Seit 5.14.0 (APD-149/J-10): die Sprechblase liegt auf dem Stapel der Seite (Art popover); der Stapel tönt die Schaltfläche, solange sie offen ist.
// choosePopInner zeichnet, was darin steht (der Stapel ruft sie); close(v) schließt sie mit dem Ergebnis v. Karte, Lage und Grau kommen von menu (createBubble).
function choosePopInner(anchor, html, buttons, { feld = null } = {}) {
  let close = null;
  const r = new Promise(resolve => {
    const host = (anchor?.isConnected && anchor.getClientRects().length && anchor.closest('dialog')) || (dlg.open ? dlg : document.body);
    const hole = (anchor && popoverHoles.get(anchor)) || null;
    const bubble = createBubble(host, anchor, hole), pop = bubble.el;
    // Seit 4.10.0 (R-9.2): Wege mit Erklärung (desc) stehen je in einer eigenen Kachel – Erklärung, darunter die Schaltfläche;
    // Wege ohne Erklärung (z. B. Abbrechen) darunter wie bisher.
    const btn = (b, i) => `<button type="button" class="${b.cls || ''}" data-i="${i}">${esc(b.label)}</button>`;
    const tiles = buttons.map((b, i) => b.desc ? `<div class="tile"><p>${b.desc}</p>${btn(b, i)}</div>` : '').join('');
    // R-1.8 (seit 4.35.0, V6): Abfrage für VoiceOver – alertdialog mit dem Text als Name, modal; der Fokus liegt auf der Blase
    const pid = 'pop' + ++popNr;
    pop.innerHTML = `<p id="${pid}">${html}</p>${tiles ? `<div class="tiles">${tiles}</div>` : ''}<div class="btns">${buttons.map((b, i) => b.desc ? '' : btn(b, i)).join('')}</div>`;
    pop.setAttribute('role', 'alertdialog');
    pop.setAttribute('aria-modal', 'true');
    pop.setAttribute('aria-labelledby', pid);
    pop.tabIndex = -1;
    if (tiles) pop.classList.add('wide');
    let unlock = null;
    const done = v => {
      if (!pop.isConnected) return;
      bubble.close();
      unlock?.(); tastenStapel.splice(tastenStapel.indexOf(keys) >>> 0, 1);
      if (!feld) returnFocus(bubble.anchor, host);   // V6: zurück auf die Schaltfläche bzw. die Kopfzeile, ohne Rollen
      resolve(v);
    };
    close = done;
    pop.querySelectorAll('[data-i]').forEach(b => b.onclick = () => done(buttons[b.dataset.i].value));
    // R-4.7 (K4): Eingabe = der blaue Weg, sonst der Weg zurück – nie die rote Aktion; Esc bzw. ⌘. = Abbrechen (das Fenster bleibt);
    // Tab und Pfeile markieren mit Umlauf, die Leertaste drückt die markierte Schaltfläche (auch die rote)
    const keys = e => {
      const all = [...pop.querySelectorAll('[data-i]')];
      if (istAbbruch(e)) { verbrauchen(e); done(null); return; }
      if (e.key === 'Enter') {
        verbrauchen(e);
        const blue = buttons.findIndex(b => b.cls === 'primary'), back = buttons.findLastIndex(b => !b.cls || !/danger/.test(b.cls));
        const i = blue >= 0 ? blue : back;
        done(i >= 0 ? buttons[i].value : null);
        return;
      }
      const d = { Tab: e.shiftKey ? -1 : 1, ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      verbrauchen(e);
      const i = all.indexOf(document.activeElement);
      focus(all[i < 0 ? (d > 0 ? 0 : all.length - 1) : (i + d + all.length) % all.length]);
    };
    bubble.open();
    tastenStapel.push(keys);
    if (feld) { for (const el of [bubble.layer, pop]) { el.addEventListener('pointerdown', e => e.preventDefault()); el.addEventListener('mousedown', e => e.preventDefault()); } return; }
    unlock = lockAround(host, [bubble.layer, pop]);
    focus(pop);
  });
  r.close = v => close?.(v);
  return r;
}
let popNr = 0;
