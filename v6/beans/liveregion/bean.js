/* ---------- AD-Bean liveregion: Ansage (seit 5.12.0, APD-135/B-3.3 Schritt 3, R-1.8, R-1.13) ---------- */

// R-1.8 (V9, V13): Ergebnisse höflich ansagen – VoiceOver liest sie, sobald es fertig gesprochen hat. Der Ansage-Bereich (.live-region,
// aria-live="polite") liegt im obersten offenen Fenster (Meldung bzw. Fenster – außerhalb eines modalen Fensters hört VoiceOver nichts), sonst auf der
// Seite. delay (ms, seit 5.0.0; vorher warten): erst nach einer Pause (Suche beim Tippen: 700); eine neue Ansage ersetzt eine wartende. Gleicher Text noch
// einmal: der Bereich wird erst geleert, damit VoiceOver ihn wieder liest. ‚Automatisch gespeichert‘ wird nie angesagt (V11).
// Seit 5.12.0 (APD-135/B-3.3 Schritt 3, Wortlaut arbeit/APD-135 0041 B-3.3 Schritt 3 Wortlaut Beans.md, APD-135/T-8): AD-Bean liveregion, ersetzt
// announce(text, { delay }); Klasse englisch (.ansage → .live-region). Vorbild (Zusammenarbeit 1): ARIA ‚live region‘ mit aria-live="polite".
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createLiveregion(root) – ui.js legt die eine Bean der Seite an (AD.liveregion); root: der Ort ohne offenes Fenster (document.body)
//   l.announce(text, { delay }) – höflich ansagen
function createLiveregion(root) {
  let ansageUhr = 0;
  const ansageBereich = () => {
    const host = msg.open ? msg : dlg.open ? dlg : root;
    let a = host.querySelector(':scope > .live-region');
    if (!a) { a = document.createElement('div'); a.className = 'live-region'; a.dataset.adBean = 'liveregion'; a.setAttribute('aria-live', 'polite'); a.setAttribute('aria-atomic', 'true'); host.append(a); }
    return a;
  };
  return {
    announce(text, { delay = 0 } = {}) {
      clearTimeout(ansageUhr);
      ansageUhr = setTimeout(() => {
        const a = ansageBereich();
        a.textContent = '';
        ansageUhr = setTimeout(() => { ansageBereich().textContent = text; }, 50);
      }, delay);
    },
  };
}
const liveregion = createLiveregion(document.body);

