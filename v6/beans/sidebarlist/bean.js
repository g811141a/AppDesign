/* ---------- AD-Bean sidebarlist: Liste der Seitenleiste bzw. Startliste (seit 5.26.0, APD-201, R-3.5, R-4.2, R-7.6, R-7.7, R-1.13) ---------- */

// Die Spalte primary der AD-Bean splitview: Kopf mit Titel und Anzahl, Platz für Schaltflächen und ‚Seitenleiste ausblenden‘, Suchzeile, Zeilen mit Abschnitten, leerer Zustand,
// Fuß. Kurz tippen meldet select, lange drücken contextmenu. Bis 5.25.0 schrieben Reiselogbuch (zweimal) und Vorlage dasselbe selbst.
// Namen nach Vorbild (Zusammenarbeit 1): UIKit UICollectionLayoutListConfiguration mit appearance ‚sidebar‘, HIG ‚Sidebars‘.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createSidebarlist(element, { title, subtitle, items, searchfield, placeholder, accessory, footer, replacement })
//     title: Titel im Kopf · subtitle: Funktion (Zeilen aus items) → Anzahl darunter · items (Pflicht): Funktion → [{ id, titleHtml, detailHtml, section, current }] – section: Kopf vor der ersten Zeile
//     jedes Abschnitts (z. B. das Jahr) · searchfield: AD-Bean der Suche in der Liste · placeholder: Funktion → leerer Zustand (HTML) · accessory: Funktion → HTML hinter den
//     Zeilen · footer: Funktion → HTML unter der Liste (z. B. backup.tileHtml()) · replacement: Funktion (hideButton) → HTML anstelle von Kopf, Suche und Liste, '' = nichts ersetzen
//   l.refresh() – neu zeichnen
//   l.on('select', ({ id }) => …) · l.on('contextmenu', ({ id, row }) => …) · l.on('refresh', () => …) – gezeichnet, z. B. für commands.toolbar an .side-head .grp → abmelden
function createSidebarlist(element, { title = '', subtitle = null, items, searchfield = null, placeholder = null, accessory = null, footer = null, replacement = null } = {}) {
  const listeners = { select: new Set(), contextmenu: new Set(), refresh: new Set() };
  const emit = (name, info) => listeners[name].forEach(fn => { try { fn(info); } catch (e) { console.error(e); } });
  const hideButton = `<button type="button" class="round" id="sideHide" aria-label="Seitenleiste ausblenden">${ic('panel-left')}</button>`;
  const rowHtml = (x, i, all) => `${x.section && (!i || all[i - 1].section !== x.section) ? `<h3 class="side-sec">${esc(x.section)}</h3>` : ''}<button type="button" class="side-row ${x.current ? 'current' : ''}" data-id="${esc(x.id)}">
        <span class="t"><b>${x.titleHtml}</b>${x.detailHtml || ''}</span>${ic('chevron-right')}</button>`;
  const listHtml = () => {
    const rows = items();
    return `
    <div class="side-head"><div class="ttl"><h2>${esc(title)}</h2><small>${subtitle?.(rows) || ''}</small></div>
      <span class="grp"></span>
      ${hideButton}
    </div>
    ${searchfield?.html() || ''}
    <div class="side-list">${rows.length ? rows.map(rowHtml).join('') : placeholder?.() || ''}${accessory?.() || ''}</div>`;
  };
  const bean = {
    get title() { return title; }, set title(v) { title = v || ''; },
    get items() { return items; }, get searchfield() { return searchfield; },
    refresh() {
      const other = replacement?.(hideButton) || '';
      setHtml(element, `${other || listHtml()}
    ${footer?.() || ''}`);
      if (!other) emit('refresh');
      const hide = element.querySelector('#sideHide'); if (hide) hide.onclick = () => splitview.hide('primary');
      presentation.refresh();   // die Quelle eines offenen Fensters bzw. Menüs bleibt nach dem Neuaufbau getönt (R-3.3)
      element.querySelectorAll('.side-list [data-id]').forEach(row => {
        const press = createLongpress(row), id = row.dataset.id;
        press.on('longpress', () => emit('contextmenu', { id, row }));
        press.on('tap', () => emit('select', { id }));
      });
      if (!other) searchfield?.refresh();
    },
    on(name, fn) { const h = listeners[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
  if (!(element instanceof Element) || typeof items !== 'function') { console.error('sidebarlist: element oder items fehlt'); return bean; }
  element.dataset.adBean = 'sidebarlist';
  element.classList.add('ad-sidebarlist');   // das Aussehen der Zeilen gilt auch außerhalb von #side
  return bean;
}

