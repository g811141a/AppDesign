// AppDesign 4.16.0 · Prüfung ‚Start‘ (Regel R-7.2, seit 4.16.0, APD-9 aus Reiselogbuch RLB-84).
// Nach jedem Neuladen zeigt der iPhone-Aufbau (html.phone – iPhone hoch und quer, auch iPad im schmalen Fenster) die
// Startliste: die Seitenleiste als ganze Seite (#side.page), ganz oben, ohne blauen Eintrag (nichts ist geöffnet, HIG 4),
// kein Inhalt daneben. Der iPad-Aufbau öffnet wie bisher den aktuellen Eintrag: Seitenleiste sichtbar, genau ein Eintrag
// blau. Rückkehr aus dem Hintergrund ohne Neuladen (visibilitychange, pageshow aus dem Zwischenspeicher) ändert nichts.
// Einbinden im Prüfskript der App (die Seite ist gerade neu geladen):
//   import { checkStart, checkRueckkehr } from '../../AppDesign/fassung/X.Y.Z/tests/start.mjs';
//   t.liste(await checkStart(p, { inhalt: '.ad-navigationbar-title', leer: false }));   // inhalt: Merkmal eines geöffneten Eintrags
//   t.liste(await checkRueckkehr(p));                                        // Zustand vorher = Zustand nachher
// Seit 5.4.0 (APD-142/A-5, AD-Bean application): checkStart prüft zusätzlich den Start durch application.launch() – die Darstellung angewendet und
// history.scrollRestoration = 'manual'. Seit 5.13.0 (APD-135 Schritt 4, AD-Bean appearance): genau eine der Klassen ad-appearance-light und ad-appearance-dark
// an <html> (bis 5.12.1 das Attribut data-theme mit light oder dark).

const zustand = p => p.evaluate(() => {
  const side = document.getElementById('side'), r = side?.getBoundingClientRect();
  return {
    phone: document.documentElement.classList.contains('phone'),
    seite: !!side && !side.hidden && side.classList.contains('page'),
    sichtbar: !!side && !side.hidden && r.width > 0 && r.height > 0,
    blau: [...document.querySelectorAll('#side .side-row.current')].map(e => e.dataset.id),
    eintraege: document.querySelectorAll('#side .side-row').length,
    oben: Math.round(scrollY + (document.querySelector('#app > .rolle')?.scrollTop || 0) + (document.querySelector('#side .side-list')?.scrollTop || 0)),
  };
});

export async function checkStart(p, { inhalt, leer = false } = {}) {
  const errors = [], E = t => errors.push(`R-7.2 ${t}`);
  const z = await zustand(p);
  // APD-142/A-5 (seit 5.4.0): application.launch() hat die Darstellung angewendet und den Anfang der Seite festgelegt
  const s = await p.evaluate(() => ({ theme: ['ad-appearance-light', 'ad-appearance-dark'].filter(k => document.documentElement.classList.contains(k)), scroll: history.scrollRestoration }));
  if (s.theme.length !== 1) errors.push(`R-1.13 APD-142/A-5 nach dem Start Klassen der Darstellung an <html> ‚${s.theme.join(' ') || 'keine'}‘ statt genau einer von ad-appearance-light und ad-appearance-dark (application.launch())`);
  if (s.scroll !== 'manual') errors.push(`R-1.13 APD-142/A-5 nach dem Start history.scrollRestoration ‚${s.scroll}‘ statt ‚manual‘ (application.launch())`);
  const offen = inhalt ? await p.locator(inhalt).first().isVisible().catch(() => false) : false;
  if (z.phone) {
    if (!z.seite) E('iPhone-Aufbau: nach dem Neuladen nicht in der Startliste (#side.page fehlt)');
    if (offen) E(`iPhone-Aufbau: nach dem Neuladen ist ein Eintrag geöffnet (${inhalt} sichtbar)`);
    if (z.blau.length) E(`iPhone-Aufbau: in der Startliste ist ein Eintrag blau (${z.blau.join(', ')}) – beim Start ist nichts geöffnet`);
    if (z.oben !== 0) E(`iPhone-Aufbau: Startliste nicht ganz oben (${z.oben} px gescrollt)`);
  } else {
    if (!z.sichtbar || z.seite) E('iPad-Aufbau: Seitenleiste nach dem Start nicht eingeblendet');
    if (!leer && z.blau.length !== 1) E(`iPad-Aufbau: nach dem Start ${z.blau.length} Einträge blau statt des geöffneten`);
    if (!leer && inhalt && !offen) E(`iPad-Aufbau: nach dem Start kein Eintrag geöffnet (${inhalt} fehlt)`);
  }
  return errors;
}

// Rückkehr aus dem Hintergrund ohne Neuladen: Safari meldet nur visibilitychange und pageshow (persisted) – nichts ändert sich.
export async function checkRueckkehr(p) {
  const errors = [];
  const vorher = await zustand(p);
  await p.evaluate(() => {
    const sichtbar = v => { Object.defineProperty(document, 'visibilityState', { value: v, configurable: true }); Object.defineProperty(document, 'hidden', { value: v === 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); };
    sichtbar('hidden'); window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
    sichtbar('visible'); window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
  });
  await p.waitForTimeout(300);
  const nachher = await zustand(p);
  if (JSON.stringify(vorher) !== JSON.stringify(nachher)) errors.push(`R-7.2 Rückkehr aus dem Hintergrund ändert die Ansicht – vorher ${JSON.stringify(vorher)}, nachher ${JSON.stringify(nachher)}`);
  return errors;
}
// APD-145/T-8 (seit 5.0.0, Namensraum AD): gespeicherte Daten bleiben – aus demselben Anfangsstand (vorlage.seed) stehen nach dem Start mit dieser
// Fassung dieselben Schlüssel im localStorage wie mit der älteren App-Version (vorlage.schluessel), und der Speicher der App (schluessel) hat
// denselben Inhalt (vorlage.speicher). Die Vorlage erzeugt die App einmal mit ihrer älteren Version (z. B. Reiselogbuch tests/alt-3.59.3.json).
//   t.liste(await checkSpeicherAlt(p, { vorlage: new URL('alt-3.59.3.json', import.meta.url), schluessel: 'reiselogbuch.v1' }));
export const kanonisch = x => JSON.stringify(x, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)) : v);
export async function checkSpeicherAlt(p, { vorlage, schluessel, where = '' }) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-9.2 APD-145/T-8 ${t}`);
  const v = JSON.parse((await import('node:fs')).readFileSync(vorlage, 'utf8'));
  await p.evaluate(([k, s]) => { localStorage.clear(); localStorage.setItem(k, JSON.stringify(s)); }, [schluessel, v.seed]);
  await p.reload(); await p.waitForTimeout(800);
  const r = await p.evaluate(k => ({ keys: Object.keys(localStorage).sort(), wert: localStorage.getItem(k) }), schluessel);
  if (r.keys.join() !== v.schluessel.join()) E(`Schlüssel im localStorage nach dem Start ${r.keys.join(', ') || '–'} statt wie mit ${v.app} ${v.schluessel.join(', ')}`);
  if (kanonisch(JSON.parse(r.wert || 'null')) !== kanonisch(v.speicher)) E(`Speicher ‚${schluessel}‘ nach dem Start anders als mit ${v.app} (AppDesign ${v.appdesign})`);
  return errors;
}
// APD-142/T-34 (seit 5.11.0, AD-Bean storage, Designrichtlinie 1 und 15.4): beim Start fordert die App den dauerhaften Speicher an – genau einmal
// (navigator.storage.persist()), nicht, wenn er schon gewährt ist (persisted); der Satz zum Speicher im Mehr-Menü (menu) folgt dem Ergebnis. navigator.storage
// ist nachgebildet (addInitScript), je Fall eine neue Seite in einem eigenen Kontext (gleiche Größe) mit der Adresse und dem localStorage von p.
//   t.liste(await checkPersist(p, { where: 'iPad quer' }));
export async function checkPersist(p, { url = p.url(), menu = '#sideMore', where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-1.13 APD-142/T-34 ${t}`);
  const GESPEICHERT = /Die Daten bleiben in Safari gespeichert, solange .+ auf dem Home-Bildschirm nicht entfernt wird\./, LOESCHEN = /Safari kann die Daten bei Speichermangel löschen – bitte regelmäßig ein Backup erstellen\./;
  const speicher = await p.evaluate(() => Object.fromEntries(Object.entries(localStorage))), groesse = p.viewportSize();
  for (const [schon, antwort, soll, satz, fall] of [[false, true, 1, GESPEICHERT, 'nicht gewährt, persist() gewährt'], [false, false, 1, LOESCHEN, 'nicht gewährt, persist() abgelehnt'],
    [true, true, 0, GESPEICHERT, 'schon gewährt']]) {
    const ctx = await p.context().browser().newContext({ viewport: groesse }), q = await ctx.newPage();
    try {
      await q.addInitScript(([schon, antwort, speicher]) => {
        if (!sessionStorage.getItem('__persistDaten')) { for (const [k, v] of Object.entries(speicher)) localStorage.setItem(k, v); sessionStorage.setItem('__persistDaten', '1'); }
        const n = window.__persist = { persisted: 0, persist: 0 };
        const s = { persisted: () => { n.persisted++; return Promise.resolve(schon); }, persist: () => { n.persist++; return Promise.resolve(antwort); },
          estimate: () => Promise.resolve({ usage: 0, quota: 1e9 }) };
        Object.defineProperty(Navigator.prototype, 'storage', { get: () => s, configurable: true });
      }, [schon, antwort, speicher]);
      await q.goto(url); await q.waitForTimeout(600);
      const z = await q.evaluate(() => window.__persist);
      if (z.persist !== soll) E(`${fall}: persist() ${z.persist}-mal angefordert statt ${soll}-mal`);
      if (!z.persisted) E(`${fall}: persisted() nicht gefragt`);
      await q.click(menu); await q.waitForTimeout(300);
      const text = await q.evaluate(() => document.querySelector('.menu')?.textContent || '');
      if (!satz.test(text)) E(`${fall}: im Mehr-Menü fehlt ‚${satz.source.replace(/\\/g, '').replace('.+', '<App>')}‘`);
    } catch (e) { E(`${fall}: Ablauf bricht ab – ${e.message.split('\n')[0]}`); }
    await ctx.close();
  }
  return errors;
}
