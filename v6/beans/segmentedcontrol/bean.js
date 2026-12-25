/* ---------- AD-Bean segmentedcontrol: Auswahl-Kapsel und Wischzeile (seit 5.13.0, APD-135 Schritt 4, R-5.4, R-1.13) ---------- */

// Auswahl-Kapsel (R-5.4, 15.12): Schaltflächen in einer Kapsel; ist sie zu schmal, lässt sich der Inhalt wischen, ein Verlauf am Rand zeigt, wo es
// weitergeht. Seit 4.33.0 (APD-75) steht im freien Rand dazu ein kleiner Pfeil (nur Anzeige, aria-hidden) – nur, solange es auf seiner Seite weitergeht;
// Rollen, Drehen und andere Größenänderungen stellen beides neu. Wischzeile (seit 4.40.0, APD-86): eine Zeile Text, die seitlich wischt (z. B. Reisemittel
// im Kopf am iPhone) – Verlauf und Pfeile wie in der Kapsel, ohne Kapsel-Form; die App stellt beide nach dem Aufbau der Seite (refresh).
// Seit 5.13.0 (APD-135 Schritt 4, Wortlaut arbeit/APD-135 0045 Schritt 4 Wortlaut Beans.md, Testfall-Liste APD-135/T-38 bis T-41): AD-Bean segmentedcontrol,
// ersetzt AD.capHtml, AD.scrollRowHtml und AD.mountCap; Klassen englisch (.cap → .ad-segmentedcontrol, .weiter → .ad-segmentedcontrol-row, .scroll →
// .ad-segmentedcontrol-scroll, .pf mit .l/.r → .ad-segmentedcontrol-arrow mit .leading/.trailing, Verlauf .fl/.fr → .fade-leading/.fade-trailing, Pfeil
// sichtbar .an → .visible). Vorbild (Zusammenarbeit 1): Apple HIG ‚Segmented controls‘ – Apples Kapsel wischt nicht, unsere schon (Tapback-Leiste); die
// Wischzeile ist eine Form derselben Bean (row: true), weil beide genau einen Mechanismus teilen.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createSegmentedcontrol(root) – ui.js legt die eine Bean der Seite an (AD.segmentedcontrol); root: Ort, den refresh() ohne Angabe durchsucht (document.body)
//   s.html(buttons, { id, row }) – Kapsel mit den Schaltflächen (HTML); id an der Rollfläche; row: true = Wischzeile ohne Kapsel-Form
//   s.refresh(root) – Verlauf und Pfeile für neue Kapseln und Zeilen in root, nach dem Aufbau (ein Fenster stellt ui.js selbst)
//   s.control(element, { attribute, selection, allowsMultipleSelection }) – seit 5.26.0 (APD-200): die Schaltflächen in element sind eine Auswahl (R-3.3, aria-pressed). Jede nennt
//     ihren Wert in data-<attribute> ('value'); selection: die gewählten Werte; allowsMultipleSelection (ein; aus = genau einer). Ergebnis c: c.selection (lesen und setzen; in der
//     Reihenfolge der Schaltflächen, Werte ohne Schaltfläche bleiben am Ende erhalten, z. B. aus einer neueren Version) · c.on('change', ({ value, selected }) => …) → abmelden
function createSegmentedcontrol(root) {
  const fertig = new WeakMap();   // Rollfläche → Verlauf und Pfeile neu bestimmen
  return {
    html(buttons, { id = '', row = false } = {}) {
      return `<div class="${row ? 'ad-segmentedcontrol-row' : 'ad-segmentedcontrol'}"><div class="ad-segmentedcontrol-scroll" ${id ? `id="${id}"` : ''}>${buttons}</div>`
        + `${ic('chevron-left', 'ad-segmentedcontrol-arrow leading')}${ic('chevron-right', 'ad-segmentedcontrol-arrow trailing')}</div>`;
    },
    refresh(el = root) {
      el.querySelectorAll(':is(.ad-segmentedcontrol, .ad-segmentedcontrol-row) > .ad-segmentedcontrol-scroll').forEach(strip => {
        // seit 5.24.0: schon eingerichtet – setHtml behält die Rollfläche, setzt aber ihre Klassen zurück (beim Suchen fehlten Verlauf und Pfeil)
        if (fertig.has(strip)) return fertig.get(strip)();
        const box = strip.parentElement;
        box.dataset.adBean = 'segmentedcontrol';
        const fade = () => {
          const l = strip.scrollLeft > 2, r = strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 2;
          strip.classList.toggle('fade-leading', l);
          strip.classList.toggle('fade-trailing', r);
          box.querySelector(':scope > .ad-segmentedcontrol-arrow.leading')?.classList.toggle('visible', l);
          box.querySelector(':scope > .ad-segmentedcontrol-arrow.trailing')?.classList.toggle('visible', r);
        };
        fertig.set(strip, fade);
        strip.addEventListener('scroll', fade, { passive: true });
        new ResizeObserver(fade).observe(strip);
        requestAnimationFrame(fade);
      });
    },
    control(element, { attribute = 'value', selection = [], allowsMultipleSelection = true } = {}) {
      const listeners = new Set(), chosen = new Set(selection), buttons = [...(element?.querySelectorAll(`button[data-${attribute}]`) || [])], valueOf = b => b.dataset[attribute];
      const draw = () => buttons.forEach(b => b.setAttribute('aria-pressed', chosen.has(valueOf(b))));
      if (!buttons.length) console.error(`segmentedcontrol: keine Schaltfläche mit data-${attribute}`);
      buttons.forEach(b => b.addEventListener('click', () => {
        const value = valueOf(b), selected = !allowsMultipleSelection || !chosen.has(value);
        if (!allowsMultipleSelection) { if (chosen.has(value)) return; chosen.clear(); }
        if (selected) chosen.add(value); else chosen.delete(value);
        draw(); listeners.forEach(fn => { try { fn({ value, selected }); } catch (e) { console.error(e); } });
      }));
      draw();
      return {
        get selection() { const known = buttons.map(valueOf); return [...known.filter(v => chosen.has(v)), ...[...chosen].filter(v => !known.includes(v))]; },
        set selection(v) { chosen.clear(); [v].flat().forEach(x => chosen.add(x)); draw(); },
        on(name, fn) { if (name !== 'change' || typeof fn !== 'function') return () => {}; listeners.add(fn); return () => { listeners.delete(fn); }; },
      };
    },
  };
}
const segmentedcontrol = createSegmentedcontrol(document.body);

