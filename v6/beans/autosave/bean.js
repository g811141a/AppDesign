/* ---------- AD-Bean autosave: Automatisch speichern und verwerfen (seit 5.26.0, APD-199, R-5.10, R-1.13) ---------- */

// Ein Fenster zum Erfassen speichert von selbst: alle 10 s, sobald die App in den Hintergrund geht (dort hält iOS die Uhr an und kann die App beenden, 0069/F-3), und mit dem
// Häkchen. ‚Änderungen verwerfen‘ stellt den Stand vom Öffnen her. Gespeichert wird nur, was sich seit dem letzten Speichern geändert hat – verglichen wird die Maske mit der
// Maske, nicht mit den gespeicherten Daten, die Felder weglassen können (0069/F-4): ansehen ändert nichts. Bis 5.25.0 stand das im Reiselogbuch, je Fenster noch einmal.
// Namen nach Vorbild (Zusammenarbeit 1): UIKit UIDocument (autosave, hasUnsavedChanges, revert).
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createAutosave(sheet, { value, save, revert, interval }) – sheet: der Griff von presentation.present('sheet', …), nach dem Füllen aller Felder anlegen
//     value (Pflicht): Funktion → Inhalt der Maske, vergleichbar über JSON (Text, Objekt oder null) · save (Pflicht): Funktion (value) schreibt ihn in die Daten der App und
//     speichert; false = hat nicht geklappt, beim nächsten Mal noch einmal · revert: Funktion, stellt die Daten vom Öffnen her (nur nach dem Verwerfen) · interval (10000 ms)
//   a.edited (nur lesen: anders als beim Öffnen – für dirty von presentation) · a.hasUnsavedChanges (nur lesen: anders als zuletzt gespeichert)
//   a.save() – jetzt speichern, true, wenn gespeichert wurde (z. B. vor dem Blättern)
//   a.on('save', ({ value }) => …) · a.on('revert', () => …) → abmelden
// Endet von selbst mit dem Fenster (dismiss), auch wenn sein Inhalt ersetzt wird. Unter dem Titel steht ‚Automatisch gespeichert um …‘ (nie angesagt, R-1.8 V11).
// Im Ablauf gibt dessen Uhr repeat als drittes (flow/clock.js), sonst stellt die Bean selbst einen Zeitgeber.
function createAutosave(sheet, { value, save, revert = null, interval = 10000 } = {}, repeat = (run, every) => { const id = setInterval(run, every); return { stop: () => clearInterval(id) }; }) {
  const listeners = { save: new Set(), revert: new Set() };
  const emit = (name, info) => listeners[name].forEach(fn => { try { fn(info); } catch (e) { console.error(e); } });
  const read = () => { const v = value(); return [v, JSON.stringify(v ?? null)]; };
  let opened = '', saved = '', running = false;
  const bean = {
    get interval() { return interval; },
    get edited() { return running && read()[1] !== opened; },
    get hasUnsavedChanges() { return running && read()[1] !== saved; },
    save() {
      if (!running) return false;
      const [v, text] = read(); if (text === saved) return false;
      if (save(v) === false) return false;
      saved = text;
      const line = sheet.el?.querySelector('.dlg-head .sub'); if (line) line.textContent = `Automatisch gespeichert um ${dateformatter.string(Date.now(), 'time')}`;
      emit('save', { value: v });
      return true;
    },
    on(name, fn) { const h = listeners[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
  if (!sheet?.on || typeof value !== 'function' || typeof save !== 'function') { console.error('autosave: sheet, value oder save fehlt'); return bean; }
  [, opened] = read(); saved = opened; running = true;
  const timer = repeat(bean.save, interval), hidden = () => { if (document.visibilityState === 'hidden') bean.save(); };
  document.addEventListener('visibilitychange', hidden); addEventListener('pagehide', bean.save);
  sheet.on('dismiss', e => {
    if (!running) return;
    if (e.reason !== 'replaced' && e.returnValue === 'ok') bean.save();
    running = false; timer.stop(); document.removeEventListener('visibilitychange', hidden); removeEventListener('pagehide', bean.save);
    if (e.reason !== 'replaced' && e.returnValue !== 'ok') { revert?.(); emit('revert'); }
  });
  if (sheet.el) sheet.el.dataset.adBean = 'autosave';
  return bean;
}

