/* ---------- AD-Bean scrollanchor: Lage einer Liste (seit 5.10.0, APD-142/J-8, J-9, R-7.1, R-8.1, R-1.13) ---------- */

// Seit 5.10.0 (APD-142 Schritt 3, Wortlaut arbeit/APD-142 0038 Wortlaut scrollanchor.md, Designrichtlinie 15.4 ‚Lage der Liste‘ und 13): die Lage der Liste
// der Seitenleiste (iPhone: Startliste) als AD-Bean (Navigation und Suche) – bis 5.9.0 im Reiselogbuch (3.66.0: keepSideScroll, sideHold, sideTop, sideKept,
// sideFollow, sideRestore, sideTurning), die Vorlage hatte keine. Vorbild der Kennung: CSS Scroll Anchoring (overflow-anchor), das Safari nicht kann.
// Verhalten wie Reiselogbuch 3.66.0 (Umzug, kein neues Verhalten):
// - restore() nach jedem Aufbau: die Liste steht, wo sie stand; der gewählte Eintrag (current) rückt ganz ins Bild – nicht unter Kopf oder das feste
//   Element insetBottom (z. B. die Backup-Kachel); bei großer Schrift genügt sein Anfang (seit Reiselogbuch 3.35.0, RLB-101).
// - hold(change): die Liste bleibt genau stehen, auch wenn der gewählte Eintrag außerhalb liegt (seit Reiselogbuch 3.58.1, P-120/F-2); gilt nur für den
//   Neuaufbau in change. Läuft er, während turning gilt (Neuaufbau beim Wechsel des Aufbaus nach einem Drehen, W-4), bleibt oben derselbe Eintrag im
//   selben Abstand (top – auch wenn sich bei großer Schrift mit der Breite die Höhen der Kacheln ändern), sichtbar gehalten wird nur die Kachel eines
//   offenen Menüs bzw. einer Sprechblase (die zuletzt gehaltene Quelle der AD-Bean sourcehighlight in der Liste; seit Reiselogbuch 3.61.0, RLB-132).
// - reset(): beim nächsten Aufbau ganz nach oben.
// - Gemerkt wird nur, wohin du rollst bzw. die Bean bewusst rollt (seit Reiselogbuch 3.59.2, RLB-129): kürzt der Browser beim Drehen den Rollweg,
//   ändert das die gemerkte Lage nicht (kept) – zurück in der alten Lage steht oben wieder derselbe Eintrag; reicht der Rollweg nicht, bleibt der
//   vorige oberste Eintrag ganz sichtbar. Ein Rollen gilt nicht als deines, solange turning gilt (keepTurning, KEEP_TURN_MS nach dem letzten resize).
// - Wählst du nach einem Drehen einen Eintrag, solange die Liste noch steht, wo das Drehen sie hingestellt hat (kept), hält das nächste Drehen ihn im
//   Bild, bis du rollst (follow, RLB-129/T-6); sonst bleibt oben derselbe Eintrag (RLB-114/Y-7).
// - Ohne Neuaufbau stellt die Bean die Liste in ihrem resize-Hörer zurück; am iPad meldet Safari resize, bevor die feste Seitenleiste ihre neue Höhe
//   hat – darum noch einmal, sobald die Liste ihre neue Größe hat (ResizeObserver, solange turning gilt; seit Reiselogbuch 3.59.3, RLB-130).
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createScrollanchor(list, { rows, current, insetBottom }) – list: Selektor der Liste; rows ('[data-id]', Selektor der Kacheln, ihr data-id ist der
//   Schlüssel), current ('.current', der gewählte Eintrag), insetBottom ('', festes Element über dem unteren Rand der Liste) – alle bei jedem Messen
//   frisch gesucht (die App schreibt die Liste bei jedem Aufbau neu)
//   a.top (nur lesen) – oberster sichtbarer Eintrag { id, offset }, null = keiner · a.turning (nur lesen) – gerade gedreht
//   a.hold(change) · a.restore() · a.reset() · a.reveal(row)
function createScrollanchor(list, { rows = '[data-id]', current = '.current', insetBottom = '' } = {}) {
  let scroll = 0, holding = false, turn = false, anchor = null, top = null, kept = false, follow = null;
  const listEl = () => { const l = typeof list === 'string' && list ? document.querySelector(list) : null; if (l) l.dataset.adBean = 'scrollanchor'; return l; };
  const rowOf = (l, id) => id == null ? null : [...l.querySelectorAll(rows)].find(r => r.dataset.id === id) || null;
  // oberster sichtbarer Eintrag der Liste und sein Abstand zur Oberkante – merken bzw. wiederherstellen (seit Reiselogbuch 3.59.1, RLB-128)
  const note = l => {
    if (!l.clientHeight) return;   // Liste ausgeblendet: nichts zu messen, es bleibt der letzte Stand
    const t = l.getBoundingClientRect().top, r = [...l.querySelectorAll(rows)].find(x => x.getBoundingClientRect().bottom > t + 1);
    top = r ? { id: r.dataset.id, offset: r.getBoundingClientRect().top - t } : null;
  };
  const topHold = l => {
    const r = top && l.clientHeight && rowOf(l, top.id);
    if (!r) return;
    const at = () => r.getBoundingClientRect().top - l.getBoundingClientRect().top;
    l.scrollTop += at() - top.offset;
    // reicht der Rollweg nicht (der Browser kürzt scrollTop), bleibt der Eintrag ganz sichtbar (RLB-129)
    if (Math.abs(at() - top.offset) > 1 && at() < 0) l.scrollTop += at();
  };
  // Rollt die Liste nur so weit, dass die Kachel ganz sichtbar ist (nicht unter Kopf oder insetBottom)
  const reveal = (l, r) => {
    const lr = l.getBoundingClientRect(), b = r.getBoundingClientRect();
    const tile = insetBottom ? document.querySelector(insetBottom)?.getBoundingClientRect() : null;
    const bottom = Math.min(lr.bottom, tile ? tile.top : lr.bottom);
    // ist die Kachel bei großer Schrift höher als der Platz, genügt ihr Anfang – steht er im Bild, bleibt die Liste (RLB-101)
    if (b.height > bottom - lr.top - 12) { if (b.top < lr.top + 6 || b.top > bottom - 40) l.scrollTop += b.top - lr.top - 6; }
    else if (b.top < lr.top + 6) l.scrollTop += b.top - lr.top - 6;
    else if (b.bottom > bottom - 6) l.scrollTop += b.bottom - bottom + 6;
  };
  // der zuletzt gewählte Eintrag bleibt nach dem Drehen im Bild, solange du seither nicht gerollt hast (RLB-129/T-6)
  const followInView = l => { const r = follow && rowOf(l, follow); if (r && l.clientHeight) reveal(l, r); };
  // Kachel der Liste, an der ein Menü bzw. eine Sprechblase offen ist: die zuletzt gehaltene Quelle der AD-Bean sourcehighlight, die eine Kachel der
  // Liste ist; ist das Element nach einem Neuaufbau nicht mehr im Dokument, gilt die Kachel mit derselben data-id (RLB-132)
  const menuRow = l => {
    if (!l || !document.querySelector('.menu, .pop')) return null;
    for (const item of sourcehighlight.heldItems.reverse()) {
      let e = typeof item === 'string' ? document.querySelector(item) : item;
      if (e instanceof Element && !e.isConnected) e = e.dataset.id ? rowOf(l, e.dataset.id) : null;
      if (e instanceof Element && l.contains(e) && e.matches(rows)) return e;
    }
    return null;
  };
  const onScroll = e => {
    const l = e.currentTarget;
    if (Math.abs(l.scrollTop - scroll) < 1) return;   // eigenes Setzen bzw. keine Bewegung
    scroll = l.scrollTop;
    if (keepTurning()) return;   // beim Drehen vom Browser erzwungen: die gemerkte Lage bleibt (RLB-129)
    kept = false; follow = null; note(l);
  };
  // ohne Neuaufbau nach einer Größenänderung: oben derselbe Eintrag, die gemerkte Lage bleibt (bis 5.9.0 sideRestore im Reiselogbuch)
  const settle = () => {
    const l = listEl();
    if (!l?.clientHeight) return;
    topHold(l);
    followInView(l);
    const r = menuRow(l); if (r) reveal(l, r);
    scroll = l.scrollTop; kept = true;
  };
  const seen = new WeakMap();   // Liste → Größe beim Beobachten (die erste Meldung des ResizeObserver ist keine Größenänderung)
  const size = l => `${l.clientWidth}x${l.clientHeight}`;
  const ro = window.ResizeObserver ? new ResizeObserver(entries => {
    let changed = false;
    for (const { target } of entries) if (seen.get(target) !== size(target)) { seen.set(target, size(target)); changed = true; }
    if (changed && keepTurning()) settle();
  }) : null;
  const watch = l => { if (seen.has(l)) return; seen.set(l, size(l)); ro?.observe(l); l.addEventListener('scroll', onScroll); };
  function restore() {
    const l = listEl();
    if (!l) return;
    watch(l);
    l.scrollTop = scroll;
    if (turn) topHold(l);
    const before = l.scrollTop;
    const cur = holding ? (anchor ? rowOf(l, anchor) : null) : l.querySelector(current);
    if (cur) reveal(l, cur);
    if (!holding) follow = kept ? l.querySelector(current)?.dataset.id || null : null;
    if (turn) followInView(l);
    scroll = l.scrollTop;
    if (turn) kept = true;
    else if (!keepTurning() && (!kept || Math.abs(l.scrollTop - before) > 1)) { kept = false; note(l); }
  }
  addEventListener('resize', settle);
  return {
    get top() { return top && { ...top }; },
    get turning() { return keepTurning(); },
    hold(change) {
      const t = keepTurning();
      anchor = t ? menuRow(listEl())?.dataset.id || null : null;
      holding = true; turn = t;
      try { return change(); } finally { holding = turn = false; anchor = null; }
    },
    restore,
    reset() { scroll = 0; },
    reveal(row) { const l = listEl(), r = typeof row === 'string' ? l?.querySelector(row) : row; if (l && r instanceof Element && l.contains(r)) reveal(l, r); },
  };
}

