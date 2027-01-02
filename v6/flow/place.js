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
