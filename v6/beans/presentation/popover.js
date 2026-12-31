const schleierFrei = new WeakMap();     // Kapsel → () => Rechteck der offenen Kachel samt Kapseln (bleibt beim Grau der Sprechblase frei, choosePopInner)
// Abfrage als Sprechblase an der angetippten Schaltfläche. Seit 4.60.0 (APD-30/V-7, V-8, R-1.4): alles daneben ist eingegraut (Schwarz 20 %)
// und gesperrt – daneben tippen ändert nichts; Esc bzw. ⌘. = ‚Abbrechen‘.
// Schaltflächen ohne Icons wie in Apple-Abfragen: die Aktion rot gefüllt, darunter der Weg zurück in normaler Schrift.
// Seit 4.9.0: Abfrage mit mehreren Wegen (wie eine Apple-Abfrage mit drei Schaltflächen): die bevorzugte Aktion blau
// gefüllt (cls 'primary'), eine zerstörende in roter Schrift (cls 'danger-text'), zuletzt der Weg zurück.
// Ergebnis: value der gewählten Schaltfläche; Esc bzw. ⌘. ergibt null. Seit 4.60.0 (APD-30/V-7, V-8, R-1.4) graut die Ebene dahinter alles daneben ein
// (Schwarz 20 %, .layer.schleier) und daneben tippen ändert nichts (bis 4.59.x: ergab null). Gehört der Anker zu einer offenen Kachel der
// Wischaktionen (schleierFrei), bleiben Kachel und Kapseln frei (ein Loch im Grau, APD-30/W-22).
// Seit 4.41.0 (APD-81/F-2): feld – die Abfrage gehört zu diesem Textfeld (ⓧ); Fokus und Tastatur bleiben darin, solange sie offen ist
// (nichts wird gesperrt oder fokussiert, Antippen der Blase und daneben nimmt dem Feld den Fokus nicht).
// Seit 5.14.0 (APD-149/J-10): die Sprechblase liegt auf dem Stapel der Seite (Art popover); der Stapel tönt die Schaltfläche, solange sie offen ist.
// choosePopInner zeichnet sie (der Stapel ruft sie); zu(v) schließt sie mit dem Ergebnis v. Ohne sichtbare Schaltfläche steht sie mittig.
function choosePopInner(anchor, html, buttons, { feld = null } = {}) {
  let zu = null;
  const r = new Promise(resolve => {
    const visible = anchor?.isConnected && anchor.getClientRects().length;
    const host = (visible && anchor.closest('dialog')) || (dlg.open ? dlg : document.body);
    const layer = blockingLayer();   // daneben tippen ändert nichts (APD-30/V-7)
    layer.classList.add('schleier');
    const loch = (anchor && schleierFrei.get(anchor)) || null;
    if (loch) { layer.classList.add('mit-loch'); layer.append(Object.assign(document.createElement('div'), { className: 'schleier-loch' })); }
    // das Loch folgt der offenen Kachel samt Kapseln (nach dem Drehen neu gemessen)
    const lochSetzen = () => { const l = layer.querySelector('.schleier-loch'); if (!l) return; const r = loch();
      if (!r) { layer.classList.remove('mit-loch'); l.remove(); return; }
      Object.assign(l.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); };
    const pop = document.createElement('div');
    pop.className = 'pop';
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
    const place = () => {
      lochSetzen();
      if (!visible) { pop.style.left = (innerWidth - pop.offsetWidth) / 2 + 'px'; return; }
      const a = liveAnchor(anchor);
      // Schaltfläche nicht mehr zu sehen: die Abfrage bleibt offen und steht mittig (eine Entscheidung geht nicht verloren).
      if (!a) { pop.style.left = (innerWidth - pop.offsetWidth) / 2 + 'px'; pop.style.top = Math.max(popoverMargins().T, (innerHeight - pop.offsetHeight) / 2) + 'px'; return; }
      anchor = a;
      placeAt(pop, anchor, anchor.classList.contains('side-row') ? 'beside' : anchor.getBoundingClientRect().left > innerWidth / 2 ? 'right' : 'left');
    };
    floating.add(place);
    let entsperren = null;
    const done = v => {
      if (!pop.isConnected) return;
      floating.delete(place); schrumpfen(pop, visible ? anchor : null); layer.remove(); pop.remove();
      entsperren?.(); tastenStapel.splice(tastenStapel.indexOf(tasten) >>> 0, 1);
      if (!feld) fokusZurueck(visible ? liveAnchor(anchor) : null, host);   // V6: zurück auf die Schaltfläche bzw. die Kopfzeile, ohne Rollen
      resolve(v);
    };
    zu = done;
    pop.querySelectorAll('[data-i]').forEach(b => b.onclick = () => done(buttons[b.dataset.i].value));
    // R-4.7 (K4): Eingabe = der blaue Weg, sonst der Weg zurück – nie die rote Aktion; Esc bzw. ⌘. = Abbrechen (das Fenster bleibt);
    // Tab und Pfeile markieren mit Umlauf, die Leertaste drückt die markierte Schaltfläche (auch die rote)
    const tasten = e => {
      const bs = [...pop.querySelectorAll('[data-i]')];
      if (istAbbruch(e)) { verbrauchen(e); done(null); return; }
      if (e.key === 'Enter') {
        verbrauchen(e);
        const blau = buttons.findIndex(b => b.cls === 'primary'), zurueck = buttons.findLastIndex(b => !b.cls || !/danger/.test(b.cls));
        const i = blau >= 0 ? blau : zurueck;
        done(i >= 0 ? buttons[i].value : null);
        return;
      }
      const d = { Tab: e.shiftKey ? -1 : 1, ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      verbrauchen(e);
      const i = bs.indexOf(document.activeElement);
      focus(bs[i < 0 ? (d > 0 ? 0 : bs.length - 1) : (i + d + bs.length) % bs.length]);
    };
    host.append(layer, pop);
    lochSetzen();
    if (visible) placeAt(pop, anchor, anchor.classList.contains('side-row') ? 'beside' : anchor.getBoundingClientRect().left > innerWidth / 2 ? 'right' : 'left');
    else { pop.style.left = (innerWidth - pop.offsetWidth) / 2 + 'px'; pop.style.top = '120px'; }
    wachsen(pop, visible ? anchor : null);   // R-4.13: die Sprechblase wächst aus ihrer Schaltfläche
    tastenStapel.push(tasten);
    if (feld) { for (const el of [layer, pop]) { el.addEventListener('pointerdown', e => e.preventDefault()); el.addEventListener('mousedown', e => e.preventDefault()); } return; }
    entsperren = sperreAusser(host, [layer, pop]);
    focus(pop);
  });
  r.zu = v => zu?.(v);
  return r;
}
let popNr = 0;

