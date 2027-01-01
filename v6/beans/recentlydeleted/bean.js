/* ---------- AD-Bean recentlydeleted: Zuletzt gelöscht (seit 4.71.0, RLB-126, R-7.10, R-4.12, R-1.13) ---------- */

// Seit 4.71.0 (RLB-126, Muster AppDesign arbeit/RLB-126, Wortlaut freigegeben RLB-126/J-10): Löschen eines Eintrags der zentralen Liste verschiebt ihn
// ohne Abfrage nach ‚Zuletzt gelöscht‘ (R-4.12 Ausnahme, HIG ‚Alerts‘: rückgängig zu machen); dort bleibt er mit ganzem Inhalt `days` Kalendertage
// (Standard 30, je App), danach fällt er beim Start, beim Tageswechsel und beim Lesen weg. Vorbild Apple *Recently Deleted* (Notizen, Fotos, Dateien).
// Daten je Eintrag { id, item, at, on } (ganzer Inhalt, Zeitpunkt, Gerät) im Feld `field` der Daten der App – so kommt ‚Zuletzt gelöscht‘ mit
// Löschdatum ins Backup; der Abgleich (createSync mit recentlyDeleted) gilt auf beiden Geräten. Endgültig löschen vermerkt `purged` am Eintrag in
// data.deleted (createSync), damit es auch auf dem anderen Gerät wegfällt; Wiederherstellen nimmt den Eintrag aus data.deleted (zählt als Änderung).
// Oberfläche (R-7.10): letzte Kachel der Liste mit Papierkorb und Anzahl (entryHtml, nur wenn nicht leer) · Liste mit Kopf ‹, Titel, Anzahl, Hinweis zur
// Frist, zuletzt gelöschte oben, je Kachel ‚Gelöscht am … · noch N Tage‘ (listHtml) · Hinweis über der Vorschau mit ‚Wiederherstellen‘ (noticeHtml) ·
// Kontextmenü und Wischen ‚Wiederherstellen‘ · ‚Endgültig löschen‘ (rot, einzige Abfrage; actions). Die Kacheln tragen data-id – die App bindet
// Antippen, langes Drücken und Wischen wie bei ihren eigenen Kacheln; ‹, Kachel und ‚Wiederherstellen‘ bindet die Bean selbst.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen, kein CSS der Bean:
//   createRecentlydeleted(root, { data, list, field, days, nouns, label, detail, question }) – root: Liste (z. B. die Seitenleiste)
//   r.items (nur lesen, zuletzt gelöscht oben, ohne Abgelaufenes) · r.remove(item) · r.restore(id) · r.purge(id) · r.purgeAll() · r.daysLeft(id)
//   r.entryHtml() · r.listHtml({ current, end }) · r.noticeHtml(id) · r.actions(row)
//   r.on('change' | 'restore' | 'purge' | 'open' | 'close', fn) → abmelden; restore meldet { id, item, origin: 'notice' | 'menu' }
// Im Ablauf ist data keine Funktion, sondern was in flow.app.data liegt: { items, remove(item), restore(id) → Eintrag, purge(ids) } (flow/backup.js). Die Frist räumt dort die Uhr des Ablaufs auf
// CSS nur unter .ad-recentlydeleted… (Kachel, Anzahl, Hinweis zur Frist, Zeile, Hinweis über der Vorschau).
function createRecentlydeleted(root, { data, list, field = 'recentlyDeleted', days = 30, nouns = null, label = x => x.title || '',
  detail = () => '', question = null } = {}) {
  nouns ||= ['Eintrag', 'Einträge', 'Dieser Eintrag'];   // Einzahl, Mehrzahl, ‚Dieser …‘ (Hinweis über der Vorschau)
  const hoerer = { change: new Set(), restore: new Set(), purge: new Set(), open: new Set(), close: new Set() };
  const melde = (name, info) => hoerer[name].forEach(fn => { try { fn(info); } catch (e) { console.error(e); } });
  // Wo ‚Zuletzt gelöscht‘ liegt. In einer App ohne Ablauf in ihren Daten, im Feld field
  const store = () => { const d = data?.(); if (!d) return null; if (!Array.isArray(d[field])) d[field] = []; return d; };
  // Restzeit in ganzen Kalendertagen (auch über die Zeitumstellung): am Tag des Löschens `days`, danach je Tag einer weniger, bei 0 endgültig weg
  const left = at => recentlyDeletedLeft(at, days);
  recentlyDeletedDays.set(field, days);   // APD-152: Frist für den Hinweis im Abgleichbericht (createSync)
  const countText = n => `${n} ${n === 1 ? nouns[0] : nouns[1]}`;
  const leftText = n => n === 1 ? 'noch 1 Tag' : `noch ${n} Tage`;
  const inDays = n => n === 1 ? 'in 1 Tag' : `in ${n} Tagen`;
  const inData = {
    // Abgelaufenes fällt weg; true, wenn etwas wegfiel
    expire() {
      const d = store(); if (!d) return false;
      const vorher = d[field].length;
      d[field] = d[field].filter(x => x && typeof x.id === 'string' && x.item && Number.isFinite(x.at) && left(x.at) > 0);
      return d[field].length !== vorher;
    },
    get items() { return store()?.[field] || []; },
    // den Eintrag in data.deleted schreibt createSync beim Speichern
    remove(item) {
      const d = store(); if (!d) return false;
      d[list] = (d[list] || []).filter(e => e.id !== item.id);
      d[field] = [{ id: item.id, item: structuredClone(item), at: Date.now(), on: deviceName() }, ...d[field].filter(x => x.id !== item.id)];
    },
    restore(id) {
      const d = store(), { item } = find(id);
      d[field] = d[field].filter(y => y.id !== id);
      d.deleted = (d.deleted || []).filter(y => y.id !== id);
      d[list] = [...(d[list] || []).filter(e => e.id !== id), item];
      return item;
    },
    purge(ids) {
      const d = store();
      for (const id of ids) { const t = (d.deleted || []).find(y => y.id === id); if (t) t.purged = true; }
      d[field] = d[field].filter(y => !ids.includes(y.id));
    },
  };
  const source = typeof data === 'object' && data ? data : inData, expire = () => source.expire?.() ?? false;
  const find = id => source.items.find(x => x.id === id);
  const sorted = () => { expire(); return source.items.filter(x => left(x.at) > 0).sort((a, b) => b.at - a.at); };
  const bean = {
    get items() { return sorted(); },
    daysLeft(id) { const x = find(id); return x ? Math.max(0, left(x.at)) : 0; },
    // verschiebt item aus der Liste der App nach ‚Zuletzt gelöscht‘ (ohne Abfrage)
    remove(item) {
      if (!item || source.remove(item) === false) return;
      expire();
      liveregion.announce(`‚${label(item)}‘ nach ‚Zuletzt gelöscht‘ verschoben`);
      melde('change');
    },
    restore(id, origin = 'menu') {
      const item = find(id) && source.restore(id); if (!item) return;
      liveregion.announce(`‚${label(item)}‘ wiederhergestellt`);
      melde('change'); melde('restore', { id, item, origin });
    },
    purge(id) {
      if (!find(id)) return;
      source.purge([id]);
      melde('change'); melde('purge', { id });
    },
    purgeAll() {
      const ids = source.items.map(x => x.id); if (!ids.length) return;
      source.purge(ids);
      melde('change'); ids.forEach(id => melde('purge', { id }));
    },
    entryHtml() {
      const n = sorted().length; if (!n) return '';
      return `<button type="button" class="side-row ad-recentlydeleted-entry"><span class="ad-recentlydeleted-icon">${ic('trash')}</span><span class="t"><b>Zuletzt gelöscht</b></span><span class="ad-recentlydeleted-count">${n}</span>${ic('chevron-right')}</button>`;
    },
    // Der Hinweis zur Frist steht in der Liste und rollt mit (große Schrift, iPhone quer: sonst lägen die Kacheln hinter der Backup-Kachel, R-6.3)
    listHtml({ current = null, end = '' } = {}) {
      const items = sorted();
      return `<div class="side-head"><button type="button" class="round ad-recentlydeleted-back" aria-label="${esc(nouns[1])}">${ic('chevron-left')}</button>
      <div class="ttl"><h2>Zuletzt gelöscht</h2><small>${countText(items.length)}</small></div>${end}</div>
    <div class="side-list"><p class="ad-recentlydeleted-note">Gelöschte ${esc(nouns[1])} bleiben hier ${days} Tage. Danach werden sie endgültig gelöscht.</p>${items.map(x => `<button type="button" class="side-row${x.id === current ? ' current' : ''}" data-id="${esc(x.id)}"><span class="t"><b>${esc(label(x.item))}</b>${detail(x.item) ? `<small>${detail(x.item)}</small>` : ''}<small class="chg ad-recentlydeleted-left">Gelöscht am ${dateformatter.string(x.at, 'date')} · ${leftText(left(x.at))}</small></span>${ic('chevron-right')}</button>`).join('')}</div>`;
    },
    noticeHtml(id) {
      const x = find(id); if (!x) return '';
      // seit 5.19.0 (APD-149 Stufe 5): Hinweisleiste der AD-Bean notice; ‚Wiederherstellen‘ bindet der Hörer am Dokument (unten) über data-restore
      const leiste = document.createElement('div');
      leiste.className = 'ad-recentlydeleted-notice'; leiste.dataset.restore = id;
      createNotice(leiste, { style: 'bar', icon: 'trash', message: `<b>${esc(nouns[2])} ist gelöscht.</b><br>Gelöscht am ${dateformatter.string(x.at, 'date')} – wird ${inDays(Math.max(1, left(x.at)))} endgültig gelöscht.`,
        buttons: [{ label: 'Wiederherstellen', icon: 'rotate-ccw' }] });
      return leiste.outerHTML;
    },
    // Einträge für Kontextmenü und Wischen (wie in einem Menü, mit shortTitle; act bekommt { sourceView } von swipeactions)
    actions(row) {
      const id = row?.dataset?.id, x = find(id); if (!x) return [];
      return [
        { icon: 'rotate-ccw', label: 'Wiederherstellen', shortTitle: 'Wiederherstellen', act: () => bean.restore(id, 'menu') },
        'sep',
        { icon: 'trash', label: 'Endgültig löschen', shortTitle: 'Löschen', red: true, act: async w => {
          // seit 5.0.0 (APD-149/E-1, APD-154/T-3, R-8.1, R-3.3): hat die App die Liste seit dem langen Drücken neu aufgebaut (z. B. Drehen mit offenem Menü),
          // ist row ein altes Element – die Kachel wird über data-id neu gesucht (wiederFinden). Bis 4.71.1 hielt die Bean das alte Element: die
          // Sprechblase stand mittig, die Kachel blieb danach blau und gehalten, und die App hielt beim nächsten Drehen sie im Bild statt der Kachel
          // des offenen Menüs (Reiselogbuch sideMenuRow).
          // seit 5.14.0 (APD-149/J-10): die Kachel tönt der Stapel als Quelle der Sprechblase (bis 5.13.0 zusätzlich hold hier)
          const kachel = wiederFinden(row) || row;
          const frage = question ? question(x.item) : `‚${esc(label(x.item))}‘ endgültig löschen? Das kann nicht rückgängig gemacht werden.`;
          const yes = await presentation.present('popover', { message: frage, buttons: [{ label: 'Endgültig löschen', cls: 'danger', value: true }, { label: 'Abbrechen', value: false }] },
            { sourceItem: w?.sourceView || kachel }).result;
          if (yes === true) bean.purge(id);
        } },
      ];
    },
    on(name, fn) { const h = hoerer[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
  if (!(root instanceof Element)) { console.error('recentlydeleted: root fehlt'); return bean; }
  root.dataset.adBean = 'recentlydeleted';
  document.addEventListener('click', e => {
    const b = e.target.closest?.('.ad-recentlydeleted-entry, .ad-recentlydeleted-back, .ad-recentlydeleted-notice .ad-notice-buttons button'); if (!b) return;
    const leiste = b.closest('.ad-recentlydeleted-notice');
    if (leiste) bean.restore(leiste.dataset.restore, 'notice');
    else melde(b.classList.contains('ad-recentlydeleted-entry') ? 'open' : 'close');
  });
  if (source === inData) {   // im Ablauf räumt dessen Uhr auf
    if (expire()) setTimeout(() => melde('change'));
    onDayChange(() => { if (expire()) melde('change'); });
  }
  return bean;
}

