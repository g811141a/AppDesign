/* ---------- AD-Bean guidedform: Geführte Erfassung (seit 5.23.0, APD-139, R-5.2, R-5.3, R-5.5, R-5.6, R-5.10, R-5.11, R-1.8, R-1.13) ---------- */

// Führt Seite für Seite durch ein vorhandenes Formular in einem Fenster (Gestaltung A + E, Muster arbeit/APD-139 0063 Muster geführte Erfassung.html). Die Bean zeigt die
// vorhandenen Felder, sie kopiert nichts: was nicht zur Seite gehört, ist ausgeblendet (display: none, also auch nicht mit Tab erreichbar). Darum gilt alles weiter, was die
// Felder können – ⓧ und Rückgängig, Vorschläge, Smiley-Leisten, Fehlermeldung, automatisches Speichern, Cursor am Ende. Die Maske selbst bleibt unverändert.
// Apple: HIG ‚Sheets‘ (developer.apple.com/design/human-interface-guidelines/sheets) – ab dem zweiten Schritt ersetzt ‚Zurück‘ das ‚Abbrechen‘, nie alle drei zusammen;
// HIG ‚Entering data‘. Einen Baustein dafür gibt es nicht, Name nach der Aufgabe.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createGuidedform(form, { pages, active }) – form: das Formular eines Fensters mit .dlg-head und .dlg-body; die Bean setzt das Icon ‚Geführt erfassen‘ in die Kopfzeile
//     pages (Pflicht): Liste { title, hint, elements, when, value } – elements: Selektoren oder Elemente, die zusammen eine Seite sind · when: Funktion, gibt es die Seite
//     gerade · value: Funktion → Text für die Übersicht (ohne: der Inhalt der Felder und das Ausgewählte)
//   g.active (aus, setzbar) · g.index (nur lesen, ab 0; −1 = Übersicht) · g.count (nur lesen, Zahl der Seiten, die es gerade gibt)
//   g.next() · g.back() · g.show(index) · g.overview()
//   g.on('change', ({ index }) => …) – andere Seite · g.on('complete', () => …) – ‚Fertig‘ in der Übersicht, danach steht wieder die Maske da
function createGuidedform(form, { pages = [], active = false } = {}) {
  const listeners = { change: new Set(), complete: new Set() };
  const emit = (name, info) => listeners[name].forEach(fn => { try { fn(info); } catch (e) { console.error(e); } });
  const FIELDS = 'textarea, input:not([type=checkbox], [type=radio], [type=hidden])';
  let running = false, current = null, last = null, chrome = 0;   // current: die gezeigte Seite, null = Übersicht; last: die letzte gezeigte Seite
  let head, body, toggle, backButton, progress, bar, stepButton, foot, title, list;
  const elementsOf = p => (p.elements || []).flatMap(e => typeof e === 'string' ? [...form.querySelectorAll(e)] : [e]).filter(Boolean);
  const available = () => pages.filter(p => (!p.when || p.when()) && elementsOf(p).length);
  const shown = e => !e.closest('[hidden]');
  const valueOf = p => {
    if (p.value) return String(p.value() || '').trim();
    const all = sel => elementsOf(p).flatMap(e => [...(e.matches(sel) ? [e] : []), ...e.querySelectorAll(sel)]).filter(shown);
    return [all('[aria-pressed="true"]').map(b => b.textContent.trim()).join(' '), ...all(FIELDS).map(f => f.value.trim())].filter(Boolean).join(', ').replace(/\s*\n+\s*/g, ' · ');
  };
  const setClass = (name, on) => form.classList.toggle(name, on);
  const make = (tag, cls, html = '') => { const e = document.createElement(tag); if (tag === 'button') e.type = 'button'; e.className = cls; e.innerHTML = html; return e; };

  // Klassen an den Teilen der Maske, nur solange geführt: ausgeblendet, unsichtbare Beschriftung, Kasten ohne Karte, Kopf des Kastens, Optionen links
  const PARTS = { '.step': 'ad-guidedform-plain', '.step-head': 'ad-guidedform-row', '.head-checks': 'ad-guidedform-checks' };
  const MARKS = ['ad-guidedform-off', 'ad-guidedform-label', ...Object.values(PARTS)];
  const icon = name => ic(name, 'ad-guidedform-icon');
  function unmark() { form.querySelectorAll(MARKS.map(m => `.${m}`).join()).forEach(e => e.classList.remove(...MARKS)); }
  // Nur die Elemente der Seite bleiben stehen. Die Beschriftung eines Felds, die nicht zur Seite zählt, sieht man nicht, sie gibt dem Feld aber weiter seinen Namen (R-1.8).
  function mark() {
    unmark();
    const els = current ? elementsOf(current) : [];
    const labels = [...body.querySelectorAll('label[for]')].filter(l => { const f = form.querySelector(`#${CSS.escape(l.htmlFor)}`); return f && els.some(e => e.contains(f)) && !els.some(e => e.contains(l)); });
    const walk = node => [...node.children].forEach(c => {
      if (c === title || c === list || c.classList.contains('ad-field-clear') || els.includes(c)) return;
      if (labels.includes(c)) c.classList.add('ad-guidedform-label');
      else if (els.some(e => c.contains(e)) || labels.some(l => c.contains(l))) walk(c);
      else c.classList.add('ad-guidedform-off');
    });
    walk(body);
    Object.entries(PARTS).forEach(([sel, cls]) => body.querySelectorAll(sel).forEach(e => e.classList.add(cls)));
    [...head.querySelectorAll('.hr > *')].forEach(c => { if (c !== toggle && c.id !== 'dlgOk') c.classList.add('ad-guidedform-off'); });
  }
  // Fortschritt, Übersicht und Fußzeile nach dem Stand der Felder
  function update() {
    if (!running || !form.isConnected) return;
    let list0 = available();
    if (current && !list0.includes(current)) { current = list0.find(p => pages.indexOf(p) > pages.indexOf(current)) || list0.at(-1) || null; last = current; render(); return; }
    const i = list0.indexOf(current), n = list0.length, name = current ? `Schritt ${i + 1} von ${n}` : 'Übersicht';
    const parts = list0.map((p, k) => `<i${(current ? k <= i : valueOf(p)) ? ' class="on"' : ''}></i>`).join(''), html = name + icon(current ? 'chevron-down' : 'chevron-up');
    if (bar.innerHTML !== parts) bar.innerHTML = parts;
    if (stepButton.dataset.step !== name) { stepButton.dataset.step = name; stepButton.innerHTML = html; }
    stepButton.setAttribute('aria-label', current ? `${name}, Übersicht zeigen` : 'Übersicht schließen');
    stepButton.setAttribute('aria-expanded', String(!current));
    const text = !current ? 'Fertig' : valueOf(current) ? 'Weiter' : 'Überspringen';
    if (foot.firstChild.textContent !== text) foot.firstChild.textContent = text;
    if (!current) {
      const rows = list0.map((p, k) => { const v = valueOf(p);
        return `<button type="button" class="irow" data-page="${k}"><span class="ad-guidedform-state${v ? ' on' : ''}">${v ? icon('check') : ''}</span><span class="t"><b>${esc(p.title)}</b><small class="ad-guidedform-value">${esc(v) || 'noch leer'}</small></span>${ic('chevron-right')}</button>`; }).join('');
      if (list.innerHTML !== rows) list.innerHTML = rows;
    }
    const x = head.querySelector('#dlgX'), back = !current || i > 0;
    if (x) x.hidden = back;
    backButton.hidden = !back;
  }
  function render(direction = 0) {
    const field0 = form.contains(document.activeElement) && document.activeElement.matches(CE) ? document.activeElement : null;
    title.hidden = !current; list.hidden = !!current;
    if (current) { title.innerHTML = `<h4>${esc(current.title)}</h4>${current.hint ? `<p>${esc(current.hint)}</p>` : ''}`; last = current; }
    mark();
    update();
    body.scrollTop = 0;
    // Tastatur bleibt ruhig: war sie offen und hat die neue Seite ein Textfeld, geht der Cursor noch in derselben Berührung dorthin; sonst schließt sie
    if (field0 && !shownNow(field0)) { const next = textFields()[0]; next ? next.focus() : field0.blur(); }
    form.querySelectorAll('textarea').forEach(ta => { if (shownNow(ta)) field.sizeToFit(ta); });
    segmentedcontrol.refresh(body);
    if (direction) slide(direction);
    fit();
  }
  const shownNow = e => e.getClientRects().length > 0;
  const textFields = () => current ? [...body.querySelectorAll(CE)].filter(f => shownNow(f) && !f.disabled && !f.readOnly) : [];
  // Der Inhalt gleitet von der Seite herein; ‚Bewegung reduzieren‘ überblendet nur (R-1.12). Nie ganz durchsichtig: beginnt die Bewegung verspätet, stünde sonst kurz eine leere Seite da
  function slide(direction) {
    const from = bewegungRuhig() ? { opacity: .4 } : { opacity: .4, transform: `translateX(${direction * 48}px)` };
    [...body.children].filter(shownNow).forEach(c => c.animate?.([from, { opacity: 1, transform: 'none' }], { duration: 250, easing: 'ease-out' }));
  }
  // Wenig Höhe (iPhone quer mit Tastatur, große Schrift): Fortschritt und ‚Weiter‘ in einer Zeile, damit das Feld Platz behält
  function fit() {
    if (!running) return;
    const compact = form.classList.contains('ad-guidedform-compact');
    if (!compact) chrome = head.offsetHeight + progress.offsetHeight + foot.offsetHeight;
    const next = form.clientHeight < chrome + 120;
    if (next !== compact) setClass('ad-guidedform-compact', next);
  }
  const resized = window.ResizeObserver ? new ResizeObserver(() => { if (form.isConnected) fit(); else resized.disconnect(); }) : null;
  const say = () => { const p = available(); liveregion.announce(current ? `Schritt ${p.indexOf(current) + 1} von ${p.length}, ${current.title}` : 'Übersicht'); };
  function go(page) {
    if (!running || page === current) return;
    const at = p => p ? pages.indexOf(p) : pages.length, direction = at(page) > at(current) ? 1 : -1;
    current = page;
    render(direction);
    say();
    emit('change', { index: bean.index });
  }
  // R-5.3: mit einem Fehler auf der Seite geht es nicht weiter, der Cursor geht ins fehlerhafte Feld
  function blocked() {
    const wrong = current && [...body.querySelectorAll('[aria-invalid="true"]')].find(shownNow);
    if (wrong) field.focusFirstInvalid(body);
    return !!wrong;
  }
  const onKey = e => {
    // R-5.5 in der geführten Erfassung: in einzeiligen Feldern geht die Eingabetaste weiter – zum nächsten einzeiligen Feld der Seite, sonst zur nächsten Seite
    if (!running || e.key !== 'Enter' || e.isComposing || e.defaultPrevented || !current || !e.target.matches?.(SINGLE_LINE)) return;
    e.preventDefault();
    const f = textFields(), next = f[f.indexOf(e.target) + 1];
    if (next) next.focus(); else bean.next();
  };
  const later = () => setTimeout(update);
  function setHints(on) {
    body.querySelectorAll(SINGLE_LINE).forEach(f => {
      if (on) { f.dataset.guidedformHint = f.getAttribute('enterkeyhint') || ''; f.setAttribute('enterkeyhint', 'next'); }
      else if (f.dataset.guidedformHint !== undefined) { f.setAttribute('enterkeyhint', f.dataset.guidedformHint || 'done'); delete f.dataset.guidedformHint; }
    });
  }
  function start() {
    const p = available(); if (!p.length) return;
    running = true; current = p[0];
    head.after(progress); body.after(foot); body.prepend(title, list);
    setClass('ad-guidedform-on', true); body.classList.add('ad-guidedform-body'); head.classList.add('ad-guidedform-head');
    toggle.setAttribute('aria-pressed', 'true');
    setHints(true);
    resized?.observe(form);
    render(1); say(); refreshOk();
    emit('change', { index: 0 });
  }
  function stop() {
    running = false; current = last = null;
    unmark(); setHints(false); resized?.disconnect();
    [progress, foot, title, list].forEach(e => e.remove());
    body.classList.remove('ad-guidedform-body'); head.classList.remove('ad-guidedform-head'); setClass('ad-guidedform-on', false); setClass('ad-guidedform-compact', false);
    toggle.setAttribute('aria-pressed', 'false');
    backButton.hidden = true; const x = head.querySelector('#dlgX'); if (x) x.hidden = false;
    body.scrollTop = 0;
    segmentedcontrol.refresh(body); refreshOk();
  }
  const bean = {
    get pages() { return [...pages]; },
    get active() { return running; }, set active(v) { if (!!v !== running && toggle) v ? start() : stop(); },
    get index() { return running && current ? available().indexOf(current) : -1; },
    get count() { return available().length; },
    next() { if (!running || !current || blocked()) return; const p = available(); go(p[p.indexOf(current) + 1] || null); },
    back() { if (!running) return; const p = available(); if (!current) go(p.includes(last) ? last : p.at(-1)); else if (p.indexOf(current) > 0) go(p[p.indexOf(current) - 1]); },
    show(index) { const p = available()[index]; if (p) go(p); },
    overview() { go(null); },
    on(name, fn) { const h = listeners[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
  head = form?.querySelector?.('.dlg-head'); body = form?.querySelector?.('.dlg-body');
  if (!head || !body || !pages.length) { console.error('guidedform: form mit .dlg-head und .dlg-body oder pages fehlt'); return bean; }
  form.dataset.adBean = 'guidedform';
  toggle = make('button', 'round ad-guidedform-toggle', ic('list-ordered'));
  toggle.setAttribute('aria-label', 'Geführt erfassen'); toggle.setAttribute('aria-pressed', 'false');
  toggle.onclick = () => { bean.active = !running; };
  head.querySelector('.hr').prepend(toggle);
  backButton = make('button', 'round ad-guidedform-back', ic('chevron-left')); backButton.setAttribute('aria-label', 'Zurück'); backButton.hidden = true;
  backButton.onclick = () => bean.back();
  head.querySelector('.hl').append(backButton);
  // Fortschritt: Balken und darunter die schwebende Kapsel ‚Schritt 1 von 6‘ (R-3.2), sie öffnet und schließt die Übersicht
  progress = make('div', 'ad-guidedform-progress'); bar = make('div', 'ad-guidedform-bar'); bar.setAttribute('aria-hidden', 'true');
  stepButton = make('button', 'ad-guidedform-step'); stepButton.onclick = () => current ? bean.overview() : bean.back();
  progress.append(bar, stepButton);
  foot = make('div', 'ad-guidedform-foot', '<button type="button" class="primary"></button>');
  foot.firstChild.onclick = () => { if (current) bean.next(); else { stop(); emit('complete', {}); } };
  title = make('div', 'ad-guidedform-title'); list = make('div', 'ilist ad-guidedform-list');
  list.onclick = e => { const row = e.target.closest('[data-page]'); if (row) bean.show(+row.dataset.page); };
  form.addEventListener('keydown', onKey);
  ['input', 'change', 'click'].forEach(ev => form.addEventListener(ev, later));
  if (active) start();
  return bean;
}

