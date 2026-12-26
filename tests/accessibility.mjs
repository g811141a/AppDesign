// AppDesign · tests/accessibility.mjs – vierte Prüfung in tests/bean.mjs: axe-core sucht auf der ruhenden Seite nach fehlenden Namen für VoiceOver, falschen Rollen und zu schwachem Kontrast (Zentralkern-Architektur 15.11, APD-149)
// Es laufen alle Regeln, die axe-core von sich aus einschaltet. Unsere Regeln gehen vor: Für den Kontrast gelten die Werte aus R-10.2, alles andere steht mit Grund in accessibility.json.
// Eine Ausnahme dort gilt nur, wo alle ihre Angaben passen:
//   rule       Regel von axe-core                        selector   CSS-Selektor, der auf das Element passt
//   bean       nur auf der Seite dieser Bean, ‚catalog‘: nur in der Hülle des Katalogs (alles außer der Vorführung), sonst überall
//   view, theme, browser   nur dort                      step       ab diesem Schritt aus test.mjs zu sehen, sonst schon nach dem Öffnen
//   colors     Schrift und Fläche, als Farbe oder CSS-Variable; atLeast: so viel Kontrast muss trotzdem sein
//   kind       known (alter Fehler, noch zu beheben), deliberate (bewusste Abweichung), falseAlarm        why   Grund mit Nummer der Regel oder des Themas
//   ‚Fund n‘ steht mit Messwert und Empfehlung in arbeit/APD-149 0079 Stand 1.3c axe.md
// Trifft eine Ausnahme nicht mehr zu, wird die Prüfung ebenfalls rot: mit bean in jeder Ansicht, für die sie gilt, ohne bean in einem Lauf über alle Beans und Ansichten.
import { readFileSync } from 'node:fs';
import { npmPackages } from '../werkzeug/external.mjs';

const AXE = '4.14.1';
// R-10.2: 4,5 : 1, ab 18 px (13,5 pt bei axe-core) oder fett 3 : 1. axe-core verlangt sonst 24 px oder fett ab 18,7 px. Der Rest sind seine eigenen Vorgaben
const CONTRAST = { ignoreUnicode: true, ignoreLength: false, ignorePseudo: false, boldValue: 700, boldTextPt: 0, largeTextPt: 13.5, contrastRatio: { normal: { expected: 4.5 }, large: { expected: 3 } }, pseudoSizeThreshold: .25, shadowOutlineEmMax: .2, textStrokeEmMin: .03 };
const KINDS = ['known', 'deliberate', 'falseAlarm'], FIELDS = ['rule', 'selector', 'bean', 'view', 'theme', 'browser', 'step', 'colors', 'atLeast', 'kind', 'why'];

// In der Seite: jeder Fund mit den Nummern der Ausnahmen, deren Selektor und Farben passen
async function examinePage(exceptions) {
  const vars = getComputedStyle(document.documentElement), color = c => (c.startsWith('--') ? vars.getPropertyValue(c).trim() : c).toLowerCase(), result = await axe.run(document, { preload: false, resultTypes: ['violations', 'incomplete'] });
  // Kontrast selbst gerechnet, wo axe-core es nicht kann: Die Fläche liegt in ::before, oder es hält das Fenster für verdeckt. null: kein Text oder ein Verlauf als Fläche
  const { Color, flattenColors, getContrast } = axe.commons.color, parse = c => { const x = new Color(); x.parseString(c); return x; };
  const measure = e => {
    const s = getComputedStyle(e), text = /^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName) ? e.value : [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.data).join(''), layers = []; if (!/[\p{L}\p{N}]/u.test(text)) return null;
    let opacity = 1; for (let x = e; x; x = x.parentElement) opacity *= getComputedStyle(x).opacity;
    find: for (let x = e; x; x = x.parentElement) for (const pseudo of ['::before', undefined]) {
      const c = getComputedStyle(x, pseudo); if (pseudo && (/^(none|normal)$/.test(c.content) || c.position === 'static')) continue;
      if (c.backgroundImage !== 'none') return null; layers.unshift(parse(c.backgroundColor)); if (layers[0].alpha === 1) break find;
    }
    const back = layers.reduce((below, c) => flattenColors(c, below), new Color(255, 255, 255, 1)), front = parse(s.color); front.alpha *= opacity; const shown = flattenColors(front, back), size = parseFloat(s.fontSize);
    return { contrastRatio: Math.floor(getContrast(back, shown) * 100) / 100, expectedContrastRatio: size >= 18 || s.fontWeight >= 700 ? '3:1' : '4.5:1', fgColor: shown.toHexString(), bgColor: back.toHexString(), fontSize: `${s.fontSize}, selbst gerechnet` };
  };
  const name = e => e.tagName.toLowerCase() + (e.id ? `#${e.id}` : [...e.classList].map(c => `.${c}`).join(''));
  const list = kind => result[kind].flatMap(({ id, help, nodes }) => nodes.map(n => {
    const e = document.querySelector(n.target[0]), checks = [...n.all, ...n.none, ...n.any], own = kind === 'incomplete' && id === 'color-contrast' ? measure(e) : null, data = own ?? checks[0]?.data ?? {}, path = []; for (let x = e; x && path.length < 3 && x !== document.body; x = x.parentElement) path.unshift(x === document.documentElement ? 'ganze Seite' : name(x));
    const text = e === document.documentElement ? '' : e.textContent.trim().replace(/\s+/g, ' ').slice(0, 40), contrast = id === 'color-contrast' && data.contrastRatio;
    if (own && own.contrastRatio >= parseFloat(own.expectedContrastRatio)) return null;
    return { rule: id, open: kind === 'incomplete' && !own, shell: Boolean(e.closest('#side, #app')) && !e.closest('#bkProbe'),
      text: `${contrast ? `Kontrast ${data.contrastRatio} : 1, soll ${parseFloat(data.expectedContrastRatio)} : 1, ${data.fgColor} auf ${data.bgColor}, ${data.fontSize}` : `${help}: ${checks.slice(0, 2).map(c => c.message).join(' · ')}`} [${id}] ${path.join(' > ')}${text ? ` ‚${text}‘` : ''}`,
      matches: exceptions.flatMap((x, i) => x.rule === id && e.matches(x.selector) && (!x.colors || contrast && color(x.colors[0]) === data.fgColor && color(x.colors[1]) === data.bgColor) && (!x.atLeast || data.contrastRatio >= x.atLeast) ? [i] : []) };
  }));
  return [...list('violations'), ...list('incomplete')].filter(Boolean);
}

export function createAccessibility(browser) {
  const load = npmPackages(`axe-core-${AXE}`, [`axe-core@${AXE}`]), { source } = load('axe-core'), locale = load('axe-core/locales/de.json');
  const { exceptions } = JSON.parse(readFileSync(new URL('accessibility.json', import.meta.url), 'utf8')), used = new Set();
  const label = x => `${x.rule} ‚${x.selector}‘${x.bean ? ` (${x.bean})` : ''}`;
  for (const x of exceptions) {
    const wrong = [...Object.keys(x).filter(k => !FIELDS.includes(k)).map(k => `${k} gibt es nicht`), ...['rule', 'selector', 'why'].filter(k => !x[k]).map(k => `${k} fehlt`), ...KINDS.includes(x.kind) ? [] : [`kind ist nicht ${KINDS.join(', ')}`]];
    if (wrong.length) throw new Error(`accessibility.json, ${label(x)}: ${wrong.join(', ')}`);
  }
  const applies = (x, at) => ['view', 'theme'].every(k => !x[k] || x[k] === at[k]) && (!x.browser || x.browser === browser);
  return {
    async prepare(page) { await page.evaluate(source); await page.evaluate(({ locale, options }) => axe.configure({ locale, checks: [{ id: 'color-contrast', options }] }), { locale, options: CONTRAST }); },
    // Eine Seite in einer Ansicht: examine() nach jedem Schritt, stale(steps) am Ende. excused und undecided zählen mit
    session(at, extra = []) {
      const all = [...exceptions, ...extra], hits = new Set(), seen = new Set(), count = { excused: 0, undecided: 0 };
      return { count,
        async examine(page) {
          const red = [];
          for (const f of await page.evaluate(examinePage, all)) {
            const allowed = f.matches.filter(i => applies(all[i], at) && (!all[i].bean || (all[i].bean === 'catalog' ? f.shell : all[i].bean === at.bean)));
            for (const i of allowed) { hits.add(i); used.add(i); }
            if (allowed.length) count.excused++;
            else if (f.open && f.rule === 'color-contrast') count.undecided++;   // leeres Feld, Emoji oder Verlauf
            else if (!seen.has(f.text)) { seen.add(f.text); red.push(`${f.shell ? 'Hülle des Katalogs: ' : ''}${f.text}`); }   // derselbe Fund nur beim ersten Schritt
          }
          return red;
        },
        stale: steps => all.filter((x, i) => (x.bean === at.bean || x.bean === 'catalog') && applies(x, at) && steps.includes(x.step ?? 'geöffnet') && !hits.has(i)).map(x => `Ausnahme trifft nicht mehr zu: ${label(x)}`),
      };
    },
    // Nach einem Lauf über alle Beans in allen Ansichten: Ausnahmen ohne bean, die nirgends gebraucht wurden
    unused: () => exceptions.filter((x, i) => !x.bean && (!x.browser || x.browser === browser) && !used.has(i)).map(x => `Ausnahme trifft nirgends mehr zu: ${label(x)}`),
  };
}
