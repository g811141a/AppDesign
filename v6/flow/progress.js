/* ---------- Aufgabe progress: Anzeige bei längeren Vorgängen (Zentralkern-Architektur 6.8) ---------- */

// app.progress.run([schritt, …], Angaben) → true: fertig, false: abgebrochen. Scheitert ein Schritt, wirft es dessen Fehler. Für jeden Vorgang, der länger dauern kann, auch für Befehle der App. Es läuft mit runTask (task.js):
//   title, done        ‚Backup wird geladen‘ und was VoiceOver am Ende sagt, ‚Backup geladen‘
//   unit               wovon ein Schritt je einer ist, im Dativ: ‚Einträgen‘ ergibt ‚12 von 40 Einträgen‘. Ohne unit steht keine Zahl da
//   last(signal)       danach noch ein Schritt, der ganz oder gar nicht geschieht, z. B. das Schreiben in die Datenbank. Er zählt nicht mit und lässt sich nicht abbrechen, auch steps darf dann leer sein
//   sourceItem         Schaltfläche, aus der es kommt, Auswahl oder Element · signal  bricht von außen ab · retries, pause  wie bei runTask
// Nach 1 s ersetzt ein Kreis das Symbol der Schaltfläche. Nach 10 s steht unten eine Karte, derselbe Kreis füllt sich dort, mit Zahl und ‚Abbrechen‘. Steht nicht fest, wie viel noch kommt, dreht er sich.
// Weiterarbeiten kann man die ganze Zeit: Nach SLICE ms bekommt die Seite eine Pause, und nach 1 s liegt der Vorgang nicht mehr auf dem Stapel (presentation, Art activity), dort hielte er das Zeichnen auf.
// Es gibt immer nur eine Karte. Dauern zwei Vorgänge so lange, kommt die zweite nach der ersten. VoiceOver sagt es, wenn die Karte kommt und wenn es zu Ende ist. Zu sehen ist danach nichts mehr, das Ergebnis zeigt der Aufrufer
const RING_AFTER = 1000, CARD_AFTER = 10000, SLICE = 30;
const PROGRESS_RING = '<svg class="ad-progress-ring" viewBox="0 0 24 24" aria-hidden="true"><circle class="track" cx="12" cy="12" r="10"/><circle class="arc" cx="12" cy="12" r="10" pathLength="100"/></svg>';
// Lässt Eingaben, Zeitgeber und das Zeichnen dran. Nicht setTimeout: Das wartet im Hintergrund jedes Mal eine Sekunde
const nextTurn = () => new Promise(ok => { const { port1, port2 } = new MessageChannel(); port1.onmessage = () => { port1.close(); ok(); }; port2.postMessage(null); });
// Der Kreis an der Schaltfläche, auch wenn sie inzwischen neu gezeichnet wird. → beenden
function showRing(sourceItem) {
  const find = () => typeof sourceItem === 'string' ? document.querySelector(sourceItem) : sourceItem instanceof Element ? wiederFinden(sourceItem) : null, marked = new Set();
  const put = () => { const el = find(); if (!el || el.classList.contains('ad-progress-busy')) return; const icon = el.querySelector(':scope > svg'); if (icon) el.style.setProperty('--ad-progress-size', `${icon.getBoundingClientRect().width}px`); el.classList.add('ad-progress-busy'); marked.add(el); };
  const watch = new MutationObserver(put); watch.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); put();
  return () => { watch.disconnect(); for (const el of marked) { el.classList.remove('ad-progress-busy'); el.style.removeProperty('--ad-progress-size'); } };
}
function showCard({ title, cancel }) {
  const card = document.createElement('div'); card.className = 'ad-progress'; card.setAttribute('role', 'group'); card.setAttribute('aria-label', title); document.body.prepend(card);   // vor ‚Neue Version‘: Von zwei Karten ist nur die erste zu sehen (notice)
  const notice = createNotice(card, { style: 'floating', message: `<b>${esc(title)}</b>`, detail: '<span data-count></span>', buttons: [{ id: 'progressCancel', label: 'Abbrechen' }] });
  card.firstElementChild.insertAdjacentHTML('afterbegin', PROGRESS_RING); notice.on('action', cancel); const ring = card.querySelector('.ad-progress-ring'), count = card.querySelector('[data-count]'), button = card.querySelector('#progressCancel');
  return {
    draw({ text, part, fixed }) { count.textContent = text; ring.classList.toggle('turning', part === null); ring.style.setProperty('--ad-progress-part', Math.round(100 * (part ?? .25))); if (fixed && !button.disabled) { const had = button === document.activeElement; button.disabled = true; if (had) fokusZurueck(null); } },
    remove() { const had = card.contains(document.activeElement); notice.remove(); if (had) fokusZurueck(null); },
  };
}

const progressStop = new WeakMap();
flowTasks.push({
  id: 'progress',
  start(flow) {
    const running = new Set(), waiting = new Set(); let shown = null, card = null; const say = text => { if (BRIEFS.liveregion) liveregion.announce(text); };
    const number = n => n.toLocaleString(flow.language), countOf = ({ unit, done, all }) => unit && all ? `${number(done)} von ${number(all)} ${unit}` : '';
    const draw = () => { if (shown) { const { all, done, state } = shown; card.draw({ text: state === 'cancelling' ? 'Wird abgebrochen …' : countOf(shown), part: all && state !== 'last' ? done / all : null, fixed: state !== 'running' }); } };
    const next = () => { if (shown || !waiting.size) return; [shown] = waiting; waiting.delete(shown); card = showCard(shown); shown.seen = true; draw(); say([shown.title, countOf(shown)].filter(Boolean).join('. ')); };
    async function run(steps, { title, done = '', unit = '', last, sourceItem = null, signal, retries, pause } = {}) {
      const stop = new AbortController(), job = { title, unit, done: 0, all: steps.length, state: 'running', seen: false, cancel: () => { if (job.state !== 'running') return; job.state = 'cancelling'; if (shown === job) draw(); stop.abort(); } }, outside = () => stop.abort(signal.reason);
      if (signal?.aborted) outside(); signal?.addEventListener('abort', outside); running.add(job); let hideRing = null, from = performance.now(), end = '';
      const turn = async () => { if (performance.now() - from < SLICE) return; await nextTurn(); from = performance.now(); stop.signal.throwIfAborted(); };
      const timers = [setTimeout(() => {
        if (BRIEFS.presentation) { const source = typeof sourceItem === 'string' ? document.querySelector(sourceItem) : sourceItem; for (const h of presentation.stack) if (h.kind === 'activity' && h.source === source) presentation.dismiss(h); }
        hideRing = showRing(sourceItem);
      }, RING_AFTER), setTimeout(() => { hideRing?.(); hideRing = null; waiting.add(job); next(); }, CARD_AFTER)];
      try {
        await runTask(steps.map(step => async s => { await turn(); return step(s); }), { signal: stop.signal, retries, pause, report: reportFrom('progress'), onProgress: p => { job.done = p.done; if (shown === job) draw(); } });
        if (last) { await turn(); stop.signal.throwIfAborted(); job.state = 'last'; if (shown === job) draw(); await last(stop.signal); }
        end = done; return true;
      } catch (e) { if (stop.signal.aborted && e === stop.signal.reason) { end = 'Abgebrochen'; return false; } throw e; } finally {
        timers.forEach(clearTimeout); hideRing?.(); signal?.removeEventListener('abort', outside); running.delete(job); waiting.delete(job);
        if (shown === job) { card.remove(); shown = card = null; if (end) say(end); next(); }
      }
    }
    progressStop.set(flow, () => { for (const job of running) job.cancel(); waiting.clear(); card?.remove(); shown = card = null; });
    return { run };
  },
  stop(flow) { progressStop.get(flow)?.(); progressStop.delete(flow); },
});
