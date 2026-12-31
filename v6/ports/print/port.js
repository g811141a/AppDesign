/* ---------- Anschluss print: Drucken-Menü öffnen (R-6.4, RLB-124, Zentralkern-Architektur 10) ---------- */

// printPort.print({ opened, closed, finished }) → Funktion, die diesen Druck beendet. Was gedruckt wird, stellt vorher die Bean in die Seite
//   opened: das Drucken-Menü geht auf · closed: es ist zu · finished: der Druck ist beendet, die Bean räumt auf
//   Ob gedruckt wurde, meldet kein Browser. iOS 27 übergeht das Drucken in der App vom Home-Bildschirm ganz, dann kommt nur finished. Deshalb sind es Meldungen und kein Ergebnis
// printPort.finish() beendet den laufenden Druck, falls es einen gibt. Es läuft höchstens einer, denn die Seite hat nur einen Druckbereich.
const printPort = (() => {
  let current = null;
  const port = {
    print({ opened, closed, finished } = {}) {
      port.finish();
      const events = new AbortController(), once = { once: true, signal: events.signal };
      const end = () => { if (current !== end) return; current = null; events.abort(); finished?.(); };
      current = end;
      addEventListener('beforeprint', () => opened?.(), once);
      addEventListener('afterprint', () => closed?.(), once);
      setTimeout(() => { if (current === end) window.print(); }, 50);
      return end;
    },
    finish() { current?.(); },
  };
  return port;
})();
