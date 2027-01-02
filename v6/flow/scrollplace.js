/* ---------- Rollstand nach dem obersten sichtbaren Eintrag (Zentralkern-Architektur 6.3 und 6.7) ---------- */

// readPlace(Spalte, fallback) → { id, offset, y } oder null, wenn sie ganz oben steht · restorePlace(Spalte, place, fallback). fallback: rollt, wenn die Spalte selbst es nicht tut
// Der Rollbereich einer Spalte: sie selbst oder der erste darin, der wirklich rollt. Findet sich keiner, rollt die Seite (fallback)
const PLACE_ROWS = '[data-id], [data-day], [data-keep]', placeId = row => row.dataset.id ?? row.dataset.day ?? row.dataset.keep;
function placeScroller(column, fallback = null) {
  for (const e of column ? [column, ...column.querySelectorAll('*')] : []) if (e.scrollHeight > e.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(e).overflowY) && !e.matches(TYPING_FIELD)) return e;
  return fallback;
}
// Nicht nur der Rollstand in Pixeln: In der neuen Version können die Einträge darüber höher sein, oder es ist einer dazugekommen
function readPlace(column, fallback) {
  const e = placeScroller(column, fallback); if (!e || !column || e.scrollTop < 1) return null;
  const top = e === fallback ? 0 : e.getBoundingClientRect().top, row = [...column.querySelectorAll(PLACE_ROWS)].find(r => r.getClientRects().length && r.getBoundingClientRect().bottom > top + 1);
  return { y: e.scrollTop, ...row ? { id: placeId(row), offset: row.getBoundingClientRect().top - top } : {} };
}
function restorePlace(column, place, fallback) {
  const e = placeScroller(column, fallback); if (!e || !place) return;
  const row = place.id === undefined ? null : [...column.querySelectorAll(PLACE_ROWS)].find(r => placeId(r) === place.id);
  if (row) e.scrollTop += row.getBoundingClientRect().top - (e === fallback ? 0 : e.getBoundingClientRect().top) - place.offset; else e.scrollTop = place.y;
}
