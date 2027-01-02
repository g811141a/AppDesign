// Oberstes sichtbares Element im Fuß (Backup-Kachel, sonst Offline-Zeile): Menüs und die Meldung ‚Du bist offline‘ bleiben darüber.
const sideFootRect = side => side?.querySelector('.side-foot .bhint, .side-foot .ad-pathmonitor-line:not([hidden])')?.getBoundingClientRect();
/* ===== part ===== */
// Lage eines schwebenden Hinweises unten (Meldung der AD-Bean pathmonitor, seit 4.15.0; AD-Bean notice mit style 'floating', APD-195): mittig im freien
// Bereich neben einer sichtbaren Seitenleiste, mit Platz für ‚Nach oben / Ans Ende‘, über Backup-Kachel, Offline-Zeile, unterer Leiste und Tastatur.
// stays: der Hinweis bleibt stehen – seine Breite hängt dann nicht davon ab, ob die Schaltflächen gerade zu sehen sind; am iPhone steht er über ihnen.
// keepPlaced hält ihn an seiner Stelle, bis die zurückgegebene Funktion läuft.
function placeFloatingNotice(t, stays = false) {
  if (!t.getClientRects().length) return;
  const side = document.getElementById('side'), phone = document.documentElement.classList.contains('phone');
  const r = side && !side.hidden && !phone ? side.getBoundingClientRect() : null;
  const left = r && r.width ? r.right : 0;
  const free = innerWidth - left;
  // Mittig im freien Bereich, seitlich Platz für ‚Nach oben / Ans Ende‘
  t.style.setProperty('--toast-x', Math.round((left + innerWidth) / 2) + 'px');
  // Gemessen, weil die Schaltflächen mit der Textgröße wachsen: 16 px am Rand und 12 px Abstand, mindestens 72 px je Seite. Die kurze Meldung zählt nur, was zu sehen ist
  const buttons = document.querySelector(stays ? '.ad-scrollview-buttons' : '.ad-scrollview-buttons:not([hidden]):not(.unavailable):not(.off)')?.getBoundingClientRect();
  const margin = Math.max(144, 2 * Math.round((buttons?.width || 0) + 28));
  // neben den Schaltflächen, wenn dort genug Platz bleibt, sonst über ihnen
  const beside = stays ? !phone && free - margin >= 300 * (buttons?.width || 44) / 44 : (buttons || left || innerWidth >= 700) && free - margin >= 200;
  t.style.setProperty('--toast-w', Math.max(200, Math.round(free - (beside ? margin : 32))) + 'px');
  // Über einer festen unteren Leiste (iPhone, .bbar), sonst am unteren Rand
  // iPhone-Startliste: über der Backup-Kachel bzw. (ohne Kachel, seit 4.34.0) über der Offline-Zeile – die Meldung verdeckt sie nicht
  const bar = document.querySelector('.bbar')?.getBoundingClientRect();
  const tile = !left && side && !side.hidden ? sideFootRect(side) : null;
  // die kurze Meldung steht über einem Hinweis, der bleibt
  const card = stays ? null : document.querySelector('.ad-notice.floating:not([hidden])');
  if (card) placeFloatingNotice(card, true);   // zuerst: die Offline-Zeile hebt gerade auch ihn an
  const below = card?.getBoundingClientRect();
  const above = (box, gap) => box && box.height ? innerHeight - box.top - 28 + gap : 0;
  const lift = Math.max(bar && bar.height ? innerHeight - bar.top : 0, above(tile, 10), above(beside ? null : buttons, 10), above(below, 10));
  t.style.setProperty('--toast-lift', Math.round(lift) + 'px');
}
function keepPlaced(t, root = document.body, stays = false) {
  const place = () => requestAnimationFrame(() => t.isConnected && placeFloatingNotice(t, stays));
  placeFloatingNotice(t, stays);
  // Wechselt die Seite, solange der Hinweis steht (z. B. iPhone: zurück in die Startliste), neu ausrichten
  const watch = new MutationObserver(place);
  watch.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
  window.addEventListener('resize', place);
  return () => { watch.disconnect(); window.removeEventListener('resize', place); };
}

