// Prüfungen der Bean liveregion (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs liveregion. Die Fälle T-8 (APD-135) stammen aus tests/katalog.mjs.
// Anderswo geprüft (R-1.8): Namen, Rollen und Fokus in menu, presentation, sheet, alert, navigationbar und splitview; was angesagt wird, in searchfield, sidebarlist, field und pathmonitor. Nur am Gerät: ob VoiceOver es liest.
import { liveregionHandle } from './handle.mjs';

const behaviour = { dark: false };
const region = (host, text) => ({ in: host, text, live: 'polite', whole: 'true' });
const tap = async (t, id) => { await t.page.locator(id).click(); await t.settle(); };

export default {
  invisible: 'der Ansage-Bereich ist mit Absicht nicht zu sehen, nur zu hören (R-1.8)',
  objects: () => ({ liveregion: AD.liveregion }),
  steps: [
    ['Jetzt ansagen', async t => {
      const h = liveregionHandle(t.page); await tap(t, '#bkLrJetzt'); t.is('APD-135/T-8 höflich, ein Bereich auf der Seite', await h.look(), [region('BODY', 'Drei Treffer')]); t.is('gemeldet', await t.events(), ['announce · Drei Treffer']);
      t.is('R-1.8 unsichtbar, aber vorgelesen', await h.hidden(), { size: [1, 1], clip: 'inset(50%)', display: 'block', visibility: 'visible' });
    }],
    ['Derselbe Text noch einmal', async t => { const h = liveregionHandle(t.page); await h.watch(); await tap(t, '#bkLrJetzt'); t.is('APD-135/T-8 erst geleert, dann neu gesetzt', await h.seen(), ['', 'Drei Treffer']); }],
    ['Nach einer Pause', async t => { const h = liveregionHandle(t.page); await tap(t, '#bkLrPause'); t.is('APD-135/T-8 delay 700', await h.look(), [region('BODY', 'Zwei Treffer')]); }],
    // 5 s laufen nur mit elapse(): so ist die Pause genau zu prüfen
    ['Pause abwarten', async t => { const h = liveregionHandle(t.page); await h.announce('Später', { delay: 5000 }); await t.elapse(4900); t.is('APD-135/T-8 kurz vorher noch der alte Text', await h.text(), 'Zwei Treffer'); await t.elapse(200); t.is('dann der neue', await h.text(), 'Später'); }, behaviour],
    ['Neue ersetzt wartende', async t => {
      const h = liveregionHandle(t.page); await h.announce('Kommt nie', { delay: 5000 }); await h.announce('Kommt gleich'); await t.settle(); await t.elapse(6000); t.is('APD-135/T-8', await h.text(), 'Kommt gleich');
      await h.watch(); await t.page.evaluate(() => { AD.liveregion.announce('Eins'); AD.liveregion.announce('Zwei'); }); await t.settle(); t.is('zwei hintereinander, nur die letzte', await h.seen(), ['', 'Zwei']);
    }, behaviour],
    ['Neue ersetzt geleerte', async t => {
      const seen = await t.page.evaluate(async () => { const a = document.querySelector('body > .live-region'), said = []; new MutationObserver(() => said.push(a.textContent)).observe(a, { childList: true }); AD.liveregion.announce('Eins'); while (a.textContent) await new Promise(r => setTimeout(r)); AD.liveregion.announce('Zwei'); await window.__idle(); return said.filter((x, i) => x !== said[i - 1]); });
      t.is('schon geleert, noch nicht gesetzt: der alte Text kommt nicht mehr', seen, ['', 'Zwei']);
    }, behaviour],
    ['Im Hinweisfenster', async t => { const h = liveregionHandle(t.page), before = await h.text(); await tap(t, '#bkLrFenster'); t.is('APD-135/T-8 im offenen Hinweisfenster, die Seite schweigt', await h.look(), [region('msg', 'Im Hinweisfenster angesagt'), region('BODY', before)]); }],
    ['Hinweisfenster zu', async t => { const h = liveregionHandle(t.page); await t.page.locator('#msg [data-x]').click(); await t.settle(); await h.announce('Wieder auf der Seite'); await t.settle(); t.is('danach wieder auf der Seite', await h.text(), 'Wieder auf der Seite'); }],
    ['Im Fenster', async t => {
      const h = liveregionHandle(t.page); await t.page.evaluate(() => AD.presentation.present('sheet', `<form method="dialog">${AD.dlgHead('Fenster')}<div class="dlg-body"><p>Inhalt</p></div></form>`, {})); await t.settle(); await h.announce('Im Fenster'); await t.settle(); t.is('im offenen Fenster', await h.text('dlg'), 'Im Fenster');
      await t.page.evaluate(() => { AD.alert.showModal('Darüber', 'Text'); AD.liveregion.announce('Ganz oben'); }); await t.settle(); t.is('Meldung über dem Fenster: im obersten', [await h.text('msg'), await h.text('dlg'), await h.text()], ['Ganz oben', 'Im Fenster', 'Wieder auf der Seite']);
      await t.page.locator('#msg [data-x]').click(); await t.settle(); await h.announce('Wieder im Fenster'); await t.settle(); t.is('Meldung zu: im Fenster', await h.text('dlg'), 'Wieder im Fenster');
      await h.announce('Seite', { delay: 5000 }); await t.page.locator('#dlgX').click(); await t.settle(); await t.elapse(6000); t.is('Fenster zu, während die Ansage wartet: auf der Seite', await h.text(), 'Seite');
    }, behaviour],
  ],
  counterchecks: {
    rule: { red: ['test'], both: true, file: 'beans/liveregion/bean.js', from: "a.textContent = '';", to: '', steps: ['Jetzt ansagen', 'Derselbe Text'] },
    behaviour: { red: ['test', 'compare'], file: 'beans/liveregion/bean.js', from: 'msg.open ? msg : dlg.open ? dlg : root', to: 'root', steps: ['Jetzt ansagen', 'Im Hinweisfenster'] },
    structure: { red: ['compare'], file: 'beans/liveregion/bean.js', from: "a.setAttribute('aria-atomic', 'true');", to: "a.setAttribute('aria-atomic', 'true'); a.title = 'x';", steps: ['Nach einer'] },
  },
};
