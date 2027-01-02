/* ---------- AD-Bean field: Eingabefeld, Grundlage (seit 5.18.0, APD-136 Paket 2, R-5.2, R-5.3, R-5.5, R-5.6, R-5.11, R-1.13) ---------- */

// Alles, was jedes Textfeld von selbst macht, auch ein später eingefügtes: ⓧ und Rückgängig, Cursor am Ende, Mitwachsen, Großbuchstabe, Leerzeichen, Eingabetaste
// und Fehlermeldung. Bis 5.17.0 an fünf Stellen von ui.js, dort AD.autoGrow, AD.setFieldError, AD.focusFirstInvalid (Umzug ohne neues Verhalten).
// Vorbilder (Zusammenarbeit 1): UITextField.clearButtonMode, UIView.sizeToFit() und die Web-Attribute enterkeyhint und aria-invalid.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createField(root, { clearButtonMode }) – ui.js legt die eine Bean der Seite an (AD.field); root: das Dokument
//   f.clearButtonMode ('whileEditing') – 'never': kein ⓧ auf der Seite; für ein einzelnes Feld data-noclear
//   f.active (nur lesen) – das Textfeld mit dem Fokus oder null
//   f.setError(fields, element, text) – Fehlermeldung setzen, leerer Text nimmt sie weg · f.focusFirstInvalid(root) – zum ersten fehlerhaften Feld
//   f.sizeToFit(field) – ein mehrzeiliges Feld so hoch wie sein Inhalt (nur nötig, wenn die App den Wert selbst setzt)
//   f.on('clear' | 'undo', ({ field }) => …) – ⓧ bzw. Rückgängig hat gewirkt; gibt die Abmeldung zurück
// Das Zeichen ⓧ (Text löschen) – auch für die Suchfelder der App (seit 4.64.0, APD-135/B-4.2; vorher dreimal Zeichen für Zeichen gleich)
const FX_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M15 9l-6 6M9 9l6 6" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>';
const CLEARABLE = 'input:is([type=text], [type=email], [type=url], [type=tel]):not([readonly], [disabled], [data-noclear]), textarea:not([readonly], [disabled], [data-noclear])';
const CE = 'input:is([type=text], [type=search], [type=email], [type=url], [type=tel], [type=number], :not([type])), textarea';
const SINGLE_LINE = 'input:not([type]), input[type=text], input[type=number], input[type=email], input[type=tel], input[type=url], input[type=password]';
const SPACED = ':is(textarea, input[type=text], input[type=search], input:not([type])):not([readonly], [disabled])';
const NO_BREAK_SPACE = '\u00a0';
const blank = c => c === ' ' || c === '\t' || c === NO_BREAK_SPACE;
// Antippen von ⓧ und Rückgängig (AD-Bean field) und vom ⓧ der Suchfelder (AD-Bean searchfield), eine Stelle für beide (seit 5.19.2, APD-124, P-154/5; Name wie
// UIControl.Event.touchUpInside). Mit dem Finger wirkt das Loslassen (pointerup), nicht erst der Klick: Rollt beim Drücken etwas (die Tastatur geht auf), verwirft die
// AD-Bean highlight den Klick (P-147/6). Meldet Safari das Loslassen nicht, wirkt es TOUCH_END_MAX nach dem Aufsetzen, und das Zeichen wird wieder klein: am iPad kam bei 36 von
// 36 Berührungen von ⓧ und Pfeil kein Ende an, das Aufsetzen immer (Messung P-154/5, Auslöser unbekannt, nach einem Neustart der App ging alles). Bis 5.19.1 hielt field dafür
// touchstart an. Über 10 px gewandert: nichts. Maus, Taste und VoiceOver: click. Kommt der Klick einer Berührung nach, die schon gewirkt hat, zählt er nicht.
// Ab AX1 gehört langes Drücken auf eine Leisten-Schaltfläche der Großanzeige (R-2.6, ⓧ der Suche in der Seitenleiste): dort nur der Klick wie bei jeder anderen.
const TOUCH_END_MAX = 300;
const touchActions = new WeakMap();   // Schaltfläche → Aktion; noch einmal angemeldet (searchfield nach jedem Aufbau) ersetzt sie nur
function touchUpInside(button, action) {
  const known = touchActions.has(button);
  touchActions.set(button, action);
  if (known) return;
  let touch = null, clickOnly = false, doneAt = -Infinity;   // doneAt: Zeit der letzten Wirkung bzw. des Loslassens; Infinity = gewirkt, das Ende steht noch aus
  const moved = e => Math.hypot(e.clientX - touch.x, e.clientY - touch.y) > 10;
  const end = () => { clearTimeout(touch?.timer); touch = null; };
  const fire = at => { end(); doneAt = at; highlight.clear(); if (button.isConnected) touchActions.get(button)(); };
  button.addEventListener('pointerdown', e => {
    end();
    clickOnly = e.pointerType === 'mouse' || (document.documentElement.classList.contains('ts-ax') && button.matches(BAR_ITEMS));   // auch das Loslassen zählt dann nicht (Fund 0069/F-9: der Klick galt sonst als erledigt)
    if (clickOnly) { doneAt = -Infinity; return; }
    touch = { id: e.pointerId, x: e.clientX, y: e.clientY, timer: setTimeout(() => fire(Infinity), TOUCH_END_MAX) };
  });
  button.addEventListener('pointermove', e => { if (touch?.id === e.pointerId && moved(e)) end(); });
  button.addEventListener('pointercancel', e => { if (touch?.id === e.pointerId) end(); if (doneAt === Infinity) doneAt = performance.now(); });
  button.addEventListener('pointerup', e => {
    if (clickOnly || (touch && touch.id !== e.pointerId)) return;
    // Leeren und Zurückholen ändern die Höhe des Felds, der Inhalt rückt nach: der Klick dieser Berührung träfe dann, was jetzt unter dem Finger liegt, z. B. ↺ der
    // Smiley-Leiste oder das Häkchen (Fund 0069/F-2, seit 5.19.2). Er gehört zur Berührung und zählt nirgends.
    if (touch && !moved(e)) { klickVerschlucken(e.clientX, e.clientY); fire(performance.now()); }
    else { if (doneAt === Infinity) klickVerschlucken(e.clientX, e.clientY); end(); doneAt = performance.now(); }
  });
  button.addEventListener('keydown', () => { doneAt = -Infinity; });
  button.addEventListener('click', e => {
    e.preventDefault();
    if (touch) return;   // der Finger liegt noch: der Klick gehört zur Berührung davor
    if (doneAt === Infinity) { doneAt = -Infinity; return; }
    if (performance.now() - doneAt > 400) touchActions.get(button)();
  });
}
// Innen: die Hörer, die erst nach denen der Menüs und Fenster kommen dürfen (Reihenfolge, siehe Aufruf weiter unten)
const FIELD_LISTEN = Symbol('field: Hörer nach Menüs und Fenstern');
const FIELD_INPUT = Symbol('field.input');   // für textInput in der Grundlage
function createField(root, { clearButtonMode = 'whileEditing' } = {}) {
  const listeners = { clear: new Set(), undo: new Set() };
  const emit = (name, e) => listeners[name].forEach(fn => { try { fn(e); } catch (x) { console.error(x); } });

  // Ein mehrzeiliges Feld so hoch wie sein Inhalt, leer eine Zeile (min-height 44 px): erst auf 0, sonst zählen die alte Höhe bzw. rows mit. Der Rollstand des Bereichs bleibt,
  // auch wenn das Feld dabei kurz niedriger ist
  function autoGrow(ta) {
    const c = ta.closest('.dlg-body, .rolle'), y = c?.scrollTop;
    ta.style.height = '0px';
    ta.style.height = (ta.scrollHeight + 2) + 'px';
    if (c && c.scrollTop !== y) c.scrollTop = y;
  }
  // R-5.2: Jedes mehrzeilige Feld passt von selbst, auch ohne Eingabe: gleich nach dem Einfügen, noch bevor es zu sehen ist, und danach bei jeder neuen Breite (Drehen, erst jetzt
  // eingeblendet) und Schriftgröße. Im nächsten Bild, denn ändert ein Beobachter die Größe, die er beobachtet, meldet der Browser eine Schleife
  const fitted = new WeakMap();   // Feld → Breite und Schriftgröße, für die seine Höhe stimmt
  const sizeOf = ta => `${ta.offsetWidth} ${getComputedStyle(ta).fontSize}`, needsFit = ta => ta.offsetWidth > 0 && fitted.get(ta) !== sizeOf(ta);
  const fit = ta => { if (!needsFit(ta)) return; fitted.set(ta, sizeOf(ta)); autoGrow(ta); };
  const refit = list => { const changed = list.filter(needsFit); if (changed.length) requestAnimationFrame(() => changed.forEach(fit)); };
  const sizes = new ResizeObserver(list => refit(list.map(x => x.target)));
  const fitNew = ta => { if (fitted.has(ta)) return; fitted.set(ta, ''); fit(ta); sizes.observe(ta); };

  // Komponente ⓧ in Textfeldern (seit 4.29.0, APD-63 C3, R-5.6) wie Apple (UIKit ‚clearButtonMode = whileEditing‘): solange ein
  // Textfeld den Fokus hat und etwas drinsteht, steht rechts darin ein graues ⓧ (wie im Suchfeld, 44 × 44 Antippfläche). Antippen
  // leert das Feld, Cursor und Tastatur bleiben; die App erfährt es über ein input-Ereignis (wie beim Löschen per Taste). Eine Schaltfläche
  // für alle Felder, gleich hinter das Feld gesetzt (rollt mit); abschaltbar mit data-noclear.
  // Seit 4.41.0 (APD-81, Testfall-Liste arbeit/APD-81 Testfall-Liste.md): auch in mehrzeiligen Feldern – oben rechts auf Höhe der
  // ersten Zeile (APD-81/F-1). Geleert wird in allen Feldern über den Bearbeiten-Befehl (Text auswählen, execCommand('delete')) – so
  // holen Undo-Taste und drei Finger den Text zurück (F-5, gemessen APD-81/M-1 bis M-4, Designrichtlinie 13); geht der Befehl nicht,
  // über den Wert wie bisher.
  // Seit 4.57.0 (APD-124, R-5.6, Muster arbeit/APD-124/index.html Variante A): Antippen leert sofort, auch mehrzeilig (keine Sprechblase
  // ‚Text löschen?‘ mehr, APD-124/E-1); die Zwischenablage bleibt seit 5.19.1, wie sie ist (P-148/1). An Stelle des ⓧ steht dann ein graues Rückgängig
  // (Lucide undo-2 als Linie, Klasse undo) – es holt den ganzen Text zurück, danach wieder das ⓧ; mit der ersten Eingabe oder wenn das
  // Feld den Fokus verliert, verfällt es (APD-124/E-2, APD-124/E-3).
  const clearButton = document.createElement('button');
  clearButton.type = 'button'; clearButton.className = 'ad-field-clear'; clearButton.dataset.adBean = 'field'; clearButton.tabIndex = -1; clearButton.setAttribute('aria-label', 'Eingabe löschen');
  clearButton.innerHTML = FX_SVG;
  const CLEAR_ICON = clearButton.innerHTML;
  const UNDO_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>';
  // undone: nach dem Leeren merkt sich das Feld den Text – bis zur ersten Eingabe bzw. bis es den Fokus verliert
  let buttonField = null, pressing = false, frame = null, undone = null, buttonKind = 'x', mode = 'whileEditing';
  function showButton() {
    const f = document.activeElement;
    if (undone && undone.field !== f && !pressing) undone = null;   // APD-124/E-2: Fokus weg – Rückgängig verfällt
    // ⓧ mit Text; im leeren Feld, solange es einen Text zum Zurückholen hat, das Rückgängig
    const an = mode !== 'never' && f?.matches?.(CLEARABLE) && (f.value !== '' || undone?.field === f) ? f : null;
    const art = an && an.value === '' ? 'undo' : 'x';
    if (art !== buttonKind) { buttonKind = art; clearButton.innerHTML = art === 'undo' ? UNDO_ICON : CLEAR_ICON;
      clearButton.setAttribute('aria-label', art === 'undo' ? 'Löschen widerrufen' : 'Eingabe löschen'); clearButton.classList.toggle('undo', art === 'undo'); }
    if (buttonField && buttonField !== an) { buttonField.classList.remove('ad-field-clearable'); if (buttonField.tagName === 'TEXTAREA') autoGrow(buttonField); }
    // Bezugsrahmen ist das Element um das Feld (sonst läge er womöglich außerhalb des Rollbereichs und das ⓧ rollte nicht mit)
    if (frame && frame !== an?.parentElement) { frame.style.position = ''; frame = null; }
    buttonField = an;
    if (!an) { clearButton.remove(); return; }
    // mehrzeilig: der Innenabstand rechts ändert den Umbruch – das Feld wächst gleich mit (sonst wäre die letzte Zeile abgeschnitten)
    if (!an.classList.contains('ad-field-clearable')) { an.classList.add('ad-field-clearable'); if (an.tagName === 'TEXTAREA') autoGrow(an); }
    if (clearButton.previousSibling !== an) an.after(clearButton);
    // jedes Mal neu setzen – ein Neuaufbau (setHtml) gleicht die Attribute des Rahmens an und nimmt es wieder weg
    const pa = an.parentElement;
    if (frame === pa || getComputedStyle(pa).position === 'static') { frame = pa; pa.style.position = 'relative'; }
    // Lage über den Ursprung des Bezugsrahmens gemessen (gleich, wo das Feld steht – Fenster, Inhalt, Tabelle)
    clearButton.style.left = clearButton.style.top = '0px';
    const o = clearButton.getBoundingClientRect(), r = an.getBoundingClientRect();
    // seit 4.37.0 (APD-43 B5): mit der tatsächlichen Größe – das ⓧ wächst mit der Textgröße (R-1.10)
    // seit 5.19.1 (P-148) über die Mitte: beim Loslassen ist die Schaltfläche noch vergrößert (R-3.6), ihre Mitte bleibt dabei an ihrer Stelle
    const w = clearButton.offsetWidth || 44, h = clearButton.offsetHeight || 44;
    clearButton.style.left = Math.round(r.right - w - (o.left + o.width / 2 - w / 2)) + 'px';
    // einzeilig senkrecht in der Mitte; mehrzeilig mittig auf der ersten Zeile (APD-81/F-1) – bleibt stehen, wenn das Feld wächst
    const mitte = an.tagName === 'TEXTAREA' ? r.top + firstLineMiddle(an) : r.top + r.height / 2;
    clearButton.style.top = Math.round(mitte - h / 2 - (o.top + o.height / 2 - h / 2)) + 'px';
  }
  // Mitte der ersten Zeile, vom oberen Rand des Feldes gemessen
  function firstLineMiddle(ta) {
    const cs = getComputedStyle(ta), lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2;
    return parseFloat(cs.borderTopWidth) + parseFloat(cs.paddingTop) + lh / 2;
  }
  // APD-124: Text merken, dann leeren. Nicht in die Zwischenablage (bis 5.19.0): wer kopiert, leert und einsetzt, bekam sonst den alten Text zurück (P-148/1)
  function clearField(f) {
    const text = f.value;
    emptyField(f);
    if (f.value === '') undone = { field: f, text };
  }
  // APD-124 Rückgängig: Text über den Bearbeiten-Befehl wieder einsetzen (die Undo-Taste kennt den Schritt dann auch), Cursor am Ende;
  // liefert der Befehl false, über den Wert
  function restoreText(f, text) {
    if (document.activeElement !== f) f.focus({ preventScroll: true });
    undone = null;
    let ok = false;
    try { ok = document.execCommand('insertText', false, text); } catch {}
    if (!ok || f.value !== text) { f.value = text; f.dispatchEvent(new Event('input', { bubbles: true })); }
    try { f.setSelectionRange(text.length, text.length); } catch {}
  }
  // APD-81/F-5: über den Bearbeiten-Befehl leeren – Safari legt dafür einen Schritt zum Rückgängigmachen an, beim Setzen des Werts
  // nicht (M-1, M-2); das input-Ereignis kommt dann vom Browser. Liefert der Befehl false oder bleibt Text stehen: über den Wert.
  function emptyField(f) {
    if (document.activeElement !== f) f.focus();
    let ok = false;
    try { f.select(); ok = document.execCommand('delete'); } catch {}
    if (ok && f.value === '') return;
    f.value = '';
    f.dispatchEvent(new Event('input', { bubbles: true }));
  }
  // Antippen: den Fokus nicht abgeben (Tastatur bleibt), leeren bzw. zurückholen (APD-124, ohne Sprechblase), die App benachrichtigen
  clearButton.addEventListener('pointerdown', e => { pressing = true; e.preventDefault(); });
  clearButton.addEventListener('mousedown', e => e.preventDefault());
  const pressed = () => {
    pressing = false;
    const f = buttonField; if (!f) return;
    const zurueck = buttonKind === 'undo' && undone?.field === f;
    if (zurueck) restoreText(f, undone.text);
    else clearField(f);
    showButton();
    if (zurueck) emit('undo', { field: f }); else if (f.value === '') emit('clear', { field: f });
  };
  touchUpInside(clearButton, pressed);
  root.addEventListener('focusin', showButton);
  // APD-124/E-3: die erste Eingabe nach dem Leeren lässt das Rückgängig verfallen (danach wieder das ⓧ, ohne Text keine Schaltfläche)
  root.addEventListener('input', e => { if (undone && e.target === undone.field && e.target.value !== '') undone = null; queueMicrotask(showButton); });
  root.addEventListener('focusout', () => setTimeout(() => { if (!pressing) showButton(); }, 0));
  root.addEventListener('pointerup', () => setTimeout(() => { pressing = false; }, 400), true);
  window.addEventListener('resize', () => requestAnimationFrame(showButton));
  // Größe des Feldes (Rahmen, nicht Innenraum – das ⓧ ändert den Innenabstand), im nächsten Bild: sonst meldet Safari eine Schleife
  if (window.ResizeObserver) { const ro = new ResizeObserver(() => buttonField && requestAnimationFrame(showButton)); root.addEventListener('focusin', e => { ro.disconnect(); if (e.target.matches?.(CLEARABLE)) ro.observe(e.target, { box: 'border-box' }); }); }

  // ---------- Seit 4.57.0 (APD-126, Muster arbeit/APD-126/index.html): Textfelder leer einzeilig, Cursor am Ende ----------
  // APD-126/W-1 (R-5.2, 8): jedes Textfeld wächst und schrumpft beim Tippen, Einfügen und Leeren mit – in ui.js für alle Felder, die App setzt
  // nichts selbst; leer ist es eine Zeile hoch (design.css).
  root.addEventListener('input', e => { if (e.target.tagName === 'TEXTAREA') autoGrow(e.target); });
  // APD-126/W-2 (R-5.11): wird ein Feld aktiviert (Antippen, Tab, Fokus durch die App), steht der Cursor am Ende; im aktiven Feld setzt Antippen
  // ihn an die Stelle. Safari setzt den Cursor nach dem Fokus noch selbst (beim Loslassen bzw. per selectionchange) – nach Antippen und Tab kurz
  // nachsetzen (cursorUntil). Fokus durch die App ohne Antippen des Felds: nur einmal ans Ende – setzt die App danach selbst einen Cursor (z. B. Smiley
  // in der Zeile), bleibt er.
  let cursorField = null, cursorUntil = 0, pointer = null, tabAt = -1e9;
  const cursorToEnd = f => { try { const n = f.value.length; if (f.selectionStart !== n || f.selectionEnd !== n) f.setSelectionRange(n, n); } catch {} };
  addEventListener('pointerdown', e => { pointer = { target: e.target, t: performance.now() }; }, { capture: true, passive: true });
  addEventListener('click', () => setTimeout(() => { pointer = null; }), true);   // die Berührung ist vorbei – ein späterer Fokus durch die App ist kein Antippen
  addEventListener('keydown', e => { if (e.key === 'Tab') tabAt = performance.now(); }, true);
  addEventListener('focusin', e => {
    const f = e.target;
    if (!f.matches?.(CE)) return;
    const jetzt = performance.now(), getippt = pointer?.target === f && jetzt - pointer.t < 1500, tab = jetzt - tabAt < 500;
    cursorField = f; cursorUntil = getippt || tab ? jetzt + 700 : 0;
    if (cursorUntil) { cursorToEnd(f); setTimeout(() => cursorField === f && cursorToEnd(f)); return; }
    // Fokus durch die App: gleich danach ans Ende – es sei denn, die App hat selbst ausgewählt bzw. den Cursor gesetzt (select() vor focus() übernimmt
    // der Browser erst nach dem Fokus; setSelectionRange danach)
    const s0 = f.selectionStart, e0 = f.selectionEnd;
    setTimeout(() => { if (cursorField === f && document.activeElement === f && f.selectionStart === s0 && f.selectionEnd === e0 && s0 === e0) cursorToEnd(f); });
  }, true);
  root.addEventListener('selectionchange', () => { const f = document.activeElement;
    if (f === cursorField && performance.now() <= cursorUntil && (f.selectionStart === f.selectionEnd || f.selectionStart === 0 && f.selectionEnd === f.value.length)) cursorToEnd(f); });   // Tab wählt alles aus
  for (const t of ['pointerup', 'mouseup', 'touchend']) addEventListener(t, e => { if (e.target === cursorField && performance.now() <= cursorUntil) setTimeout(() => cursorField && cursorToEnd(cursorField)); }, true);
  addEventListener('click', e => { if (e.target !== cursorField || performance.now() > cursorUntil) return;
    setTimeout(() => { if (cursorField) cursorToEnd(cursorField); cursorUntil = performance.now() + 120; }); }, true);   // danach gilt Antippen wieder der Stelle
  addEventListener('focusout', e => { if (e.target === cursorField) { cursorField = null; cursorUntil = 0; } }, true);

  // R-5.3 (V10): Fehlermeldung eines oder mehrerer Felder (felder: Feld oder Liste, zeile: Element der Meldung). Mit Text: roter Rand,
  // aria-invalid, die Meldung mit den Feldern verknüpft (aria-describedby) und einmal angesagt – beim Erscheinen und bei neuem Text.
  // Ohne Text: alles weg. Ergebnis: true, solange ein Fehler steht.
  let errorNr = 0;
  function setFieldError(felder, zeile, text = '') {
    felder = [felder].flat().filter(Boolean);
    const alt = zeile.hidden ? '' : zeile.textContent;
    zeile.textContent = text;
    zeile.hidden = !text;
    if (!zeile.id) zeile.id = 'fieldError' + ++errorNr;
    for (const f of felder) {
      f.classList.toggle('ad-field-invalid', !!text);
      if (text) f.setAttribute('aria-invalid', 'true'); else f.removeAttribute('aria-invalid');
      const ids = (f.getAttribute('aria-describedby') || '').split(/\s+/).filter(x => x && x !== zeile.id);
      if (text) ids.push(zeile.id);
      if (ids.length) f.setAttribute('aria-describedby', ids.join(' ')); else f.removeAttribute('aria-describedby');
    }
    if (text && text !== alt) liveregion.announce(text);
    return !!text;
  }
  // Häkchen mit Fehler: der Abschnitt des ersten fehlerhaften Felds rollt in die Mitte (‚Bewegung reduzieren‘: springt, R-1.9),
  // danach hat das Feld den Fokus. Ergebnis: false, wenn kein Feld fehlerhaft ist.
  function focusFirstInvalid(root = dlg) {
    const f = root.querySelector('[aria-invalid="true"]');
    if (!f) return false;
    const ruhig = bewegungRuhig();
    (f.closest('.step') || f).scrollIntoView({ behavior: ruhig ? 'instant' : 'smooth', block: 'center' });
    setTimeout(() => f.focus({ preventScroll: true }), ruhig ? 0 : 350);
    return true;
  }

  // Seit 4.3.0: Der erste Buchstabe jeder Zeile (und nach . ! ?) wird groß – iOS macht das nicht zuverlässig,
  // z. B. nach einem Smiley am Zeilenanfang. Seit 4.4.0 schon vor der Eingabe (beforeinput), damit die Tastatur nicht
  // zurückschreibt. Seit 4.57.0 (APD-126/W-3, W-4, R-5.2): nach einem Vorschlag geht es klein weiter.
  function capWanted(f, pos) {
    const before = f.value.slice(f.value.lastIndexOf('\n', pos - 1) + 1, pos);
    return !/[\p{L}\p{N}]/u.test(before) || /[.!?]\s+$/.test(before);
  }
  // Seit 4.31.0 (APD-65): löscht oder ersetzt der Nutzer einen Großbuchstaben (Rücktaste, markieren und überschreiben), erzwingt die App an
  // dieser Stelle keine Großschreibung mehr – die Tastatur entscheidet (wie iOS nach einer Korrektur von Hand); data-cap-frei = Stelle.
  // Nur für genau einen Buchstaben: wer ein ganzes Wort oder Feld löscht, bekommt danach wieder Großschreibung.
  function capFrei(f, von, bis) {
    if (/^\p{Lu}$/u.test(f.value.slice(von, bis))) f.dataset.capFrei = String(von); else delete f.dataset.capFrei;   // genau ein Großbuchstabe
  }
  function capBefore(e) {
    const f = e.target;
    if (!f.matches?.('textarea, input[type=text]')) return;
    const start = f.selectionStart, end = f.selectionEnd;
    if (/^delete(ContentBackward|ContentForward)$/.test(e.inputType)) {
      if (start !== end) capFrei(f, start, end);
      else if (e.inputType === 'deleteContentBackward') capFrei(f, Math.max(0, start - 1), start);
      else capFrei(f, start, start + 1);
      return;
    }
    if (e.inputType !== 'insertText') return;
    if (start !== end) capFrei(f, start, end);
    else if (f.dataset.capFrei !== undefined && +f.dataset.capFrei !== start) delete f.dataset.capFrei;
    if (!e.data || !/^\p{Ll}/u.test(e.data)) return;
    if (f.dataset.capFrei !== undefined || !capWanted(f, start)) return;
    e.preventDefault();
    f.setRangeText(e.data.charAt(0).toLocaleUpperCase('de') + e.data.slice(1), start, end, 'end');
    f.dispatchEvent(new Event('input', { bubbles: true }));
  }
  // Rückfall, falls die Eingabe nicht abgefangen werden konnte: Buchstabe nachträglich groß machen.
  function autoCapital(e) {
    const f = e.target;
    if (e.inputType !== 'insertText' || !e.data || !f.matches?.('textarea, input[type=text]')) return;
    const pos = f.selectionStart;
    const ch = f.value.charAt(pos - 1);
    if (!/^\p{Ll}$/u.test(ch)) return;
    if (f.dataset.capFrei !== undefined && +f.dataset.capFrei === pos - 1) { delete f.dataset.capFrei; return; }   // APD-65
    if (!capWanted(f, pos - 1)) return;
    f.setRangeText(ch.toLocaleUpperCase('de'), pos - 1, pos, 'end');
  }

  const inside = (n, selector) => [...(n.matches(selector) ? [n] : []), ...n.querySelectorAll(selector)];
  function setUp(n) {
    if (n.nodeType !== 1 || !n.isConnected) return;
    inside(n, SINGLE_LINE).forEach(f => { if (!f.hasAttribute('enterkeyhint')) f.setAttribute('enterkeyhint', 'done'); });
    inside(n, 'textarea').forEach(fitNew);
  }

  const bean = {
    get clearButtonMode() { return mode; },
    set clearButtonMode(v) { mode = v === 'never' ? 'never' : 'whileEditing'; showButton(); },
    get active() { const f = document.activeElement; return f?.matches?.(CE) ? f : null; },
    setError: setFieldError,
    focusFirstInvalid,
    sizeToFit(f) { if (f?.tagName === 'TEXTAREA') autoGrow(f); },
    on(name, fn) { const h = listeners[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
    [FIELD_INPUT]: {
      moveToEnd(f) { if (cursorField === f && f.selectionStart === f.selectionEnd) cursorToEnd(f); },
      detach(el) { if (el.contains(clearButton)) { clearButton.remove(); queueMicrotask(showButton); } },
    },
    [FIELD_LISTEN]() {
      // R-5.5 (seit 4.19.0, APD-14): in einzeiligen Feldern bestätigt die Eingabetaste und schließt die Tastatur (‚Fertig‘, HIG);
      // mehrzeilige Felder machen einen Zeilenumbruch. Das Suchfeld (type=search) behält ‚Suchen‘ und seine eigene Eingabetaste.
      setUp(document.documentElement);
      new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(setUp)))
        .observe(document.documentElement, { childList: true, subtree: true });
      new MutationObserver(() => refit([...document.querySelectorAll('textarea')])).observe(document.documentElement, { attributes: true, attributeFilter: ['data-ts', 'class'] });   // neue Textgröße (scrollview)
      root.addEventListener('keydown', e => {
        if (e.key !== 'Enter' || e.isComposing || e.defaultPrevented || !e.target.matches?.(SINGLE_LINE)) return;
        e.preventDefault();
        e.target.blur();
      });
      dlg.addEventListener('beforeinput', capBefore);
      dlg.addEventListener('input', autoCapital);
      // Seit 4.31.0 (APD-64, R-5.2): keine doppelten Leerzeichen in Textfeldern (ein- und mehrzeilig, auch im Suchfeld) – ein Leerzeichen direkt
      // neben einem Leerzeichen wird nicht eingefügt; beim Einfügen werden mehrere Leerzeichen oder Tabs zu einem (Zeilenumbrüche bleiben,
      // einzeilige Felder machen aus ihnen ein Leerzeichen). Der iOS-Kurzbefehl ‚.‘ (zweimal Leertaste) ersetzt das erste Leerzeichen selbst.
      root.addEventListener('beforeinput', e => {
        const f = e.target;
        if (e.inputType !== 'insertText' || e.data !== ' ' || !f.matches?.(SPACED) || f.selectionStart == null) return;
        if (blank(f.value.charAt(f.selectionStart - 1)) || blank(f.value.charAt(f.selectionEnd))) e.preventDefault();
      }, true);
      // Im leeren mehrzeiligen Feld (white-space: nowrap) macht Safari aus der getippten Leertaste ein geschütztes Leerzeichen: gleich durch ein gewöhnliches ersetzen
      root.addEventListener('input', e => {
        const f = e.target;
        if (e.inputType !== 'insertText' || !f.matches?.(SPACED) || !f.selectionStart || f.value.charAt(f.selectionStart - 1) !== NO_BREAK_SPACE) return;
        f.setRangeText(' ', f.selectionStart - 1, f.selectionStart, 'end');
      }, true);
      root.addEventListener('paste', e => {
        const f = e.target, t = e.clipboardData?.getData('text/plain');
        if (t == null || !f.matches?.(SPACED) || f.selectionStart == null) return;
        const a = f.selectionStart, b = f.selectionEnd;
        let x = (f.matches('textarea') ? t : t.replace(/\r?\n/g, ' ')).replace(/[ \t\u00a0]{2,}|\t/g, ' ');
        if (x.startsWith(' ') && (a === 0 ? false : blank(f.value.charAt(a - 1)))) x = x.slice(1);
        if (x.endsWith(' ') && blank(f.value.charAt(b))) x = x.slice(0, -1);
        if (x === t) return;
        e.preventDefault();
        f.setRangeText(x, a, b, 'end');
        f.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertFromPaste', data: x }));   // wie vom Browser, data braucht die AD-Bean decimal (5.19.1)
      }, true);
    },
  };
  bean.clearButtonMode = clearButtonMode;
  return bean;
}
const field = createField(document);
textInput.connect(field[FIELD_INPUT]);

/* ===== part ===== */
// AD-Bean field: Eingabetaste, Großbuchstabe und Leerzeichen hören hier – nach der Tastenliste der Menüs (sie verbraucht die Eingabetaste zuerst) und vor refreshOk
// (das Mitwachsen misst sonst den Text vor dem Großbuchstaben)
field[FIELD_LISTEN]();
