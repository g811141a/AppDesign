/* ---------- Ansicht und Stelle über ein eigenes Neuladen hinweg (Zentralkern-Architektur 6.7 und 16.4) ---------- */

// createPlace({ app, storage, now }), nur für das Neuladen, das die App selbst auslöst. Gemerkt wird in sessionStorage: Es gehört nur diesem Fenster und übersteht das Neuladen.
//   note({ view, current, … })   unmittelbar davor: Ansicht, Auswahl und je Spalte { id, offset, y }, den obersten sichtbaren Eintrag mit seinem Abstand zum oberen Rand
//   take() → dieselben Angaben oder null. Sie gelten genau einmal und nur eine Minute: Wurde aus dem Neuladen nichts, ist das nächste Laden ein gewöhnlicher Start
function createPlace({ app, storage, now = Date.now }) {
  const key = `${app}.place`;
  return {
    note(place) { try { storage.sessionWriteNow(key, JSON.stringify({ ...place, at: now() })); } catch { /* voll oder gesperrt: dann beginnt sie wie beim Start */ } },
    take() {
      try { const text = storage.sessionReadNow(key); storage.sessionRemoveNow(key); const place = JSON.parse(text), age = now() - place.at; return age >= 0 && age <= 60000 && isView(place.view) ? place : null; } catch { return null; }
    },
  };
}

// Der Rollbereich einer Spalte: sie selbst oder der erste darin, der wirklich rollt. Findet sich keiner, rollt die Seite (fallback)
const PLACE_ROWS = '[data-id], [data-day], [data-keep]', placeId = row => row.dataset.id ?? row.dataset.day ?? row.dataset.keep;
function placeScroller(column, fallback = null) {
  for (const e of column ? [column, ...column.querySelectorAll('*')] : []) if (e.scrollHeight > e.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(e).overflowY) && !e.matches(TYPING_FIELD)) return e;
  return fallback;
}
// Nicht nur der Rollstand in Pixeln: In der neuen Version können die Einträge darüber höher sein, oder es ist einer dazugekommen
function readPlace(column, fallback) {
  const e = placeScroller(column, fallback); if (!e || e.scrollTop < 1) return null;
  const top = e === fallback ? 0 : e.getBoundingClientRect().top, row = [...column.querySelectorAll(PLACE_ROWS)].find(r => r.getClientRects().length && r.getBoundingClientRect().bottom > top + 1);
  return { y: e.scrollTop, ...row ? { id: placeId(row), offset: row.getBoundingClientRect().top - top } : {} };
}
function restorePlace(column, place, fallback) {
  const e = placeScroller(column, fallback); if (!e || !place) return;
  const row = place.id === undefined ? null : [...column.querySelectorAll(PLACE_ROWS)].find(r => placeId(r) === place.id);
  if (row) e.scrollTop += row.getBoundingClientRect().top - (e === fallback ? 0 : e.getBoundingClientRect().top) - place.offset; else e.scrollTop = place.y;
}
