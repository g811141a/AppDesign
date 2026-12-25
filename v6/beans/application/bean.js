/* ---------- AD-Bean application: App (seit 5.4.0, APD-142/J-3, R-10.3, R-1.5, R-1.13) ---------- */

// Seit 5.4.0 (APD-142 Schritt 1, Klärung arbeit/APD-142 0023 Klärung application.md, Entscheidungen APD-142/J-3 und APD-142/J-4): was jede App beim Start
// gleich braucht – Versionsprüfung (R-10.3), Versionszeile im Mehr-Menü und der Start (Darstellung, scrollRestoration, Service Worker, R-1.5). Vorbild
// UIApplication und application(_:didFinishLaunchingWithOptions:) (UIKit); version und built wie CFBundleShortVersionString und CFBundleVersion.
// Die App legt die Bean ganz oben im Skript an: die Versionsprüfung läuft über setTimeout, der Hinweis erscheint so auch dann, wenn später im Skript
// ein Fehler auftritt (z. B. weil eine andere Fassung einen Namen nicht kennt). Ohne eigene Oberfläche – der Hinweis kommt über die AD-Bean alert.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createApplication({ name, version, built, requires, serviceWorker }) – eine Bean je Seite; name, version, requires Pflicht; built '' = ohne
//     ‚erstellt am‘; serviceWorker 'sw.js', '' = keiner (die Vorlage)
//   a.loaded (nur lesen: { script, style } – geladene Fassung von ui.js und design.css) · a.outdated (nur lesen: wahr, wenn eine andere Fassung geladen ist)
//   a.versionItem() → { note: '<name> · Version <version>[ · erstellt am <built>] · AppDesign <Fassung>', longPress: true } (Eintrag fürs Mehr-Menü)
//   a.launch() – Darstellung anwenden, history.scrollRestoration 'manual', Service Worker anmelden (nur unter https, updateViaCache 'none')
//   a.on('mismatch', ({ requires, loaded }) => …) → abmelden – der Hinweis ‚Neue Version wird geladen‘ erscheint
// APD-195 (Entwurf, Wortlaut nicht freigegeben): neue Version. launch() fragt bei der Rückkehr in die App, sobald wieder Netz da ist, und alle 10 min,
// solange sie sichtbar ist, nach einer neuen sw.js. Der neue Service Worker lädt alle Dateien, übernimmt die Seite und nennt auf { version: '?' } seine
// Version ({ version }, AD-Bean serviceworker). Ist sie neuer als version, steht unten die Karte ‚Neue Version‘ mit ‚Neu laden‘ und x (AD-Bean notice, floating).
// Sie ist ausgeblendet, solange etwas offen ist (Fenster, Menü, Sprechblase, Teilen) oder ein Eingabefeld den Fokus hat – so geht beim Neuladen keine Eingabe
// verloren. Ohne Netz kommt keine Meldung; nach dem x kommt sie für diese Version nicht wieder.
//   a.update (nur lesen: '' oder die Version, die bereitliegt) · a.reload() → false, solange etwas offen ist, sonst lädt die App neu
//   a.on('update', ({ version }) => …) → abmelden – eine neue Version liegt bereit
// Kein eigenes CSS.
const UPDATE_EVERY = 600000;
const newerVersion = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number);
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false; };
function createApplication({ name, version, built = '', requires, serviceWorker = 'sw.js' } = {}) {
  const hoerer = { mismatch: new Set(), update: new Set() };
  let update = '', card = null, launched = false;
  const busy = () => presentation.stack.length > 0 || Boolean(document.activeElement?.matches?.(FELD));
  function showCard() {
    if (!card) return;
    const off = busy();
    if (card.hidden !== off) { card.hidden = off; if (!off) placeFloatingNotice(card, true); }   // sofort an seiner Stelle, nicht erst im nächsten Bild
    if (off || card.dataset.announced) return;
    card.dataset.announced = '1';
    liveregion.announce(`Neue Version. ${name} ${update} ist bereit.`);
  }
  function offer(v) {
    if (!/^\d+(\.\d+)*$/.test(v) || !newerVersion(v, update || version)) return;
    update = v;
    card?.remove();
    card = document.createElement('div');
    card.hidden = true;
    document.body.append(card);
    const n = createNotice(card, { style: 'floating', message: '<b>Neue Version</b>', detail: `${esc(name)} ${esc(v)}`,
      buttons: [{ id: 'adReload', label: 'Neu laden' }], closable: true });
    n.on('action', () => bean.reload());
    n.on('close', () => { n.remove(); card = null; });
    showCard();
    hoerer.update.forEach(fn => { try { fn({ version: v }); } catch (e) { console.error(e); } });
  }
  function watchUpdates() {
    const sw = navigator.serviceWorker, ask = () => sw.controller?.postMessage({ version: '?' });
    const check = () => {
      if (document.visibilityState !== 'visible' || pathmonitor.status !== 'satisfied') return;
      ask();
      sw.getRegistration().then(r => r?.update()).catch(() => {});   // ohne Netz scheitert die Frage – keine Meldung
    };
    sw.addEventListener('message', e => { if (typeof e.data?.version === 'string') offer(e.data.version); });
    sw.addEventListener('controllerchange', ask);
    sw.startMessages?.();
    ask();
    document.addEventListener('visibilitychange', check);
    window.addEventListener('pageshow', e => { if (e.persisted) check(); });
    pathmonitor.on('change', check);
    setInterval(check, UPDATE_EVERY);
    presentation.on('change', showCard);
    ['focusin', 'focusout'].forEach(ev => document.addEventListener(ev, () => requestAnimationFrame(showCard)));
  }
  // design.css nennt ihre Fassung in --ad-version; fehlt sie, ist die Datei älter
  const geladen = () => ({ script: AD_VERSION,
    style: getComputedStyle(document.documentElement).getPropertyValue('--ad-version').trim().replace(/"/g, '') || 'älter' });
  const anders = l => l.script !== requires || l.style !== requires;
  const bean = {
    get name() { return name; }, get version() { return version; }, get built() { return built; },
    get requires() { return requires; }, get serviceWorker() { return serviceWorker; },
    get loaded() { return geladen(); },
    get outdated() { return anders(geladen()); },
    get update() { return update; },
    reload() { if (busy()) return false; location.reload(); return true; },
    versionItem() { return { note: `${name} · Version ${version}${built ? ` · erstellt am ${built}` : ''} · AppDesign ${AD_VERSION}`, longPress: true }; },
    launch() {
      appearance.refresh();
      // Beim Start immer am Anfang beginnen (den Sprung an eine Stelle macht die App, nicht Safari)
      if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
      // R-1.5: Service Worker ‚network first‘ – nur unter https (GitHub Pages); ein Fehler beim Anmelden hält die App nicht auf
      if (serviceWorker && 'serviceWorker' in navigator && location.protocol === 'https:') {
        try { navigator.serviceWorker.register(serviceWorker, { updateViaCache: 'none' }).catch(() => {}); } catch (e) { /* ohne Service Worker */ }
      }
      if (serviceWorker && 'serviceWorker' in navigator && !launched) { launched = true; watchUpdates(); }
    },
    on(ereignis, fn) { const h = hoerer[ereignis]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
  (document.body || document.documentElement).dataset.adBean = 'application';
  // R-10.3: Versionsprüfung beim Start – nach dem Skript der App, auch wenn es mit einem Fehler abbricht
  setTimeout(() => {
    const l = geladen();
    if (!anders(l)) return;
    presentation.present('alert', { title: 'Neue Version wird geladen', message:
      `⚠️ ${esc(name)} ${esc(version)} braucht AppDesign ${esc(requires)}, geladen ist ${l.script === l.style ? l.script : `${l.script} / ${l.style}`}.<br><br>` +
      'Bitte die App ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und nach ein paar Minuten neu öffnen.' });
    hoerer.mismatch.forEach(fn => { try { fn({ requires, loaded: l }); } catch (e) { console.error(e); } });
  });
  return bean;
}

