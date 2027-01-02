/* ---------- AD-Bean navigationbar: Kopfzeile (seit 5.18.0, APD-149 Stufe 3, R-2.1, R-2.2, R-2.4, R-1.8, R-1.13) ---------- */

// Seit 5.18.0 (APD-149 Stufe 3 Teil 1): die oberste Zeile des Inhalts am iPad und am iPhone (15.3,
// 15.17) – bis 5.17.0 baute jede App sie selbst, am iPad (.nb) und am iPhone (.pnav) mit eigenem Aufbau. Vorbild UINavigationItem: die Seite nennt Titel und
// Schaltflächen, die Leiste zeichnet das System. Links steht im iPhone-Aufbau Zurück, am iPad panel-left, solange die Seitenleiste weg ist – das entscheidet
// die Bean über die angemeldete Navigation; in der Mitte der Titel (Text, die Bean maskiert ihn), davor ein Symbol mit Namen; rechts die Schaltflächen aus den
// Befehlen (commands.toolbar); darunter die Suchzeile der AD-Bean searchfield. Ein leerer Titel bleibt leer, die Leiste behält ihre Höhe.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen, kein CSS der Bean:
//   createNavigationbar(root, { title, titleSymbol, trailingItems, backTitle, searchfield, commands }) – root: der Inhalt (#app); alle lesen und setzen, sie
//   wirken beim nächsten Aufbau; titleSymbol { icon, label }; trailingItems Einträge wie bei commands.toolbar (ein Feld ist eine Kapsel)
//   b.element (gezeichnete Kopfzeile oder null) · b.html() (Aufbau für setHtml, vor dem Rollbereich .rolle) · b.refresh() (nach dem Aufbau: Schaltflächen,
//   Zurück bzw. panel-left, Suchzeile und Haarlinie anmelden; die Schaltflächen des vorigen Aufbaus sind dann abgemeldet)
// CSS nur unter .ad-navigationbar…; die ids #bar und #back bleiben.
function createNavigationbar(root, { title = '', titleSymbol = null, trailingItems = [], backTitle = 'Zurück', searchfield = null, commands = null } = {}) {
  let toolbarOff = null;
  // links: iPhone-Aufbau Zurück, iPad panel-left ohne Seitenleiste
  const leading = () => isPhone() ? `<button type="button" class="round" id="back" aria-label="${esc(bean.backTitle)}">${ic('chevron-left')}</button>`
    : navApp && !navApp.sidebar.shown() ? `<button type="button" class="round" data-side-toggle aria-label="Seitenleiste einblenden">${ic('panel-left')}</button>` : '';
  const symbol = s => s ? `<span class="ad-navigationbar-symbol" role="img" aria-label="${esc(s.label)}">${ic(s.icon)}</span>` : '';
  const bean = {
    title, titleSymbol, trailingItems, backTitle, searchfield, commands,
    get element() { return root?.querySelector?.(':scope > .ad-navigationbar') || null; },
    html: () => `<div class="ad-navigationbar" id="bar" data-ad-bean="navigationbar"><span class="ad-navigationbar-leading">${leading()}</span><span class="ad-navigationbar-title">${
      symbol(bean.titleSymbol)}${esc(bean.title ?? '')}</span><span class="ad-navigationbar-trailing"></span>${bean.searchfield?.html() || ''}</div>`,
    refresh() {
      toolbarOff?.(); toolbarOff = null;
      const el = bean.element; if (!el) return;
      el.dataset.adBean = 'navigationbar';
      const back = el.querySelector('#back'), toggle = el.querySelector('[data-side-toggle]');
      if (back) back.onclick = () => navPop();   // der Inhalt schiebt sich hinaus (R-7.5)
      if (toggle) toggle.onclick = () => navSidebar();
      if (bean.trailingItems?.length) {
        if (bean.commands) toolbarOff = bean.commands.toolbar(el.querySelector('.ad-navigationbar-trailing'), bean.trailingItems);
        else console.error('navigationbar: trailingItems ohne commands');
      }
      bean.searchfield?.refresh();
      updateBar();
    },
  };
  if (!(root instanceof Element)) console.error('navigationbar: root fehlt');
  return bean;
}

