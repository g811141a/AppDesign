/* ---------- Der Verlauf des Browsers folgt der Ansicht (Zentralkern-Architektur 6.7) ---------- */

// createHistory({ app, model, onMove, single, page, wait }). Was zu sehen ist, entscheidet die Navigation. Der Verlauf wird danach angeglichen, nie umgekehrt.
//   isOwn            true: Diesen Platz im Verlauf hat die App selbst geschrieben, die Adresse ist also nur stehengeblieben. false: Jemand hat einen Link geöffnet.
//                    Der Browser behält die Angaben zu einem Platz beim Neuladen, ein neu geöffneter Link hat keine
//   write(levels)    Verlauf angleichen: levels wie levelsOf (address.js). Liegt zu viel darüber, geht er zurück, sonst ersetzt oder ergänzt er. → fertig, wenn beides übereinstimmt
//   stop()
// onMove(view)       Der Benutzer hat Zurück oder Vor gedrückt oder eine Adresse geöffnet, null: Die Adresse ist unbekannt. Stimmt die Navigation nicht zu, ruft sie write mit der alten Ansicht
// An jedem Platz steht, was darunter liegt: { appdesign: { app, levels } }. So geht die App nie weiter zurück als bis zu ihrem eigenen ersten Platz, davor liegt vielleicht eine andere App.
// single: nur ein Platz, es wird nur ersetzt. Am iPhone und iPad hat die App vom Home-Bildschirm keine Zurück-Taste des Browsers, aber dessen Geste am linken Rand. Mit mehreren Plätzen liefe sie gegen die eigene (splitview)
function createHistory({ app, model, onMove, single = false, page = window, wait = 1000 }) {
  const { history } = page, own = () => { const { app: by, levels } = history.state?.appdesign ?? {}; return by === app && Array.isArray(levels) && levels.length && levels.every(isView) ? levels.map(viewOf) : null; };
  let here = own(), moving = null, wanted = null, running = false, done = Promise.resolve(); const isOwn = here !== null; here ??= [null];   // null: steht dort, ist aber nicht von hier
  const moved = () => {
    const levels = own(); here = levels ?? [...here, null];                       // ein Link in der Seite oder eine getippte Adresse kommt obendrauf
    if (moving) moving(); else onMove(levels ? levels.at(-1) : viewAt(page.location.hash, model));
  };
  const go = by => new Promise(done => {
    const end = () => { clearTimeout(timer); moving = null; done(); }, timer = setTimeout(() => { here = [null]; end(); }, wait);   // geht es nicht, gilt der jetzige Platz als erster
    moving = end; history.go(by);
  });
  // Lässt es der Browser gerade nicht zu, Safari z. B. nach 100 Änderungen in 30 Sekunden, bleibt die Adresse stehen. Die Ansicht stimmt trotzdem, der nächste Wechsel holt es nach
  const put = (way, levels) => { try { history[way]({ appdesign: { app, levels } }, '', addressOf(levels.at(-1), model)); here = levels; return true; } catch { /* siehe oben */ } };
  async function settle() {
    running = true; try { for (;;) {
      const want = single ? wanted.slice(-1) : wanted; let same = 0; while (same < want.length && here[same] && isSameView(here[same], want[same])) same++;
      if (same === here.length && same === want.length) return;
      if (same === here.length) { if (!put('pushState', want.slice(0, same + 1))) return; }
      else if (same === here.length - 1 && here.length <= want.length) { if (!put('replaceState', want.slice(0, same + 1))) return; }
      else await go(Math.min(want.length, same + 1) - here.length);
    } } finally { running = false; }
  }
  page.addEventListener('popstate', moved);
  return { isOwn, write(levels) { wanted = levels; if (!running) done = settle(); return done; }, stop() { page.removeEventListener('popstate', moved); } };
}
