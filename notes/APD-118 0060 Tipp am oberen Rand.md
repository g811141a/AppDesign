# APD-118/X-8 – Tipp am oberen Rand auf eine andere Schaltfläche (Sitzung AppDesign 0060)

**Stand 22.12.2026** · nur in einer Kopie ausprobiert, `v5/` und `fassung/` sind unverändert.

**Befund:** iPhone quer, Menü offen, Tipp bis y 20 auf eine andere Schaltfläche derselben Kopfzeile. Sie ist frei (R-1.4) und wirkt nur über den Klick, Safari schickt dort keinen (Designrichtlinie 13). Das Menü bleibt offen.

| Fall (Chromium und WebKit gleich) | heute | mit Ergänzung |
|---|---|---|
| Vorlage, `bausteine-pruefseite` Teil `schicht-oben` | rot, 1 Fehler (APD-118/X-8) | grün |
| Reiselogbuch 3.73.0, Mehr offen, ‚Ausgabe‘ bei y 15 | Menü bleibt offen | Menü zu |
| Reiselogbuch 3.73.0, Mehr offen, ‚Ausgabe‘ bei y 25 | Ausgabe-Menü öffnet | Ausgabe-Menü öffnet |
| `bean-katalog` Teil `presentation` | – | grün |

Der fehlende Klick ist nachgebildet, am Gerät ist es nicht geprüft. Offen für den Bau: eine Prüfung im Reiselogbuch bei y 15 und y 25, eine Gegenprobe und ein fester Name für die Wartezeit (100 ms, hier `SCHICHT_KLICK_MS / 7`).

**Ergänzung in `ui.js` (Bean `presentation`, `lochTipp`)**

```diff
@@ -4890,6 +4890,5 @@
     if (!bar || !e.isPrimary || e.button > 0 || !bar.contains(e.target)) return;
     const k = e.target.closest('button, a, input');
-    if (k && k !== h.source) return;
-    lochTipp = { h, id: e.pointerId, x: e.clientX, y: e.clientY };
+    lochTipp = { h, id: e.pointerId, x: e.clientX, y: e.clientY, other: !!k && k !== h.source };
   }, true);
   addEventListener('pointercancel', () => { lochTipp = null; }, true);
@@ -4897,4 +4896,5 @@
     const t = lochTipp; lochTipp = null;
     if (!t || t.id !== e.pointerId || !t.h.open || Math.hypot(e.clientX - t.x, e.clientY - t.y) > SCHICHT_WEG) return;
+    if (t.other) { setTimeout(() => { if (t.h.open) remove(t.h, 'user', { restoreFocus: true }); }, SCHICHT_KLICK_MS / 7); return; }
     klickVerschlucken(e.clientX, e.clientY);
     remove(t.h, 'user', { restoreFocus: true });
```

**Probe im Reiselogbuch** (Kopien von AppDesign und Reiselogbuch in den Ordnern `heute` und `fix` daneben; Aufruf `node rlb.mjs heute webkit`)

```js
import { createRequire } from 'module';
const pw = createRequire('/home/user/ReiseLogBuch/tests/')('playwright');
const trip = { id: 'a', title: 'Australien', participants: 'G', start: '2026-08-24', end: '2026-08-26', transport: ['flug'], days: { '2026-08-24': { program: 'x' } } };
const [,, v, br] = process.argv;
const b = await pw[br].launch(); const c = await b.newContext({ viewport: { width: 852, height: 393 }, ...(br === 'chromium' ? { isMobile: true } : {}) }); const p = await c.newPage();
await p.addInitScript(() => addEventListener('click', e => { if (e.isTrusted && e.clientY < 21) { e.preventDefault(); e.stopImmediatePropagation(); } }, true));
await p.goto(`file://${import.meta.dirname}/${v}/ReiseLogBuch/index.html`);
await p.evaluate(x => localStorage.setItem('reiselogbuch.v1', JSON.stringify({ settings: { lastBackup: Date.now(), lastTrip: 'a' }, trips: [x] })), trip);
await p.reload(); await p.waitForTimeout(600);
if (!await p.locator('#mainMore').isVisible()) { await p.locator('#side .side-row').first().click(); await p.waitForTimeout(800); }
const st = () => p.evaluate(() => [...document.querySelectorAll('.menu:not(.zu-geist)')].map(m => m.querySelectorAll('.mi').length + ' Einträge: ' + m.querySelector('.mi')?.textContent.trim()).join(' | ') || 'kein Menü');
const r = async s => { const x = await p.locator(s).boundingBox(); return [x.x + x.width / 2, x.y, x.y + x.height]; };
for (const y of [25]) /* oder 15, je ein Aufruf */ {
  const m = await r('#mainMore'), a = await r('#shareBtn');
  await p.mouse.click(m[0], 25); await p.waitForTimeout(500); const vor = await st();
  await p.mouse.click(a[0], y); await p.waitForTimeout(700);
  console.log(`${v} ${br} · Ausgabe y ${y} (Schaltfläche ${a[1]}–${a[2]}) · vorher: ${vor} · nachher: ${await st()}`);
  await p.keyboard.press('Escape'); await p.waitForTimeout(400); await p.keyboard.press('Escape'); await p.waitForTimeout(900);
}
await b.close();
```
