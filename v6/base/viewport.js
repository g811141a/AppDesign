/* ---------- Seite und sichtbarer Bereich: Rollbereich, Höhe, Drehen (Umsetzungsplan Schritt 2.2) ---------- */

// Der Inhalt rollt in einem eigenen Bereich. Solange es keinen gibt, rollt das Fenster. Wer den Bereich kennt, meldet sich mit
// viewport.connect({ element, y, turning }) an. Gelesen wird jedes Mal dort, es gibt keinen zweiten Merker, der veralten könnte:
//   viewport.element           Rollbereich der Seite, ohne ihn null
//   viewport.y                 wie weit die Seite gerollt ist
//   viewport.turning           dreht sich das Gerät gerade?
// Drei Augenblicke werden gemeldet. Wer zuhört, läuft sofort, mitten im Ablauf, in der Reihenfolge der Anmeldung:
//   viewport.on('bar', fn)     die Kopfzeile ist neu eingestellt (nach jedem Aufbau, beim Rollen, bei neuer Größe)
//   viewport.on('dialogs', fn) die Fenster stehen neu im sichtbaren Bereich (Drehen, Tastatur auf und zu)
//   viewport.on('content', fn) ein Fenster bekommt gleich neuen Inhalt, beim Öffnen und beim Ersetzen
//   viewport.emit(name)        meldet, wer eingestellt hat
let viewportOwner = null;
const viewportListeners = { bar: new Set(), dialogs: new Set(), content: new Set() };
const viewport = {
  connect(owner) { viewportOwner = owner; },
  get element() { return viewportOwner?.element ?? null; },
  get y() { return viewportOwner?.y ?? 0; },
  get turning() { return !!viewportOwner?.turning; },
  on(name, fn) { viewportListeners[name].add(fn); },
  emit(name) { viewportListeners[name].forEach(fn => fn()); },
};
// Rollen hören (Fenster und Rollbereich): scroll-Ereignisse von Elementen steigen nicht auf – deshalb in der Einfangphase.
const onRoll = fn => window.addEventListener('scroll', e => { if (e.target === document || e.target === viewport.element) fn(e); }, { capture: true, passive: true });
// Seit 4.28.1 (APD-36, Safari-Eigenheit APD-36/S-3): Höhe der Seite ohne Tastatur = innerHeight + scrollY – verschiebt Safari den sichtbaren
// Bereich, wird innerHeight um genau so viel kleiner. Daraus der Abstand der Tastatur vom unteren Rand (Kapsel) und ob sie offen ist.
// Mit Rollbereich rollt die Seite selbst nie – scrollY ist dann nur Safaris Verschiebung (ohne Rollbereich rollt das Fenster).
function seitenHoehe() { return innerHeight + (viewport.element ? Math.max(0, scrollY) : 0); }

