/* ---------- AD-Bean segmentedcontrol: Auswahl-Kapsel und Wischzeile (seit 5.13.0, APD-135 Schritt 4, umgebaut in Schritt 2.5; R-5.4, R-1.13) ---------- */

// Schaltflächen in einer Kapsel. Ist sie zu schmal, wischt der Inhalt, und am Rand zeigen Verlauf und ein kleiner Pfeil (nur Anzeige), wo es weitergeht. Die Wischzeile (row: true)
// ist dasselbe für eine Zeile Text ohne Kapsel-Form. Schnittstelle, Regeln und Vorbilder stehen im Steckbrief (bean.json).
// root: Ort, den refresh() ohne Angabe durchsucht. Das Wischen in einer Kapsel gehört ihr (gesture.claim), nicht der Spalte von splitview.
// Eine Wischzeile, in der es nichts zum Antippen gibt, ist mit Tab erreichbar, solange sie rollt: Sonst kommt man mit der Tastatur nicht an ihr Ende
function createSegmentedcontrol(root) {
  const strips = new WeakMap();   // Rollfläche → Verlauf und Pfeile neu bestimmen
  gesture.claim(target => Boolean(target.closest?.('.ad-segmentedcontrol')));
  return {
    html(buttons, { id = '', row = false } = {}) {
      return `<div class="${row ? 'ad-segmentedcontrol-row' : 'ad-segmentedcontrol'}"><div class="ad-segmentedcontrol-scroll" ${id ? `id="${id}"` : ''}>${buttons}</div>`
        + `${ic('chevron-left', 'ad-segmentedcontrol-arrow leading')}${ic('chevron-right', 'ad-segmentedcontrol-arrow trailing')}</div>`;
    },
    refresh(el = root) {
      el.querySelectorAll(':is(.ad-segmentedcontrol, .ad-segmentedcontrol-row) > .ad-segmentedcontrol-scroll').forEach(strip => {
        // seit 5.24.0: schon eingerichtet – setHtml behält die Rollfläche, setzt aber ihre Klassen zurück (beim Suchen fehlten Verlauf und Pfeil)
        if (strips.has(strip)) return strips.get(strip)();
        const box = strip.parentElement;
        box.dataset.adBean = 'segmentedcontrol';
        const fade = () => {
          const l = strip.scrollLeft > 2, r = strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 2;
          strip.classList.toggle('fade-leading', l);
          strip.classList.toggle('fade-trailing', r);
          box.querySelector(':scope > .ad-segmentedcontrol-arrow.leading')?.classList.toggle('visible', l);
          box.querySelector(':scope > .ad-segmentedcontrol-arrow.trailing')?.classList.toggle('visible', r);
          if ((l || r) && !strip.querySelector('button, a[href], input, [tabindex]')) strip.tabIndex = 0; else strip.removeAttribute('tabindex');
        };
        strips.set(strip, fade);
        strip.addEventListener('scroll', fade, { passive: true });
        new ResizeObserver(fade).observe(strip);
        requestAnimationFrame(fade);
      });
    },
    control(element, { attribute = 'value', selection = [], allowsMultipleSelection = true } = {}) {
      const ended = new AbortController(), listeners = new Set(), chosen = new Set(selection), buttons = [...(element?.querySelectorAll(`button[data-${attribute}]`) || [])], valueOf = b => b.dataset[attribute];
      const draw = () => buttons.forEach(b => b.setAttribute('aria-pressed', chosen.has(valueOf(b))));
      if (!buttons.length) console.error(`segmentedcontrol: keine Schaltfläche mit data-${attribute}`);
      buttons.forEach(b => b.addEventListener('click', () => {
        const value = valueOf(b), selected = !allowsMultipleSelection || !chosen.has(value);
        if (!allowsMultipleSelection) { if (chosen.has(value)) return; chosen.clear(); }
        if (selected) chosen.add(value); else chosen.delete(value);
        draw(); listeners.forEach(fn => { try { fn({ value, selected }); } catch (e) { console.error(e); } });
      }, { signal: ended.signal }));
      draw();
      return {
        get selection() { const known = buttons.map(valueOf); return [...known.filter(v => chosen.has(v)), ...[...chosen].filter(v => !known.includes(v))]; },
        set selection(v) { chosen.clear(); [v].flat().forEach(x => chosen.add(x)); draw(); },
        on(name, fn) { if (name !== 'change' || typeof fn !== 'function') return () => {}; listeners.add(fn); return () => { listeners.delete(fn); }; },
        // Ende (7.4): alles abgemeldet, die Auswahl bleibt zu sehen
        disconnect() { ended.abort(); listeners.clear(); },
      };
    },
  };
}
const segmentedcontrol = createSegmentedcontrol(document.body);

