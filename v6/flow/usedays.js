/* ---------- Tage, an denen die App offen war: wie weit der Uhr zu trauen ist (Zentralkern-Architektur 11.6, 16.3 und 16.4) ---------- */

// Endgültig weggeräumt wird nur nach der Uhr, und die kann falsch gehen. Deshalb merkt sich die App die letzten 30 Tage, an denen sie offen war (Bereich info der Datenbank, für alle Fenster gemeinsam).
//   Sprung nach vorn um mehr als die Frist   Entweder geht die Uhr falsch, oder die App war so lange zu. Unterscheiden lässt sich das nicht, also gilt weiter der letzte Tag vor dem Sprung:
//                                            Was da noch nicht abgelaufen war, bleibt. Erst wenn die App vom Sprung an an 7 verschiedenen Tagen offen war, gilt wieder heute
//   Uhr zurückgestellt                       Spätere Tage fallen heraus, damit ist auch der Sprung vergessen, und es gilt sofort wieder heute
//   Immer nur alle paar Monate offen         Jeder Tag ist ein Sprung. Dann gilt der siebtletzte, aufgeräumt wird also später, aber doch
// openUseDays({ store, newest, today }) → { note(), trusted(limit), isOver(limit), forgetPrevious() }
//   note()                 heute war die App offen, beim Start und bei jedem Tageswechsel. Wirft nie
//   trusted(limit)         bis zu diesem Tag ist der Uhr zu trauen, limit in Tagen. null: unbekannt, dann wird nichts weggeräumt
//   isOver(limit)(at)      liegt der Zeitpunkt so lange zurück? Gezählt werden Kalendertage wie in recentlyDeletedLeft
//   forgetPrevious()       löscht die Kopie vor dem letzten Anheben (previous in store.js), wenn die App seitdem an 30 Tagen offen war
// newest() → jüngster Zeitpunkt in den Daten. Er zählt als letzter bekannter Tag, solange noch keiner notiert ist
const DAYS_KEPT = 30, DAYS_SURE = 7;
const dayOf = ms => { const d = new Date(ms), two = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; };
const addDay = (days, day) => [...days.filter(d => d < day), day].slice(-DAYS_KEPT);
async function openUseDays({ store, newest, today = calendar.today }) {
  let days = null;
  const note = () => store.useDays(known => days = addDay(Array.isArray(known) ? known.filter(calendar.isDate) : newest() ? [dayOf(newest())] : [], today())).catch(() => {});   // voll: Hier gilt er trotzdem
  const trusted = limit => {
    if (!days) return null;
    const last = addDay(days, today()).slice(-DAYS_SURE);
    return last.at(last.slice(1).findIndex((d, i) => calendar.days(last[i], d) > limit));   // der Tag vor dem ersten Sprung. Ohne Sprung -1, also der letzte
  };
  await note();
  return {
    note, trusted,
    isOver(limit) { const day = limit > 0 ? trusted(limit) : null; return at => day !== null && calendar.days(dayOf(at), day) >= limit; },
    forgetPrevious: async () => { if (days?.length === DAYS_KEPT) await store.forgetPrevious(at => days.filter(d => d >= dayOf(at) && d <= trusted(DAYS_KEPT)).length === DAYS_KEPT); },
  };
}
