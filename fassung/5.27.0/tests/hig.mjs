// AppDesign 4.13.0 · HIG- und Regel-Prüfung: misst eine App-Ansicht gegen die HIG-Checkliste (Abschnitt 16)
// und alle automatisch prüfbaren Regeln des Regelkatalogs (Abschnitt 17, R-1.1 …) der Designrichtlinie allgemein. Wird vom Prüfskript jeder App eingebunden:
//   import { createCheck } from '../../AppDesign/tests/hig.mjs';
//   const hig = createCheck({ skipTargets: ['table.days .ln:not(.q) a'] });   // bewusste Abweichungen der App
//   await hig.measure(page, 'Mehr-Menü (hell quer)');  await hig.stays(page, '#mainMore', 'Mehr-Menü');
//   await hig.shape(page, '#side', 'Seitenleiste', 'iPad');   // gleicher Baustein auf iPad und iPhone (R-1.1)
//   await hig.barStill(page, 'Hauptansicht');                  // Leisten bewegen sich beim Wischen nicht (R-2.1)
// Offene Menüs, Untermenüs und Sprechblasen dreht measure() automatisch quer ↔ hoch und prüft ihre Lage (R-8.1).
//   process.exit(hig.report());
// Geprüft: Antippflächen (R-3.1), Schrift und Kontrast (R-10.2), doppelte Anführungszeichen (R-10.1), Menüs (R-4.1),
// gedrückte Schaltfläche bleibt blau (R-3.3) und alle weiteren Regeln mit ‚hig.mjs‘ im Regelkatalog. Jede Meldung trägt
// ihre Regelnummer (seit 4.12.0). Bewusste Abweichungen allgemein: Weiß auf Systemblau, Orange --warn.
import { ruhe, ROLL, rolle, rollstand, rotateTo, ROTATION_LAYOUT } from './pruefe.mjs';
// R-5.8 (seit 4.44.0, APD-95): Bezeichnungen von Feldern in normaler Schrift (400), halbfett nur Überschriften (Schritt-Titel
// .step-head label, Kasten-Überschrift .step > label); die Einheit nach einem Feld (‚€‘, ‚km‘: .ad-decimal-unit) normal
// und so groß wie das Feld. Läuft in der Seite (p.evaluate(bezeichnungen)) – nach jedem Schritt in measure, einzeln für die Gegenprobe.
export function bezeichnungen() {
  const vis = e => { const s = getComputedStyle(e), b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const name = e => (e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40), out = [];
  document.querySelectorAll('label').forEach(l => {
    if (!vis(l) || l.closest('#printout, .rt') || l.matches('.step-head label, .step > label')) return;
    const w = +getComputedStyle(l).fontWeight; if (w > 400) out.push(`Bezeichnung ‚${name(l)}‘ ${w} statt normal (400)`);
  });
  document.querySelectorAll('.ad-decimal-unit').forEach(u => {
    const f = u.parentElement.querySelector('input'); if (!vis(u) || !f) return;
    const cu = getComputedStyle(u), w = +cu.fontWeight, gu = parseFloat(cu.fontSize), gf = parseFloat(getComputedStyle(f).fontSize);
    if (w > 400) out.push(`Einheit ‚${name(u)}‘ ${w} statt normal (400)`);
    if (Math.abs(gu - gf) > 0.5) out.push(`Einheit ‚${name(u)}‘ ${gu} px statt ${gf} px wie das Feld`);
  });
  return out;
}

// R-6.5 (seit 4.44.1, APD-98): Bezeichnung im Kasten mit Feldern (.box .kv .k) – jeder Text (Buchstaben) so groß und in derselben Farbe wie
// der Wert; Icon und Text mittig zur ersten Zeile des Werts (nicht bei großer Schrift, wo die Bezeichnung darüber steht). Seit 4.57.0
// (RLB-120/B-1, B-3): Text halbfett (600 statt 400); Emojis der Bezeichnung so hoch wie ein Emoji im Wert (±1 px, gemessen an einem kurz in den
// Wert gesetzten 🙂) und in einer Zeile (nebeneinander).
// Läuft in der Seite (p.evaluate(kastenBezeichnung)) – nach jedem Schritt in measure, einzeln für die Gegenprobe.
export function kastenBezeichnung() {
  const out = [], r = document.createRange(), um = document.documentElement.classList.contains('ts-um');
  const seg = new Intl.Segmenter();
  const emojis = el => { const res = [], tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n; (n = tw.nextNode());) for (const s of seg.segment(n.data)) if (/\p{Extended_Pictographic}/u.test(s.segment)) {
      r.setStart(n, s.index); r.setEnd(n, s.index + s.segment.length); const b = r.getBoundingClientRect(); if (b.height) res.push({ z: s.segment, h: b.height, top: b.top }); }
    return res; };
  document.querySelectorAll('.box .kv').forEach(kv => {
    const k = kv.querySelector(':scope > .k'), v = kv.querySelector(':scope > .v'), kb = k?.getBoundingClientRect();
    if (!k || !v || !kb.width || !kb.height) return;
    const name = k.textContent.trim().slice(0, 20), cv = getComputedStyle(v);
    const ke = emojis(k);
    if (ke.length) {
      const probe = document.createElement('span'); probe.textContent = '🙂'; v.append(probe); const ref = emojis(probe)[0]; probe.remove();
      const e = ref && ke.find(x => Math.abs(x.h - ref.h) > 1);
      if (e) out.push(`Emoji ‚${e.z}‘ der Bezeichnung ‚${name}‘ ${Math.round(e.h)} px hoch statt ${Math.round(ref.h)} px wie im Wert (RLB-120/B-1)`);
      if (!um && new Set(ke.map(x => Math.round(x.top))).size > 1) out.push(`Emojis der Bezeichnung ‚${name}‘ nicht in einer Zeile (RLB-120/B-1)`);
    }
    const w = document.createTreeWalker(k, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) if (/\p{L}/u.test(n.data)) {
      const c = getComputedStyle(n.parentElement);
      if (+c.fontWeight !== 600) out.push(`Bezeichnung ‚${name}‘ ${c.fontWeight} statt halbfett (600)`);
      if (Math.abs(parseFloat(c.fontSize) - parseFloat(cv.fontSize)) > 0.5) out.push(`Bezeichnung ‚${name}‘ ${c.fontSize} statt ${cv.fontSize} wie der Wert`);
      if (c.color !== cv.color) out.push(`Bezeichnung ‚${name}‘ Farbe ${c.color} statt ${cv.color} wie der Wert`);
    }
    if (kb.bottom <= v.getBoundingClientRect().top + 1) return;   // große Schrift: Bezeichnung über dem Wert
    const t = document.createTreeWalker(v, NodeFilter.SHOW_TEXT, { acceptNode: x => x.data.trim() ? 1 : 3 }).nextNode(), l = k.querySelector('.l') || k;
    if (!t) return;
    const i = t.data.search(/\S/); r.setStart(t, i); r.setEnd(t, i + 1);
    const z = r.getClientRects()[0], lb = l.getClientRects()[0], mitte = b => (b.top + b.bottom) / 2, zm = z && mitte(z);
    if (z && lb && Math.abs(mitte(lb) - zm) > 2) out.push(`Bezeichnung ‚${name}‘ ${Math.round(mitte(lb) - zm)} px neben der Mitte der ersten Zeile des Werts`);
  });
  return out;
}

// R-6.1 (seit 4.57.0, RLB-120/B-4 bis B-6, B-8, B-9, B-11; Muster arbeit/RLB-120 Muster prüfen.mjs): Kopfverlauf (--kopf-verlauf, Designrichtlinie 2).
// Kasten mit Feldern: die Bezeichnung (.box .kv > .k) trägt den Verlauf nur in ihrer Zelle – nebeneinander von links nach rechts, untereinander
// (html.ts-um) von oben nach unten; er beginnt mit der Farbe des Kastens (auch markiert bzw. ausgewählt) und hat die Stufen 0 % und 25 % Fläche,
// 50 % und 75 % mit 23 % bzw. 58 % --th-bg gemischt, 100 % --th-bg (je Farbkanal ±2; hell und dunkel); Linien vor dem ersten und nach dem letzten
// Feld mit 16 px Abstand zum Rand; der Wert mindestens 16 px vom Rand, die Bezeichnung ragt nicht hinaus. Kopfzeile jeder Tabelle der App
// (#app table thead th): derselbe Verlauf von oben nach unten, ab der Fläche der Tabelle. Läuft in der Seite (p.evaluate(kopfVerlauf)) – nach jedem
// Schritt in measure; jede Meldung beginnt mit R-6.1.
export function kopfVerlauf() {
  const out = [], R = t => out.push(`R-6.1 ${t}`), um = document.documentElement.classList.contains('ts-um');
  const cs = e => getComputedStyle(e), vis = e => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && cs(e).visibility !== 'hidden'; };
  // Farbe → [r, g, b] (0–255); color-mix und color(srgb …) über ein Probe-Element im selben Zusammenhang aufgelöst
  const rgb = (farbe, ort) => { const p = document.createElement('i'); p.style.cssText = 'position:absolute;width:0;height:0'; p.style.backgroundColor = farbe; ort.append(p);
    const c = cs(p).backgroundColor; p.remove();
    const m = c.match(/^color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)/); return m ? m.slice(1, 4).map(x => +x * 255) : (c.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number); };
  const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
  const nah = (a, b) => a.every((x, i) => Math.abs(x - b[i]) <= 2), zeig = c => `rgb(${c.map(Math.round).join(', ')})`;
  const flaeche = e => { for (let x = e; x; x = x.parentElement) { const c = cs(x).backgroundColor; if (c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') return c; } return 'rgb(255, 255, 255)'; };
  // Verlauf zerlegen: Richtung und Stufen (Farbe, Lage) – Kommas nur auf oberster Ebene
  const verlauf = bild => { const m = bild.match(/^linear-gradient\((.*)\)$/); if (!m) return null;
    const teile = []; let tiefe = 0, cur = '';
    for (const ch of m[1]) { if (ch === '(') tiefe++; if (ch === ')') tiefe--; if (ch === ',' && !tiefe) { teile.push(cur.trim()); cur = ''; } else cur += ch; }
    teile.push(cur.trim());
    const richtung = /^(to |\d)/.test(teile[0]) ? teile.shift() : 'to bottom';
    return { richtung: richtung === '180deg' ? 'to bottom' : richtung === '90deg' ? 'to right' : richtung,
      stufen: teile.map(t => { const s = t.match(/^(.*?)\s+([\d.]+)%$/); return s ? { farbe: s[1], lage: +s[2] } : { farbe: t, lage: NaN }; }) }; };
  const pruefeVerlauf = (el, soll, start, was) => {
    const v = verlauf(cs(el).backgroundImage);
    if (!v) return R(`${was}: ohne Kopfverlauf (background-image ${cs(el).backgroundImage.slice(0, 40)})`);
    if (v.richtung !== soll) R(`${was}: Kopfverlauf ‚${v.richtung}‘ statt ‚${soll}‘`);
    const th = rgb('var(--th-bg)', el), s0 = rgb(start, el);
    const want = [[0, s0], [25, s0], [50, mix(s0, th, 0.23)], [75, mix(s0, th, 0.58)], [100, th]];
    if (v.stufen.length !== 5) return R(`${was}: Kopfverlauf mit ${v.stufen.length} statt 5 Stufen`);
    v.stufen.forEach((s, i) => { const ist = rgb(s.farbe, el);
      if (s.lage !== want[i][0] || !nah(ist, want[i][1])) R(`${was}: Stufe ${i + 1} ${zeig(ist)} bei ${s.lage} % statt ${zeig(want[i][1])} bei ${want[i][0]} %${i === 0 ? ' – der Verlauf beginnt nicht mit der Farbe der Fläche (RLB-120/B-11)' : ''}`); });
  };
  // hinter einem offenen Fenster (am iPhone verkleinert dahinter) wird nicht gemessen
  const dahinter = e => { const d = document.querySelector('dialog[open]'); return !!d && !d.contains(e); };
  document.querySelectorAll('.box').forEach(box => {
    const kvs = [...box.querySelectorAll(':scope > .kv')].filter(vis); if (!vis(box) || !kvs.length || dahinter(box)) return;
    const bb = box.getBoundingClientRect(), name = (box.getAttribute('data-marke') || box.querySelector('.h')?.textContent || 'Kasten').trim().slice(0, 30);
    const farbe = flaeche(box);
    if (cs(box).backgroundImage !== 'none') R(`Kasten ‚${name}‘: Verlauf auf dem ganzen Kasten statt nur in der Zelle der Bezeichnung`);
    kvs.forEach((kv, i) => {
      const k = kv.querySelector(':scope > .k'), v = kv.querySelector(':scope > .v');
      if (k) { const was = `Kasten ‚${name}‘ Bezeichnung ‚${k.textContent.trim().slice(0, 12)}‘`, kr = k.getBoundingClientRect();
        pruefeVerlauf(k, um ? 'to bottom' : 'to right', farbe, was);
        if (kr.left - bb.left < 15) R(`${was}: Verlauf nicht nur in der Zelle (${Math.round(kr.left - bb.left)} px vom linken Rand)`);
        const l = k.querySelector('.l') || k; if (l.scrollWidth > k.clientWidth + 1) R(`${was}: Bezeichnung ragt aus ihrer Zelle (RLB-120/B-8)`); }
      if (v && v.getBoundingClientRect().left - bb.left < 15.5) R(`Kasten ‚${name}‘: Wert ${Math.round(v.getBoundingClientRect().left - bb.left)} px statt mindestens 16 px vom Rand (RLB-120/B-8)`);
      const c = cs(kv), r = kv.getBoundingClientRect();
      if (Math.abs(r.left - bb.left - 16) > 1 || Math.abs(bb.right - r.right - 16) > 1) R(`Kasten ‚${name}‘: Linie nicht mit 16 px Abstand zum Rand`);
      if (i === 0 && !(parseFloat(c.borderTopWidth) >= 1 && c.borderTopStyle === 'solid')) R(`Kasten ‚${name}‘: keine Linie vor dem ersten Feld (RLB-120/B-5)`);
      if (i === kvs.length - 1 && !(parseFloat(c.borderBottomWidth) >= 1 && c.borderBottomStyle === 'solid')) R(`Kasten ‚${name}‘: keine Linie nach dem letzten Feld (RLB-120/B-5)`);
    });
    const letzte = kvs.at(-1).querySelector(':scope > .k'); if (letzte && bb.bottom - letzte.getBoundingClientRect().bottom < 4) R(`Kasten ‚${name}‘: Verlauf reicht bis zum unteren Rand des Kastens`);
  });
  // seit 4.68.0 (RLB-125): Tabellen der Ausgabe (.rt, z. B. die Vorschau-Seite eines gesperrten Reiselogbuchs im Inhalt) haben ihren eigenen Kopf (R-6.2)
  document.querySelectorAll('#app table').forEach(t => { const th = t.querySelector('thead th'); if (!th || !vis(th) || dahinter(t) || t.closest('.rt, #printout')) return;
    pruefeVerlauf(th, 'to bottom', flaeche(t), `Kopfzeile der Tabelle ‚${th.textContent.trim().slice(0, 12)}‘ (RLB-120/B-6)`); });
  return out;
}

// APD-40 Paket A (seit 4.51.0, Testfall-Liste arbeit/APD-40 Paket A.md, APD-40/A-1 bis APD-40/A-10): Maße und Stile, die bisher nur Sicht waren
// (G-1, G-2, G-5, G-17, Teile von G-10, G-15, G-18). Maße bei Textgröße Standard; mit größerer Textgröße wachsen sie (R-1.10) – die Sollwerte
// rechnen mit den Faktoren der Textgröße bzw. mit der Höhe, die der Inhalt selbst braucht. Läuft in der Seite (p.evaluate(masseStile)) – nach
// jedem Schritt in measure (auch Text 53 und nach dem Drehen, APD-40/A-9, APD-40/A-10), Gegenproben: lauf.mjs --gegenprobe masse (GEGENPROBEN_MASSE in pruefe.mjs). Jede Meldung beginnt mit der Regelnummer.
export function masseStile() {
  const out = [], R = (nr, t) => out.push(`${nr} ${t}`), cs = e => getComputedStyle(e), root = document.documentElement, rs = cs(root);
  const vis = e => { const s = cs(e), b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const name = e => (e.getAttribute('aria-label') || e.textContent || e.id || e.className || e.tagName).toString().replace(/\s+/g, ' ').trim().slice(0, 30);
  const v = (n, d) => { const x = parseFloat(rs.getPropertyValue(n)); return Number.isFinite(x) ? x : d; };
  const fBody = v('--f-body', 1), r1 = x => Math.round(x * 10) / 10;
  // Höhe, die der Inhalt ohne Mindesthöhe braucht (kurz ohne min-height und feste Höhe gemessen, sofort zurückgesetzt)
  const natur = e => { const a = e.style.minHeight, b = e.style.height; e.style.setProperty('min-height', '0px', 'important'); e.style.setProperty('height', 'auto', 'important');
    const h = e.getBoundingClientRect().height; e.style.minHeight = a; e.style.height = b; return h; };
  const hoehe = (nr, e, soll, was) => { const h = e.getBoundingClientRect().height, z = Math.max(natur(e), soll);
    if (Math.abs(h - z) > 0.6) R(nr, `${was} ‚${name(e)}‘ ${r1(h)} px hoch statt ${r1(z)} (${soll === z ? r1(soll) + ' px' : 'so hoch wie der Inhalt'})`); };
  // R-1.11 Verborgen heißt unsichtbar: jedes Element mit hidden hat display: none (eine eigene display-Regel hebt [hidden] nie auf)
  document.querySelectorAll('[hidden]').forEach(e => { if (e.getAttribute('hidden') !== 'until-found' && cs(e).display !== 'none') R('R-1.11', `verborgenes Element ‚${name(e)}‘ (${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}) ist zu sehen (display: ${cs(e).display})`); });
  // R-3.7 Keine Hover-Farbe: Stilregeln mit :hover nur unter @media (hover: hover) – alle Stilblätter der Seite (design.css und App)
  const hoverRegeln = (list, unterHover) => { for (const r of list) {
    if (r.type === 4 || r.constructor?.name === 'CSSMediaRule') { hoverRegeln(r.cssRules, unterHover || /\(\s*hover\s*:\s*hover\s*\)/.test(r.conditionText || r.media?.mediaText || '')); continue; }
    if (r.cssRules?.length && !r.selectorText) { hoverRegeln(r.cssRules, unterHover); continue; }
    if (r.selectorText && /:hover\b/.test(r.selectorText) && !unterHover) R('R-3.7', `Stilregel ‚${r.selectorText.slice(0, 60)}‘ mit :hover ohne @media (hover: hover)`);
  } };
  for (const s of document.styleSheets) { let list; try { list = s.cssRules; } catch { continue; } hoverRegeln(list, false); }
  // R-3.8 Gesperrt und Abbrechen: gesperrte Schaltflächen, Schalter und Options-Kapseln 40 % Deckkraft; ‚Abbrechen‘ ohne Icon, normale Schrift
  document.querySelectorAll('button:disabled, button[aria-disabled="true"], .check.sw:has(input:disabled), .check.chip:has(input:disabled)').forEach(e => {
    if (!vis(e) || e.closest('.check.sw, .check.chip') && e.tagName === 'BUTTON') return;
    const o = +cs(e).opacity; if (Math.abs(o - 0.4) > 0.01) R('R-3.8', `gesperrt ‚${name(e)}‘ Deckkraft ${o} statt 0,4`);
  });
  document.querySelectorAll('button').forEach(e => { if (!vis(e) || e.textContent.replace(/\s+/g, ' ').trim() !== 'Abbrechen') return;
    if (e.querySelector('svg')) R('R-3.8', '‚Abbrechen‘ mit Icon');
    if (+cs(e).fontWeight !== 400) R('R-3.8', `‚Abbrechen‘ Schrift ${cs(e).fontWeight} statt normal (400)`); });
  // R-4.8 Fensterbreite (iPad und iPhone, hoch und quer – seit 5.0.0 auch im iPhone-Aufbau, APD-151; bis 4.71.1 war das Fenster dort ein Blatt): höchstens
  // 90 % und mindestens 480 px (wächst mit der Textgröße, schmaler nur, wenn der Bildschirm es verlangt); Erfassung und Vorschau (dialog.wide) bis 1100 px.
  // Meldungen (#msg) sind kleine Fenster (R-4.3). Seit 5.0.0 (APD-151, R-1.7): ‚schmaler, wenn der Bildschirm es verlangt‘ heißt auch: links und rechts bleibt
  // das Fenster außerhalb der sicheren Ränder (iPhone quer: Aussparung), mindestens 12 px
  const frei = (() => { const pr = document.body.appendChild(document.createElement('i')); pr.style.cssText = 'position:fixed;visibility:hidden;padding:0 var(--safe-right) 0 var(--safe-left)';
    const c = cs(pr), n = Math.max(12, parseFloat(c.paddingLeft) || 0, parseFloat(c.paddingRight) || 0); pr.remove(); return innerWidth - 2 * n; })();
  document.querySelectorAll('dialog[open]:not(#msg):not(.sheet-ghost)').forEach(d => {
    if (!vis(d)) return;
    const w = d.getBoundingClientRect().width, W = innerWidth, min = Math.min(Math.max(480, 480 * fBody), 0.9 * W, frei), wo = `Fenster ‚${name(d.querySelector('h3') || d)}‘`;
    if (d.classList.contains('wide')) { if (w > 1100.5) R('R-4.8', `${wo} (Erfassung/Vorschau) ${r1(w)} px breit statt höchstens 1100`); }
    else if (w > 0.9 * W + 0.6) R('R-4.8', `${wo} ${r1(w)} px breit statt höchstens 90 % (${r1(0.9 * W)})`);
    if (w < min - 0.6) R('R-4.8', `${wo} ${r1(w)} px breit statt mindestens ${r1(min)}`);
  });
  // R-4.9 Menümaße: Menü 340 px breit (wächst mit der Textgröße, nie breiter als der Bildschirm), Einträge 46 px hoch, ein Untermenü höchstens 5 Einträge
  document.querySelectorAll('.menu').forEach(m => {
    if (!vis(m)) return;
    if (!m.classList.contains('submenu')) {
      const w = m.getBoundingClientRect().width, rand = v('--safe-left', 0) + v('--safe-right', 0), soll = Math.min(Math.max(340, 340 * fBody), innerWidth - 24 - rand);
      if (Math.abs(w - soll) > 0.6) R('R-4.9', `Menü ${r1(w)} px breit statt ${r1(soll)} (340 px)`);
    } else if (m.querySelectorAll('.mi').length > 5) R('R-4.9', `Untermenü mit ${m.querySelectorAll('.mi').length} Einträgen statt höchstens 5`);
    m.querySelectorAll('.mi').forEach(e => { if (vis(e)) hoehe('R-4.9', e, 46, 'Menüeintrag'); });
  });
  // R-5.9 Schalterzeilen 52 px hoch, Options-Kapsel 44 px hoch (wächst mit der Textgröße) mit Schrift 15 px (Stil Subhead)
  document.querySelectorAll('.swlist .check').forEach(e => { if (vis(e)) hoehe('R-5.9', e, 52, 'Schalterzeile'); });
  document.querySelectorAll('.check.chip').forEach(e => { if (!vis(e)) return;
    hoehe('R-5.9', e, Math.max(44, 44 * fBody), 'Options-Kapsel');
    const f = parseFloat(cs(e).fontSize), soll = v('--t-subhead', 15); if (Math.abs(f - soll) > 0.5) R('R-5.9', `Options-Kapsel ‚${name(e)}‘ Schrift ${f} px statt ${soll} (15 px)`); });
  // R-3.9 (seit 4.53.0, APD-38/T-37, Testfall-Liste APD-62/L-1 bis L-9): Kapsel Nach oben / Ans Ende, Menü, Untermenü, Kontextmenü, Suchfeld und runde
  // Schaltflächen der unteren Leiste – Grundfarbe 75 % deckend, Unschärfe 20 px, Sättigung 180 %, Schatten (L-1 bis L-3, L-5, L-6; Lichtkante --btn-rim wie R-3.2);
  // ‚Transparenz reduzieren‘ deckend ohne Unschärfe (L-4); Leisten, Fenster, Sprechblasen und alle übrigen Schaltflächen ohne Unschärfe (L-7); in den
  // Stilblättern deckend bei ‚Transparenz reduzieren‘ und in der Ausgabe (L-4, L-9 – WebKit kann ‚Transparenz reduzieren‘ nicht nachbilden). Einzeln in checkGlas;
  // Gegenproben: lauf.mjs --gegenprobe masse (glas, glasleiste).
  const GLAS = '.ad-scrollview-buttons, .menu, .bbar .searchbox input[type=search], .bbar > button:not([aria-pressed="true"])';
  const visG = e => { const s = cs(e), b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const nameG = e => (e.getAttribute('aria-label') || (e.matches('.menu') ? 'Menü' : '') || e.id || e.className || e.tagName).toString().replace(/\s+/g, ' ').trim().slice(0, 30);
  const filt = e => cs(e).backdropFilter || cs(e).webkitBackdropFilter || 'none';
  const alpha = c => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return 1; const q = m[1].split(/[\s,\/]+/).filter(Boolean); return q.length > 3 ? parseFloat(q[3]) * (q[3].endsWith('%') ? 0.01 : 1) : 1; };
  // seit 4.54.0 (APD-120/J-1, J-4, J-5): Schalter ‚Glas‘ aus wie ‚Transparenz reduzieren‘ (seit 5.13.0 html.ad-appearance-reduced-transparency der AD-Bean appearance)
  const rt = matchMedia('(prefers-reduced-transparency: reduce)').matches || document.documentElement.classList.contains('ad-appearance-reduced-transparency');
  document.querySelectorAll(GLAS).forEach(e => {
    if (!visG(e)) return;
    const f = filt(e), a = alpha(cs(e).backgroundColor), n = nameG(e);
    if (rt) { if (f !== 'none' || a < 0.999) R('R-3.9', `APD-62/L-4 ‚${n}‘ mit ‚Transparenz reduzieren‘ bzw. Glas aus nicht deckend (Deckkraft ${Math.round(a * 100)} %, ${f})`); return; }
    if (!/blur\(20px\)/.test(f) || !/saturate\((1\.8|180%)\)/.test(f)) R('R-3.9', `APD-62/L-1 ‚${n}‘ nicht aus Glas (${f} statt blur(20px) saturate(180%))`);
    if (Math.abs(a - 0.75) > 0.011) R('R-3.9', `APD-62/L-1 ‚${n}‘ Grundfarbe ${Math.round(a * 100)} % deckend statt 75 %`);
    if (cs(e).boxShadow === 'none') R('R-3.9', `APD-62/L-1 ‚${n}‘ ohne Schatten`);
  });
  document.querySelectorAll('button, input, dialog, .pop, .ad-navigationbar, .ad-searchfield, .bbar, .ad-segmentedcontrol, .grp, .ad-searchfield-navigator, #side, .side-head, .dlg-head, .ad-expansiontooltip').forEach(e => {
    if (!visG(e) || e.matches(GLAS) || e.closest('.zu-geist')) return;
    if (filt(e) !== 'none') R('R-3.9', `APD-62/L-7 ‚${nameG(e)}‘ aus Glas – Leisten, Fenster, Sprechblasen und übrige Schaltflächen bleiben deckend`);
  });
  // Stilblätter: unter prefers-reduced-transparency bzw. print je eine Regel mit backdrop-filter: none für Kapsel und Menü
  const regeln = (list, bed, acc = []) => { for (const r of list) { const c = r.conditionText || r.media?.mediaText;
    if (c != null && r.cssRules) regeln(r.cssRules, [...bed, c], acc); else if (r.selectorText) acc.push({ bed, sel: r.selectorText, st: r.style }); } return acc; };
  let alle = []; for (const s of document.styleSheets) { try { alle = alle.concat(regeln(s.cssRules, [])); } catch {} }
  const deckend = (re, teil) => alle.some(x => x.bed.some(b => re.test(b)) && x.sel.includes(teil) && /none/.test(x.st.getPropertyValue('backdrop-filter') || x.st.getPropertyValue('-webkit-backdrop-filter') || ''));
  if (alle.some(x => x.sel.includes('.menu') && /blur/.test(x.st.getPropertyValue('backdrop-filter') || '')) || alle.some(x => /var\(--glas-filter\)/.test(x.st.getPropertyValue('backdrop-filter') || ''))) {
    for (const teil of ['.ad-scrollview-buttons', '.menu']) {
      if (!deckend(/prefers-reduced-transparency:\s*reduce/, teil)) R('R-3.9', `APD-62/L-4 keine Stilregel ‚Transparenz reduzieren‘ → deckend für ${teil}`);
      if (!deckend(/\bprint\b/, teil)) R('R-3.9', `APD-62/L-9 keine Stilregel für die Ausgabe ohne Unschärfe für ${teil}`);
    }
  }
  // R-6.7 Tabelle in Vorschau und Ausgabe: Links ohne Unterstreichung, Zahlenspalten (th/td.num) rechtsbündig (seit 5.24.0 ohne haftenden Kopf – im Inhalt gibt es keine Tabelle, R-6.6)
  document.querySelectorAll('table').forEach(t => {
    if (!vis(t)) return;
    const n = `Tabelle ${t.className ? '.' + t.className.trim().replace(/\s+/g, '.') : ''}`;
    t.querySelectorAll('a[href]').forEach(a => { if (vis(a) && cs(a).textDecorationLine !== 'none') R('R-6.7', `${n}: Link ‚${name(a)}‘ unterstrichen`); });
    t.querySelectorAll('td.num, th.num').forEach(c => { if (vis(c) && !/right|end/.test(cs(c).textAlign)) R('R-6.7', `${n}: Zahlenspalte ‚${name(c)}‘ nicht rechtsbündig (${cs(c).textAlign})`); });
  });
  // R-3.10 Hinweise mittig (P-122/F-2): in Hinweis-Kästen (.ad-notice ohne .bar und .floating), im Text des Hinweisfensters, in der Hinweis-Kachel (.bhint) und im leeren Zustand
  // ist der Text zentriert und jede Schaltfläche steht mittig im Inhalt (± 1,5 px); Hinweisleisten (Symbol, Text, x) gehören nicht dazu
  document.querySelectorAll('.ad-notice:not(.bar, .floating), .ad-alert-message, .bhint, .leer').forEach(k => {
    if (!vis(k)) return;
    const s = cs(k), b = k.getBoundingClientRect(), mitte = b.left + parseFloat(s.borderLeftWidth) + parseFloat(s.paddingLeft)
      + (b.width - parseFloat(s.borderLeftWidth) - parseFloat(s.borderRightWidth) - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight)) / 2;
    const n = `${k.className ? '.' + k.className.trim().split(/\s+/)[0] : k.tagName.toLowerCase()}`;
    if (!/center/.test(s.textAlign)) R('R-3.10', `Hinweis ${n}: Text nicht zentriert (${s.textAlign})`);
    k.querySelectorAll('button').forEach(x => { if (!vis(x)) return; const r = x.getBoundingClientRect(), d = r.left + r.width / 2 - mitte;
      if (Math.abs(d) > 1.5) R('R-3.10', `Hinweis ${n}: Schaltfläche ‚${name(x)}‘ nicht mittig (${r1(d)} px daneben)`); });
  });
  return out;
}

export const GLAS = '.ad-scrollview-buttons, .menu, .bbar .searchbox input[type=search], .bbar > button:not([aria-pressed="true"])';
// Einzelprüfung R-3.9 (seit 4.53.0, APD-62/L-1 bis L-4, L-10): öffnet das Menü (menue), prüft Glas schon während des Wachsens (L-10) und danach,
// mit ‚Transparenz reduzieren‘ (nur Chromium kann es nachbilden – Emulation.setEmulatedMedia) deckend. Gibt Fehler zurück.
// Seit 4.54.0 (APD-120, Testfall-Liste arbeit/APD-120 Testfall-Liste.md APD-120/J-1 bis J-3, J-5 bis J-7, J-12): schalter = Menüpunkt mit dem
// Untermenü (‚Darstellung‘) – darin der Schalter ‚Glas‘ (Rolle switch, Name, Zustand; Standard ein), aus → deckend (masseStile), das Menü bleibt offen,
// die Leertaste schaltet, neu laden → Wahl bleibt, wieder ein → Glas.
export async function checkGlas(p, { menue, schalter = null, where = '' } = {}) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}${t}`);
  const filtStand = () => p.evaluate(() => { const m = document.querySelector('.menu:not(.submenu)'), s = m && getComputedStyle(m);
    return m && { f: s.backdropFilter || s.webkitBackdropFilter || 'none', waechst: m.getAnimations().some(a => a.playState !== 'finished') }; });
  await p.click(menue);
  const w = await filtStand();
  if (!w) { E(`R-3.9 Menü ${menue} öffnet sich nicht`); return errors; }
  if (!/blur\(20px\)/.test(w.f)) E(`R-3.9 APD-62/L-10 Menü ${menue} während des Wachsens nicht aus Glas (${w.f})`);
  await p.waitForFunction(() => !document.getAnimations().some(a => a.playState === 'running'), null, { timeout: 3000 }).catch(() => {});
  const n = await p.evaluate(g => [...document.querySelectorAll(g)].filter(e => e.getClientRects().length).length, GLAS);
  if (n < 1) E('R-3.9 kein Baustein aus Glas zu sehen – die Prüfung prüft nichts');
  for (const x of (await p.evaluate(masseStile)).filter(x => x.startsWith('R-3.9'))) E(x);
  if (p.context().browser()?.browserType().name() === 'chromium') {
    const cdp = await p.context().newCDPSession(p);
    await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }] });
    if (!await p.evaluate(() => matchMedia('(prefers-reduced-transparency: reduce)').matches)) E('R-3.9 APD-62/L-4 ‚Transparenz reduzieren‘ lässt sich nicht nachbilden');
    for (const x of (await p.evaluate(masseStile)).filter(x => x.startsWith('R-3.9'))) E(x);
    await cdp.send('Emulation.setEmulatedMedia', { features: [] }); await cdp.detach();
  }
  await p.keyboard.press('Escape');
  await p.waitForFunction(() => !document.querySelector('.zu-geist'), null, { timeout: 3000 }).catch(() => {});
  if (schalter) errors.push(...await checkGlasSchalter(p, { menue, schalter, E }));
  return errors;
}
async function checkGlasSchalter(p, { menue, schalter, E }) {
  const ruhe = () => p.waitForFunction(() => !document.getAnimations().some(a => a.playState === 'running') && !document.querySelector('.zu-geist'), null, { timeout: 3000 }).catch(() => {});
  const zu = async () => { for (let k = 0; k < 3 && await p.locator('.menu').count(); k++) { await p.keyboard.press('Escape'); await p.waitForTimeout(100); } await ruhe(); };
  const auf = async () => { await p.click(menue); await p.waitForTimeout(150); await p.locator('.menu:not(.submenu) .mi', { hasText: schalter }).first().click(); await ruhe(); };
  const sw = () => p.evaluate(() => { const b = [...document.querySelectorAll('.menu.submenu [role="switch"]')].find(x => x.textContent.trim() === 'Glas');
    return b && { an: b.getAttribute('aria-checked'), name: b.textContent.trim(), ganz: (r => r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight)(b.getBoundingClientRect()),
      klasse: document.documentElement.classList.contains('ad-appearance-reduced-transparency') }; });
  const glas = () => p.evaluate(masseStile).then(l => l.filter(x => x.startsWith('R-3.9')));
  await auf();
  let x = await sw();
  if (!x) { E(`R-3.9 APD-120/J-6 im Untermenü ‚${schalter}‘ kein Schalter ‚Glas‘ (role switch)`); await zu(); return []; }
  if (x.an !== 'true' || x.klasse) E(`R-3.9 APD-120/J-12 Schalter ‚Glas‘ zu Beginn nicht ein (aria-checked ${x.an})`);
  if (!x.ganz) E('R-3.9 APD-120/J-7 Schalter ‚Glas‘ nicht ganz auf dem Bildschirm');
  await p.locator('.menu.submenu [role="switch"]').click(); await ruhe();
  x = await sw();
  if (!x) E('R-3.9 APD-120/J-6 Umschalten schließt das Menü (soll offen bleiben)');
  else if (x.an !== 'false' || !x.klasse) E(`R-3.9 APD-120/J-1 Schalter aus: aria-checked ${x.an}, Klasse ad-appearance-reduced-transparency ${x.klasse}`);
  for (const f of await glas()) E(`APD-120/J-1 Glas aus: ${f}`);
  const n = await p.evaluate(() => [...document.querySelectorAll('.ad-scrollview-buttons, .menu')].filter(e => e.getClientRects().length).length);
  if (n < 1) E('R-3.9 APD-120/J-1 kein Baustein aus Glas zu sehen – die Prüfung prüft nichts');
  await zu();
  for (const f of await glas()) E(`APD-120/J-1 Glas aus (Kapsel, Leiste): ${f}`);
  await p.reload(); await p.waitForTimeout(400); await ruhe();
  if (!await p.evaluate(() => document.documentElement.classList.contains('ad-appearance-reduced-transparency'))) E('R-3.9 APD-120/J-3 nach dem Neuladen ist Glas wieder ein (Wahl nicht gespeichert)');
  await auf();
  x = await sw();
  if (x?.an !== 'false') E(`R-3.9 APD-120/J-3 nach dem Neuladen zeigt der Schalter ${x?.an} statt aus`);
  // G-6: Leertaste schaltet (Fokus auf dem Schalter), Menü bleibt offen
  await p.locator('.menu.submenu [role="switch"]').focus(); await p.keyboard.press(' '); await ruhe();
  x = await sw();
  if (!x) E('R-3.9 APD-120/J-6 Leertaste auf dem Schalter schließt das Menü');
  else if (x.an !== 'true' || x.klasse) E(`R-3.9 APD-120/J-2 Schalter wieder ein: aria-checked ${x.an}, Klasse ad-appearance-reduced-transparency ${x.klasse}`);
  for (const f of await glas()) E(`APD-120/J-2 Glas wieder ein: ${f}`);
  await zu();
  return [];
}

// APD-40 Paket B (seit 4.52.0, Testfall-Liste arbeit/APD-40 Paket B.md, APD-40/B-1 bis B-4, B-6 bis B-8): Texte, die bisher nur Sicht waren
// (G-12, Teile von G-19). Läuft in der Seite (p.evaluate(texteMenues)) nach jedem Schritt in measure und in jedem Kontextmenü (kontextmenue.mjs);
// Gegenproben: lauf.mjs --gegenprobe masse (GEGENPROBEN_MASSE in pruefe.mjs). Jede Meldung beginnt mit der Regelnummer. Geprüft werden nur Texte
// der App – keine Feldinhalte und keine Reisetexte (Tabelle, Kästen, Ausgabe).
export function texteMenues() {
  const out = [], R = (nr, t) => out.push(`${nr} ${t}`), cs = e => getComputedStyle(e);
  const vis = e => { const s = cs(e), b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const kurz = t => t.replace(/\s+/g, ' ').trim().slice(0, 40);
  const miText = mi => { const c = mi.cloneNode(true); c.querySelectorAll('.val, .tick').forEach(x => x.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); };
  const hatIcon = mi => [...mi.children].some(x => x.matches('svg.ic:not(.chev)'));
  // R-4.10 Menütexte: kein ‚…‘ am Ende; in einer Gruppe alle Punkte mit Icon oder keiner; Kontextmenü höchstens 3 Gruppen, ohne gesperrte Punkte
  document.querySelectorAll('.menu').forEach(m => {
    if (!vis(m)) return;
    const art = m.classList.contains('kontext') ? 'Kontextmenü' : m.classList.contains('submenu') ? 'Untermenü' : 'Menü';
    const gruppen = [[]];
    for (const x of m.children) { if (x.matches('.sep, .line')) gruppen.push([]); else if (x.matches('.mi') && vis(x)) gruppen.at(-1).push(x); }
    const voll = gruppen.filter(g => g.length);
    voll.flat().forEach(mi => { if (/(…|\.\.\.)$/.test(miText(mi))) R('R-4.10', `${art}: Punkt ‚${kurz(miText(mi))}‘ endet auf ‚…‘`); });
    voll.forEach(g => { const n = g.filter(hatIcon).length; if (n && n < g.length) R('R-4.10', `${art}: Gruppe ‚${kurz(miText(g[0]))}‘ … – ${n} von ${g.length} Punkten mit Icon (alle oder keiner)`); });
    if (art === 'Kontextmenü') {
      if (voll.length > 3) R('R-4.10', `Kontextmenü mit ${voll.length} Gruppen statt höchstens 3`);
      voll.flat().forEach(mi => { if (mi.disabled || mi.getAttribute('aria-disabled') === 'true') R('R-4.10', `Kontextmenü zeigt den gesperrten Punkt ‚${kurz(miText(mi))}‘ (ausblenden statt grau)`); });
    }
  });
  // R-10.6 Ansprache: ohne ‚wir/uns/unser‘, ohne ‚klicken‘ – Schaltflächen, Beschriftungen, Menüs, Sprechblasen, Meldungen, Fenster-Kopfzeilen,
  // Hinweise und die Attribute placeholder, aria-label, title (nicht in Tabellen, Kästen und der Ausgabe – dort stehen die Texte des Nutzers)
  const fremd = e => e.closest('.rt, table, .days, [data-day], [data-keep], .side-row, .hl, #printout');
  const wort = /(^|[^\p{L}])(wir|uns|unser\p{L}*|klick\p{L}*)(?=$|[^\p{L}])/iu;
  const texte = [];
  document.querySelectorAll('button, label, .menu, .pop, #msg[open], dialog[open] .dlg-head, .leer, .note, .sub, .hint, .bhint, small').forEach(e => { if (vis(e) && !fremd(e)) texte.push(e.textContent); });
  document.querySelectorAll('[placeholder], [aria-label], [title]').forEach(e => { if (fremd(e)) return; for (const a of ['placeholder', 'aria-label', 'title']) if (e.hasAttribute(a)) texte.push(e.getAttribute(a)); });
  for (const t of texte) { const m = t.match(wort); if (m) { R('R-10.6', `Text mit ‚${m[2]}‘: ‚${kurz(t)}‘`); break; } }
  // R-10.7 Datum und Dateinamen: Datum in Texten TT.MM.JJJJ (kein JJJJ-MM-TT, keine einstellige Tages- oder Monatszahl mit Jahr), Uhrzeit hh:mm;
  // jeder angezeigte ‚Dateiname: …‘ nach dem Muster der Ausgabe (Designrichtlinie 10)
  const sicht = document.body.innerText;
  const iso = sicht.match(/(^|[^\d.])(\d{4}-\d\d-\d\d)(?![\d])/), kurzDatum = sicht.match(/(^|[^\d.])(\d\.\d{1,2}\.\d{4}|\d{1,2}\.\d\.\d{4})(?![\d])/);
  const umfeld = m => kurz(sicht.slice(Math.max(0, m.index - 30), m.index + m[0].length + 10));
  if (iso) R('R-10.7', `Datum ‚${iso[2]}‘ statt TT.MM.JJJJ (in ‚${umfeld(iso)}‘)`);
  if (kurzDatum) R('R-10.7', `Datum ‚${kurzDatum[2]}‘ statt TT.MM.JJJJ (zweistellig, in ‚${umfeld(kurzDatum)}‘)`);
  for (const m of sicht.matchAll(/erstellt am (\S+) um (\S+)/g)) if (!/^\d\d\.\d\d\.\d{4}$/.test(m[1]) || !/^\d\d:\d\d$/.test(m[2].replace(/[^\d:]+$/, ''))) R('R-10.7', `‚erstellt am ${m[1]} um ${m[2]}‘ statt TT.MM.JJJJ und hh:mm`);
  // Dateinamen aus dem Text selbst (innerText fasst Leerzeichen zusammen – zwei Leerzeichen wären dort nicht zu sehen)
  const namen = new Set(); document.querySelectorAll('.note, .sub, small, .ad-alert-message, p, b, div').forEach(e => { if (!vis(e)) return;
    for (const n of e.childNodes) if (n.nodeType === 3) for (const m of n.data.matchAll(/Dateiname: ([^\n]+)/g)) namen.add(m[1].trim()); });
  for (const n of namen) for (const f of dateinameFehler(n)) R('R-10.7', f);
  return out;
  // Muster der Dateinamen (Designrichtlinie 10) – auch für Prüfungen außerhalb der Seite (dateinameFehler unten, gleicher Text)
  function dateinameFehler(n) {
    const f = [], ende = n.replace(/\.(html|pdf|json)$/, '');
    if (/ {2}/.test(n)) f.push(`Dateiname ‚${n}‘ mit zwei Leerzeichen`);
    if (/\d{4}-\d\d-\d\d/.test(n)) f.push(`Dateiname ‚${n}‘ mit Datum JJJJ-MM-TT statt JJJJ.MM.TT`);
    if (/^Ω Backup /.test(n)) { if (!/^Ω Backup \S.* \d{4}\.\d\d\.\d\d \d\d\.\d\d\.json$/.test(n)) f.push(`Dateiname ‚${n}‘ nicht ‚Ω Backup <App> JJJJ.MM.TT hh.mm.json‘`); }
    else if (/^Abgleichbericht /.test(n)) { if (!/^Abgleichbericht \S.* \d{4}\.\d\d\.\d\d \d\d\.\d\d\.(html|pdf)$/.test(n)) f.push(`Dateiname ‚${n}‘ nicht ‚Abgleichbericht <App> JJJJ.MM.TT hh.mm.html‘`); }
    else if (!/^\S+ .+ \d{4}\.\d\d\.\d\d-\d{4}\.\d\d\.\d\d V\d{3}$/.test(ende)) f.push(`Dateiname ‚${n}‘ nicht ‚<App> <Titel> JJJJ.MM.TT-JJJJ.MM.TT V001‘`);
    return f;
  }
}
// APD-190/T-1 (seit 5.20.0, R-4.1): der graue Infotext unter einem Menüpunkt (.sub) steht mit Abstand unter der letzten Zeile seines Namens – auch bei zwei Zeilen
// (Reiselogbuch ‚PDF (mit iOS 27 zurzeit nicht möglich)‘: er lag 4 px darin) und bei jeder Textgröße. Läuft in der Seite nach jedem Schritt in measure;
// Gegenprobe: lauf.mjs --gegenprobe masse, Fall infotext.
export function menuSubtitles() {
  const out = [], rects = e => { const r = document.createRange(); r.selectNodeContents(e); return [...r.getClientRects()].filter(b => b.width && b.height); };
  document.querySelectorAll('.menu .mi + .sub').forEach(sub => {
    const mi = sub.previousElementSibling, label = [...mi.childNodes].filter(n => n.nodeType === 3 && n.data.trim()).flatMap(rects), text = rects(sub);
    if (!label.length || !text.length) return;
    const gap = Math.min(...text.map(b => b.top)) - Math.max(...label.map(b => b.bottom));
    if (gap < 4) out.push(`R-4.1 APD-190/T-1 Infotext ‚${sub.textContent.trim().slice(0, 40)}‘ steht ${gap.toFixed(1)} px unter ‚${mi.textContent.trim().slice(0, 40)}‘ (mindestens 4 px)`);
  });
  return out;
}
// APD-185/T-1 (seit 5.21.0, R-3.6): eine gefüllte Schaltfläche (Fläche in Akzent- oder Löschfarbe) behält beim Berühren ihre Farbe – die rote Kapsel ‚Löschen‘ beim
// Wischen und die Schaltfläche des Backup-Hinweises wurden weiß, das weiße Icon war nicht mehr zu sehen. Setzt .highlighted für einen Augenblick (ohne Übergang) und
// nimmt es im selben Bild zurück. Gegenprobe: lauf.mjs --gegenprobe masse, Fall farbe.
export function filledKeepColor() {
  const out = [], probe = document.createElement('i'); document.body.append(probe);
  const farbe = v => { probe.style.backgroundColor = `var(${v})`; return getComputedStyle(probe).backgroundColor; };
  const voll = [farbe('--accent-fill'), farbe('--danger-fill')]; probe.remove();
  document.querySelectorAll('button:not(:is(.side-row, .irow, .mi, .highlighted, .highlight-fade, :disabled))').forEach(e => {
    const vor = getComputedStyle(e).backgroundColor;
    if (!e.getClientRects().length || !voll.includes(vor)) return;
    const stil = e.getAttribute('style'); e.style.transition = 'none'; e.classList.add('highlighted');
    const nach = getComputedStyle(e).backgroundColor;
    e.classList.remove('highlighted'); void getComputedStyle(e).transform;
    if (stil === null) e.removeAttribute('style'); else e.setAttribute('style', stil);
    if (nach !== vor) out.push(`R-3.6 APD-185/T-1 gefüllte Schaltfläche ‚${(e.getAttribute('aria-label') || e.textContent).trim().slice(0, 30)}‘ verliert beim Berühren ihre Farbe (${nach} statt ${vor})`);
  });
  return out;
}
// R-10.7 außerhalb der Seite (z. B. geteilte Dateien in backup.mjs): dieselben Muster wie in texteMenues
export function dateinameFehler(n) {
  const f = [], ende = n.replace(/\.(html|pdf|json)$/, '');
  if (/ {2}/.test(n)) f.push(`Dateiname ‚${n}‘ mit zwei Leerzeichen`);
  if (/\d{4}-\d\d-\d\d/.test(n)) f.push(`Dateiname ‚${n}‘ mit Datum JJJJ-MM-TT statt JJJJ.MM.TT`);
  if (/^Ω Backup /.test(n)) { if (!/^Ω Backup \S.* \d{4}\.\d\d\.\d\d \d\d\.\d\d\.json$/.test(n)) f.push(`Dateiname ‚${n}‘ nicht ‚Ω Backup <App> JJJJ.MM.TT hh.mm.json‘`); }
  else if (/^Abgleichbericht /.test(n)) { if (!/^Abgleichbericht \S.* \d{4}\.\d\d\.\d\d \d\d\.\d\d\.(html|pdf)$/.test(n)) f.push(`Dateiname ‚${n}‘ nicht ‚Abgleichbericht <App> JJJJ.MM.TT hh.mm.html‘`); }
  else if (!/^\S+ .+ \d{4}\.\d\d\.\d\d-\d{4}\.\d\d\.\d\d V\d{3}$/.test(ende)) f.push(`Dateiname ‚${n}‘ nicht ‚<App> <Titel> JJJJ.MM.TT-JJJJ.MM.TT V001‘`);
  return f.map(x => 'R-10.7 ' + x);
}

// R-8.1 (seit 5.0.0, APD-154): Lage der Liste der Seitenleiste – scrollTop, Rollweg, oberster sichtbarer Eintrag (data-id) und sein Abstand zur
// Oberkante der Liste; sichtbar ist der Teil zwischen Listenkopf und Backup-Kachel (bzw. Offline-Zeile). Mit sel die Kachel: sichtbarer Teil (teil, px),
// ganz sichtbar (ganz; bei großer Schrift genügt ihr Anfang), Abstand ihrer Unterkante zum Ende des sichtbaren Teils (luecke); mit id: ob dieser
// Eintrag ganz sichtbar ist (vorSichtbar). Läuft in der Seite: p.evaluate(sideListState, [sel, id]); ohne Liste null.
export function sideListState([sel, id] = []) {
  const k = sel ? document.querySelector(sel) : null, l = k ? k.closest('#side .side-list') : document.querySelector('#side .side-list');
  if (!l || !l.clientHeight || !l.getClientRects().length) return null;
  const lr = l.getBoundingClientRect(), f = l.closest('#side')?.querySelector('.side-foot .bhint, .side-foot .ad-pathmonitor-line:not([hidden])')?.getBoundingClientRect();
  const unten = Math.min(lr.bottom, f && f.height ? f.top : lr.bottom);
  const rows = [...l.querySelectorAll('[data-id]')].filter(r => r.getClientRects().length);
  const oben = rows.find(r => r.getBoundingClientRect().bottom > lr.top + 1);
  const ganz = b => b.top >= lr.top - 1 && (b.bottom <= unten + 1 || (b.height > unten - lr.top - 12 && b.top < unten - 40));
  const kb = k?.getBoundingClientRect(), vor = id ? rows.find(r => r.dataset.id === id) : null;
  return { top: Math.round(l.scrollTop), max: Math.round(l.scrollHeight - l.clientHeight), n: rows.length, oben: oben?.dataset.id || null,
    ab: oben ? Math.round(oben.getBoundingClientRect().top - lr.top) : 0, listeOben: lr.top, unten, fussOben: f && f.height ? f.top : null, fussRechts: f && f.height ? f.right : null,
    kachel: kb && k.getClientRects().length ? { teil: Math.min(kb.bottom, unten) - Math.max(kb.top, lr.top), ganz: ganz(kb), luecke: Math.round(unten - kb.bottom), oben: Math.round(kb.top - lr.top) } : null,
    vorSichtbar: !!vor && ganz(vor.getBoundingClientRect()) };
}
// R-8.1 (APD-154/T-6 bis T-8, T-11): die Liste steht nach dem Drehen wie vor dem ersten Drehen – oben derselbe Eintrag im selben Abstand (±2 px);
// nur in der anderen Lage (nicht der Ausgangslage) und nur, wenn der Rollweg dort nicht reicht: Liste am Ende, der vorige oberste Eintrag sichtbar;
// mit offenem Menü an einer Kachel darf die Liste nur so weit rücken, dass die Kachel sichtbar ist (unten luecke 0 bis 8 px; ist sie höher als der
// sichtbare Teil – große Schrift –, ihr Anfang 0 bis 8 px unter dem Listenkopf)
export const sideStands = (vor0, nach, ausgang, { idOnly = false } = {}) => !vor0 || !nach || (nach.oben === vor0.oben && (idOnly || Math.abs(nach.ab - vor0.ab) <= 2))
  || (!ausgang && nach.top >= nach.max - 2 && nach.vorSichtbar)
  || (nach.kachel && nach.top > vor0.top && nach.kachel.ganz && ((nach.kachel.luecke >= 0 && nach.kachel.luecke <= 8) || (nach.kachel.oben >= 0 && nach.kachel.oben <= 8)));
// Gegenproben der Drehprüfung (APD-154/T-9, T-10): PRUEF_GEGENPROBE=drehen:beside (Menü bzw. Sprechblase steht unter der Kachel statt daneben) bzw.
// drehen:oben (30 px tiefer als die Kachel) – rotateCountercheck(p) vor dem Laden der Seite schleust den Fehler in die Prüfkopie von ui.js ein (die Stelle
// in placeAt, Zweig ‚beside‘); rotate muss mit ‚nicht neben der Kachel‘ bzw. ‚nicht oben bündig mit der Kachel‘ rot werden.
// Seit 5.10.0 (APD-142 Schritt 3): drehen:springt (APD-154/T-11) – die AD-Bean scrollanchor rollt nach dem Drehen ohne Neuaufbau (settle) zum gewählten
// Eintrag statt oben denselben Eintrag zu halten, wie bis Reiselogbuch 3.59.0; bis Reiselogbuch 3.66.0 stand die Stelle (sideRestore) in dessen
// index.html. topKeep der Seitenleiste (sideTopKeep) bzw. die Prüfung der App muss mit ‚steht in der Seitenleiste oben ein anderer Eintrag‘ rot werden.
export const ROTATE_COUNTERCHECKS = {
  beside: ['    top = Math.max(T, Math.min(r.top, bottom - el.offsetHeight));\n  } else {', "    top = r.bottom + 8; align = 'left';\n  } else {"],
  oben: ['    top = Math.max(T, Math.min(r.top, bottom - el.offsetHeight));\n  } else {', '    top = Math.max(T, Math.min(r.top, bottom - el.offsetHeight)) + 30;\n  } else {'],
  springt: ['    topHold(l);\n    followInView(l);\n', '    { const c = l.querySelector(current); if (c) reveal(l, c); }\n    followInView(l);\n'],
};
export async function rotateCountercheck(p) {
  const m = /^drehen:(beside|oben|springt)$/.exec(process.env.PRUEF_GEGENPROBE || ''), g = m && ROTATE_COUNTERCHECKS[m[1]];
  if (!g) return false;
  const [alt, neu] = g, { readFileSync } = await import('node:fs');
  await p.route(/\/(fassung\/\d+\.\d+\.\d+|v\d+)\/ui\.js(\?.*)?$/, r => {
    const text = readFileSync(decodeURIComponent(new URL(r.request().url()).pathname), 'utf8');
    if (text.split(alt).length !== 2) throw new Error(`Gegenprobe drehen:${m[1]}: Stelle in ui.js nicht gefunden`);
    return r.fulfill({ body: text.replace(alt, neu), contentType: 'text/javascript' });
  });
  return true;
}

// Messen der Grundregeln in der Seite (seit 5.7.0 eigene Funktion, APD-157; bis 5.6.0 im Aufruf von measure): mit frameCheck zuerst ‚läuft eine
// Animation?‘ – dann nur { running } zurück, gemessen wird nichts; sonst alle Messungen in diesem einen Aufruf (dasselbe Bild), dazu die Quelltexte
// der übrigen Messungen (MEASURE_SOURCES) in res.extra. Läuft in der Seite: p.evaluate(measurePage, [skipTargets, MEASURE_SOURCES, frameCheck]).
export function measurePage([skip, sources, frameCheck]) {
  if (frameCheck) {
    const name = e => e ? `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}${e.classList?.length ? '.' + [...e.classList].join('.') : ''}` : 'Seite';
    // running, pending oder beendet ohne fill und noch gelistet (WebKit unter Volllast: Maße noch vom letzten Bild – ANIMATION_ACTIVE in pruefe.mjs)
    const running = document.getAnimations().filter(a => a.playState === 'running' || a.pending || (a.playState === 'finished' && !/forwards|both/.test(a.effect?.getTiming?.().fill))).map(a => `${name(a.effect?.target)} (${a.playState})`);
    if (document.querySelector('.zu-geist')) running.push('Abbild .zu-geist');
    if (running.length) return { running: [...new Set(running)].slice(0, 4).join(', ') };
  }
  const vis = e => { const s = getComputedStyle(e), b = e.getBoundingClientRect();
    return b.width > 0 && b.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && b.bottom > 0 && b.top < innerHeight && b.right > 0 && b.left < innerWidth; };
  const onTop = e => { if (document.querySelector('.layer')) return !!e.closest('.menu, .pop');
    const d = document.querySelector('dialog[open]'); return d ? d.contains(e) : true; };
  const label = e => Array.from(((e.id ? '#' + e.id + ' ' : '') + (e.getAttribute('aria-label') || e.textContent || e.placeholder || '')).trim().replace(/\s+/g, ' ')).slice(0, 40).join('');
  const res = { target: [], font: [], contrast: [], quotes: [], menu: [], rules: [] };
  // Antippflächen: 44 pt Standard; Schaltflächen in Kapseln und Schalter wie bei Apple ab 28 pt.
  document.querySelectorAll('button, a[href], input:not([type=hidden]):not([type=file]), textarea, select, [role=menuitem]').forEach(e => {
    if (!vis(e) || !onTop(e)) return;
    // Bewusste Abweichungen der App (Selektoren), werden nicht gezählt
    if (skip.some(sel => e.matches(sel))) return;
    const b = e.getBoundingClientRect(), s = getComputedStyle(e);
    // Inline-Links: die Antippfläche schließt den (unsichtbaren) Innenabstand ein.
    let h = s.display === 'inline' ? b.height + parseFloat(s.paddingTop) + parseFloat(s.paddingBottom) : b.height, wd = b.width;
    // Seit 4.13.0: eine unsichtbare, absolut gesetzte Fläche (::after) gehört zur Antippfläche – so vergrößert iOS kurze Links.
    const af = getComputedStyle(e, '::after');
    if (af.content !== 'none' && af.position === 'absolute') { wd = Math.max(wd, parseFloat(af.width) || 0); h = Math.max(h, parseFloat(af.height) || 0); }
    // seit 4.28.1 (R-2.4): das Suchfeld der niedrigen Leiste (iPhone quer, 32 px) ist eine Kapsel
    // seit 4.50.0 (APD-85 Teil 4, Testfall-Liste arbeit/APD-85 Teil 4 Testfall-Liste.md V-1 bis V-4): ein Schalter ist, was [switch] oder
    // role="switch" hat (bzw. die Klasse switch/toggle) – nicht mehr die Größe 51 × 31: gleitet ein Fenster herein, maß ein Schalter knapp darunter
    const schalter = e.type === 'checkbox' && (e.hasAttribute('switch') || e.getAttribute('role') === 'switch' || /switch|toggle/.test(e.className + e.parentElement.className));
    const inCap = e.closest('.ad-segmentedcontrol, .grp, .ad-searchfield-navigator') || e.closest('html.phone .ad-navigationbar .ad-searchfield-box') && matchMedia('(orientation: landscape) and (max-height: 500px)').matches || schalter;
    const min = inCap ? 28 : 44;
    // seit 4.38.0 (APD-72): 0,05 px Spielraum – WebKit misst ein gleitendes Fenster (translate, Gerätefaktor 2) mit Rundungsfehlern
    // (44 × 43,99998 px); unter Volllast fiel die Messung in das Hereingleiten am iPad (ablauf-markierung-menues · webkit, ‚Tag öffnen‘)
    if (Math.min(wd, h) < min - 0.05) res.target.push(`${e.tagName.toLowerCase()} ‚${label(e)}‘ ${Math.round(wd)}×${Math.round(h)} px (mind. ${min})`);
  });
  // Schrift und Kontrast
  const rgb = c => (c.match(/[\d.]+/g) || [0, 0, 0, 0]).map(Number);
  const lum = ([r, g, b]) => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
  const bgOf = e => { for (let x = e; x; x = x.parentElement) { const c = rgb(getComputedStyle(x).backgroundColor); if ((c[3] ?? 1) > .5) return c; } return rgb(getComputedStyle(document.body).backgroundColor); };
  const root = getComputedStyle(document.documentElement);
  const accent = rgb(root.getPropertyValue('--accent').trim().replace(/^#(..)(..)(..)$/, (m, a, b, c) => `rgb(${parseInt(a, 16)},${parseInt(b, 16)},${parseInt(c, 16)})`));
  const same = (a, b) => a.slice(0, 3).every((v, i) => Math.abs(v - b[i]) < 3);
  const varRgb = v => rgb(v.trim().replace(/^#(..)(..)(..)$/, (m, a, b, c) => `rgb(${parseInt(a, 16)},${parseInt(b, 16)},${parseInt(c, 16)})`));
  // seit 5.25.0 (APD-80): dunkel gibt es die Ausnahme nur noch für weiße Schrift auf --accent-fill, blauer Text wird mitgeprüft; hell wie bisher
  const dunkel = document.documentElement.classList.contains('ad-appearance-dark'), fillVar = root.getPropertyValue('--accent-fill').trim(), accentFill = /^#/.test(fillVar) ? varRgb(fillVar) : accent;
  // APD-80/T-1: dunkel setzen sich Kachel und Kante von der Seite ab · APD-80/T-2: Menü, Sprechblase und Erklärung haben eine Fläche
  if (dunkel) {
    const L = v => lum(v) + .05, V = n => root.getPropertyValue(n), bgV = varRgb(V('--bg')), alpha = parseFloat((V('--shadow-line').match(/rgba\(255, ?255, ?255, ?([\d.]+)\)/) || [0, 0])[1]);
    const card = L(varRgb(V('--card'))) / L(bgV), edge = L(bgV.slice(0, 3).map(v => v + (255 - v) * alpha)) / L(bgV);
    if (card < 1.3) res.contrast.push(`APD-80/T-1 Kachel gegen Seite ${card.toFixed(2)} : 1 (mind. 1,3)`);
    if (edge < 2) res.contrast.push(`APD-80/T-1 Kante gegen Seite ${edge.toFixed(2)} : 1 (mind. 2)`);
    document.querySelectorAll('.menu, .pop, .ad-expansiontooltip').forEach(e => { const c = rgb(getComputedStyle(e).backgroundColor); if (vis(e) && !same(c, varRgb(V('--menu-bg')))) res.contrast.push(`APD-80/T-2 Fläche von .${e.classList[0]} ist ${c.slice(0, 3)} statt --menu-bg`); });
  }
  const warn = rgb(root.getPropertyValue('--warn').trim().replace(/^#(..)(..)(..)$/, (m, a, b, c) => `rgb(${parseInt(a, 16)},${parseInt(b, 16)},${parseInt(c, 16)})`));
  const seen = new Set(), mehr = matchMedia('(prefers-contrast: more)').matches;
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let t; (t = w.nextNode());) {
    const e = t.parentElement, txt = t.textContent.trim().replace(/\s+/g, ' ');
    if (!e || !txt || seen.has(e)) continue; seen.add(e);
    if (!vis(e) || !onTop(e) || e.closest('#printout, .rt, script, style, [disabled], .live-region')) continue;
    if (/[„“]/.test(txt)) res.quotes.push(`‚${txt.slice(0, 40)}‘`);
    if (/^\p{Extended_Pictographic}/u.test(txt)) continue;
    const s = getComputedStyle(e), fs = parseFloat(s.fontSize);
    if (fs < 11) res.font.push(`${fs} px ‚${txt.slice(0, 30)}‘`);
    const fg = rgb(s.color), bg = bgOf(e), a = fg[3] ?? 1;
    const mix = [0, 1, 2].map(i => fg[i] * a + bg[i] * (1 - a));
    const L1 = lum(mix), L2 = lum(bg), cr = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05);
    // R-1.9 (seit 4.35.0, APD-43 H3): mit ‚Kontrast erhöhen‘ jeder Text mindestens 4,5 : 1, ohne Ausnahmen
    const need = mehr ? 4.5 : fs >= 18 || parseInt(s.fontWeight) >= 700 ? 3 : 4.5;
    // Bewusste Abweichungen: Weiß auf Systemblau, Orange --warn – nicht im Suchtreffer (seit 5.24.0): auf Gelb und Hellorange ist Blau nicht lesbar
    // (dunkel 1,35 : 1), ein Treffer hat überall dieselbe Schrift. Gegenprobe masse:treffer
    if (!mehr && !e.closest('mark') && (same(bg, accentFill) || (!dunkel && same(mix, accent)) || same(mix, warn))) continue;
    if (cr < need) res.contrast.push(`${cr.toFixed(2)} : 1 (mind. ${need}) ${fs} px ‚${txt.slice(0, 30)}‘${e.closest('mark') ? ' im Suchtreffer' : ''}`);
  }
  // R-1.9 (seit 4.35.0, APD-43 H3): mit ‚Kontrast erhöhen‘ auch jedes Icon mindestens 4,5 : 1 zu seinem Hintergrund (gefüllte Flächen
  // aus ::before zählen mit – Schaltflächen in Kapseln)
  if (mehr) document.querySelectorAll('svg.ic').forEach(i => {
    if (!vis(i) || !onTop(i) || i.closest('#printout, .rt, [disabled], .ad-segmentedcontrol-arrow:not(.visible)')) return;
    const b = i.closest('button'), vor = b && getComputedStyle(b, '::before'), fl = vor && vor.content !== 'none' && rgb(vor.backgroundColor);
    const fg = rgb(getComputedStyle(i).color), bg = fl && (fl[3] ?? 1) > .5 ? fl : bgOf(i), a = fg[3] ?? 1;
    const mix = [0, 1, 2].map(k => fg[k] * a + bg[k] * (1 - a)), L1 = lum(mix), L2 = lum(bg), cr = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05);
    if (cr < 4.5) res.contrast.push(`${cr.toFixed(2)} : 1 (mind. 4.5, Icon) ‚${label(b || i.parentElement)}‘`);
  });
  // Menüs: Löschen (rot) steht am Ende
  document.querySelectorAll('.menu').forEach(m => {
    const items = [...m.querySelectorAll('.mi')]; const i = items.findIndex(x => x.classList.contains('red'));
    if (i >= 0 && i !== items.length - 1) res.menu.push(`‚${items[i].textContent.trim()}‘ steht nicht am Ende`);
    // Wie Apple: keine Linien zwischen einzelnen Punkten
    if ([...m.querySelectorAll('.mi, .sub')].some(x => parseFloat(getComputedStyle(x).borderBottomWidth) > 0)) res.menu.push('Linie zwischen einzelnen Menüpunkten');
  });
  // Regelkatalog (Designrichtlinie allgemein, Abschnitt 17): alle automatisch prüfbaren Regeln
  const R = (nr, t) => res.rules.push(`${nr} ${t}`);
  const cs = e => getComputedStyle(e);
  const phone = document.documentElement.classList.contains('phone');
  const hex = v => rgb(v.trim().replace(/^#(..)(..)(..)$/, (m, a, b, c) => `rgb(${parseInt(a, 16)},${parseInt(b, 16)},${parseInt(c, 16)})`));
  const openDlg = [...document.querySelectorAll('dialog')].some(d => d.open);
  // R-1.4 Nur der Vordergrund reagiert
  if (openDlg && !document.documentElement.classList.contains('locked')) R('R-1.4', 'Seite hinter dem Fenster nicht gesperrt');
  document.querySelectorAll('.layer').forEach(l => { if (cs(l).touchAction !== 'none') R('R-1.4', 'Ebene hinter Menü/Sprechblase fängt Wischen nicht ab'); });
  // R-3.4 Kein Fokus-Rahmen: Textfelder nie (seit 4.35.0, APD-43 K9 – auch nicht Safaris outline: auto), anderes nur bei Bedienung
  // mit der Tastatur (html.tastatur); ob ein Fenster ohne vorausgewählte Schaltfläche öffnet, prüft checkFokus
  { const a = document.activeElement, feld = a?.matches?.('input:not([type=checkbox]):not([type=radio]):not([type=range]), textarea, [contenteditable]');
    if (a && a !== document.body && cs(a).outlineStyle !== 'none' && parseFloat(cs(a).outlineWidth) > 0 && (feld || !document.documentElement.classList.contains('tastatur')))
      R('R-3.4', `${feld ? 'Textfeld' : 'Schaltfläche'} ‚${label(a)}‘ mit Fokus-Rahmen${feld ? '' : ' ohne Tastatur'} (${cs(a).outlineStyle} ${cs(a).outlineWidth})`); }
  // R-1.8 (seit 4.35.0, APD-43 V1–V4, V6, V11, V13, checkNamen): jedes Bedienelement hat einen Namen, Icons sind aria-hidden;
  // Fenster mit Titel und Zusatzzeile, Menüknopf ‚öffnet Menü‘ mit offen/zu, Häkchen = ausgewählt, Sprechblase als alertdialog
  { const text = id => (document.getElementById(id)?.textContent || '').trim();
    const name = e => (e.getAttribute('aria-label') || '').trim() || (e.getAttribute('aria-labelledby') || '').split(/\s+/).map(text).join(' ').trim()
      || (e.matches('input, textarea, select') ? [...(e.labels || [])].map(l => l.textContent.trim()).join(' ') || (e.type === 'search' ? e.placeholder : '')
        : [...e.childNodes].filter(n => n.nodeType === 3 || !n.closest?.('[aria-hidden="true"]')).map(n => n.textContent).join('').trim()) || (e.getAttribute('title') || '').trim();
    document.querySelectorAll('button, a[href], input:not([type=hidden]):not([type=file]), textarea, select, [role=menuitem], [role=menuitemcheckbox], [role=slider], [role=switch]').forEach(e => {
      if (!vis(e) || !onTop(e) || e.closest('#printout, .rt, .sheet-ghost')) return;
      if (!name(e)) R('R-1.8', `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : e.classList[0] ? '.' + e.classList[0] : ''} ohne Namen für VoiceOver`);
      e.querySelectorAll('svg').forEach(g => { if (g.getAttribute('aria-hidden') !== 'true' && !g.querySelector('title')) R('R-1.8', `Icon in ‚${label(e)}‘ nicht aria-hidden (VoiceOver liest es)`); });
    });
    document.querySelectorAll('dialog[open]').forEach(d => {
      if (d.classList.contains('sheet-ghost')) return;
      const n = (d.getAttribute('aria-labelledby') || '').split(/\s+/).map(text).join(' ').trim() || (d.getAttribute('aria-label') || '').trim();
      if (!n) R('R-1.8', `Fenster #${d.id} ohne Titel für VoiceOver (aria-labelledby)`);
      const sub = d.querySelector('.dlg-head .sub, .ad-alert-message');
      if (sub && !(d.getAttribute('aria-describedby') || '').split(/\s+/).includes(sub.id)) R('R-1.8', `Fenster #${d.id}: Zusatzzeile nicht als Beschreibung verknüpft (aria-describedby)`);
      if (!d.matches(':modal')) R('R-1.4', `Fenster #${d.id} nicht modal – die Seite dahinter ist für VoiceOver und Tastatur erreichbar`);
    });
    document.querySelectorAll('.menu').forEach(m => {
      if (m.getAttribute('role') !== 'menu') R('R-1.8', 'Menü ohne role="menu"');
      m.querySelectorAll('.mi').forEach(i => {
        const tick = i.querySelector('.tick');
        if (tick && (i.getAttribute('role') !== 'menuitemcheckbox' || (i.getAttribute('aria-checked') === 'true') !== !!tick.querySelector('svg'))) R('R-1.8', `Menüpunkt ‚${label(i)}‘: Häkchen und ‚ausgewählt‘ (aria-checked) stimmen nicht überein`);
        if (i.querySelector('.chev') && (i.getAttribute('aria-haspopup') !== 'menu' || !i.hasAttribute('aria-expanded'))) R('R-1.8', `Menüpunkt ‚${label(i)}‘ mit Untermenü ohne aria-haspopup/aria-expanded`);
      });
    });
    if (document.querySelector('.menu:not(.submenu)') && !document.querySelector('[aria-haspopup="menu"][aria-expanded="true"]:not(.mi)')) R('R-1.8', 'Schaltfläche des offenen Menüs ohne aria-haspopup="menu" und aria-expanded="true"');
    document.querySelectorAll('.pop').forEach(b => { if (b.getAttribute('role') !== 'alertdialog' || b.getAttribute('aria-modal') !== 'true' || !text(b.getAttribute('aria-labelledby') || '-')) R('R-1.8', 'Sprechblase nicht als alertdialog mit Text als Name (aria-labelledby, aria-modal)'); });
    // V11: ‚Automatisch gespeichert‘ wird nicht angesagt; V13: die Offline-Meldung ohne role="status" (sie sagt der Ansage-Bereich an)
    document.querySelectorAll('[aria-live], [role=status], [role=alert]').forEach(l => { if (/gespeichert um/i.test(l.textContent)) R('R-1.8', '‚Automatisch gespeichert‘ wird angesagt (aria-live) – es ist nur im Fensterkopf lesbar'); });
    if (document.querySelector('.ad-pathmonitor-toast[role]')) R('R-1.8', 'Offline-Meldung mit eigener Rolle – sie wird über den Ansage-Bereich angesagt');
    // R-1.4 (V7): bei offenem Menü bzw. offener Sprechblase ist alles daneben gesperrt (inert), nach dem Schließen wieder frei.
    // Seit 5.0.0 (APD-149/J-5, Durchlass): liegt die Schaltfläche des offenen Menüs in einer Kopfzeile [data-ad-toolbar], ist der Weg vom Elternteil
    // des Menüs bis zu ihr frei – auf diesem Weg ist jedes andere Kind gesperrt, die Kopfzeile selbst frei. Ohne [data-ad-toolbar] wie bisher.
    const oben = document.querySelector('.pop') || document.querySelector('.menu');
    if (oben) {
      const host = oben.parentElement, quelle = oben.matches('.menu') ? document.querySelector('[aria-haspopup="menu"][aria-expanded="true"]:not(.mi)') : null;
      const bar = quelle?.closest('[data-ad-toolbar]'), path = new Set();
      if (bar && host.contains(bar)) for (let e = bar; e && e !== host; e = e.parentElement) path.add(e);
      const kinder = [host, ...[...path].filter(e => e !== bar)].flatMap(e => [...e.children]).filter(c => !path.has(c));
      kinder.forEach(c => { if (!c.matches('.menu, .pop, .layer, .live-region, script, style') && !c.closest('[inert]') && c.getClientRects().length) R('R-1.4', `bei offenem ${oben.matches('.pop') ? 'Abfrage' : 'Menü'} ist ${c.id ? '#' + c.id : c.tagName.toLowerCase() + (c.classList[0] ? '.' + c.classList[0] : '')} nicht gesperrt (inert) – VoiceOver und Tastatur erreichen es`); });
      if (path.size && bar.closest('[inert]')) R('R-1.4', 'Durchlass: die Kopfzeile der Schaltfläche des offenen Menüs ist gesperrt (inert) – ihre anderen Schaltflächen wirken nicht beim ersten Tipp');
    }
    else document.querySelectorAll('[inert]').forEach(c => { if (!c.closest('.sheet-ghost')) R('R-1.4', `${c.id ? '#' + c.id : c.tagName.toLowerCase()} bleibt nach dem Schließen gesperrt (inert)`); });
  }
  // R-1.3 Doppeltippen vergrößert nie
  if ([...document.querySelectorAll('button, a[href], input, textarea, [role=button]')].some(e => vis(e) && !['manipulation', 'none'].includes(cs(e).touchAction))) R('R-1.3', 'Doppeltippen kann die Ansicht vergrößern');
  // R-2.1 Leisten bewegen sich nie
  // Seit 4.27.0 (APD-28): fest heißt position: fixed oder feste Zeile im festen Rahmen (#app fest, die Leiste nicht im Rollbereich).
  const scroller = e => { for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) if (/auto|scroll/.test(cs(x).overflowY)) return x; return null; };
  document.querySelectorAll('.ad-navigationbar').forEach(b => { if (vis(b) && cs(b).position !== 'fixed' && (scroller(b) || cs(b.parentElement).position !== 'fixed'))
    R('R-2.1', `Leiste .${b.classList[0]} ist ${cs(b).position} ${scroller(b) ? 'im Rollbereich' : 'ohne festen Rahmen'} statt fest – sie federt mit`); });
  if (cs(document.documentElement).overscrollBehaviorY !== 'none') R('R-2.1', 'Seite federt am Rand nach');
  // R-2.4 (seit 4.28.1, APD-36): iPhone quer niedrige Leisten wie iOS – Schaltflächen und Suchfeld in Kopfzeile und Fensterkopf 32 px hoch
  // (die Kopfzeile damit 32 statt 44 px); hoch die gewohnten 44 px
  if (phone) {
    const quer = matchMedia('(orientation: landscape) and (max-height: 500px)').matches;
    // seit 4.32.0 (R-4.6): Höhe ohne Verkleinerung – hinter dem Blatt weicht die Seite verkleinert zurück
    document.querySelectorAll('html.phone .ad-navigationbar .grp, html.phone .ad-navigationbar .ad-searchfield-navigator, html.phone .ad-navigationbar > span > .round, html.phone .ad-navigationbar .ad-searchfield-input, #dlg[open] .dlg-head .grp, #dlg[open] .dlg-head .round').forEach(e => {
      // seit 4.37.0 (R-1.10, L1): hoch wachsen die Leisten mit der Textgröße bis XXXL (44 × --fb, höchstens 60 px), quer nie (L2)
      const h = e.offsetHeight, soll = quer ? 32 : Math.round(44 * (parseFloat(cs(e).getPropertyValue('--fb')) || 1));
      if (vis(e) && Math.abs(h - soll) > 1) R('R-2.4', `iPhone ${quer ? 'quer' : 'hoch'}: ${label(e) || '.' + e.classList[0]} in der Leiste ${Math.round(h)} statt ${soll} px hoch`);
    });
    // seit 5.24.0 (APD-194/T-1): auch der ganze Fensterkopf bleibt quer 32 px hoch (mit Linie 33) – die Zusatzzeile steht neben dem Titel
    if (quer) document.querySelectorAll('#dlg[open] .dlg-head').forEach(e => { if (vis(e) && e.offsetHeight > 34) R('R-2.4', `APD-194/T-1 iPhone quer: Fensterkopf ${e.offsetHeight} statt 32 px hoch`); });
  }
  const side = document.getElementById('side');
  if (side && vis(side)) side.querySelectorAll('.side-head, .bhint').forEach(e => { if (scroller(e)) R('R-2.1', `.${e.classList[0]} liegt im Scrollbereich der Seitenleiste – federt mit`); });
  // R-5.1 Bezeichnung und Feld gehören zusammen
  // R-5.1 (seit 4.14.2, P-37/2): Schaltflächen im Schrittkopf bleiben als Gruppe zusammen; passt alles in eine Zeile, steht
  // es in der Zeile der Überschrift (gemessen mit der Textbreite der Überschrift und den Abständen des Kopfs).
  // Auch außerhalb des Ausschnitts (die Anordnung hängt nicht vom Scrollen ab) – nur angezeigt muss der Kopf sein.
  const shown = e => { const b = e.getBoundingClientRect(), s = getComputedStyle(e); return b.width > 0 && b.height > 0 && s.display !== 'none' && s.visibility !== 'hidden'; };
  document.querySelectorAll('.step-head').forEach(h => {
    const chips = [...h.querySelectorAll('.head-check')].filter(shown), lab = h.querySelector(':scope > label');
    if (!shown(h) || !chips.length || !lab) return;
    const rg = document.createRange(); rg.selectNodeContents(lab);
    const gap = parseFloat(cs(h).columnGap) || 0, hw = h.clientWidth - parseFloat(cs(h).paddingLeft) - parseFloat(cs(h).paddingRight);
    const cw = chips.reduce((a, c) => a + c.getBoundingClientRect().width, 0) + gap * (chips.length - 1);
    const tops = chips.map(c => Math.round(c.getBoundingClientRect().top)), lr = lab.getBoundingClientRect();
    const zusammen = Math.max(...tops) - Math.min(...tops) < 4, inZeile = tops.every(t => t < lr.bottom - 4);
    const name = (lab.textContent || '').replace(/^\d+/, '').trim().slice(0, 20);
    if (!document.documentElement.classList.contains('ts-um') && rg.getBoundingClientRect().width + gap + cw <= hw + 1 && !(zusammen && inZeile)) R('R-5.1', `Schrittkopf ‚${name}‘: Schaltflächen brechen um, obwohl alles in die Zeile der Überschrift passt`);
    else if (cw <= hw + 1 && !zusammen) R('R-5.1', `Schrittkopf ‚${name}‘: Schaltflächen nicht zusammen in einer Zeile`);
  });
  document.querySelectorAll('.dates .dl').forEach(d => { if (vis(d) && !d.parentElement.classList.contains('pair')) R('R-5.1', 'Bezeichnung nicht mit ihrem Feld verbunden'); });
  // R-6.1 Gelbe Markierung ohne blauen Rand
  const focus = hex(root.getPropertyValue('--focus'));
  document.querySelectorAll('tr, .box, .irow, .side-row').forEach(e => { if (vis(e) && same(rgb(cs(e).backgroundColor), focus) && /inset/.test(cs(e).boxShadow)) R('R-6.1', 'gelbe Markierung mit blauem Rand'); });
  // R-2.2 Titel steht in der Leiste (ohne großen Titel)
  document.querySelectorAll('html.phone .ad-navigationbar-title').forEach(t => { if (vis(t.parentElement) && !document.querySelector('.ltitle') && cs(t).opacity !== '1') R('R-2.2', 'Titel nicht in der Leiste'); });
  // R-9.1 (seit 4.34.0, APD-74): Backup-Kachel nur, solange heute kein Backup erstellt wurde und es Einträge gibt; der Fuß steht immer da
  if (side && vis(side)) {
    const bh = side.querySelector('.bhint'), two = n => String(n).padStart(2, '0'), d = new Date(), heute = `${two(d.getDate())}.${two(d.getMonth() + 1)}.${d.getFullYear()}`;
    if (bh && bh.textContent.includes(`Letztes Backup erstellt am ${heute}`)) R('R-9.1', 'Backup-Kachel steht, obwohl heute schon ein Backup erstellt wurde');
    if (bh && !side.querySelector('.side-row') && !side.querySelector('.ad-searchfield')) R('R-9.1', 'Backup-Kachel steht bei leerer Liste');
    if (!side.querySelector('.side-foot')) R('R-1.5', 'Fuß der Seitenleiste fehlt (Offline-Zeile nicht möglich)');
    if (AD.pathmonitor?.status === 'unsatisfied' && !vis(side.querySelector('.side-foot .ad-pathmonitor-line'))) R('R-1.5', 'offline, aber die Zeile ‚Offline – …‘ fehlt unten');
  }
  if (document.querySelector('.pnav-head') && document.querySelector('.irow') && !document.querySelector('.bnote')) R('R-9.1', 'Backup-Kachel fehlt in der Startliste');
  // R-4.5 ‚Fenster auf dem iPhone bildschirmbreit‘ (4.32.0 bis 4.71.1, das Blatt) entfällt seit 5.0.0 (APD-151): am iPhone steht das Fenster wie am
  // iPad in der Mitte – die Breite prüft R-4.8 (masseStile), Lage und Höhe checkSheet (R-4.6)
  // R-3.2 Nach oben / Ans Ende in einer senkrechten Kapsel
  document.querySelectorAll('.ad-scrollview-buttons').forEach(f => { if (vis(f) && parseFloat(cs(f).borderTopLeftRadius) < 10) R('R-3.2', 'Nach oben / Ans Ende nicht in einer Kapsel'); });
  // R-3.2 (seit 4.27.1, APD-33): die Kapsel überdeckt nie Kopf- oder Suchzeile (Leisten und feste Zeilen des Rahmens)
  document.querySelectorAll('.ad-scrollview-buttons').forEach(f => {
    const k = f.getBoundingClientRect();
    if (cs(f).display === 'none' || f.hidden || !k.height) return;
    new Set([...document.querySelectorAll('.ad-navigationbar, #app > :not(.rolle):not(.ad-scrollview-buttons)')]).forEach(l => {
      const b = l.getBoundingClientRect();
      if (cs(l).display !== 'none' && b.height && k.top < b.bottom - .5 && k.bottom > b.top + .5 && k.left < b.right - .5 && k.right > b.left + .5)
        R('R-3.2', `Kapsel Nach oben / Ans Ende überdeckt die Leiste ${l.id ? '#' + l.id : '.' + l.classList[0]} (APD-33)`);
    });
  });
  // R-3.1 (seit 4.25.1, APD-25) Rund ist ein Kreis: runde Schaltflächen und die Markierung (gedrückt, blau gefüllt) bei Icons und
  // Emojis in Kapseln haben gleiche Breite und Höhe; Text in Kapseln (.txt, Auswahl-Kapsel mit Text) bleibt eine Kapsel.
  document.querySelectorAll('button').forEach(e => {
    if (!vis(e)) return;
    const b = e.getBoundingClientRect();
    if (cs(e).borderRadius === '50%' && Math.abs(b.width - b.height) >= 0.5) R('R-3.1', `runde Schaltfläche ‚${label(e)}‘ ist kein Kreis (${Math.round(b.width)} × ${Math.round(b.height)} px)`);
    if (!e.closest('.grp, .ad-searchfield-navigator, .emoji-row .ad-segmentedcontrol') || e.classList.contains('txt')) return;
    const f = getComputedStyle(e, '::before');
    if (f.content === 'none' || f.position !== 'absolute') return;
    const w = /px$/.test(f.width) ? parseFloat(f.width) : b.width - parseFloat(f.left) - parseFloat(f.right);
    const h = /px$/.test(f.height) ? parseFloat(f.height) : b.height - parseFloat(f.top) - parseFloat(f.bottom);
    if (Math.abs(w - h) >= 0.5) R('R-3.1', `Markierung von ‚${label(e)}‘ ist kein Kreis (${Math.round(w)} × ${Math.round(h)} px, eiförmig)`);
  });
  // R-3.1/R-3.2 (P-115/5): eine Kapsel mit nur einer Icon-Schaltfläche ist oval (48 × 44) – eine einzelne Schaltfläche ist eine runde Schaltfläche (.round)
  document.querySelectorAll('.grp, .ad-searchfield-navigator').forEach(g => {
    if (!vis(g)) return;
    const knoepfe = [...g.querySelectorAll('button')].filter(vis);
    if (knoepfe.length === 1 && !knoepfe[0].classList.contains('txt')) {
      const b = g.getBoundingClientRect();
      R('R-3.1', `Kapsel mit nur einer Schaltfläche ‚${label(knoepfe[0])}‘ ist kein Kreis (${Math.round(b.width)} × ${Math.round(b.height)} px, oval) – einzeln als runde Schaltfläche`);
    }
  });
  // R-3.1 (P-117/1, P-117/F-1): eine Schaltfläche nur mit Icon, die für sich allein steht (nicht in einer Kapsel, einem Menü oder einer Zeile),
  // ist ein Kreis – gleiche Breite und Höhe, Radius mindestens die halbe Höhe (runde Schaltfläche .round). Vorher sah die Prüfung nur Schaltflächen mit
  // border-radius 50 % und übersah eine Icon-Schaltfläche in der Kapselform der Grundschaltfläche (Mehr-Schaltfläche der Katalogseite, 66 × 44).
  document.querySelectorAll('button').forEach(e => {
    if (!vis(e) || e.textContent.trim() || !e.querySelector('svg, .ic') || e.closest('.grp, .ad-searchfield-navigator, .ad-segmentedcontrol, .ad-scrollview-buttons, .menu, .irow, .side-row, .ad-swipeactions-actions')) return;   // Wischaktionen: Kapseln 66 × 44 (15.4)
    const b = e.getBoundingClientRect(), r = cs(e).borderTopLeftRadius;
    const rund = r.endsWith('%') ? parseFloat(r) >= 50 : parseFloat(r) >= Math.min(b.width, b.height) / 2 - .5;
    if (Math.abs(b.width - b.height) >= 0.5 || !rund) R('R-3.1', `Icon-Schaltfläche ‚${label(e)}‘ ist kein Kreis (${Math.round(b.width)} × ${Math.round(b.height)} px, Radius ${r}) – runde Schaltfläche (.round)`);
  });
  // R-1.15 (seit 4.68.1, P-120/F-1; schließt die Schaltflächen-Prüfung von R-3.6 ein, P-117/F-2): Text ist nur in Eingabefeldern und in der Vorschau
  // der Ausgabe (.rt) wählbar – jeder sichtbare Text sonst: user-select des Elements mit dem Text none (wie safariHalten, safari.mjs: Safari markiert
  // sonst samt Lupe), bei Schaltflächen auch -webkit-touch-callout none (Callout).
  const feld = 'input, textarea, [contenteditable="true"], [contenteditable=""], .rt, style, script, template, noscript';
  const wahlbar = new Set(), tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (tw.nextNode()) {
    const n = tw.currentNode, e = n.parentElement;
    if (!n.textContent.trim() || !e || e.closest(feld) || !vis(e)) continue;
    const r = e.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth || r.width < 2 || r.height < 2) continue;
    const c = cs(e); if (c.visibility === 'hidden' || +c.opacity === 0) continue;
    if ((c.webkitUserSelect || c.userSelect) !== 'none') wahlbar.add(e);
  }
  [...wahlbar].slice(0, 6).forEach(e => R('R-1.15', `Text ‚${e.textContent.trim().replace(/\s+/g, ' ').slice(0, 30)}‘ (${e.tagName.toLowerCase()}${typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/)[0] : ''}) ist wählbar – Safari markiert ihn beim langen Drücken und zeigt die Lupe`));
  document.querySelectorAll('button').forEach(e => {
    if (vis(e) && (cs(e).webkitTouchCallout ?? 'none') !== 'none') R('R-1.15', `langes Drücken auf ‚${label(e)}‘ würde in Safari das Callout zeigen`);
  });
  // R-1.3 Eingabefelder mindestens 16 px (sonst vergrößert iOS beim Antippen)
  document.querySelectorAll('input:not([type=checkbox]):not([type=hidden]):not([type=file]), textarea').forEach(e => { if (vis(e) && parseFloat(cs(e).fontSize) < 16) R('R-1.3', `Eingabefeld ${e.id ? '#' + e.id : ''} unter 16 px – iOS vergrößert beim Antippen`); });
  // R-2.2 Anzahl unter dem Titel der Liste
  document.querySelectorAll('.side-head, .pnav-head').forEach(h => { if (vis(h) && !h.querySelector('small')) R('R-2.2', 'Anzahl unter dem Titel fehlt'); });
  // R-3.2 Schaltflächen und Suchfelder schweben (außer innerhalb von Kapseln, Menüs, Listen und als Link; seit 4.50.0 die getönte Schaltfläche des leeren
  // Zustands – wie Apple ohne Schatten, 15.23)
  // Seit 5.21.0 (APD-184/T-1): Ausgewähltes liegt flach – kein Schatten nach außen, solange es ausgewählt bzw. sein Menü, seine Abfrage oder sein Fenster offen ist
  // (die 0,5-px-Haarlinie nach innen zählt nicht); alles andere schwebt weiter. Gegenprobe: lauf.mjs --gegenprobe masse, Fall flach.
  const gewaehlt = 'button.on, button[aria-pressed="true"]:not(.mic), .check.chip:has(input:checked), .side-row.current, .irow.current';
  const aussen = e => cs(e).boxShadow.replace(/\([^)]*\)/g, '').split(',').some(s => s.trim() !== 'none' && !/inset/.test(s));
  document.querySelectorAll(gewaehlt).forEach(e => { if (vis(e) && !e.matches('.highlighted, .highlight-fade') && aussen(e)) R('R-3.2', `APD-184/T-1 Ausgewähltes liegt nicht flach (wirft Schatten): ‚${label(e)}‘`); });
  // APD-186/T-2 (seit 5.21.0, R-3.2): Licht gerade von oben – nach oben reicht höchstens die feine Linie (0,5 px), nach links und rechts gleich weit (Ausnahme: die Kante der Seite beim
  // Seitenwechsel). APD-186/T-3: der Kasten der Wischaktionen schneidet Schatten und gedrückte Kapsel nicht ab. Gegenprobe: lauf.mjs --gegenprobe masse, Fall schattenoben.
  document.querySelectorAll('button, input, textarea, .grp, .menu, .pop, dialog[open], #side, .side-row, .irow, .ilist, .box, .table-wrap, .bhint, .bnote, .check.chip, .ad-segmentedcontrol, .ad-searchfield-navigator, .ad-scrollview-buttons, .ad-pathmonitor-toast, .ad-expansiontooltip, .ad-largecontentviewer, .lift-layer').forEach(e => {
    const b = cs(e).boxShadow; if (b === 'none' || !e.getClientRects().length) return;
    for (const s of b.replace(/\([^)]*\)/g, '').split(',')) { if (/inset/.test(s)) continue;
      const [x = 0, y = 0, weich = 0, weit = 0] = (s.match(/-?[\d.]+px/g) || []).map(parseFloat);
      if (weich + weit - y > 1 || x) { R('R-3.2', `APD-186/T-2 Schatten nicht gerade von oben (${s.trim()}): ‚${label(e) || e.className || e.id}‘`); break; } }
  });
  document.querySelectorAll('.ad-swipeactions-actions').forEach(e => { if (cs(e).overflow !== 'visible' || !/^inset\(-(5[4-9]|[6-9]\d)px\)$/.test(cs(e).clipPath)) R('R-7.8', `APD-186/T-3 Wischaktionen schneiden Schatten bzw. gedrückte Kapsel ab (${cs(e).overflow}, ${cs(e).clipPath})`); });
  document.querySelectorAll('button, .ad-searchfield-input').forEach(e => {
    if (e.matches(gewaehlt)) return;
    if (!vis(e) || !onTop(e) || e.closest('.grp, .ad-searchfield-navigator, .ad-segmentedcontrol, .menu, .pop .btns, #side .side-row, .irow, .ad-scrollview-buttons, .ad-searchfield-status, .chips') || e.matches('.link, .mi, .side-row, .irow, .ad-searchfield-clear, .ad-field-clear, .fazit-box, [data-day], .leer-knopf')) return;
    if (cs(e).boxShadow === 'none') R('R-3.2', `Schaltfläche ohne Schatten (schwebt nicht): ‚${label(e)}‘`);
  });
  // R-10.1 Keine englischen Systemtexte
  const ui = [...document.querySelectorAll('button, .pop, dialog[open] .dlg-head, .menu')].filter(vis).map(e => e.textContent).join(' ');
  const en = ui.match(/\b(OK|Close|Cancel|Done|Delete|Share)\b/);
  if (en) R('R-10.1', `englischer Text ‚${en[1]}‘`);
  // R-6.1 Tabellen: Trennlinien zwischen allen Spalten (App-Tabellen)
  // (seit 4.68.0 ohne Tabellen der Ausgabe – .rt, z. B. die Vorschau-Seite eines gesperrten Reiselogbuchs; für sie gilt R-6.2 unten)
  document.querySelectorAll('#app table td + td').forEach(td => { if (vis(td) && !td.closest('.rt') && parseFloat(cs(td).borderLeftWidth) === 0) R('R-6.1', 'Tabelle ohne Trennlinie zwischen Spalten'); });
  // R-5.1 Datumsfelder so breit wie das Datum
  document.querySelectorAll('input[type=date]').forEach(e => { if (vis(e) && e.getBoundingClientRect().width > 220 * (parseFloat(cs(document.documentElement).getPropertyValue('--f-body')) || 1)) R('R-5.1', `Datumsfeld zu breit (${Math.round(e.getBoundingClientRect().width)} px)`); });
  // R-5.1 Betragsfelder rechtsbündig
  document.querySelectorAll('input[inputmode=decimal]').forEach(e => { if (vis(e) && !['right', 'end'].includes(cs(e).textAlign)) R('R-5.1', 'Betragsfeld nicht rechtsbündig'); });
  // R-6.3 Hängender Einzug
  document.querySelectorAll('#app .ln').forEach(e => { if (vis(e) && cs(e).display !== 'flex') R('R-6.3', 'Zeile ohne hängenden Einzug'); });
  // R-6.1 Kasten mit Feldern: Linien waagrecht und senkrecht
  document.querySelectorAll('.box .kv').forEach(kv => {
    if (!vis(kv)) return;
    if (kv.previousElementSibling?.classList.contains('kv') && parseFloat(cs(kv).borderTopWidth) === 0) R('R-6.1', 'keine waagrechte Linie zwischen den Feldern');
    const k = kv.querySelector('.k'); if (k && !document.documentElement.classList.contains('ts-um') && parseFloat(cs(k).borderRightWidth) === 0) R('R-6.1', 'keine senkrechte Linie zwischen Bezeichnung und Inhalt');
  });
  // R-7.1 Zentrale Liste als Kacheln, höchstens ein Eintrag blau
  document.querySelectorAll('#side .side-row, .ilist.tiles .irow').forEach(e => { if (vis(e) && parseFloat(cs(e).borderTopLeftRadius) < 12) R('R-7.1', 'Eintrag der Liste ist keine Kachel'); });
  [document.getElementById('side'), document.querySelector('.ilist.tiles')].forEach(l => { if (l && l.querySelectorAll('.current').length > 1) R('R-7.1', 'mehr als ein Eintrag blau'); });
  // R-7.6 (seit 4.46.0, APD-100) Abschnittsköpfe in der Liste: hat die Liste Köpfe, steht einer auch über der ersten Gruppe; jeder Kopf
  // hat Einträge unter sich (bei der Suche nur Gruppen mit Treffern), Schrift wie die Überschrift des Kopfs, rollt mit, ist eine
  // Überschrift und nicht antippbar
  document.querySelectorAll('#side .side-list').forEach(l => {
    const ks = [...l.querySelectorAll(':scope > .side-sec')]; if (!ks.length) return;
    if (!l.firstElementChild?.matches('.side-sec')) R('R-7.6', 'über der ersten Gruppe der Liste fehlt der Kopf');
    const h = l.closest('#side')?.querySelector('.side-head h2'), f = e => { const c = cs(e); return [c.fontSize, c.fontWeight, c.color, c.fontFamily].join(' | '); };
    ks.forEach(k => {
      const n = `‚${k.textContent.trim().slice(0, 20)}‘`;
      if (!k.nextElementSibling || k.nextElementSibling.matches('.side-sec')) R('R-7.6', `Kopf ${n} ohne Einträge darunter`);
      if (!vis(k)) return;
      if (h && f(k) !== f(h)) R('R-7.6', `Kopf ${n} nicht wie die Überschrift des Kopfs (${f(k)} statt ${f(h)})`);
      if (/sticky|fixed/.test(cs(k).position)) R('R-7.6', `Kopf ${n} haftet (rollt nicht mit)`);
      if (!/^H[1-6]$/.test(k.tagName) && k.getAttribute('role') !== 'heading') R('R-7.6', `Kopf ${n} ist keine Überschrift`);
      if (k.closest('button, a[href], [data-id]') || k.matches('[onclick], [tabindex]')) R('R-7.6', `Kopf ${n} ist antippbar`);
    });
  });
  // R-7.7 (seit 4.50.0, APD-30, Designrichtlinie 15.23; Testfall-Liste arbeit/APD-30 Testfall-Liste.md): leerer Zustand – Symbol für VoiceOver
  // verborgen, Titel als Überschrift, höchstens eine Schaltfläche, mittig in seinem Bereich; bei der Suche ‚Keine Treffer für ‚…‘‘ mit dem Begriff; in der
  // Seitenleiste neben dem Inhalt (iPad-Aufbau) nur Symbol und Titel (außer der Suche); kein Hinweis der alten Art mehr (.emptymain, .side-empty, .empty-note)
  document.querySelectorAll('.leer').forEach(l => {
    if (!vis(l)) return;
    const h = l.querySelector(':scope > h1, :scope > h2, :scope > h3, :scope > h4'), n = `‚${(h?.textContent || l.textContent).trim().slice(0, 30)}‘`;
    const sym = l.querySelector(':scope > svg');
    if (!sym || sym.getAttribute('aria-hidden') !== 'true') R('R-7.7', `leerer Zustand ${n}: Symbol fehlt oder ist für VoiceOver nicht verborgen`);
    if (!h) R('R-7.7', `leerer Zustand ${n}: der Titel ist keine Überschrift`);
    if (l.querySelectorAll(':scope > button').length > 1) R('R-7.7', `leerer Zustand ${n}: mehr als eine Schaltfläche`);
    if (l.matches('.suche') && !/^Keine Treffer für ‚.+‘$/s.test(h?.textContent.trim() || '')) R('R-7.7', `leerer Zustand ${n}: bei der Suche ‚Keine Treffer für ‚Begriff‘‘`);
    const lb = l.getBoundingClientRect(), pe = l.parentElement, pb = pe.getBoundingClientRect(), pc = cs(pe);
    const mitte = (pb.left + parseFloat(pc.paddingLeft) + pb.right - parseFloat(pc.paddingRight)) / 2;
    const sb = sym?.getBoundingClientRect();
    if (Math.abs(lb.left + lb.width / 2 - mitte) > 4 || (sb && Math.abs(sb.left + sb.width / 2 - mitte) > 4) || cs(l).textAlign !== 'center')
      R('R-7.7', `leerer Zustand ${n} steht nicht mittig in seinem Bereich`);
    // seit 4.50.1 (APD-111, Usertest P-92/4 und P-92/5): Symbol (36 pt) und Titel (17 pt halbfett) überall gleich groß – im Inhalt, in der
    // Startliste und in der Seitenleiste; beide wachsen mit der Textgröße (--f-headline, --t-headline)
    const rs = cs(document.documentElement), fH = parseFloat(rs.getPropertyValue('--f-headline')) || 1, tH = parseFloat(rs.getPropertyValue('--t-headline')) || 17;
    const sw = sym ? parseFloat(cs(sym).width) : 0;   // berechnete Breite: das Blatt am iPhone verkleinert die Seite dahinter (R-4.6)
    if (sym && Math.abs(sw - 36 * fH) > 1) R('R-7.7', `leerer Zustand ${n}: Symbol ${Math.round(sw)} px statt ${Math.round(36 * fH)} (36 pt, überall gleich groß)`);
    if (h && (Math.abs(parseFloat(cs(h).fontSize) - tH) > 0.5 || +cs(h).fontWeight !== 600)) R('R-7.7', `leerer Zustand ${n}: Titel ${cs(h).fontSize} ${cs(h).fontWeight} statt ${tH}px 600 (17 pt halbfett, überall gleich groß)`);
    if (l.closest('#side') && !document.documentElement.classList.contains('phone') && !l.matches('.suche') && l.querySelector(':scope > p, :scope > button'))
      R('R-7.7', `leerer Zustand ${n} in der Seitenleiste neben dem Inhalt: nur Symbol und Titel (Satz und Schaltfläche stehen rechts)`);
  });
  document.querySelectorAll('.emptymain, .side-empty, .empty-note').forEach(e => { if (vis(e)) R('R-7.7', `leerer Bereich mit grauem Hinweis ‚${e.textContent.trim().slice(0, 30)}‘ statt des leeren Zustands (15.23)`); });
  // R-1.1 Aktionen und Suche oben – unten nur feste Hinweise
  document.querySelectorAll('.bbar').forEach(b => { if (!vis(b)) return; if ([...b.querySelectorAll('button')].some(x => !x.closest('.bnote')) || b.querySelector('.searchbox, .ad-searchfield')) R('R-1.1', 'Aktion oder Suche in der unteren Leiste statt oben in der Kapsel'); });
  // R-1.2 Darstellung folgt dem Gerät (seit 5.13.0 die Klasse der AD-Bean appearance an <html>, bis 5.12.1 data-theme)
  try { if (typeof db !== 'undefined' && db.settings?.appearance === 'auto') { const want = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; if (['light', 'dark'].find(x => document.documentElement.classList.contains('ad-appearance-' + x)) !== want) R('R-1.2', 'Darstellung folgt nicht dem Gerät'); } } catch (e) {}
  // R-1.2 (seit 4.43.0, APD-92): ‚Darstellung‘ nur im Mehr-Menü der Seitenleiste (iPhone: Startliste), nie im Menü eines Eintrags
  document.querySelectorAll('.menu:not(.submenu)').forEach(m => { if (!vis(m) || ![...m.querySelectorAll('.mi')].some(b => /^Darstellung/.test(b.textContent.trim()))) return;
    const a = document.querySelector('button[aria-haspopup="menu"][aria-expanded="true"]');
    if (!a?.closest('#side')) R('R-1.2', `‚Darstellung‘ im Menü ${a ? `‚${a.getAttribute('aria-label') || a.id}‘ ` : ''}außerhalb der Seitenleiste – gehört ins Mehr-Menü der Seitenleiste`); });
  // R-10.1 Teilen nur als Icon
  document.querySelectorAll('button').forEach(b => { if (vis(b) && b.querySelector('svg') && /teilen|share/i.test(b.getAttribute('aria-label') || '') && b.textContent.trim()) R('R-10.1', 'Teilen mit Text'); });
  // R-1.1 Gleiche Funktion = gleicher Baustein: die Kacheln laufen unter der Backup-Kachel durch (iPad wie iPhone)
  document.querySelectorAll('.side-foot').forEach(f => { const l = f.parentElement.querySelector('.side-list');
    if (vis(f) && l && l.getBoundingClientRect().bottom < f.getBoundingClientRect().bottom - 2) R('R-1.1', 'Liste endet über der Backup-Kachel (starre Begrenzung statt durchlaufen)'); });
  // R-4.3 Abfrage mit mehreren Wegen: empfohlene Aktion blau zuerst, zerstörende rot, Abbrechen zuletzt
  document.querySelectorAll('.pop .btns').forEach(g => { const bs = [...g.querySelectorAll('button')]; if (bs.length < 3 || !vis(g)) return;
    if (!bs[0].classList.contains('primary')) R('R-4.3', 'empfohlene Aktion nicht blau gefüllt an erster Stelle');
    if (!/Abbrechen|Weiter bearbeiten/.test(bs[bs.length - 1].textContent)) R('R-4.3', '‚Abbrechen‘ nicht zuletzt');
    bs.slice(1, -1).forEach(b => { if (/Ersetzen|löschen|Löschen/.test(b.textContent) && !b.classList.contains('danger-text')) R('R-4.3', `zerstörende Aktion ‚${b.textContent}‘ nicht in roter Schrift`); }); });
  // R-4.5 Menü, Sprechblase und Fenster passen ganz auf den Bildschirm (sonst wären Schaltflächen unerreichbar)
  document.querySelectorAll('.pop, .menu, dialog[open]').forEach(e => { const b = e.getBoundingClientRect(); if (!b.width || !b.height) return;
    if (b.top < -1 || b.left < -1 || b.bottom > innerHeight + 1 || b.right > innerWidth + 1) R('R-4.5', `${e.classList[0] || e.tagName.toLowerCase()} ragt über den Bildschirm hinaus (${Math.round(b.top)}–${Math.round(b.bottom)} von ${innerHeight} px)`); });
  // R-3.3 (seit 4.12.0): blau gefüllt nur die Hauptaktion – höchstens eine je Fenster bzw. Sprechblase.
  document.querySelectorAll('dialog[open], .pop').forEach(d => { const n = [...d.querySelectorAll('button.primary')].filter(vis).length;
    if (n > 1) R('R-3.3', `${n} blau gefüllte Schaltflächen in einem ${d.tagName === 'DIALOG' ? 'Fenster' : 'Abfrage'} – höchstens eine Hauptaktion`); });
  // R-5.4 (seit 4.12.0): Auswahl-Kapsel – wischbar mit Verlauf am Rand; die Markierung ändert die Breite nicht.
  // Seit 4.33.0 (APD-75 K1–K5, K8, K15): im freien Rand ein kleiner Pfeil (chevron, 14 px, --muted, 9 px vom Rand, nur Anzeige,
  // aria-hidden) genau dann, wenn es auf seiner Seite weitergeht – passt alles, weder Verlauf noch Pfeil.
  // Seit 4.40.0 (APD-86, Testfall-Liste arbeit/APD-86 Testfall-Liste.md W10, W11): ebenso die Wischzeile (eine Zeile Text), und
  // jeder andere sichtbare Bereich bis etwa zwei Zeilen Höhe, der seitlich überläuft und wischt, ist ein Fehler – er zeigt nicht, wo es
  // weitergeht. Flächen (Vorschau, Tabellen) sind höher und bleiben frei; sie zeigen ihren Rand selbst.
  // Seit 5.13.0 (APD-135 Schritt 4): AD-Bean segmentedcontrol – Kapsel .ad-segmentedcontrol, Wischzeile .ad-segmentedcontrol-row (bis 5.12.1 .cap bzw. .weiter)
  const wisch = [...document.querySelectorAll(':is(.ad-segmentedcontrol, .ad-segmentedcontrol-row) > .ad-segmentedcontrol-scroll')];
  document.querySelectorAll('body *').forEach(e => { if (wisch.includes(e) || !/auto|scroll/.test(cs(e).overflowX) || e.scrollWidth <= e.clientWidth + 2) return;
    if (!vis(e) || !onTop(e) || e.clientHeight > 2.5 * (parseFloat(cs(e).lineHeight) || 1.3 * parseFloat(cs(e).fontSize)) || e.matches('input, textarea, select')) return;
    R('R-5.4', `seitlich wischbar ohne Verlauf und Pfeil am Rand (${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}${e.classList[0] ? '.' + e.classList[0] : ''}: ‚${label(e)}‘) – Wischzeile bzw. Auswahl-Kapsel (AD-Bean segmentedcontrol) verwenden`); });
  wisch.forEach(s => { if (!vis(s) || !onTop(s)) return;
    const name = s.parentElement.matches('.ad-segmentedcontrol') ? 'Auswahl-Kapsel' : 'Wischzeile';
    const more = s.scrollLeft + s.clientWidth < s.scrollWidth - 2, mask = (cs(s).maskImage || cs(s).webkitMaskImage || 'none');
    if (more && mask === 'none') R('R-5.4', `${name} geht rechts weiter, aber ohne Verlauf am Rand`);
    const cap = s.parentElement, kr = cap.getBoundingClientRect(), weiter = { l: s.scrollLeft > 2, r: more };
    if (!weiter.l && !weiter.r && mask !== 'none') R('R-5.4', `${name} passt ganz, hat aber einen Verlauf am Rand`);
    for (const seite of ['l', 'r']) { const f = cap.querySelector(`:scope > .ad-segmentedcontrol-arrow.${seite === 'l' ? 'leading' : 'trailing'}`), wo = seite === 'l' ? 'links' : 'rechts';
      if (!f) { R('R-5.4', `${name} ohne Pfeil ${wo}`); continue; }
      if (f.classList.contains('visible') !== weiter[seite]) R('R-5.4', `Pfeil ${wo} ${weiter[seite] ? 'fehlt, obwohl es weitergeht' : 'steht, obwohl dort das Ende erreicht ist'}`);
      const fr = f.getBoundingClientRect(), rand = seite === 'l' ? fr.left - kr.left : kr.right - fr.right;
      if (Math.abs(fr.width - 14) > 0.5 || Math.abs(rand - 9) > 1 || Math.abs((fr.top + fr.bottom) / 2 - (kr.top + kr.bottom) / 2) > 1) R('R-5.4', `Pfeil ${wo} nicht 14 px groß, 9 px vom Rand, mittig (${Math.round(fr.width)} px, Rand ${Math.round(rand)} px)`);
      if (cs(f).pointerEvents !== 'none' || f.getAttribute('aria-hidden') !== 'true') R('R-5.4', `Pfeil ${wo} ist nicht nur Anzeige (pointer-events ${cs(f).pointerEvents}, aria-hidden ${f.getAttribute('aria-hidden')})`);
      const muted = (() => { const x = document.createElement('i'); x.style.color = 'var(--muted)'; cap.append(x); const c = cs(x).color; x.remove(); return c; })();
      if (cs(f).color !== muted) R('R-5.4', `Pfeil ${wo} nicht in --muted (${cs(f).color} statt ${muted})`); }
    s.querySelectorAll('button[aria-pressed]').forEach(b => { const was = b.getAttribute('aria-pressed'), w0 = b.getBoundingClientRect().width;
      b.setAttribute('aria-pressed', was === 'true' ? 'false' : 'true'); const w1 = b.getBoundingClientRect().width; b.setAttribute('aria-pressed', was);
      if (Math.abs(w1 - w0) > 0.5) R('R-5.4', `Auswahl ‚${label(b)}‘ ändert beim Wählen ihre Breite (${Math.round(w0)} → ${Math.round(w1)} px)`); }); });
  // R-6.1 (seit 4.12.0): Zebra je Tabellenzeile auch in den Tabellen der App – eine Tabellenzeile sind alle Zeilen unter einer
  // zusammengefassten bzw. leeren ersten Zelle; sie ist einheitlich gefärbt, weiß und grau wechseln sich ab. Gelb markierte
  // Zeilen (--focus) zählen nicht.
  document.querySelectorAll('#app table').forEach(t => { if (!vis(t) || t.closest('.rt')) return;   // Ausgabe (.rt): R-6.2
    const bgc = c => { const own = cs(c).backgroundColor; return own !== 'rgba(0, 0, 0, 0)' ? own : cs(c.parentElement).backgroundColor; };
    const units = []; let cover = 0;
    for (const r of t.querySelectorAll('tbody tr')) { if (!r.getClientRects().length) continue;
      if (cover > 0) { cover--; units[units.length - 1].push(r); continue; }
      if (units.length && !r.cells[0]?.textContent.trim()) { units[units.length - 1].push(r); continue; }
      units.push([r]); cover = (+r.cells[0]?.getAttribute('rowspan') || 1) - 1; }
    const col = units.map(u => [...new Set(u.flatMap(r => [...r.cells].map(bgc)).filter(c => !same(rgb(c), focus)))]);
    col.forEach((c, k) => { if (c.length > 1) R('R-6.1', `Tabellenzeile ${k + 1} nicht einheitlich gefärbt – Zebra gilt für die ganze Tabellenzeile`);
      else if (k && c.length === 1 && col[k - 1].length === 1 && c[0] === col[k - 1][0]) R('R-6.1', `Tabellenzeilen ${k} und ${k + 1} gleich gefärbt – weiß und grau wechseln sich ab`); }); });
  // R-6.2 (seit 4.11.3): Tabellen in Ausgaben, Vorschauen und Berichten = Mustertabelle der Ausgabe (outputCss in ui.js).
  // Verglichen wird Eigenschaft für Eigenschaft mit einer unsichtbar aufgebauten Mustertabelle: Schrift, Kopf (Farbe,
  // Schriftstärke, Rand), Linien (überall gleich stark), Innenabstände, jede zweite Zeile grau.
  const grids = [...document.querySelectorAll('.rt table.grid, .sync-report table.grid')].filter(vis);
  if (grids.length && typeof AD.outputCss === 'function') {
    const ref = document.createElement('div'); ref.className = 'r52ref'; ref.style.cssText = 'position:absolute;left:-9999px;top:0;width:600px';
    ref.innerHTML = `<style>${AD.outputCss('.r52ref')}</style><table class="grid"><thead><tr><th>K</th><th>K</th></tr></thead><tbody><tr><td>a</td><td>b</td></tr><tr><td>c</td><td>d</td></tr></tbody></table>`;
    document.body.append(ref);
    const pick = (e, ks) => e ? ks.map(k => cs(e)[k]).join(' | ') : '–';
    // seit 4.57.0 (RLB-120/B-7): auch der Verlauf des Kopfs (background-image); die Mustertabelle selbst hat ihn von oben Weiß nach unten #d9d9d9
    const head = ['backgroundColor', 'backgroundImage', 'fontWeight', 'borderTopColor', 'borderTopWidth', 'paddingTop', 'paddingLeft', 'fontSize', 'fontFamily'];
    const kopfBild = cs(ref.querySelector('thead th')).backgroundImage;
    if (!/^linear-gradient\((to bottom, )?rgb\(255, 255, 255\) 0%, rgb\(255, 255, 255\) 25%, .*rgb\(217, 217, 217\) 100%\)$/.test(kopfBild)) R('R-6.2', `Mustertabelle: Kopf ohne Kopfverlauf von oben Weiß nach unten #d9d9d9 (${kopfBild.slice(0, 60)}) – RLB-120/B-7`);
    const cell = ['borderTopWidth', 'borderTopColor', 'paddingTop', 'paddingLeft', 'fontSize', 'fontFamily', 'verticalAlign'];
    const want = { head: pick(ref.querySelector('thead th'), head), cell: pick(ref.querySelector('tbody tr:first-child td'), cell),
      odd: cs(ref.querySelector('tbody tr:nth-child(1)')).backgroundColor, even: cs(ref.querySelector('tbody tr:nth-child(2)')).backgroundColor };
    ref.remove();
    grids.forEach(t => {
      const name = t.closest('.sync-report') ? 'Bericht' : 'Ausgabe';
      if (pick(t.querySelector('thead th'), head) !== want.head) R('R-6.2', `${name}: Tabellenkopf anders als die Mustertabelle (${pick(t.querySelector('thead th'), head)})`);
      const td = [...t.querySelectorAll('tbody td')].find(c => !c.closest('tr').querySelector('th'));
      if (td && pick(td, cell) !== want.cell) R('R-6.2', `${name}: Zellen anders als die Mustertabelle (${pick(td, cell)})`);
      const widths = new Set();
      t.querySelectorAll('th, td').forEach(c => { const x = cs(c); for (const side of ['Top', 'Right', 'Bottom', 'Left']) { const w = parseFloat(x[`border${side}Width`]); if (w) widths.add(w); } });
      t.querySelectorAll('tbody').forEach(b => { const w = parseFloat(cs(b).borderTopWidth); if (w) widths.add(w); });
      if (widths.size > 1) R('R-6.2', `${name}: verschiedene Linienstärken (${[...widths].join(', ')} px) – wie die Mustertabelle überall gleich`);
      // Datenzellen nur weiß oder grau wie die Mustertabelle; ab zwei Zeilen bzw. Tagen kommen beide vor (Zebra).
      const bg = c => { const own = cs(c).backgroundColor; return own !== 'rgba(0, 0, 0, 0)' ? own : cs(c.parentElement).backgroundColor; };
      const white = want.odd === 'rgba(0, 0, 0, 0)' ? ['rgba(0, 0, 0, 0)', 'rgb(255, 255, 255)'] : [want.odd];
      const tds = [...t.querySelectorAll('tbody td')], colors = new Set(tds.map(bg).map(c => white.includes(c) ? 'weiß' : c === want.even ? 'grau' : c));
      [...colors].filter(c => c !== 'weiß' && c !== 'grau').forEach(c => R('R-6.2', `${name}: Zeilenfarbe ${c} nicht wie die Mustertabelle`));
      // Zebra gilt für die ganze Tabellenzeile (allgemeiner Standard): alle Zellen einer Zeile gleich, keine zusammengefasste
      // Zelle über verschieden gefärbte Zeilen.
      t.querySelectorAll('tbody [rowspan]').forEach(x => { const n = +x.getAttribute('rowspan'); if (n > 1) { const r0 = x.parentElement, rows = [...r0.parentElement.children], i0 = rows.indexOf(r0);
        if (new Set(rows.slice(i0, i0 + n).map(r => cs(r).backgroundColor === 'rgba(0, 0, 0, 0)' ? bg(r.querySelector('td') || r) : cs(r).backgroundColor)).size > 1) R('R-6.2', `${name}: zusammengefasste Zelle über weiße und graue Zeilen – Zebra gilt für die ganze Zeile`); } });
      // Tabellenzeilen zählen (seit 4.11.4): eine Zeile beginnt dort, wo die erste Spalte einen Inhalt hat und nicht von einer
      // zusammengefassten Zelle darüber bedeckt ist – zusammengefasste Zellen in der ersten Spalte gelten als eine Tabellenzeile.
      const trs = [...t.querySelectorAll('tbody tr')], units = []; let cover = 0;
      // Eine leere erste Zelle setzt die Zeile darüber fort (wirkt wie zusammengefasst).
      for (const r of trs) { if (cover > 0) { cover--; units[units.length - 1].push(r); continue; }
        if (units.length && !r.cells[0]?.textContent.trim()) { units[units.length - 1].push(r); continue; }
        units.push([r]); cover = (+r.cells[0]?.getAttribute('rowspan') || 1) - 1; }
      if (units.length >= 2 && !colors.has('grau')) R('R-6.2', `${name}: keine grauen Zeilen wie die Mustertabelle (jede zweite Zeile grau)`);
      // Alle Zellen einer Tabellenzeile in derselben Farbe wie ihre erste Spalte; die Farben wechseln von Zeile zu Zeile.
      const unitColor = u => new Set(u.flatMap(r => [...r.cells].map(bg)));
      units.forEach((u, k) => { const c = unitColor(u);
        if (c.size > 1) R('R-6.2', `${name}: Tabellenzeile ${k + 1} nicht einheitlich gefärbt – alle Zellen wie die erste Spalte`);
        if (k && c.size === 1 && [...c][0] === [...unitColor(units[k - 1])][0]) R('R-6.2', `${name}: Tabellenzeilen ${k} und ${k + 1} gleich gefärbt – weiß und grau wechseln sich ab`); });
    });
  }
  // R-6.3 Kein Text ragt über Zelle oder Kachel hinaus – zu lange Wörter brechen im Wort um
  // Seit 4.11.2: jede Tabellenzelle überall – auch in Fenstern, Vorschauen und Berichten (vorher nur #app).
  // Seit 5.24.0: Einträge in einer Wischzeile (.ad-segmentedcontrol-scroll) rollen seitlich – sie ragen nicht hinaus; ob die Zeile zeigt, wo es weitergeht, prüft R-5.4
  document.querySelectorAll('td, th, #app dd, #app .box, .box .kv .v, .box .ln, .irow, .side-row, .bhint, .bnote, .ad-alert-message, .pop p, .fazit-box').forEach(e => {
    if (!vis(e) || e.closest('#printout') || cs(e).textOverflow === 'ellipsis') return;
    const right = e.getBoundingClientRect().right;
    if (e.scrollWidth > e.clientWidth + 1 || [...e.querySelectorAll('*')].some(c => vis(c) && !c.parentElement.closest('.ad-segmentedcontrol-scroll') && c.getBoundingClientRect().right > right + 1)) R('R-6.3', `Text ragt über ${e.tagName.toLowerCase()}${e.classList[0] ? '.' + e.classList[0] : ''} hinaus: ‚${label(e)}‘`);
  });
  document.querySelectorAll('#app table').forEach(t => { if (vis(t) && !t.closest('.rt') && t.offsetWidth > t.parentElement.clientWidth + 1 && !/auto|scroll/.test(cs(t.parentElement).overflowX)) R('R-6.3', `Tabelle breiter als ihr Platz (${t.offsetWidth} statt ${t.parentElement.clientWidth} px)`); });
  if (document.documentElement.scrollWidth > innerWidth + 1) R('R-6.3', 'Seite breiter als der Bildschirm');
  // R-6.6 (seit 4.45.0, APD-97, unter 700 px am iPad; seit 5.24.0, RLB-141, auf jedem Gerät und in jeder Breite): im Inhalt keine Tabelle, sondern Kacheln
  { const a = document.querySelector('#app'); if (a && vis(a))
    document.querySelectorAll('#app table').forEach(t => { if (vis(t) && !t.closest('.rt, dialog')) R('R-6.6', `Tabelle im Inhalt (${a.clientWidth} px) statt Kacheln: ${t.tagName.toLowerCase()}${t.classList[0] ? '.' + t.classList[0] : ''}`); }); }
  // seit 4.37.0 (R-1.10): auch der Rollbereich wird nie breiter – sonst gehört ihm das waagrechte Wischen (Navigation, R-7.5)
  document.querySelectorAll('#app > .rolle, #side .side-list').forEach(r => { if (vis(r) && r.scrollWidth > r.clientWidth + 1) R('R-6.3', `Inhalt breiter als sein Rollbereich (${r.scrollWidth} statt ${r.clientWidth} px)`); });
  // R-1.10 (seit 4.37.0, APD-43 Teil 2, P2 Punkt 1, G4, G6): keine Schrift und keine Zeilenhöhe in px in den Stilen (außer Ausgabe .rt und
  // Druck; html trägt den Rückfall der Grundgröße) – jede Größe ist ein Textstil (--t-…) oder wächst mit seinem Faktor. Einmal je Seite.
  if (!window.__textStile) {
    window.__textStile = true;
    const geh = (regeln, druck) => { for (const r of regeln) {
      if (r.cssRules && !r.selectorText) { geh(r.cssRules, druck || /print/.test(r.media?.mediaText || r.conditionText || '')); continue; }
      if (!r.style || druck || r.selectorText === 'html' || /\.rt\b|#printout/.test(r.selectorText || '')) continue;
      for (const [eig, wort] of [['font-size', 'Schrift'], ['line-height', 'Zeilenhöhe'], ['font', 'Schrift']]) {
        const v = r.style.getPropertyValue(eig); if (/\dpx/.test(v) && !/var\(/.test(v)) R('R-1.10', `${wort} in px: ${r.selectorText} { ${eig}: ${v} }`); }
    } };
    for (const sh of document.styleSheets) { try { geh(sh.cssRules, false); } catch {} }
  }
  // Grundregel ‚nichts überlappt‘ (seit 4.37.0, APD-43 Teil 2, P2 Punkt 5) in jeder Textgröße: die Zeilen eines Textes liegen nicht
  // übereinander (Zeilenhöhe mindestens die Schriftgröße), Schaltflächen derselben Ebene schneiden sich nicht (sichtbarer Teil gemessen).
  const zeilenGemeldet = new Set();
  document.querySelectorAll('button, label, h1, h2, h3, b, small, p, .t, td, th, .ad-navigationbar-title').forEach(e => {
    if (!vis(e) || !onTop(e) || !e.textContent.trim() || e.closest('#printout, .rt')) return;
    const c = cs(e), lh = parseFloat(c.lineHeight), fs = parseFloat(c.fontSize), k = e.tagName + '.' + e.classList[0];
    if (lh && lh < fs * .95 && !zeilenGemeldet.has(k)) { zeilenGemeldet.add(k); R('R-1.10', `Zeilen überlappen: ${e.tagName.toLowerCase()}${e.classList[0] ? '.' + e.classList[0] : ''} ‚${label(e)}‘ – Zeilenhöhe ${Math.round(lh)} px bei Schrift ${Math.round(fs)} px`); }
  });
  const ebene = e => { for (let x = e; x; x = x.parentElement) if (/fixed|sticky|absolute/.test(cs(x).position) || x.matches('dialog, .menu, .pop')) return x; return null; };
  const sichtbar = e => { let b = e.getBoundingClientRect(), r = { l: b.left, t: b.top, rr: b.right, bb: b.bottom };
    for (let x = e.parentElement; x && x !== document.documentElement; x = x.parentElement) { const c = cs(x);
      if (/hidden|auto|scroll|clip/.test(c.overflowX + c.overflowY)) { const a = x.getBoundingClientRect(); r = { l: Math.max(r.l, a.left), t: Math.max(r.t, a.top), rr: Math.min(r.rr, a.right), bb: Math.min(r.bb, a.bottom) }; } }
    return r; };
  const knoepfe = [...document.querySelectorAll('button')].filter(b => vis(b) && onTop(b) && !b.matches('.ad-field-clear') && +cs(b).opacity > 0 && !b.closest('#printout'));
  const kb = knoepfe.map(b => b.getBoundingClientRect());
  for (let i = 0; i < knoepfe.length; i++) for (let j = i + 1; j < knoepfe.length; j++) {
    const a = kb[i], b = kb[j];
    if (Math.min(a.right, b.right) - Math.max(a.left, b.left) < 2 || Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) < 2) continue;
    const x = knoepfe[i], y = knoepfe[j];
    if (x.contains(y) || y.contains(x) || ebene(x) !== ebene(y)) continue;
    const sa = sichtbar(x), sb = sichtbar(y);
    if (Math.min(sa.rr, sb.rr) - Math.max(sa.l, sb.l) < 2 || Math.min(sa.bb, sb.bb) - Math.max(sa.t, sb.t) < 2) continue;
    R('R-1.10', `Schaltflächen überlappen: ‚${label(x)}‘ und ‚${label(y)}‘`);
  }
  // R-2.1 (seit 4.27.0, APD-28): Die Seite rollt nie, nur der Inhalt – nach jedem Schritt steht das Fenster bei 0.
  if (Math.round(scrollY) !== 0) R('R-2.1', `Die Seite rollt (scrollY ${Math.round(scrollY)}) – nur der Inhalt darf rollen (Rollbereich .rolle)`);
  // R-5.7 (seit 4.29.0, APD-63 C4): Schalter sind Safaris eingebauter Schalter (Attribut switch, role="switch" – VoiceOver sagt
  // ‚Schalter‘). Kennt der Browser ihn nicht (alle Prüfbrowser), ist es unser Schalter 51 × 31; kennt er ihn (html.natsw, hier
  // nachgebildet), zeichnet ihn Safari selbst (appearance nicht none) in Grün (accent-color = --sw-on).
  document.querySelectorAll('.check.sw input').forEach(e => {
    if (!vis(e)) return;
    const name = label(e.closest('label') || e), root = document.documentElement, nat = root.classList.contains('natsw');
    if (!e.hasAttribute('switch') || e.getAttribute('role') !== 'switch') R('R-5.7', `Schalter ‚${name}‘ ohne switch und role="switch"`);
    const b = e.getBoundingClientRect();
    if (!nat && (Math.round(b.width) !== 51 || Math.round(b.height) !== 31)) R('R-5.7', `Schalter ‚${name}‘ ${Math.round(b.width)} × ${Math.round(b.height)} statt 51 × 31`);
    const gruen = document.createElement('span'); gruen.style.color = 'var(--sw-on)'; e.parentElement.append(gruen);
    root.classList.add('natsw');
    const x = cs(e), soll = cs(gruen).color, ap = x.appearance || x.webkitAppearance, ac = x.accentColor;
    if (!nat) root.classList.remove('natsw');
    gruen.remove();
    if (e.hasAttribute('switch') && (ap === 'none' || ac !== soll)) R('R-5.7', `Schalter ‚${name}‘ mit Safaris Schalter nicht im Systemaussehen (appearance ${ap}, accent-color ${ac} statt ${soll})`);
  });
  // R-10.1 (seit 4.12.0): gleiche Aktion = gleiches Icon – Bezeichnung und Icon jeder sichtbaren Schaltfläche, verglichen in report()
  // seit 4.42.0 (APD-87): die Mehr-Schaltfläche (data-mehr) zeigt offen senkrechte Punkte – das ist dasselbe Icon
  res.icons = [...document.querySelectorAll('button[aria-label]')].filter(b => vis(b) && b.querySelector('svg.ic')).map(b => [b.getAttribute('aria-label'), b.querySelector('svg.ic').hasAttribute('data-mehr') ? 'ellipsis' : b.querySelector('svg.ic').innerHTML.slice(0, 80)]);
  // seit 5.7.0 (APD-157): die übrigen Messungen der Grundregeln im selben Aufruf (bis 5.6.0 je ein eigener)
  res.extra = sources.map(src => (0, eval)(`(${src})`)());
  return res;
}

// Quelltexte der übrigen Messungen der Grundregeln – measurePage führt sie im selben Aufruf aus (APD-157)
const MEASURE_SOURCES = [bezeichnungen, kastenBezeichnung, kopfVerlauf, masseStile, texteMenues, menuSubtitles, filledKeepColor].map(f => f.toString());

// frameCheck (seit 5.7.0, APD-157/T-4): false schaltet in measure() die Prüfung ‚im selben Bild keine Animation‘ ab – nur für die Gegenprobe
// (pruefseite.mjs, checkMeasureAfterSettle; lauf.mjs --gegenprobe pruefseite, Fall noFrameCheck).
export function createCheck({ skipTargets = [], frameCheck = true } = {}) {
const found = new Map(), icons = new Map();
  let rotating = false;
  const note = (kind, text, where) => {
    const key = `${kind}: ${text}`;
    if (!found.has(key)) found.set(key, new Set());
    found.get(key).add(where);
  };
  
  // R-8.1: Ein offenes Menü (mit Untermenü) bzw. eine Sprechblase bleibt beim Drehen (quer ↔ hoch) an ihrer
  // Schaltfläche: darunter, an ihr ausgerichtet, ganz sichtbar; das Untermenü neben seinem Eintrag. Danach zurückdrehen.
  // Seit 5.0.0 (APD-154/T-1 bis T-5, T-8): an einer Kachel der Seitenleiste am iPad (placeAt ‚beside‘) steht es daneben – links bei rechter Rand der
  // Kachel − 40 px (höchstens bis zum rechten Rand), oben bündig mit der Kachel (±2 px), passt es nicht, unten bündig über der Backup-Kachel (nie über
  // den oberen Rand, sein Inhalt rollt); ohne Platz daneben linksbündig darunter bzw. darüber; immer ganz sichtbar und über der Backup-Kachel. ‚Sichtbar‘
  // heißt im sichtbaren Teil der Liste (zwischen Listenkopf und Backup-Kachel): ist die Kachel dort nicht mehr, ist das Menü zu und die Sprechblase steht
  // mittig und ganz sichtbar. Verglichen wird mit der Lage vor dem ersten Drehen: war die Kachel ganz sichtbar, bleibt sie es, und die Liste steht
  // (sideStands). Gegenproben: rotateCountercheck (ROTATE_COUNTERCHECKS).
  // Seit 5.12.1 (APD-147/M-3, APD-147/T-32): nach jedem Drehen statt fest 700 ms rotateTo (pruefe.mjs) – neue Größe angekommen (resize gemeldet), keine Animation,
  // Lage von Kopfzeilen, Seitenleiste, Menüs, Sprechblasen, Fenstern, Rollstand und der aufrufenden Schaltfläche über zwei Bilder gleich, und mindestens
  // 400 ms nach dem resize (die App stellt Menüs und den obersten Eintrag 350 ms danach ein zweites Mal); höchstens 5 s, sonst die Meldung.
  const rotate = async (p, anchorSel, where) => {
    const vp = p.viewportSize();
    const beside = await p.evaluate(sel => { const a = document.querySelector(sel);
      return !!a && !document.documentElement.classList.contains('phone') && !!a.closest('#side .side-list') && !!document.querySelector('.menu.kontext:not(.submenu), .pop'); }, anchorSel);
    const vor0 = beside ? await p.evaluate(sideListState, [anchorSel, null]) : null;
    for (const size of [{ width: vp.height, height: vp.width }, vp]) {
      const unruhig = await rotateTo(p, size, { sel: `${ROTATION_LAYOUT}, ${anchorSel}`, nachResize: 400 });
      if (unruhig) note('Regel', `R-8.1 ${unruhig}`, where);
      const st = beside ? await p.evaluate(sideListState, [anchorSel, vor0?.oben]) : null;
      const bad = await p.evaluate(([sel, beside, st, vor0]) => {
        const out = [], a = document.querySelector(sel), m = document.querySelector('.menu:not(.submenu), .pop'), s = document.querySelector('.menu.submenu');
        const inside = r => r.top >= -1 && r.left >= -1 && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1;
        // APD-154/T-5: neben einer Kachel der Seitenleiste zählt nur der sichtbare Teil der Liste
        const da = a && a.getClientRects().length && (!beside || (st?.kachel && st.kachel.teil > 1));
        // Ist die Schaltfläche nach dem Drehen nicht mehr zu sehen (z. B. Seitenleiste ausgeblendet), muss das Menü zu sein.
        // Eine Abfrage (Sprechblase) bleibt dann offen und muss ganz zu sehen sein (neben einer Kachel: mittig).
        if (!da) {
          if (!m) return [];
          const r = m.getBoundingClientRect(), mittig = !beside || Math.abs(r.left + r.width / 2 - innerWidth / 2) <= 2;
          return m.classList.contains('pop') ? (inside(r) && mittig ? [] : [`Sprechblase ohne ${beside ? 'sichtbare Kachel nicht mittig und' : 'Schaltfläche nicht'} ganz sichtbar`])
            : [beside ? 'Menü offen, obwohl seine Kachel nach dem Drehen nicht mehr im sichtbaren Teil der Liste steht' : 'Menü offen, obwohl seine Schaltfläche nach dem Drehen nicht mehr zu sehen ist'];
        }
        if (!m) return ['Menü bzw. Sprechblase nach dem Drehen verschwunden'];
        const mr = m.getBoundingClientRect();
        if (!inside(mr)) out.push('Menü bzw. Sprechblase nach dem Drehen nicht ganz sichtbar');
        const ar = a.getBoundingClientRect();
        if (!a.classList.contains('on')) out.push('aufrufende Schaltfläche nach dem Drehen nicht mehr blau');
        if (beside) {
          const g = typeof AD === 'object' && typeof AD.popoverMargins === 'function' ? AD.popoverMargins() : { L: 12, R: 12, T: 12, B: 12 };
          const left0 = Math.max(g.L, Math.min(ar.right - 40, innerWidth - mr.width - g.R)), rollt = getComputedStyle(m).overflowY === 'auto';
          const fuss = st.fussOben !== null, R = x => Math.round(x);
          if (innerWidth - (ar.right - 40) - g.R >= mr.width - 1) {
            // daneben, oben bündig – passt es nicht, unten bündig über der Backup-Kachel (APD-154/T-1 bis T-3)
            const bottom = fuss && left0 < st.fussRechts ? st.fussOben - 12 : innerHeight - g.B, soll = Math.max(g.T, Math.min(ar.top, bottom - mr.height));
            if (Math.abs(mr.left - left0) > 2) out.push(`Menü bzw. Sprechblase nach dem Drehen nicht neben der Kachel (links ${R(mr.left)} statt ${R(left0)} px)`);
            if (Math.abs(mr.top - soll) > 2) out.push(soll >= ar.top - 2 ? `Menü bzw. Sprechblase nach dem Drehen nicht oben bündig mit der Kachel (oben ${R(mr.top)} statt ${R(ar.top)} px)`
              : `Menü bzw. Sprechblase nach dem Drehen nicht unten bündig über der Backup-Kachel (oben ${R(mr.top)} statt ${R(soll)} px)`);
            if (mr.bottom > bottom + 2) out.push(`Menü bzw. Sprechblase nach dem Drehen nicht über der Backup-Kachel (unten ${R(mr.bottom)} statt höchstens ${R(bottom)} px)`);
          } else {
            // kein Platz daneben: linksbündig darunter bzw. darüber, über der Backup-Kachel (APD-154/T-4)
            const left = Math.max(g.L, Math.min(ar.left, innerWidth - mr.width - g.R)), bottom = fuss ? st.fussOben - 12 : innerHeight - g.B;
            if (Math.abs(mr.left - left) > 2) out.push(`Menü bzw. Sprechblase nach dem Drehen nicht linksbündig an der Kachel (links ${R(mr.left)} statt ${R(left)} px)`);
            if (!rollt && !(mr.top >= ar.bottom - 2 || mr.bottom <= ar.top + 2)) out.push('Menü bzw. Sprechblase nach dem Drehen nicht unter bzw. über der Kachel');
            if (mr.bottom > bottom + 2) out.push(`Menü bzw. Sprechblase nach dem Drehen nicht über der Backup-Kachel (unten ${R(mr.bottom)} statt höchstens ${R(bottom)} px)`);
          }
          if (vor0?.kachel?.ganz && !st.kachel.ganz) out.push('Kachel nach dem Drehen nicht mehr ganz im sichtbaren Teil der Liste');
        } else {
          if (ar.top < innerHeight / 2 && mr.top < ar.bottom) out.push('Menü nach dem Drehen nicht unterhalb der Schaltfläche');
          if (!(mr.right > ar.left - 1 && mr.left < ar.right + 1)) out.push('Menü nach dem Drehen nicht an der Schaltfläche ausgerichtet');
        }
        if (s) {
          const sr = s.getBoundingClientRect(), it = m.querySelector('.mi.on');
          if (!inside(sr)) out.push('Untermenü nach dem Drehen nicht ganz sichtbar');
          if (it) { const ir = it.getBoundingClientRect(); if (Math.abs(sr.top - Math.max(12, Math.min(ir.top, innerHeight - sr.height - 12))) > 2) out.push('Untermenü nach dem Drehen nicht neben seinem Eintrag'); }
        }
        return out;
      }, [anchorSel, beside, st, vor0]);
      // APD-154/T-8: mit offenem Menü an einer Kachel steht die Liste wie vor dem ersten Drehen
      if (beside && st && !sideStands(vor0, st, size === vp)) bad.push(`in der Seitenleiste steht oben ein anderer Eintrag (${st.oben} bei ${st.ab} px statt ${vor0.oben} bei ${vor0.ab} px wie vor dem ersten Drehen)`);
      for (const x of bad) note('Regel', `R-8.1 ${x} (${size.width}×${size.height})`, where);
    }
  };
  // R-8.1: Die Seitenleiste (iPad) behält beim Drehen ihren Zustand – sichtbar bleibt sichtbar (quer fest, hoch darübergelegt),
  // ausgeblendet bleibt ausgeblendet. Wird je Seite einmal automatisch geprüft (beide Zustände, hin und zurück).
  const sideChecked = new WeakSet();
  const sideKeep = async (p, where) => {
    sideChecked.add(p);
    const vp = p.viewportSize();
    const shown = () => p.evaluate(() => { const s = document.getElementById('side'); return !!s && !s.hidden && s.getClientRects().length > 0 && s.getBoundingClientRect().right > 0; });
    const toggle = async () => {
      const all = p.locator('#sideHide, [data-side-toggle]');
      for (let i = 0; i < await all.count(); i++) if (await all.nth(i).isVisible().catch(() => false)) { await all.nth(i).click(); await p.waitForTimeout(300); return true; }
      return false;
    };
    for (const pass of [0, 1]) {
      const before = await shown();
      // Seit 4.11.0 mit Zwischenschritten wie am echten Gerät (erst die Breite, dann die Höhe bzw. umgekehrt).
      const turned = { width: vp.height, height: vp.width };
      for (const [mid, size] of [[{ width: turned.width, height: vp.height }, turned], [{ width: vp.width, height: turned.height }, vp]]) {
        await p.setViewportSize(mid); await p.waitForTimeout(60);
        await p.setViewportSize(size); await p.waitForTimeout(500);
        // seit 4.38.0: bis zu 2 s auf den alten Zustand warten – unter Volllast war die Seitenleiste nach 500 ms noch nicht zurück
        // (hig Text 53 · chromium, iPad hoch dunkel; allein viermal grün); bleibt sie weg, ist es ein Fehler
        for (let i = 0; i < 20 && await shown() !== before; i++) await p.waitForTimeout(100);
        if (await shown() !== before) note('Regel', `R-8.1 Seitenleiste ${before ? 'sichtbar' : 'ausgeblendet'} – nach dem Drehen auf ${size.width}×${size.height} ${before ? 'verschwunden' : 'erschienen'}`, where);
      }
      if (pass === 0 && !(await toggle())) break;   // zweiter Durchgang mit dem anderen Zustand
    }
    await toggle();   // Ausgangszustand wiederherstellen
  };
  // R-8.1: oberster Eintrag bleibt beim Drehen (Safari nachgebildet: kein Scroll-Anker).
  const topChecked = new WeakSet();
  const topKeep = async (p, where) => {
    const vp = p.viewportSize(), turned = { width: vp.height, height: vp.width };
    const top = () => p.evaluate(() => { const edge = document.querySelector('.ad-navigationbar')?.getBoundingClientRect().bottom || 0;
      // seit 4.37.0: derselbe Eintrag = dieselbe Kennung (data-day/data-keep) – bei großer Schrift darf er beim Drehen von der Tabellenzeile
      // zum Kasten werden (R-1.10)
      // seit 5.21.0 (APD-188): unter einem haftenden Tabellenkopf ist ein Eintrag verdeckt – oben steht der erste, der darunter hervorschaut (wie topAnchor in ui.js)
      const kopf = e => { const th = e.closest('table')?.tHead?.querySelector('th'); return th && !th.closest('thead').contains(e) && getComputedStyle(th).position === 'sticky' ? th.offsetHeight : 0; };
      const e = [...document.querySelectorAll('#app [data-day], #app [data-keep]')].find(e => e.getClientRects().length && e.getBoundingClientRect().bottom > edge + kopf(e) + 1);
      return e ? e.dataset.day || e.dataset.keep : undefined; });
    await p.addStyleTag({ content: '* { overflow-anchor: none !important; }' });
    const y0 = (await rollstand(p)).y;
    await rolle(p, '45%'); await p.waitForTimeout(300);
    const before = await top();
    // Zwischengröße nur, wenn sie wie am echten Gerät vorkommen kann: am iPhone wird beim Drehen nie eine iPad-Größe gemeldet.
    const phone = z => z.width < 700 || z.height < 500;
    for (const [mid, size] of [[{ width: turned.width, height: vp.height }, turned], [{ width: vp.width, height: turned.height }, vp]]) {
      if (phone(mid) === phone(vp)) { await p.setViewportSize(mid); await p.waitForTimeout(60); }
      await p.setViewportSize(size); await p.waitForTimeout(600);
      const now = await top();
      if (now !== before) note('Regel', `R-8.1 nach dem Drehen auf ${size.width}×${size.height} steht oben ein anderer Eintrag`, where);
    }
    await rolle(p, y0); await p.waitForTimeout(200);
  };
  // R-8.1 (seit 5.0.0, APD-154/T-6, T-7): topKeep auch für die Seitenleiste (iPad) – die Liste so gerollt, dass der gewählte Eintrag weggerollt ist
  // (sonst auf 45 %), drehen (mit Zwischengröße) und zurück: oben steht derselbe Eintrag (data-id) wie vor dem ersten Drehen (sideStands). Einmal je
  // Seite und Liste (Titel im Kopf der Seitenleiste, z. B. ‚Zuletzt gelöscht‘), wenn sie mehr als 3 Einträge hat und rollt.
  const sideTopChecked = new WeakMap();
  const sideTopKeep = async (p, where) => {
    const vp = p.viewportSize(), turned = { width: vp.height, height: vp.width };
    await p.addStyleTag({ content: '* { overflow-anchor: none !important; }' });
    const setze = y => p.evaluate(y => { const l = document.querySelector('#side .side-list'); if (!l) return; l.scrollTop = y; l.dispatchEvent(new Event('scroll')); }, y);
    const y0 = await p.evaluate(() => document.querySelector('#side .side-list')?.scrollTop || 0);
    await setze(await p.evaluate(() => {
      const l = document.querySelector('#side .side-list'), max = l.scrollHeight - l.clientHeight, cur = l.querySelector('.side-row.current');
      const oben = cur ? cur.getBoundingClientRect().top - l.getBoundingClientRect().top + l.scrollTop : 0, h = cur?.offsetHeight || 0;
      return [Math.round(max * 0.45), max, 0].find(y => !cur || oben + h <= y || oben >= y + l.clientHeight) ?? Math.round(max * 0.45);
    }));
    await p.waitForTimeout(300);
    const vor0 = await p.evaluate(sideListState, [null, null]);
    for (const [mid, size] of [[{ width: turned.width, height: vp.height }, turned], [{ width: vp.width, height: turned.height }, vp]]) {
      await p.setViewportSize(mid); await p.waitForTimeout(60);
      await p.setViewportSize(size); await p.waitForTimeout(700); await ruhe(p);
      const nach = await p.evaluate(sideListState, [null, vor0?.oben]);
      if (nach && !sideStands(vor0, nach, size === vp, { idOnly: true })) note('Regel', `R-8.1 nach dem Drehen auf ${size.width}×${size.height} steht in der Seitenleiste oben ein anderer Eintrag (${nach.oben} statt ${vor0.oben} wie vor dem ersten Drehen)`, where);
    }
    await setze(y0); await p.waitForTimeout(200);
  };
  // Misst die sichtbare, oberste Ebene (Menü/Sprechblase, sonst offenes Fenster, sonst Seite).
  // schnell (seit 4.13.0): nur messen, nicht drehen – für die Grundregeln nach jedem Schritt eines Ablauf-Tests (pruefe.mjs).
  // beforeMeasure (seit 5.7.0, nur für den Nachweis APD-157/T-3): läuft vor jedem Messen nach ‚ruhig‘ – so beginnt eine Bewegung genau in der Lücke
  // zwischen ruhe() und dem Messen, ohne Last und ohne feste Zeit.
  async function measure(p, where, { schnell = false, beforeMeasure = null } = {}) {
    // Seit 4.13.0: erst messen, wenn keine Animation mehr läuft (sonst zufällige Funde bei Last, z. B. Titel halb eingeblendet).
    // seit 4.59.3 (APD-85/B-4): ruht die Seite nicht, nur das melden – keine Regelfunde mit Zwischenmaßen
    // seit 5.7.0 (APD-157, APD-147/W-3): ‚ruhig‘ allein genügt nicht. Unter Volllast in WebKit maß measure das Mehr-Menü mitten im Wachsen (79 bis
    // 328 statt 340 px): die Animation stand schon als ‚finished‘ in getAnimations(), Maße und transform aber noch auf dem Wert des letzten gezeichneten
    // Bilds; ruhe() fragte nur nach ‚running‘. Ebenso kann eine Bewegung erst nach ‚ruhig‘ beginnen, und bis 5.6.0 maßen die Teile der Grundregeln in
    // verschiedenen Aufrufen. Deshalb prüft das Messen im selben Aufruf und damit im selben Bild, dass keine Animation läuft (running, pending oder
    // beendet ohne fill und noch gelistet – ANIMATION_ACTIVE in pruefe.mjs) und kein Abbild (.zu-geist) schrumpft; alle Messungen der Grundregeln laufen
    // in diesem einen Aufruf. Läuft etwas, wartet es erneut auf ruhe() und misst neu, höchstens 3-mal; danach nur die Meldung ‚Seite nicht zur Ruhe
    // gekommen …‘ statt Regelfunden mit Zwischenmaßen.
    let r = null;
    for (let attempt = 1; !r; attempt++) {
      const unruhig = await ruhe(p);
      if (unruhig) { note('Regel', unruhig, where); return; }
      if (beforeMeasure) await beforeMeasure(attempt);
      r = await p.evaluate(measurePage, [skipTargets, MEASURE_SOURCES, frameCheck]);
      if (r.running) {
        if (attempt >= 3) { note('Regel', `Seite nicht zur Ruhe gekommen (beim Messen lief nach ${attempt} Versuchen noch: ${r.running})`, where); return; }
        r = null;
      }
    }
    for (const [lbl, sig] of r.icons) { if (!icons.has(lbl)) icons.set(lbl, new Map()); if (!icons.get(lbl).has(sig)) icons.get(lbl).set(sig, where); }
    delete r.icons;
    const [bez, kasten, kopf, masse, texte, subtitles, filled] = r.extra; delete r.extra;
    for (const [k, list] of Object.entries(r)) for (const x of list) note('Regel', { target: 'R-3.1 Antippfläche ', font: 'R-10.2 Schrift ', contrast: 'R-10.2 Kontrast ', quotes: 'R-10.1 Anführungszeichen ', menu: 'R-4.1 Menü: ', rules: '' }[k] + x, where);
    for (const x of bez) note('Regel', `R-5.8 ${x}`, where);
    for (const x of kasten) note('Regel', `R-6.5 ${x}`, where);
    for (const x of kopf) note('Regel', x, where);   // seit 4.57.0 (RLB-120): R-6.1 Kopfverlauf
    for (const x of masse) note('Regel', x, where);   // APD-40 Paket A: R-1.11, R-3.7, R-3.8, R-4.8, R-4.9, R-5.9, R-6.7; seit 4.53.0 R-3.9
    for (const x of texte) note('Regel', x, where);  // APD-40 Paket B: R-4.10, R-10.6, R-10.7
    for (const x of subtitles) note('Regel', x, where);   // seit 5.20.0 (APD-190/T-1): R-4.1 Infotext im Menü
    for (const x of filled) note('Regel', x, where);   // seit 5.21.0 (APD-185/T-1): R-3.6 gefüllte Schaltfläche behält ihre Farbe
    if (schnell) return;
    await safe(p, where);
    // R-8.1 automatisch: einmal je Seite, wenn eine Seitenleiste da ist und nichts darüber offen ist (nur iPad).
    if (!rotating && !sideChecked.has(p) && await p.evaluate(() => !!document.getElementById('side') && !document.documentElement.classList.contains('phone') && !document.querySelector('.menu, .pop, dialog[open]'))) {
      rotating = true; try { await sideKeep(p, `${where} – Seitenleiste gedreht`); } finally { rotating = false; }
    }
    // R-8.1 automatisch (seit 4.11.2): einmal je Seite mit Einträgen (data-day/data-keep) – wie in Safari ohne Scroll-Anker
    // nach unten wischen, drehen, zurückdrehen: oben steht jedes Mal derselbe Eintrag.
    if (!rotating && !topChecked.has(p) && await p.evaluate(([sel, R]) => { const r = eval(R); return document.querySelectorAll(sel).length > 3 && r.max > r.h && !document.querySelector('.menu, .pop, dialog[open]'); }, ['#app [data-day], #app [data-keep]', ROLL])) {
      topChecked.add(p); rotating = true; try { await topKeep(p, `${where} – oberster Eintrag gedreht`); } finally { rotating = false; }
    }
    // R-8.1 automatisch (seit 5.0.0, APD-154/T-6, T-7): einmal je Seite und Liste der Seitenleiste (iPad), die rollt und mehr als 3 Einträge hat
    if (!rotating) {
      const liste = await p.evaluate(() => { const l = document.querySelector('#side .side-list');
        return !document.documentElement.classList.contains('phone') && !!l && l.clientHeight > 0 && l.getClientRects().length && l.querySelectorAll('[data-id]').length > 3
          && l.scrollHeight - l.clientHeight > 40 && !document.querySelector('.menu, .pop, dialog[open]') ? document.querySelector('#side .side-head h2')?.textContent.trim() || '-' : null; });
      const done = sideTopChecked.get(p) || new Set();
      if (liste !== null && !done.has(liste)) { done.add(liste); sideTopChecked.set(p, done); rotating = true; try { await sideTopKeep(p, `${where} – Seitenleiste oben gedreht`); } finally { rotating = false; } }
    }
    // R-8.1 automatisch: ist ein Menü, Untermenü oder eine Sprechblase offen, wird jedes Mal gedreht (quer ↔ hoch) und zurück.
    if (!rotating) {
      const anchor = await p.evaluate(() => { const a = [...document.querySelectorAll('.on')].find(e => !e.closest('.menu, .pop, dialog') && e.getClientRects().length && document.querySelector('.menu, .pop'));
        return !a ? null : a.id ? '#' + CSS.escape(a.id) : a.dataset.id ? `.${a.classList[0]}[data-id="${CSS.escape(a.dataset.id)}"]` : null; });
      if (anchor) { rotating = true; try { await rotate(p, anchor, `${where} – gedreht`); } finally { rotating = false; } }
    }
  }

  // R-1.7 (seit 4.29.0, 3 APD-63/S-2 bis APD-63/S-6): Die Prüfbrowser liefern für env(safe-area-inset-…) immer 0 – deshalb setzt die Prüfung
  // echte Gerätewerte über die Variablen --safe-… (design.css) und prüft: nichts fest Stehendes (Schaltfläche, Feld, Titel, Kachel) liegt
  // unter Statusleiste bzw. Dynamic Island, Aussparung oder Home-Leiste; Fenster, Menüs und Sprechblasen (außer dem bildschirmfüllenden
  // iPhone-Fenster) bleiben ganz innerhalb; Inhalt darf darunter rollen, sein Ende lässt sich aber bis über die Home-Leiste rollen.
  // Werte: iPhone 16 Pro / 17 Pro (402 × 874) und iPad; oben 62 am iPhone hoch ist streng (vom Home-Bildschirm liegt die Statusleiste
  // über der App, dann 0) – so bleibt auch Safari mit durchscheinender Statusleiste geprüft. Danach wieder die Werte des Browsers.
  // Seit 5.12.1 (APD-147/M-3, APD-147/T-33): nach dem Setzen bzw. Entfernen der Ränder statt fest 120 ms drei Bildwechsel (bilder) – die App stellt Menüs und
  // Sprechblasen auf das resize des sichtbaren Bereichs zwei Bilder später neu (replaceSoon), die Leisten folgen den Variablen sofort (CSS) –, danach wie
  // bisher ruhe() (Lage in jedem Bild mindestens 100 ms gleich). Gegenprobe: PRUEF_GEGENPROBE=masse:sicherrand (R-1.7 muss rot werden).
  const bilder = (p, n = 3) => { let uhr; return Promise.race([p.evaluate(n => new Promise(r => { const f = k => k ? requestAnimationFrame(() => f(k - 1)) : r(); f(n); }), n).catch(() => {}),
    new Promise(r => { uhr = setTimeout(r, 2000); })]).finally(() => clearTimeout(uhr)); };
  const SAFE = { 'iPhone hoch': { top: 62, bottom: 34, left: 0, right: 0 }, 'iPhone quer': { top: 0, bottom: 20, left: 62, right: 62 }, iPad: { top: 24, bottom: 20, left: 0, right: 0 } };
  async function safe(p, where) {
    const vp = p.viewportSize(), wert = Math.min(vp.width, vp.height) < 500 ? SAFE[vp.width > vp.height ? 'iPhone quer' : 'iPhone hoch'] : SAFE.iPad;
    // Wie beim Drehen am Gerät: neue Ränder, dann meldet Safari den sichtbaren Bereich neu (Fenster werden neu platziert)
    const setze = v => p.evaluate(v => { const r = document.documentElement.style;
      for (const k of ['top', 'bottom', 'left', 'right']) v ? r.setProperty('--safe-' + k, v[k] + 'px') : r.removeProperty('--safe-' + k);
      window.visualViewport?.dispatchEvent(new Event('resize')); }, v);
    await setze(wert); await bilder(p); await ruhe(p);
    const bad = await p.evaluate(s => {
      const W = innerWidth, H = innerHeight, out = [], cs = e => getComputedStyle(e);
      const vis = e => { const b = e.getBoundingClientRect(), c = cs(e); return b.width > 0 && b.height > 0 && c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > 0 && b.bottom > 0 && b.top < H && b.right > 0 && b.left < W; };
      const label = e => Array.from(((e.id ? '#' + e.id + ' ' : '') + (e.getAttribute('aria-label') || e.textContent || e.placeholder || e.className || e.tagName.toLowerCase())).trim().replace(/\s+/g, ' ')).slice(0, 40).join('');
      const zonen = [['oben (Statusleiste, Dynamic Island)', 0, 0, W, s.top], ['unten (Home-Leiste)', 0, H - s.bottom, W, H], ['links (Aussparung)', 0, 0, s.left, H], ['rechts (Aussparung)', W - s.right, 0, W, H]].filter(z => z[3] > z[1] && z[4] > z[2]);
      const rollt = (e, achse) => { for (let a = e.parentElement; a && a !== document.documentElement; a = a.parentElement) { const c = cs(a);
        if (achse === 'y' ? /auto|scroll/.test(c.overflowY) && a.scrollHeight > a.clientHeight + 1 : /auto|scroll/.test(c.overflowX) && a.scrollWidth > a.clientWidth + 1) return true; } return false; };
      const gemeldet = new Set();
      document.querySelectorAll('button, a[href], input:not([type=hidden]):not([type=file]), textarea, select, label, h1, h2, h3, small, html.phone .ad-navigationbar-title, .side-row, .irow, .bnote, .bhint').forEach(e => {
        if (!vis(e) || e.closest('#printout')) return;
        const b = e.getBoundingClientRect();
        for (const [n, x1, y1, x2, y2] of zonen) {
          const ix1 = Math.max(b.left, x1), iy1 = Math.max(b.top, y1), ix2 = Math.min(b.right, x2), iy2 = Math.min(b.bottom, y2);
          if (ix2 - ix1 < 1 || iy2 - iy1 < 1) continue;
          const h = document.elementFromPoint((ix1 + ix2) / 2, (iy1 + iy2) / 2);
          if (!h || !(h === e || e.contains(h) || h.contains(e))) continue;   // verdeckt (z. B. von der Leiste) – nicht zu sehen
          if (rollt(e, /oben|unten/.test(n) ? 'y' : 'x')) continue;          // Inhalt darf darunter rollen
          const k = label(e) + n; if (gemeldet.has(k)) continue; gemeldet.add(k);
          out.push(`‚${label(e)}‘ liegt ${Math.round(/oben|unten/.test(n) ? iy2 - iy1 : ix2 - ix1)} px ${n}`);
        }
      });
      // Fenster, Menüs, Sprechblasen ganz innerhalb (das iPhone-Fenster füllt den Bildschirm – sein Kopf und Inhalt halten Abstand)
      document.querySelectorAll('dialog[open], .menu, .pop').forEach(d => {
        if (!vis(d)) return;
        const b = d.getBoundingClientRect();
        if (d.matches('dialog') && b.width >= W - 2) return;
        const name = d.matches('dialog') ? 'Fenster' : d.matches('.pop') ? 'Sprechblase' : 'Menü';
        if (b.top < s.top - .5) out.push(`${name} reicht ${Math.round(s.top - b.top)} px unter die Statusleiste`);
        if (b.bottom > H - s.bottom + .5) out.push(`${name} reicht ${Math.round(b.bottom - H + s.bottom)} px unter die Home-Leiste`);
        if (b.left < s.left - .5 || b.right > W - s.right + .5) out.push(`${name} reicht in die Aussparung`);
      });
      // Inhalt, der unter die Home-Leiste reicht, lässt sich mit seinem Ende bis über sie rollen
      if (s.bottom) document.querySelectorAll('*').forEach(c => {
        const x = cs(c); if (!/auto|scroll/.test(x.overflowY) || c.scrollHeight <= c.clientHeight + 1 || !vis(c)) return;
        const b = c.getBoundingClientRect(), ueber = b.bottom - (H - s.bottom); if (ueber < 1) return;
        const kinder = [...c.children].filter(k => k.getBoundingClientRect().height > 0); if (!kinder.length) return;
        const ende = Math.max(...kinder.map(k => k.getBoundingClientRect().bottom)) - b.top + c.scrollTop, rest = c.scrollHeight - ende;
        if (rest + .5 < ueber) out.push(`Ende von ‚${c.id ? '#' + c.id : '.' + (c.classList[0] || c.tagName.toLowerCase())}‘ lässt sich nicht über die Home-Leiste rollen (${Math.round(ueber - rest)} px fehlen)`);
      });
      return out;
    }, wert);
    await setze(null); await bilder(p); await ruhe(p);
    const lage = `${Math.min(vp.width, vp.height) < 500 ? 'iPhone' : 'iPad'}, Ränder ${wert.top}/${wert.bottom}/${wert.left}/${wert.right}`;
    for (const x of bad) note('Regel', `R-1.7 ${x} (${lage})`, where);
  }

  // R-1.10 (seit 4.37.0, APD-43 Teil 2, P2 Punkte 2–4, W3, B7): die Textgröße wechselt bei offener Seite von der aktuellen Größe
  // (Standard 17) auf AX5 (53 px) und zurück – wie über das Kontrollzentrum (W1). Bei 53: kein Text kleiner als vorher, jeder Text eines
  // Textstils genau Apples Wert (±1), Leisten höchstens im XXXL-Maß (Text bis 26, Schaltflächen bis 60 px; iPhone quer 32 px wie bei Standard),
  // keine Tabelle im Inhalt, Bezeichnung über dem Wert, die Ausgabe (.rt) unverändert, der letzte Eintrag nicht verdeckt (R-7.1).
  // Seit 4.46.0 (APD-100): Abschnittsköpfe der Liste (.side-sec) wachsen wie die Überschrift des Kopfs, also im Leisten-Maß (R-7.6).
  const AX5 = { 34: 60, 28: 58, 22: 56, 20: 55, 17: 53, 16: 51, 15: 49, 13: 44, 12: 43, 11: 40 };
  const textBild = p => p.evaluate(() => {
    const vis = e => { const s = getComputedStyle(e), b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
    const pfad = e => { const t = []; for (let x = e; x && x !== document.body && t.length < 4; x = x.parentElement) t.unshift(x.tagName.toLowerCase() + (x.id ? '#' + x.id : '') + (x.classList[0] ? '.' + x.classList[0] : '')); return t.join('>'); };
    const out = {}, zaehl = {};
    // nur die oberste Ebene (Menü bzw. Sprechblase, sonst offenes Fenster, sonst Seite) – dahinter baut die App womöglich um
    const oben = document.querySelector('.menu, .pop') ? '.menu, .pop' : document.querySelector('dialog[open]') ? 'dialog[open]' : 'body';
    for (const e of document.querySelectorAll(oben === 'body' ? 'body *' : `:is(${oben}) *`)) {
      if (!vis(e) || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
      const k0 = pfad(e) + '|' + e.textContent.trim().slice(0, 24), n = zaehl[k0] = (zaehl[k0] || 0) + 1;
      out[k0 + '#' + n] = { fs: parseFloat(getComputedStyle(e).fontSize), leiste: !!e.closest('.ad-navigationbar, .dlg-head, .side-head, .bbar, .ad-scrollview-buttons, .ad-scrollview-fastscroll, .ad-pathmonitor-toast, #side .side-foot, #side .ad-searchfield, #side .side-sec'),   // .side-sec: R-7.6, Schrift wie die Überschrift des Kopfs (seit 4.46.0)
        feld: e.matches('input, textarea, select'), rt: !!e.closest('.rt'), name: pfad(e).split('>').pop() + ' ‚' + e.textContent.trim().slice(0, 30) + '‘' };
    }
    return out;
  });
  const textSetze = async (p, px) => { await p.evaluate(px => { let s = document.getElementById('pruef-text-wechsel');
    if (!px) { s?.remove(); return; } if (!s) { s = document.createElement('style'); s.id = 'pruef-text-wechsel'; document.head.append(s); }
    s.textContent = `html { font-size: ${px}px !important; }`; }, px); await p.waitForTimeout(500); await ruhe(p); };
  async function checkText(p, where) {
    const vorher = await textBild(p);
    await textSetze(p, 53);
    const ist = await p.evaluate(() => document.documentElement.dataset.ts);
    if (ist !== 'ax5') note('Regel', `R-1.10 Stufe bei 53 px ist ‚${ist}‘ statt ‚ax5‘ (textStufe, ResizeObserver)`, where);
    const nachher = await textBild(p);
    for (const [k, b] of Object.entries(nachher)) {
      const a = vorher[k]; if (!a) continue;
      if (b.rt) { if (Math.abs(b.fs - a.fs) > .5) note('Regel', `R-6.2 Ausgabe wächst mit der Textgröße: ${b.name} ${a.fs} → ${b.fs} px`, where); continue; }
      if (b.fs < a.fs - .5) note('Regel', `R-1.10 Schrift wird bei 53 px kleiner: ${b.name} ${a.fs} → ${b.fs} px`, where);
      else if (b.leiste) { if (b.fs > 26.5) note('Regel', `R-1.10 Leiste wächst über XXXL: ${b.name} ${b.fs} px (höchstens 26)`, where); }
      else if (!b.feld && AX5[Math.round(a.fs)] && Math.abs(b.fs - AX5[Math.round(a.fs)]) > 1) note('Regel', `R-1.10 Schrift ${b.name}: ${b.fs} px bei 53 statt Apples ${AX5[Math.round(a.fs)]} (Stil mit ${Math.round(a.fs)} px bei Standard)`, where);
    }
    const bad = await p.evaluate(() => {
      const out = [], vis = e => { const s = getComputedStyle(e), b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && b.bottom > 0 && b.top < innerHeight; };
      const quer = matchMedia('(orientation: landscape) and (max-height: 500px)').matches && document.documentElement.classList.contains('phone');
      document.querySelectorAll(':is(.ad-navigationbar, .dlg-head, .side-head, .bbar) :is(.grp, .ad-searchfield-navigator, .round, .ad-searchfield-input)').forEach(e => {
        if (!vis(e)) return; const h = e.getBoundingClientRect().height, max = quer && e.closest('html.phone .ad-navigationbar, .dlg-head') ? 32.5 : 60.5;
        if (h > max) out.push(`R-1.10 Leiste: ${e.className || e.tagName.toLowerCase()} ${Math.round(h)} px hoch (höchstens ${Math.floor(max)})`); });
      document.querySelectorAll('#app table').forEach(t => { if (vis(t) && !t.closest('.rt, #printout')) out.push(`R-1.10 Tabelle bei AX5 im Inhalt (${t.className || 'table'}) – Zeilen als Kästen`); });
      document.querySelectorAll('.box .kv').forEach(kv => { const k = kv.querySelector('.k'), v = kv.querySelector('.v'); if (k && v && vis(k) && vis(v) && k.getBoundingClientRect().bottom > v.getBoundingClientRect().top + 1) out.push('R-1.10 Kasten: Bezeichnung neben statt über dem Wert'); });
      // R-7.1: ganz nach unten gerollt endet der letzte Eintrag über dem, was unten fest liegt (Kapsel, untere Leiste, Backup-Kachel)
      const ende = (rolle, deckel) => { if (!rolle || !vis(rolle) || !deckel || !vis(deckel)) return;
        rolle.scrollTop = rolle.scrollHeight; const kinder = [...rolle.children].filter(vis); if (!kinder.length) return;
        const unten = Math.max(...kinder.map(k => k.getBoundingClientRect().bottom)), oben = deckel.getBoundingClientRect().top;
        if (unten > oben + 1) out.push(`R-7.1 letzter Eintrag von ${rolle.className.split(' ')[0]} um ${Math.round(unten - oben)} px verdeckt (${deckel.className.split(' ')[0]})`);
        rolle.scrollTop = 0; };
      if (!document.querySelector('dialog[open], .menu, .pop')) {
        const r = document.querySelector('#app > .rolle'); ende(r, document.documentElement.classList.contains('phone') ? document.querySelector('.bbar > *') : document.querySelector('.ad-scrollview-buttons:not(.unavailable)'));
        ende(document.querySelector('#side .side-list'), document.querySelector('#side .side-foot .bhint'));
      }
      return [...new Set(out)];
    });
    for (const x of bad) note('Regel', x, where);
    await textSetze(p, null);
    const zurueck = await p.evaluate(() => document.documentElement.dataset.ts);
    if (zurueck === 'ax5') note('Regel', 'R-1.10 Stufe bleibt nach dem Zurückstellen auf ax5', where);
  }

  // R-1.1 Gleiche Funktion = gleicher Baustein auf iPad und iPhone: Aufbau (Elemente, Klassen, Scrollbereiche,
  // feste Teile) eines Bausteins je Gerät festhalten; report() vergleicht die Geräte. allow: bewusst nur auf einem Gerät.
  const shapes = new Map();
  const shape = async (p, sel, name, device, allow = []) => {
    const sig = await p.locator(sel).first().evaluate((root, allow) => {
      if (getComputedStyle(root).display === 'none' || root.hidden) return null;
      const ignore = /^(current|on|ok|page|over|red|held)$/, out = new Set();
      const walk = (e, path, d) => { for (const c of e.children) {
        const s = getComputedStyle(c);
        if (s.display === 'none' || allow.some(a => c.matches(a))) continue;
        const cls = [...c.classList].filter(x => !ignore.test(x)).sort().join('.');
        const key = `${path} > ${c.tagName.toLowerCase()}${c.id ? '#' + c.id : ''}${cls ? '.' + cls : ''}`;
        out.add(key + (/auto|scroll/.test(s.overflowY) ? ' [scrollt]' : '') + (/absolute|fixed|sticky/.test(s.position) ? ' [fest]' : ''));
        if (d < 4) walk(c, key, d + 1);
      } };
      walk(root, '', 0);
      return [...out];
    }, allow).catch(() => null);
    if (!shapes.has(name)) shapes.set(name, new Map());
    shapes.get(name).set(device, sig);
  };
  const compareShapes = () => {
    for (const [name, byDev] of shapes) {
      const devs = [...byDev.keys()]; if (devs.length < 2) continue;
      const [d0, ...rest] = devs, a = byDev.get(d0);
      for (const d of rest) { const b = byDev.get(d);
        if (!a || !b) { note('Regel', `R-1.1 Baustein ‚${name}‘ fehlt auf ${!a ? d0 : d} – dort eigene Umsetzung statt desselben Bausteins`, `${d0} ↔ ${d}`); continue; }
        const only = (x, y) => x.filter(k => !y.includes(k)).slice(0, 3).join(' · ');
        const ab = only(a, b), ba = only(b, a);
        if (ab || ba) note('Regel', `R-1.1 Baustein ‚${name}‘ auf ${d0} und ${d} verschieden${ab ? ` – nur ${d0}: ${ab}` : ''}${ba ? ` – nur ${d}: ${ba}` : ''}`, `${d0} ↔ ${d}`);
      }
    }
  };
  // R-2.1: Eine Symbolleiste – mit oder ohne Suchzeile – bewegt sich beim Wischen keinen Millimeter.
  // Misst Lage und Höhe jeder sichtbaren Leiste, scrollt die Seite (und die Liste der Seitenleiste) in Schritten
  // bis über die Ränder hinaus und meldet jede Abweichung ab 0,5 px.
  const barStill = async (p, where) => {
    const bad = await p.evaluate(async R => {
      const roll = eval(R);
      const frame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const sel = '.ad-navigationbar, .ad-searchfield, .ad-searchfield-box, #side .side-head, #side .side-foot';
      const snap = () => new Map([...document.querySelectorAll(sel)].filter(e => e.getBoundingClientRect().height > 0)
        .map(e => { const b = e.getBoundingClientRect(); return [e, [b.top, b.left, b.height]]; }));
      const base = snap(), out = new Set(), y0 = roll.y;
      const name = e => (e.id ? '#' + e.id : '') + '.' + (e.className.baseVal ?? e.className).split(' ')[0];
      const cmp = step => { for (const [e, v] of snap()) { const o = base.get(e); if (!o) { out.add(`${name(e)} erscheint beim Wischen (${step})`); continue; }
        const d = v.map((x, i) => Math.abs(x - o[i])); if (Math.max(...d) >= 0.5) out.add(`Leiste ${name(e)} bewegt sich beim Wischen um ${Math.max(...d).toFixed(1)} px (${step})`); } };
      const max = roll.max;
      for (const y of [1, 40, 300, max / 2, max, max + 300, -100, 0]) { roll.to(y); await frame(); cmp('Inhalt'); }
      // Seit 4.27.0 (APD-28): auch ein Versuch, das Fenster zu rollen, bewegt nichts – die Seite rollt nie.
      if (roll.el) { scrollTo(0, 300); await frame(); if (Math.round(scrollY)) out.add(`Die Seite rollt (scrollY ${Math.round(scrollY)}) – nur der Inhalt darf rollen`); cmp('Fenster'); scrollTo(0, 0); }
      const list = document.querySelector('#side .side-list');
      if (list && list.getBoundingClientRect().height > 0) { const t0 = list.scrollTop; for (const y of [1, 200, list.scrollHeight, 0]) { list.scrollTop = y; await frame(); cmp('Seitenleiste'); } list.scrollTop = t0; }
      roll.to(y0); await frame();
      // Seit 4.12.1 (P-32/2): Safari nachgebildet – bei offener Tastatur verschiebt Safari den sichtbaren Bereich (visualViewport.offsetTop),
      // Chrome nie. Jede feste Leiste muss um genau diese Strecke mitwandern, damit sie auf dem Bildschirm an ihrem Platz bleibt.
      if (window.visualViewport) {
        const shift = 200, before = snap();
        Object.defineProperty(visualViewport, 'offsetTop', { get: () => shift, configurable: true });
        // seit 4.56.0 (APD-115/N-13, gemessen): mit Rollbereich verschiebt Safari dafür die Seite – scrollY = offsetTop (iPad 139, iPhone 75)
        const sy = Object.getOwnPropertyDescriptor(window, 'scrollY');
        if (roll.el) Object.defineProperty(window, 'scrollY', { get: () => shift, configurable: true });
        visualViewport.dispatchEvent(new Event('scroll')); await frame();
        for (const [e, v] of snap()) { const o = before.get(e); if (o && Math.abs(v[0] - o[0] - shift) >= 0.5) out.add(`Leiste ${name(e)} folgt dem von Safari verschobenen sichtbaren Bereich nicht (rückt um ${Math.round(shift - (v[0] - o[0]))} px nach oben)`); }
        delete visualViewport.offsetTop; if (roll.el) { if (sy) Object.defineProperty(window, 'scrollY', sy); else delete window.scrollY; } visualViewport.dispatchEvent(new Event('scroll')); await frame();
      }
      return [...out];
    }, ROLL);
    for (const x of bad) note('Regel', `R-2.1 ${x}`, where);
  };
  const stays = async (p, sel, where) => {
    if (!await p.locator(sel).first().evaluate(e => e.classList.contains('on')).catch(() => false)) note('Regel', `R-3.3 ${sel} bleibt nicht blau, solange sein Menü, Fenster oder seine Abfrage offen ist`, where);
  };
  // still (seit 4.13.0): ohne Abweichungen nichts ausgeben (Grundregeln in den Ablauf-Tests).
  const report = ({ still = false } = {}) => {
    compareShapes();
    for (const [lbl, m] of icons) if (m.size > 1) note('Regel', `R-10.1 ‚${lbl}‘ mit ${m.size} verschiedenen Icons – gleiche Aktion, gleiches Icon`, [...m.values()].join(' ↔ '));
    if (!found.size) { if (!still) console.log('HIG- und Regel-Prüfung: keine Abweichungen.'); return 0; }
    console.log(`HIG- und Regel-Prüfung: ${found.size} Abweichung(en)\n`);
    for (const [k, where] of found) console.log(`- ${k}\n    ${[...where].slice(0, 3).join(' · ')}${where.size > 3 ? ` · +${where.size - 3}` : ''}`);
    return 1;
  };
  // seit 4.50.0 (APD-85 Teil 4): die bisherigen Funde als Liste (‚Art: Text‘) – für Prüfungen, die selbst messen und auswerten
  const funde = () => [...found.keys()];
  return { measure, stays, shape, barStill, rotate, sideKeep, sideTopKeep, safe, note, report, checkText, funde };
}
