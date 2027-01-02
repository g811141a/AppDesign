/* ---------- AD-Bean appearance: Darstellung mit Glas (seit 5.13.0, APD-135 Schritt 4, R-1.2, R-3.9, R-1.13) ---------- */

// Wie Apple: die App folgt der Darstellung des iPads; im Mehr-Menü lässt sie sich übersteuern.
// Seit 4.43.0 (APD-92, R-1.2): ‚Darstellung ›‘ steht im Mehr-Menü der Seitenleiste (iPhone: Startliste) nach Backup erstellen und
// Backup laden – nie im Menü eines Eintrags, denn sie gilt für die ganze App; rechts grau der aktuelle Wert, Untermenü mit Häkchen.
// Seit 4.54.0 (APD-120, Testfall-Liste arbeit/APD-120 Testfall-Liste.md APD-120/J-1 bis J-13, Variante A): darunter als eigene Gruppe der Schalter ‚Glas‘ –
// das Menü bleibt beim Umschalten offen; aus macht Schwebendes deckend wie ‚Transparenz reduzieren‘ (R-3.9; die Einstellung des iPads kommt in Safari nicht
// an, Designrichtlinie 13). settings.glas: fehlt = noch keine Wahl auf diesem Gerät (Glas ein); beim Laden eines Backups gilt der Wert aus der Datei nur
// dann (AD-Bean backup, seit 5.11.0).
// Seit 5.13.0 (APD-135 Schritt 4, Wortlaut arbeit/APD-135 0045 Schritt 4 Wortlaut Beans.md, Testfall-Liste APD-135/T-33 bis T-46): AD-Bean appearance, ersetzt
// AD.appearanceMenuItem und AD.applyTheme; statt render() der App aufzurufen meldet sie das Ereignis change (die App: AD.appearance.on('change', render)).
// Klassen an <html> (R-1.13): ad-appearance-light bzw. ad-appearance-dark – genau eine (bis 5.12.1 das Attribut data-theme) – und
// ad-appearance-reduced-transparency (bis 5.12.1 ohne-glas). Gespeichert bleibt wie bisher settings.appearance ('auto' | 'light' | 'dark') und settings.glas
// (R-9.2). Namen nach Vorbild (Zusammenarbeit 1): CSS color-scheme und prefers-color-scheme, SwiftUI colorScheme und preferredColorScheme(_:) ('auto' statt
// nil, der gespeicherte Wert), prefers-reduced-transparency bzw. navigator.preferences.reducedTransparency (ein = Glas aus).
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createAppearance(root, { preferredColorScheme, reducedTransparency }) – ui.js legt die eine Bean der Seite an (AD.appearance); root: <html>, dort stehen
//     die Klassen; preferredColorScheme ('auto') und reducedTransparency (aus) gelten, solange nichts gewählt bzw. kein storage da ist
//   a.preferredColorScheme – 'auto' (folgt dem Gerät) · 'light' · 'dark'; setzen speichert über AD.storage (ohne storage nur auf dieser Seite) und meldet change
//   a.reducedTransparency – ein = Schwebendes deckend (Schalter ‚Glas‘ aus); gilt je Gerät; setzen speichert und meldet change
//   a.colorScheme (nur lesen) – 'light' oder 'dark', was gerade gilt
//   a.menuItem() – ‚Darstellung ›‘ fürs Mehr-Menü · a.refresh() – Darstellung aus den Einstellungen neu anwenden (Start, nach dem Laden eines Backups)
//   a.on('change', fn) – nach jedem Umschalten und wenn das Gerät bei ‚Automatisch‘ wechselt; fn bekommt { colorScheme, preferredColorScheme, reducedTransparency }
const APPEARANCES = { auto: 'Automatisch', light: 'Hell', dark: 'Dunkel' };
const darkQuery = window.matchMedia?.('(prefers-color-scheme: dark)');
function createAppearance(root, { preferredColorScheme = 'auto', reducedTransparency = false } = {}) {
  const hoerer = { change: new Set() };
  // ohne storage gilt die Wahl nur auf dieser Seite – nichts wird gespeichert
  const eigen = { preferredColorScheme, reducedTransparency };
  const einstellungen = () => storage?.data?.settings;
  const anwenden = () => {
    const dunkel = bean.colorScheme === 'dark';
    root.classList.toggle('ad-appearance-dark', dunkel);
    root.classList.toggle('ad-appearance-light', !dunkel);
    root.classList.toggle('ad-appearance-reduced-transparency', bean.reducedTransparency);
  };
  const melde = () => { const e = { colorScheme: bean.colorScheme, preferredColorScheme: bean.preferredColorScheme, reducedTransparency: bean.reducedTransparency };
    hoerer.change.forEach(fn => { try { fn(e); } catch (x) { console.error(x); } }); };
  const bean = {
    // ohne gespeicherte Wahl des Benutzers gilt, was die App beim Start gesetzt hat (seit Schritt 2.4)
    get preferredColorScheme() { const v = einstellungen()?.appearance; return Object.hasOwn(APPEARANCES, v ?? '') ? v : eigen.preferredColorScheme; },
    set preferredColorScheme(v) {
      if (!(v in APPEARANCES)) return;
      const s = einstellungen();
      if (s) { s.appearance = v; storage.save(); } else eigen.preferredColorScheme = v;
      anwenden(); melde();
    },
    get reducedTransparency() { const glas = einstellungen()?.glas; return typeof glas === 'boolean' ? !glas : eigen.reducedTransparency; },
    set reducedTransparency(v) {
      const s = einstellungen();
      if (s) { s.glas = !v; storage.save(); } else eigen.reducedTransparency = !!v;
      anwenden(); melde();
    },
    get colorScheme() { const p = bean.preferredColorScheme; return p === 'auto' ? (darkQuery?.matches ? 'dark' : 'light') : p; },
    menuItem() {
      return { icon: 'sun-moon', label: 'Darstellung', value: APPEARANCES[bean.preferredColorScheme],
        submenu: [...Object.entries(APPEARANCES).map(([k, l]) => ({ tick: bean.preferredColorScheme === k, label: l, act: () => { bean.preferredColorScheme = k; } })),
          'sep', { schalter: !bean.reducedTransparency, label: 'Glas', act: an => { bean.reducedTransparency = !an; } }] };
    },
    refresh() { anwenden(); },
    on(name, fn) { const h = hoerer[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
  darkQuery?.addEventListener?.('change', () => { if (bean.preferredColorScheme === 'auto') { anwenden(); melde(); } });
  root.dataset.adBean = 'appearance';
  return bean;
}
const appearance = createAppearance(document.documentElement);

