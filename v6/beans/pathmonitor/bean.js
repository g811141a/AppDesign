/* ---------- AD-Bean pathmonitor: Offline-Hinweis (seit 4.15.0, R-1.5, APD-6 Variante c; seit 5.20.0 als Bean, APD-136 Paket 4, R-1.13) ---------- */

// Solange die App offline arbeitet, steht unter der Backup-Kachel (Seitenleiste bzw. Startliste) grau ‚Offline – alles
// bleibt auf diesem Gerät‘; beim Wechsel (und beim Start ohne Netz) erscheint unten kurz eine Meldung, mittig im freien
// Bereich neben einer sichtbaren Seitenleiste – sie verschwindet nach 4 s, Antippen schließt sie, sie sperrt nichts.
// Erkannt wird ‚Netz aus‘ über Safari (online/offline) und ‚Netz hängt‘ über den Service Worker der App: er liefert nach
// 3 s aus dem Speicher und meldet { netz: 'aus' | 'an' }; die Seite fragt ihn beim Start ({ netz: '?' }) und bei der
// Rückkehr in die App bzw. wenn Safari wieder Netz meldet ({ netz: 'pruefe' }).
// Namen nach Vorbild (Zusammenarbeit 1): Network NWPathMonitor mit status 'satisfied' (online) und 'unsatisfied' (offline).
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App muss nichts tun, die Zeile kommt mit tileHtml() der AD-Bean backup:
//   createPathmonitor(root) – ui.js legt die eine Bean der Seite an (AD.pathmonitor); root: Ort der Meldung (document.body)
//   m.status (nur lesen) – 'satisfied' oder 'unsatisfied'
//   m.lineHtml() – die graue Zeile für den Fuß der Liste (.side-foot), ausgeblendet, solange die App online ist; die Bean blendet sie beim Wechsel ein und aus
//   m.on('change', ({ status }) => …) → abmelden – nur beim Wechsel
// CSS nur unter .ad-pathmonitor-line und .ad-pathmonitor-toast. Prüfungen melden den Wechsel wie Safari (Ereignis offline bzw. online am window).
// Die Bean entsteht beim Laden und stellt einen eigenen Zeitgeber. Startet danach der Ablauf, übernimmt dessen Uhr: ownTimers.get(bean)(repeat), repeat wie in flow/clock.js. application benutzt beides mit
const ownTimer = (run, every) => { const id = setInterval(run, every); return { run, stop: () => clearInterval(id) }; }, ownTimers = new WeakMap();
function createPathmonitor(root) {
  const hoerer = { change: new Set() };
  let status = 'satisfied', toastTimer = null, toastClose = null;
  const offline = () => status === 'unsatisfied';
  function showToast() {
    toastClose?.();   // höchstens eine Meldung zugleich (samt Beobachter)
    clearTimeout(toastTimer);
    const t = document.createElement('div');
    t.className = 'ad-pathmonitor-toast';
    t.innerHTML = offline()
      ? `${ic('wifi-off')}<div><b>Du bist offline</b><small>Die App arbeitet weiter; alles bleibt auf diesem Gerät.</small></div>`
      : `${ic('wifi')}<div><b>Wieder online</b></div>`;
    // Oberste Ebene des Browsers, ohne etwas zu sperren. Ein Fenster sperrt alles außerhalb, deshalb liegt die Meldung im obersten offenen Fenster und
    // wechselt mit: Öffnet sich eines, schließt es oder bekommt es neuen Inhalt, bleibt sie stehen und lässt sich antippen
    if (t.showPopover) t.popover = 'manual';
    const attach = () => {
      const host = msg.open ? msg : dlg.open ? dlg : root;
      if (t.parentNode === host) return;
      t.toggleAttribute('data-eigene-geste', host !== root);   // Ziehen an der Meldung zieht das Fenster nicht mit
      host.append(t);
      try { t.showPopover?.(); } catch {}
    };
    attach();
    const windows = new MutationObserver(attach);
    windows.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['open'] });
    const stopPlacing = keepPlaced(t, root);
    const close = toastClose = () => { windows.disconnect(); stopPlacing(); t.remove(); toastClose = null; };
    t.onclick = close;
    toastTimer = setTimeout(close, 4000);
    // R-1.8 (seit 4.35.0, V13): angesagt über den Ansage-Bereich (auch bei offenem Fenster), die Meldung selbst ohne role="status"
    liveregion.announce(offline() ? 'Du bist offline. Die App arbeitet weiter; alles bleibt auf diesem Gerät.' : 'Wieder online');
  }
  function update(next) {
    if (next === status) return;
    status = next;
    document.querySelectorAll('.ad-pathmonitor-line').forEach(l => { l.hidden = !offline(); });
    showToast();
    hoerer.change.forEach(fn => { try { fn({ status }); } catch (e) { console.error(e); } });
  }
  // Was das Gerät und der Service Worker melden, kommt vom Anschluss network. Seit 4.15.1 (Fund P-39/1 und /2): Das iPad als Home-Bildschirm-App
  // meldet den Wechsel nicht zuverlässig (keine Ereignisse offline/online, navigator.onLine bleibt stehen) – deshalb fragt die App, solange sie
  // sichtbar ist, alle 10 s den Service Worker; die Meldungen des Geräts beschleunigen nur.
  networkPort.onStatus(s => update(s === 'offline' ? 'unsatisfied' : 'satisfied'));
  const check = () => { if (document.visibilityState === 'visible') networkPort.check(); };
  let timer = ownTimer(check, 10000);
  document.addEventListener('visibilitychange', () => timer.run());
  // Beim Start: Safari meldet kein Netz → offline; sonst den Service Worker fragen (er weiß, ob die App aus dem Speicher kam).
  const start = () => { if (networkPort.offlineNow()) update('unsatisfied'); else networkPort.recall(); };
  // Nicht erst bei ‚load‘ – das wartet bei hängendem Netz zusätzlich auf Manifest und Icons.
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else setTimeout(start);
  if (root instanceof Element) root.dataset.adBean = 'pathmonitor';
  const bean = {
    get status() { return status; },
    lineHtml() { return `<div class="ad-pathmonitor-line"${offline() ? '' : ' hidden'}>${ic('wifi-off')}Offline – alles bleibt auf diesem Gerät</div>`; },
    on(name, fn) { const h = hoerer[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
  ownTimers.set(bean, repeat => { timer.stop(); timer = repeat(check, 10000); });
  return bean;
}
const pathmonitor = createPathmonitor(document.body);

