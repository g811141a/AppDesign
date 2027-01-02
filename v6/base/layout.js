/* ---------- iPhone ---------- */

// Wie Apple: auf dem iPhone (hoch und quer) und in sehr schmalen Fenstern gilt die kompakte Ansicht –
// eine Seite nach der anderen; Fenster stehen wie am iPad in der Mitte (R-4.6, seit 5.0.0, APD-151 – 4.32.0 bis 4.71.1 als Blatt). <html> bekommt dann die Klasse 'phone'.
// Die App fragt isPhone() und baut ihre Seiten danach; bei einem Wechsel ruft ihr resize-Handler render().
// Seit 4.28.1 (APD-36): die Höhe ohne Tastatur zählt (APD-36/S-3: verschiebt Safari den sichtbaren Bereich, wird innerHeight kleiner – das
// iPad galt mit offener Tastatur als iPhone, das Fenster sprang an den linken Rand).
// Seit 4.45.0 (APD-97): dieselbe Grenze für den Inhalt (z. B. am iPad hoch neben der Seitenleiste) – wechselt sie, baut splitview neu auf. Seit 5.24.0 (RLB-141, R-6.6)
// hat der Inhalt in jeder Breite denselben Aufbau, darum steht compactWidth nicht mehr in der Schnittstelle.
const SCHMAL = 700;
const isPhone = () => innerWidth < SCHMAL || seitenHoehe() < 500;
const compactWidth = el => !!el && el.clientWidth < SCHMAL;
// Seit 4.9.0: Name des Geräts für ‚geändert am … · iPad‘ und den Abgleich (iPadOS meldet sich als Mac mit Touch).
function deviceName() {
  const ua = navigator.userAgent;
  if (/iPhone/.test(ua)) return 'iPhone';
  if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'iPad';
  return isPhone() ? 'iPhone' : 'iPad';
}
function applyLayout() { document.documentElement.classList.toggle('phone', isPhone()); }
applyLayout();
// Schalter (seit 4.29.0, APD-63 C4, 15.15): kennt der Browser den eingebauten Schalter (Safari ab 17.4, <input type="checkbox" switch>),
// zeichnet Safari ihn selbst – gleitet, ziehbar, Haptik, VoiceOver ‚Schalter‘, Aussehen der iOS-Version; sonst unser Schalter (design.css)
document.documentElement.classList.toggle('natsw', 'switch' in HTMLInputElement.prototype);
window.addEventListener('resize', applyLayout);

// Großer Titel (iPhone): sobald er unter die Leiste geschoben ist, steht er klein in der Leiste (.ad-navigationbar.titled).
// Die Leiste bekommt beim Scrollen eine Haarlinie. updateBar() ruft die AD-Bean navigationbar nach jedem Aufbau (refresh) – bis 5.17.0 die App selbst.
window.visualViewport?.addEventListener('resize', () => untenMessen());   // B7: auch wenn sich die sicheren Ränder ändern
function updateBar() {
  const bar = document.querySelector('.ad-navigationbar');
  if (!bar) return;
  bar.classList.toggle('line', viewport.y > 4);
  untenMessen();
  const big = document.querySelector('.ltitle');
  // Ohne großen Titel steht der Titel immer in der Leiste.
  if (isPhone()) bar.classList.toggle('titled', !big || big.getBoundingClientRect().bottom < bar.getBoundingClientRect().bottom);
  viewport.emit('bar');
}
onRoll(updateBar);
window.addEventListener('resize', updateBar);
// B7 (seit 4.37.0, APD-43 Teil 2): der Platz unter der Liste kommt aus der gemessenen Höhe dessen, was unten fest darüber liegt –
// Kapsel Nach oben/Ans Ende bzw. untere Leiste (iPhone) und Backup-Kachel der Seitenleiste; sie wachsen mit der Textgröße (L1), der
// letzte Eintrag bleibt erreichbar (R-7.1). Ohne Messung gelten die Werte von früher (design.css).
function untenMessen() {
  const r = document.documentElement, bb = document.querySelector('.bbar');
  const fb = parseFloat(getComputedStyle(r).getPropertyValue('--fb')) || 1;
  const unten = r.classList.contains('phone')
    ? Math.max((bb?.querySelector('.bnote') ? 150 : 120) * fb, bb ? bb.offsetHeight + 30 : 0)
    : 100 * fb;   // die volle Kapsel (2 × 44 × --fb + 12) – nicht die gerade sichtbaren Pfeile, sonst wandert das Ende beim Rollen
  r.style.setProperty('--unten-h', Math.round(unten) + 'px');
  const fuss = document.querySelector('#side .side-foot');
  if (!fuss) return;
  // ein neu aufgebauter Fuß meldet sich selbst, sobald er Größe bekommt (Seitenleiste eingeblendet, Kachel neu, Textgröße)
  if (!untenBeobachtet.has(fuss)) { untenBeobachtet.add(fuss); untenRO?.observe(fuss); }
  if (fuss.querySelector('.bhint') && fuss.offsetHeight > 0) document.querySelector('#side')?.style.setProperty('--fuss-h', Math.round(fuss.offsetHeight) + 'px');
}
const untenBeobachtet = new WeakSet(), untenRO = window.ResizeObserver ? new ResizeObserver(() => requestAnimationFrame(untenMessen)) : null;

