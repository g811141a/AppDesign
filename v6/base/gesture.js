/* ---------- Gesten: was gerade dem Finger folgt, wem das Wischen gehört (Umsetzungsplan Schritt 2.2) ---------- */

// Vorbild UIGestureRecognizer: Beans kennen einander nicht, sie melden ihre Geste hier an, und wer Rücksicht nimmt, fragt hier.
//   gesture.add(kind, { get active() })   einmal beim Laden. kind sagt, was sich bewegt: 'column' eine Spalte der Seite, 'row' eine Zeile einer Liste,
//     'window' ein Fenster. active ist wahr, solange es dem Finger folgt, nicht schon, wenn eine Geste erst möglich ist. Gefragt wird jedes Mal bei der Bean
//     selbst: Es gibt keinen zweiten Merker, der nach einem Abbruch stehen bleiben und langes Drücken für immer sperren könnte
//   gesture.active('column', 'window')    folgt gerade eins davon dem Finger?
//   gesture.claim(owns)                   owns(target) ist wahr, wenn das Wischen auf target dieser Bean gehört; gibt die Funktion zum Abmelden zurück
//   gesture.claimed(target)               gehört das Wischen auf target schon jemandem?
const gestureKinds = new Map(), gestureOwners = new Set();
const gesture = {
  add(kind, recognizer) { gestureKinds.set(kind, recognizer); },
  active: (...kinds) => kinds.some(kind => gestureKinds.get(kind)?.active),
  claim(owns) { gestureOwners.add(owns); return () => { gestureOwners.delete(owns); }; },
  claimed: target => [...gestureOwners].some(owns => owns(target)),
};
// Gemeinsame Schwellen. Wischen (R-7.5, R-7.8): entschieden nach 10 px, waagrecht heißt 1,2 × so weit wie senkrecht, wer 500 ms hält, wischt nicht mehr
const NAV_ENTSCHEID = 10, NAV_WAAGRECHT = 1.2, NAV_HALTEN = 500;
// Langes Drücken und Berühren (R-3.5, R-3.6): Weiter darf der Finger nicht wandern
const LANG_WEG = 10;

// Den Klick verschlucken, den der Browser nach einer Berührung bei (x, y) noch schickt, wenn sie schon beim Loslassen gewirkt hat
const SCHICHT_WEG = 20, SCHICHT_KLICK_MS = 700;
function klickVerschlucken(x, y) {
  const weg = e => { if (Math.hypot(e.clientX - x, e.clientY - y) > 40) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.type === 'click') aus(); };
  const typen = ['mousedown', 'mouseup', 'click'];
  const aus = () => { clearTimeout(t); for (const typ of typen) window.removeEventListener(typ, weg, true); };
  for (const typ of typen) window.addEventListener(typ, weg, true);
  const t = setTimeout(aus, SCHICHT_KLICK_MS);
}
