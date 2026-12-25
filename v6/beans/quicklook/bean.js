// R-6.2 (seit 4.11.3): Mustertabelle der Ausgabe (Designrichtlinie allgemein 10) – eine Quelle für jede Ausgabe, Vorschau und
// jeden Bericht (z. B. HTML-Ausgabe des Reiselogbuchs, Abgleichbericht): Systemschrift 11 pt, h1 20 pt, h2 14 pt, Tabellen
// mit Linien 1 px #999 (außen und Kopf #a5a5a5), Kopf fett mit dem Kopfverlauf von oben Weiß nach unten #d9d9d9 (seit 4.57.0, RLB-120:
// #ffffff 0 %, #ffffff 25 %, #f6f6f6 50 %, #e9e9e9 75 %, #d9d9d9 100 %), jede zweite Zeile #f5f5f5, Zeilen nicht über
// Seitenumbrüche teilen, dezente letzte Zeile 9 pt grau. scope: Klasse des Inhalts (z. B. '.rt').
const outputCss = scope => `
  ${scope} { font: 11pt/1.4 -apple-system, "Segoe UI", Roboto, Arial, sans-serif; color: #000; }
  ${scope}, ${scope} * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  ${scope} h1 { font-size: 20pt; margin: 0 0 8px; }
  ${scope} h2 { font-size: 14pt; margin: 20px 0 6px; break-after: avoid; page-break-after: avoid; }
  ${scope} table { border-collapse: collapse; }
  ${scope} .ict { display: inline-block; max-width: 100%; }
  ${scope} .ict .az-n { white-space: nowrap; }
  ${scope} .meta td { border: none; padding: 1px 16px 1px 0; vertical-align: top; }
  ${scope} table.grid { width: 100%; margin-top: 12px; table-layout: auto; }
  ${scope} table.grid.fit { width: auto; }
  ${scope} table.grid th, ${scope} table.grid td { border: 1px solid #999; padding: 6px 8px; vertical-align: top; text-align: left; }
  ${scope} table.grid thead th { background: linear-gradient(to bottom, #ffffff 0%, #ffffff 25%, #f6f6f6 50%, #e9e9e9 75%, #d9d9d9 100%); border-color: #a5a5a5; font-weight: 700; }
  ${scope} table.grid tr > :first-child { border-left-color: #a5a5a5; }
  ${scope} table.grid tr > :last-child { border-right-color: #a5a5a5; }
  ${scope} table.grid tbody:last-child tr:last-child > * { border-bottom-color: #a5a5a5; }
  ${scope} table.grid tbody tr:nth-child(even) { background: #f5f5f5; }
  ${scope} table.grid td.nw { white-space: nowrap; }
  ${scope} table.grid td.num, ${scope} table.grid th.num { text-align: right; white-space: nowrap; }
  ${scope} table.grid tr { break-inside: avoid; }
  ${scope} .created { margin-top: 28px; font-size: 9pt; color: #6b6b6b; }`;
/* ===== part ===== */
/* ---------- AD-Bean quicklook: Vorschau, Teilen und PDF (seit 5.17.0, APD-149 Stufe 2, APD-142/J-2, R-6.2, R-6.3, R-6.4, R-10.8, R-1.13) ---------- */

// Seit 5.17.0 (APD-149 Stufe 2, zugleich APD-142 Schritt 5; Vorlage arbeit/APD-149 Stufe 2 0057 Entscheidungsvorlage.md, Möglichkeit a, Prüfungen APD-149/S-35
// bis APD-149/S-43, APD-149/T-18 bis APD-149/T-22): der ganze Ablauf einer Ausgabe – bis 5.16.1 dreimal im Code (Reiselogbuch, Abgleichbericht, verkürzt in der Vorlage). Die App gibt
// nur Inhalt und Dateinamen. Vorbild QLPreviewController (Quick Look): die fertige Vorschau bekommt von der App nur Datei und Titel; complete nach
// UIActivityViewController (completionWithItemsHandler), orientation nach UIPrintInfo.
//   - Vorschau: breites Fenster des Stapels (AD-Bean presentation), immer hell, Dateiname unter dem Titel, Kapsel [PDF · Teilen] aus den Befehlen; der Inhalt ist
//     mindestens pageWidth breit und wischt seitlich (R-6.4). Links öffnen in einem neuen Fenster.
//   - Teilen: HTML-Datei über das Teilen-Menü, direkt im Antippen; laufende Aktion des Stapels – die Quelle bleibt getönt, bis die Meldung zu ist. Läuft schon eine
//     Aktion (H-8), geschieht nichts.
//   - PDF: Drucken-Menü, Dateiname als Seitentitel. Das Drucken-Menü meldet kein Ergebnis: complete kommt, sobald es aufgeht (beforeprint); übergeht iOS
//     print() (App vom Home-Bildschirm, RLB-124), kommt keins. Seitentitel zurück bei afterprint, spätestens wenn die Meldung schließt; dann wird auch der
//     Druckbereich (#printout, design.css) geleert – der Abgleichbericht räumte bis 5.16.1 nur bei afterprint auf (D-2).
//   - Seitenlage: @page steht nur im Druckbereich, zwei Exemplare stören sich nicht. Maße statt der Wörter landscape und portrait, die Safari laut MDN nicht kennt.
//   - Meldung im Hinweisfenster (AD-Bean alert, R-10.8); mit backup als Hinweis-Kasten (AD-Bean notice), darunter die Erinnerung, solange heute noch kein Backup
//     erstellt wurde – nie nach Abbruch oder Fehler.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createQuicklook({ item, commands, prefix, orientation, pageWidth, backup }) – item (Pflicht): Funktion → { title, name, html, css }: Titel der Meldung,
//     Dateiname ohne Endung, Inhalt, CSS des Inhalts (unter seiner eigenen Klasse, Designrichtlinie 10); gefragt bei jedem Öffnen, Teilen und Drucken neu.
//     commands (Pflicht): AD-Bean commands – dort stehen danach <prefix>.preview, .html, .pdf und .share für Menüs und Kopfzeilen
//   q.open (nur lesen) · q.preview(source) · q.share(source) · q.print(source) – source wie bei present ({ command } bzw. { sourceItem }), sonst die Schaltfläche
//     des Befehls; bei offener Vorschau die in der Vorschau
//   q.on('complete', ({ item, activityType, completed }) => …) → abmelden – item: das Ergebnis der Funktion item; activityType 'share' | 'print'
// CSS nur unter .ad-quicklook (Rollbereich der Vorschau) und .ad-quicklook-page (Seite).
const PAGE_SIZE = { portrait: '210mm 297mm', landscape: '297mm 210mm' };
const PREVIEW_TITLE = Symbol('previewTitle');   // nur in ui.js: anderer Titel des Fensters statt ‚Vorschau‘ (Abgleichbericht)
let printCleanup = null;   // räumt den laufenden Druck auf – der Druckbereich gehört allen Exemplaren
function createQuicklook({ item, commands, prefix = 'output', orientation = 'portrait', pageWidth = 760, backup = null } = {}) {
  const listeners = { complete: new Set() };
  let sheet = null;
  const p = () => commands.presentation;
  const isOpen = () => !!sheet?.open;
  const current = () => item() || null;
  const styleOf = it => it.css ? `<style>${it.css}</style>` : '';
  const complete = (it, activityType, completed) => presentationEmit(listeners.complete, { item: it, activityType, completed });
  // Quelle ohne Angabe: die Schaltfläche des Befehls – bei offener Vorschau die im Fenster, nicht eine gleiche in der Kopfzeile dahinter
  const sourceOf = name => isOpen() ? { sourceItem: `#${dlg.id} [data-command="${CSS.escape(`${prefix}.${name}`)}"]` } : { command: `${prefix}.${name}` };
  function showResult(it, fileName, result, source) {
    let message = shareResultText(result, fileName);
    if (backup) {
      // die Kästen sind fertig, bevor das Hinweisfenster aufgeht – alert rechnet Breite und Lage beim Öffnen (P-124/F-1)
      const boxes = document.createDocumentFragment();
      const box = id => { const b = document.createElement('div'); b.className = 'step'; b.id = id; boxes.append(b); return b; };
      createNotice(box('result'), { message });
      if (!backup.today && result !== 'aborted' && result !== 'error') backup.remind(box('reminder'));
      message = boxes;
    }
    return p().present('alert', { title: it.title, message }, source);
  }
  const bean = {
    get item() { return item; }, get commands() { return commands; }, get prefix() { return prefix; },
    get orientation() { return orientation; }, get pageWidth() { return pageWidth; }, get backup() { return backup; },
    get open() { return isOpen(); },
    preview(source) {
      const it = current(); if (!it) return;
      const title = it[PREVIEW_TITLE] || 'Vorschau';
      const h = p().present('sheet', `
    <form method="dialog">
      ${dlgHead(title, { sub: esc(it.name), check: false, right: '<span class="grp"></span>' })}
      <div class="dlg-body ad-quicklook"><div class="ad-quicklook-page">${styleOf(it)}${it.html}</div></div>
    </form>`, { ...(source || { command: `${prefix}.preview` }), wide: true });
      const body = h.el.querySelector('.ad-quicklook'), page = body.firstElementChild;
      body.dataset.adBean = 'quicklook';
      page.style.minWidth = `${pageWidth}px`;
      page.querySelectorAll('a[href]').forEach(a => { a.target = '_blank'; a.rel = 'noopener'; });
      sheet = h;
      const off = commands.toolbar(h.el.querySelector('.dlg-head .grp'), [{ command: `${prefix}.pdf`, title: 'PDF' }, { command: `${prefix}.share`, prominent: true }], { label: title });
      h.on('dismiss', () => { off(); if (sheet === h) sheet = null; });
    },
    share(source = sourceOf('share')) {
      if (p().stack.some(h => h.kind === 'activity')) return;   // H-8: es läuft schon eine Aktion
      const it = current(); if (!it) return;
      const file = { name: `${it.name}.html`, type: 'html', content: `<!doctype html>
<html lang="de"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(it.name)}</title>
<style>body { margin: 24px; background: #fff; color: #000; } @media print { body { margin: 0; } }</style>
${styleOf(it)}</head>
<body>${it.html}</body></html>` };
      const sharing = shareFiles([file]);   // direkt aus dem Antippen heraus, sonst blockiert Safari das Teilen-Menü
      const h = p().present('activity', () => sharing, source);
      h.result.then(result => {
        complete(it, 'share', result === 'shared' || result === 'downloaded');
        showResult(it, file.name, result, { from: h });
      });
    },
    print(source = sourceOf('pdf')) {
      const it = current(); if (!it) return;
      printCleanup?.();
      const h = showResult(it, `${it.name}.pdf`, 'print', source);
      let area = document.getElementById('printout');
      if (!area) { area = document.createElement('div'); area.id = 'printout'; document.body.append(area); }
      area.innerHTML = `<style>@page { size: ${PAGE_SIZE[orientation] || PAGE_SIZE.portrait}; margin: 12mm; }</style>${styleOf(it)}${it.html}`;
      const title = document.title;
      document.title = it.name;
      const restoreTitle = () => { removeEventListener('afterprint', restoreTitle); if (document.title === it.name) document.title = title; };
      const opened = () => { removeEventListener('beforeprint', opened); complete(it, 'print', true); };
      const cleanup = () => {
        if (printCleanup !== cleanup) return;
        printCleanup = null;
        removeEventListener('beforeprint', opened);
        restoreTitle();
        area.innerHTML = '';
      };
      printCleanup = cleanup;
      addEventListener('afterprint', restoreTitle);
      addEventListener('beforeprint', opened);
      h.result.then(cleanup);
      setTimeout(() => { if (printCleanup === cleanup) window.print(); }, 50);
    },
    on(name, fn) { const s = listeners[name]; return s ? presentationListen(s)(fn) : () => {}; },
  };
  if (typeof item !== 'function' || !commands?.add) { console.error('quicklook: item (Funktion) und commands sind Pflicht'); return bean; }
  commands
    .add({ id: `${prefix}.preview`, label: 'Vorschau', icon: 'eye', execute: () => bean.preview() })
    .add({ id: `${prefix}.html`, label: 'HTML', icon: 'file-code', subtitle: 'Im Teilen-Menü ‚In Dateien sichern‘ wählen', execute: () => bean.share({ command: `${prefix}.html` }) })
    // Hinweis seit Reiselogbuch 3.55.1 (RLB-124/W-1): iOS 27 übergeht print() in der App vom Home-Bildschirm; die Funktion bleibt
    .add({ id: `${prefix}.pdf`, label: 'PDF (mit iOS 27 zurzeit nicht möglich)', shortTitle: 'PDF', icon: 'file-text', subtitle: 'Im Drucken-Menü Teilen, dann ‚In Dateien sichern‘',
      execute: () => bean.print() })
    .add({ id: `${prefix}.share`, label: 'Teilen', icon: 'share', execute: () => bean.share() });
  return bean;
}

