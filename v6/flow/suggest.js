/* ---------- Ähnlichster Name bei einem Tippfehler (Zentralkern-Architektur 6.2) ---------- */

// nearest('decimall', ['decimal', 'textview']) → 'decimal', null wenn nichts ähnlich ist. Gezählt wird, wie viele Zeichen falsch, zu viel, zu wenig oder mit dem Nachbarn vertauscht sind:
// höchstens jedes dritte. Sonst genügt ein Anfang aus mindestens drei Zeichen, z. B. ‚date‘ für ‚datepicker‘
function nearest(name, names) {
  const wrong = (a, b) => {
    let before, last = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const row = [i];
      for (let j = 1; j <= b.length; j++) {
        row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
      }
      before = last; last = row;
    }
    return last[b.length];
  };
  const small = String(name).toLowerCase(), limit = Math.max(1, Math.floor(small.length / 3));
  const best = names.map(n => ({ n, count: wrong(small, n.toLowerCase()) })).filter(x => x.count <= limit).sort((a, b) => a.count - b.count)[0];
  return best?.n ?? (small.length >= 3 && names.find(n => n.toLowerCase().startsWith(small)) || null);
}
// Ende einer Meldung: ‚ gibt es nicht, gemeint ist ‚decimal‘?‘
const notThere = (name, names) => { const n = nearest(name, names); return `‚${name}‘ gibt es nicht${n === null ? '' : `, gemeint ist ‚${n}‘?`}`; };
