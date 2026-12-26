// AppDesign · Safari-Modell (Zusammenarbeit 0 Nr. 20, APD-27): das eine Modell, nach dem alle Prüfungen Safari am iPhone
// nachbilden. Jede Abweichung vom Gerät wird hier korrigiert, nie nur in einer Prüfung. Grundlage ist die Messung P-57
// (arbeit/APD-27 Auswertung P-57.md, iOS 26.6.2, Home-Bildschirm); jede Eigenheit steht mit Abschnitt dabei.
// Einbinden im Prüfskript der App (nach dem Laden der Seite; neu laden entfernt das Modell):
//   import { safariModell } from '../../AppDesign/tests/safari.mjs';
//   await safariModell(p, 'iPhone hoch');                  // Modell in die Seite setzen (Tastatur zu)
//   await p.evaluate(() => __safari.tastatur(true));        // Tastatur auf (z. B. nach dem Antippen der Lupe)
//   await p.evaluate(() => __safari.bilder(true));          // ab jetzt je Bild die Lage der festen Leisten auf dem Bildschirm
//   const r = await p.evaluate(() => __safari.bilder(false)); // [{ t, sy, vt, ...lage }] aufgezeichnete Bilder
//
// Das Modell (Chromium kennt nur einen Bereich; Safari hat zwei):
// - Layout-Bereich (L, Höhe innerHeight): an ihm hängen feste Leisten (position: fixed). Sichtbarer Bereich (V, Höhe
//   visualViewport.height): das, was der Bildschirm zeigt; scrollY ist seine Lage. In der Prüfung ist Chromiums Rollstand V.
// - Tastatur offen (APD-27 2, 3): sichtbare Höhe 409 statt 812 (hoch, 403 px Tastatur) bzw. 126 statt 402 (quer, 276 px; seit 5.12.0 gemessen 110, 292 px, APD-169).
// - Rollt die App (scrollTo) oder Safari, bewegt sich zuerst nur V innerhalb von L; L folgt erst, wenn V an seinen Rand stößt.
//   offsetTop = V − L. Gemessen (APD-27 2): 110 → 230 ergibt offsetTop 120 (L bleibt 110), 230 → 109 ergibt 0 (L folgt auf 109).
// - Feste Leisten stehen auf dem Bildschirm bei ihrer Lage im Layout-Bereich minus offsetTop, sofort im selben Bild.
//   getBoundingClientRect misst in Safari gegen den sichtbaren Bereich (Kopfzeile −120 bei scrollY 230, --vv-top 0).
// - Safari meldet eine neue Lage (visualViewport.offsetTop, height, Ereignisse scroll/resize) erst 2 Bilder (33 ms) später
//   (APD-27 2: 35858 → 35891). Bis dahin liefert visualViewport die alten Werte.
// - Antippen einer Schaltfläche (z. B. ⓧ) nimmt dem Feld mit Fokus den Fokus; Chromium behält ihn (APD-27 2: neuer Fokus nach ⓧ).
// - Neuer Fokus bei offener Tastatur (Feld hatte den Fokus verloren, z. B. nach ⓧ): hoch rollt Safari die Seite von selbst um
//   120 px nach oben (APD-27 2: 230 → 110, offsetTop 0); quer schiebt Safari den sichtbaren Bereich um 21 px (APD-27 3), ebenso beim
//   Öffnen der Tastatur quer.
// - Nicht nachgebildet: die versetzte Lage fester Leisten in der Zeile eines scroll-Ereignisses (Messartefakt, APD-27 5);
//   innerHeight schrumpft quer je Fokus um 19 px (APD-27 3, Chromium kann innerHeight nicht ohne neue Seitengröße ändern);
//   iPad (offsetTop bleibt immer 0, APD-27 4 – dort das Modell nicht einsetzen).
// Seit 4.28.0 (APD-35, Messung tests/messungen/2026-10-19 iPhone quer Suche Fenster Gesamtausgaben.txt, Zeilen 404–408):
// - Feld mit Ziffern (inputmode decimal/numeric) quer: die Zifferntastatur lässt 170 statt 126 px sichtbar (Tastatur 232 px).
// - Antippen eines Felds im Rollbereich, das unter der Tastatur läge: Safari verschiebt den sichtbaren Bereich um den ganzen Raum
//   (offsetTop 232 = 402 − 170, die Seite selbst rollt nicht) – das Feld bleibt dabei, wo es im Rahmen steht, also unter der
//   Tastatur, bis die App den Inhalt rollt. Felder in Fenstern: nicht nachgebildet (gemessen 225 bei 276 px Raum, Regel unklar).
// - spieleAb (tests/abspielen.mjs, APD-31) setzt sichtbare Höhe und offsetTop aus einer Messdatei: __safari.setze({ h, top }).
// Seit 4.28.1 (APD-36, Testfall-Liste arbeit/APD-36 Testfall-Liste.md APD-36/S-1 bis APD-36/S-4; Messungen 2026-10-20 iPhone hoch und iPad quer, Fenster ‚Ort‘):
// - APD-36/S-1 Jedes Feld mit Fokus unter der künftigen Tastatur – im Inhalt und in Fenstern – verschiebt den sichtbaren Bereich, bis das
//   Feld in seiner Mitte steht, höchstens um den ganzen Raum (gemessen 403 hoch, 428 iPad quer, 232 quer im Inhalt, 225 von 276 quer
//   im Fenster; ‚bis zur Mitte‘ passt zu allen vier, ‚so weit wie nötig‘ ergäbe hoch nur 291). Ein Feld darüber verschiebt nichts.
//   Feste Leisten stehen dann auf dem Bildschirm um diesen Betrag zu hoch, bis die App die Meldung (2 Bilder später) ausgleicht.
// - APD-36/S-2 iPad quer: Tastatur 428 px (sichtbar 374 von 802). iPad hoch nicht gemessen (dort lag das Feld über der Tastatur).
// - APD-36/S-3 Safari rollt dabei die Seite selbst: scrollY = offsetTop, innerHeight = Höhe − scrollY (in allen fünf Messungen genau);
//   beides gilt ab der Meldung. Chromiums eigener Rollstand bleibt V (Modell oben); scrollY meldet zusätzlich die Verschiebung.
// - APD-36/S-4 Option auto: Fokus auf ein Feld mit Tastatur öffnet sie im nächsten Bild (Höhe für das nächste Öffnen: __safari.naechste),
//   bleibt nach dem Verlassen 100 ms kein Feld mit Fokus, schließt sie sich – wie am Gerät.
// - APD-36/S-5 (Muster APD-36, 20.10.2026): Safari verschiebt nur, wenn das Feld weniger als ABSTAND über der Tastatur endet, dann bis zur
//   Mitte. Der Schub quer (APD-27 3, 21 px) folgt aus derselben Regel (Suche 62–106 px, sichtbar 126 → Mitte 20 px) und ist kein
//   eigener Wert mehr. iPad hoch: Tastatur 340 px (gemessen, Muster V3).
//   ABSTAND gemessen (Muster 2. Fassung, 20.10.2026, arbeit/APD-36 Messungen/): Felder im Fenster 15 px (iPhone quer), 24 px (iPhone
//   hoch, iPad quer) und 40–80 px darüber → nichts; nur die Suche der Kopfzeile quer (0019) bei 20 px → verschoben. 24 = sichere
//   Seite, bis die Suche im Muster gemessen ist. Felder in Fenstern (dialog): ABSTAND_FENSTER 15 – dort am Gerät gemessen (V1 quer
//   Ort 67–111 bei sichtbar 126 → nichts); darunter nicht gemessen. Mitte bestätigt: 218 (iPhone hoch), 212 (quer), 362 (iPad quer);
//   340 iPad hoch = ganzer Raum (Mitte wäre 399).
// - APD-36/S-6 (Muster 3. Fassung, 20.10.2026 abends, arbeit/APD-36 Testfall-Liste.md 6c): die Grenze ABSTAND gilt nur beim ersten Öffnen der
//   Tastatur für ein Feld in einem Rollbereich (Inhalt, Fenster). Sonst stellt Safari das Feld in die Mitte, sobald seine Mitte
//   unter der Mitte des sichtbaren Bereichs liegt (sichere Seite – darunter nicht gemessen):
//   (a) Feld außerhalb eines Rollbereichs (Suche der Kopfzeile): quer 50–94 bei sichtbar 126 → 9 px (0019: 62–106 → 20 px);
//   (b) Feld wechseln bei offener Tastatur: iPad quer Notiz 296–340 bei sichtbar 374 (34 px darüber) → 132 px; iPhone hoch 24 px
//       darüber → bis zum Raum;
//   (c) erneutes Antippen des Felds mit Fokus, nachdem die Tastatur-Taste (iPad) nur die Tastatur geschlossen hat: die Tastatur
//       öffnet sich ohne neuen Fokus, Safari verschiebt (iPad quer 618–662 → 428 = ganzer Raum). Tastatur-Taste im Modell:
//       __safari.tastatur(false) bei bleibendem Fokus.
//   Nicht nachgebildet: Fokus, den die App am Ende einer abgefangenen Berührung selbst setzt, geht am Gerät oft nach 33–37 ms
//   verloren (12 von ~35, iPhone und iPad, 6c 1 und 6e) – Berührungen nie abfangen, ausgenommen den Wechsel bei offener Tastatur (APD-115/N-16,
//   fokusSelbst unten). Zifferntastatur iPhone hoch 376 px (Versuch 4).
// - APD-36/S-7 (Muster 5, 6g): Safari liest die Lage des Felds für das erste Öffnen **beim Fokus**, bevor die Fokus-Hörer der App laufen –
//   Rollen im focusin zählt nicht (iPad quer: Ort 527–571 → 362, Gesamtausgaben 618–662 → 428, obwohl danach in der oberen Hälfte).
// - APD-36/S-8 (Muster 6, 6h; am Gerät bestätigt 6i, 6k, 6m, 6n – iPhone hoch, iPad quer, 10 von 10): ein neuer Fokus (blur() + focus()
//   noch im focusin) zählt wie ein eigener – Safari liest die Lage dann neu (window-focusin des neuen Fokus, APD-36/S-7); die Tastatur öffnet
//   beim ersten Mal und klappt dabei nicht zu und auf. Ein Feld mit readonly öffnet keine Tastatur und verschiebt nicht (mitTastatur).
// - APD-36/S-9 (Muster 5 bis 7, 6i, 6k): Feld im Inhalt (Rollbereich außerhalb eines Fensters) – sobald die Tastatur erscheint, steht der
//   Rollbereich wieder auf dem Rollstand beim ersten Fokus, vor dem Rollen der App (Muster 6: 456 / 427, Muster 7 ohne readonly:
//   456 / 477, Muster 5: 477, dort von Safaris Verschiebung verdeckt: 618 − 428 = 190). Felder im Fenster nie (Ort, 7 von 7).
// Seit 4.32.1 (APD-71): __safari.aus() nimmt das Modell wieder heraus (echte Werte, keine Tastatur) – für Prüfungen, die es nur für einen
// Fall brauchen und danach in derselben Seite weiterprüfen (checkSheet B10, B19).
// Seit 4.38.0 (RLB-103, Messung tests/messungen/2026-10-26 iPhone quer Blatt Ort Quartier.txt, Testfall-Liste arbeit/APD-77 Testfall-Liste.md
// APD-77/F-17, APD-77/F-18):
// - Feld in einem Fenster bzw. Blatt, das beim ersten Öffnen der Tastatur ganz über ihr endet: Safari verschiebt nichts (Zeile 520 ff.:
//   ‚Ort‘ nach dem Rollen der App knapp über der Tastatur, offsetTop bleibt 0) – ABSTAND_FENSTER 0 statt 15.
// - Was Safari wegen der Tastatur verschiebt (Öffnen, Feld wechseln, Schließen), meldet es im selben Augenblick (Zeile 532 ff.: ‚scroll‘
//   und ‚vv scroll‘ bei 31711 ms, 167 px; Zeile 541 ff.: Schließen; ebenso die Messung vom 20.10. iPhone hoch, Zeilen 228–244). ‚2 Bilder
//   später‘ (APD-27 2) gilt nur noch für das Rollen.
// Seit 4.57.0 (APD-127/W-3, W-7, Messung 08.11.2026 iPhone hoch im Safari-Tab, arbeit/APD-127 Messung und Testfall-Liste.md; Designrichtlinie 13):
// - APD-127/W-3 Option auto: iPhone hoch öffnet sich die Tastatur nach dem Fokus erst nach aufVerzug (100 ms; gemessen meldet visualViewport sie
//   in einem Schritt 95–110 ms nach dem Fokus) statt im nächsten Bild; die Lage beim Fokus (APD-36/S-7) bleibt die beim Fokus.
// - Nicht nachgebildet: APD-127/W-7 – rollt die App im focusin, zeichnet Safari das erste Bild erst 88–91 ms nach dem Fokus (ohne Rollen nach 3 ms).
// Seit 4.71.1 (RLB-130, Messung 28.11.2026 iPad Pro 2024, Safari 27.2, Home-Bildschirm, AppDesign arbeit/RLB-130/ und arbeit/RLB-130 Auswertung und
// Testfall-Liste.md; Designrichtlinie 13 ‚Feste Elemente bekommen ihre neue Größe erst nach resize‘):
// - festNachResize(p, groesse): iPad drehen – Safari meldet resize mit der neuen Fenstergröße, während feste Elemente (position: fixed, z. B. die
//   Seitenleiste #side) noch die alte Höhe haben; die neue bekommen sie FEST_NACH ms danach (visualViewport meldet 4 ms nach resize). Ein Rollstand,
//   den die App im resize setzt, wird vom alten Rollweg gekürzt (gemessen: zurück quer 231 → 0, 339 → 0, 303 → 135 = Rollweg hoch). Ohne
//   safariModell nutzbar (iPad, offsetTop 0). Die Ursache ist eine Vermutung: das Modell ergibt beide Messungen genau.
// Seit 5.12.0 (APD-169, Messung 13.12.2026 iPhone quer, Home-Bildschirm, arbeit/APD-169/messung-2026-12-13-0007.txt, Auswertung arbeit/APD-169 0041 Auswertung
// Messung quer.md; Testfall-Liste APD-169/T-1 bis T-7):
// - iPhone quer öffnet sich die Tastatur nach dem Fokus wie hoch erst nach aufVerzug 100 ms (gemessen 99–128 ms, Zeilen 223/226, 240/243, 257/260, 596/599,
//   693/696) – bis 5.11.0 im nächsten Bild; dann rollte WebKit das Feld im Fenster über den oberen Rand (APD-169, nur im Modell).
// - Tastatur quer 292 px (innerHeight 402, sichtbar 110, alle fünf Male) statt 276 (APD-27 3, iOS 26.6.2).
// - Safaris Verschiebung bei offener Tastatur quer (scrollY und offsetTop 37 px bei ‚Ort‘, 26 px bei ‚Programm‘, innerHeight 365 bzw. 376) folgt aus der Regel
//   ‚bis zur Mitte‘ (APD-36/S-1, S-5, S-8: das Feld nach dem Rollen der App beim neuen Fokus, sichtbar 110) – kein eigener Wert (fokusSchub bleibt 0).
// Seit Umsetzungsplan Schritt 1.4 (APD-149/SM-5): alle Zahlen des Modells stehen in tests/safari-facts.json (model), je mit Messwert, Gerät, Datum und Quelle;
// neue Werte nur dort eintragen, geprüft in tests/safari-facts.mjs. Zahlen in den Kommentaren hier beschreiben, wann was gemessen wurde – gerechnet wird mit der Datei.
import { readFileSync } from 'node:fs';
const { model: MODEL } = JSON.parse(readFileSync(new URL('./safari-facts.json', import.meta.url), 'utf8'));
export const { SAFARI, ABSTAND, ABSTAND_FENSTER } = MODEL;

export async function safariModell(p, ansicht, { leisten = { bar: '.ad-navigationbar', box: '.ad-searchfield-box' }, links = {}, auto = false, abstand = ABSTAND, abstandFenster = ABSTAND_FENSTER, apd115 = true, fokusSelbst = true } = {}) {   // seit 4.56.0 (APD-115) apd115 Standard; apd115: false = Modell bis 4.55.0 (Gegenprobe)
  const werte = { abstand, abstandFenster, ...SAFARI[ansicht], apd115, fokusSelbst: apd115 && fokusSelbst, zuVerzug: apd115 ? (SAFARI[ansicht]?.zuVerzug ?? 0) : 0,
    wechselVerzug: apd115 ? (SAFARI[ansicht]?.wechselVerzug ?? 0) : 0, aufVerzug: apd115 ? (SAFARI[ansicht]?.aufVerzug ?? 0) : 0, meldeBilder: MODEL.MELDE_BILDER };   // aufVerzug seit 4.57.0 (APD-127/W-3)
  if (!werte) throw new Error(`Safari-Modell: keine Werte für ${ansicht}`);
  await p.evaluate(({ werte, leisten, links, auto }) => {
    const vv = window.visualViewport;
    // APD-36/S-3: Chromiums eigene Werte; die Seite sieht die von Safari
    const echt = n => (Object.getOwnPropertyDescriptor(window, n) || Object.getOwnPropertyDescriptor(Window.prototype, n)).get.bind(window);
    const ihEcht = echt('innerHeight'), syEcht = echt('scrollY'), H = () => ihEcht(), Y = () => Math.round(syEcht());
    const s = window.__safari = {
      offen: false, L: Y(), gemeldet: { top: 0, h: H(), pan: 0 }, warte: null, aufnahme: null, blur: false,
      kb: werte.tastatur, pan: 0, fest: false, naechste: null,
      rest: 0,   // APD-129: Verschiebung, die Safari nach dem Zurückdrehen auf hoch ohne Tastatur stehen lässt (drehRest)
      hoehe: () => s.offen ? H() - s.kb : H(),
      // offsetTop, wie Safari ihn gerade zeigt: L folgt V nur, wenn V an den Rand von L stößt
      top() {
        const v = Y(), raum = H() - s.hoehe();
        if (v < s.L) s.L = v; else if (v > s.L + raum) s.L = v - raum;
        s.pan = Math.max(0, Math.min(s.pan, raum - (v - s.L)));
        return v - s.L + s.pan;
      },
      // APD-36/S-1 (APD-35, APD-36): liegt das Feld mit Fokus unter der Tastatur, verschiebt Safari den sichtbaren Bereich so weit wie nötig,
      // höchstens um den ganzen Raum. Bildschirm = Lage im Fenster, bei festen Elementen (Rahmen, Fenster) minus offsetTop.
      zumFeld(art = 'auf') {
        const a = document.activeElement;
        if (!s.offen || !a?.matches?.('input, textarea')) return;
        let fest = false;
        for (let e = a; e && e !== document.documentElement; e = e.parentElement) if (e.matches('dialog[open]') || getComputedStyle(e).position === 'fixed') { fest = true; break; }
        // APD-36/S-7: beim ersten Öffnen zählt die Lage beim Fokus (vor den Hörern der App)
        const v = s.top(), r = (art === 'auf' || (werte.apd115 && art === 'wechsel')) && s.fokusLage?.el === a ? s.fokusLage.r : a.getBoundingClientRect(), d = fest ? v : 0;
        // APD-36/S-5: zu nah über der Tastatur (weniger als abstand, im Fenster abstandFenster) – Safari stellt das Feld in die Mitte;
        // APD-36/S-6: außerhalb eines Rollbereichs, beim Wechseln und erneuten Antippen genügt eine Mitte unter der Mitte
        let rolle = false;
        for (let e = a.parentElement; e && e !== document.body; e = e.parentElement) if (/(auto|scroll)/.test(getComputedStyle(e).overflowY)) { rolle = true; break; }
        const ab = art !== 'auf' || !rolle ? Infinity : a.closest('dialog[open]') ? werte.abstandFenster : werte.abstand;
        if (r.bottom - d > s.hoehe() - ab) s.pan = Math.min(H() - s.hoehe() - (Y() - s.L), s.pan + Math.max(0, Math.round((r.top + r.bottom) / 2 - d - s.hoehe() / 2)));
      },
      // Safari meldet 2 Bilder später, was es zeigt (Rollen); sofort: im selben Augenblick (Tastatur, seit 4.38.0)
      melde(sofort = false) {
        if (s.weg) return;
        if (s.zuT && !sofort) return;   // APD-115/N-11: bis zur verzögerten Meldung beim Schließen bleibt offsetTop alt
        if (s.wechselT && !sofort) return;   // APD-115/N-13: ebenso bis zur Meldung der Verschiebung beim Wechsel
        if (sofort && s.warte) { cancelAnimationFrame(s.warte); s.warte = null; }
        if (s.warte) return;
        let n = sofort ? 0 : werte.meldeBilder;
        const go = () => { if (--n > 0) return requestAnimationFrame(go);
          s.warte = null;
          if (s.fest) return;
          const neu = { top: s.top(), h: s.hoehe(), pan: s.top() - (Y() - s.L) }, alt = s.gemeldet;
          if (neu.top === alt.top && neu.h === alt.h) return;
          s.gemeldet = neu;
          if (neu.h !== alt.h) vv.dispatchEvent(new Event('resize'));
          vv.dispatchEvent(new Event('scroll'));
        };
        if (sofort) go(); else s.warte = requestAnimationFrame(go);
      },
      // quer schiebt Safari den sichtbaren Bereich beim Fokus um 21 px (APD-27 3) – seit APD-36 als Verschiebung (die Seite rollt seit
      // 4.27.0 nicht mehr, Safari verschiebt trotzdem: Messung 19.10. Zeile 11, Kopfzeile −21)
      schub() { const raum = H() - s.hoehe(); s.top(); s.pan = Math.min(raum - (Y() - s.L), s.pan + werte.fokusSchub); },
      tastatur(auf, art = 'auf') {
        if (s.weg) return;
        // APD-35: Felder mit Ziffern bekommen die niedrigere Zifferntastatur (quer 232, hoch 376 – beide gemessen)
        const a = document.activeElement;
        s.kb = auf && s.naechste ? s.naechste : auf && werte.ziffern && /^(decimal|numeric)$/.test(a?.getAttribute?.('inputmode') || '') ? werte.ziffern : werte.tastatur;
        if (auf) { s.naechste = null; if (s.zuT) { clearTimeout(s.zuT); s.zuT = null; } }
        // APD-36/S-9: Feld im Inhalt – Rollbereich zurück auf den Stand beim ersten Fokus
        if (auf && s.zurueck?.el === a) s.zurueck.c.scrollTop = s.zurueck.y;
        if (auf) s.zurueck = null;
        if (!auf) s.pan = 0;
        s.offen = auf; s.top();
        if (auf) s.zumFeld(art);
        if (auf && werte.fokusSchub) s.schub();
        if (!auf) s.L = Y();
        // APD-115/N-11 (Messung 07.11.2026, iPhone hoch zweimal 400 ms): beim Schließen setzt Safari scrollY sofort zurück (Ereignis ‚scroll‘), meldet
        // offsetTop und Höhe aber erst nach zuVerzug (‚vv resize‘); iPad quer im selben Augenblick
        if (!auf && werte.zuVerzug && s.gemeldet.pan) {
          s.gemeldet = { ...s.gemeldet, pan: 0 }; document.dispatchEvent(new Event('scroll', { bubbles: true }));
          clearTimeout(s.zuT); s.zuT = setTimeout(() => { s.zuT = null; if (!s.offen) s.melde(true); }, werte.zuVerzug);
          return;
        }
        s.melde(true);
      },
      // Lage fester Leisten auf dem Bildschirm (Lage im Layout-Bereich minus offsetTop); links = linker Rand (Fenster mittig)
      lage() {
        const top = s.top(), r = { t: Math.round(performance.now()), sy: Y(), vt: top, kb: s.hoehe() };
        const sicht = sel => [...document.querySelectorAll(sel)].find(x => x.getClientRects().length);
        for (const [k, sel] of Object.entries(leisten)) { const e = sicht(sel); r[k] = e ? Math.round(e.getBoundingClientRect().top - top) : null; }
        for (const [k, sel] of Object.entries(links)) { const e = sicht(sel); r[k] = e ? Math.round(e.getBoundingClientRect().left) : null; }
        // seit 4.28.1 (APD-36): das Feld mit Fokus (Rahmen und Fenster sind fest) – springt es, steht es zwischen zwei Bildern anders
        const a = document.activeElement;
        if (a?.matches?.('input, textarea')) { r.feld = Math.round(a.getBoundingClientRect().top - top); r.feldId = a.id || a.name || a.tagName; }
        return r;
      },
      // APD-31: Werte aus einer Messdatei – so meldet Safari, sofort (die Datei zeigt den Augenblick der Meldung)
      setze({ h, top }) {
        s.fest = true; s.offen = h < H() - 40; s.kb = H() - h;
        const alt = s.gemeldet; s.gemeldet = { top, h, pan: top };
        if (h !== alt.h) vv.dispatchEvent(new Event('resize'));
        if (top !== alt.top || h !== alt.h) vv.dispatchEvent(new Event('scroll'));
      },
      // APD-129 (Messung 14.11.2026 arbeit/APD-129/messung-2026-11-14-0948.txt, Zeilen 20–27 und 28–59): iPhone vom Home-Bildschirm quer → hoch – Safari
      // lässt die Seite um die Statusleiste verschoben (scrollY und offsetTop 62, innerHeight bleibt), ohne Tastatur. Das Bild zeigt die Seite
      // dabei unverschoben: getBoundingClientRect liegt um rest zu hoch, Antippen trifft, was im Bild rest tiefer liegt (trifft). Weg erst mit
      // scrollTo(0, 0) der App (Zeilen 226–231: nach scrollY 0 meldet Safari offsetTop 0, Antippen trifft wieder).
      drehRest(px) {
        if (s.weg) return;
        s.rest = px;
        window.dispatchEvent(new Event('resize'));
        document.dispatchEvent(new Event('scroll', { bubbles: true }));
        vv.dispatchEvent(new Event('scroll'));
      },
      trifft(x, y) { return document.elementFromPoint(x, y + s.rest); },
      bilder(an) {
        if (!an) { const b = s.aufnahme || []; s.aufnahme = null; return b; }
        s.aufnahme = [];
        const bild = () => { if (!s.aufnahme) return; s.aufnahme.push(s.lage()); requestAnimationFrame(bild); };
        requestAnimationFrame(bild);
      },
    };
    // aus(): echte Werte zurück, das Modell schweigt (seine Hörer bleiben, tun aber nichts mehr)
    const echteWerte = [[vv, 'offsetTop'], [vv, 'height'], [window, 'scrollY'], [window, 'pageYOffset'], [window, 'innerHeight'], [window, 'scrollTo'], [window, 'scroll']]
      .map(([o, n]) => [o, n, Object.getOwnPropertyDescriptor(o, n)]);
    s.aus = () => {
      s.weg = true; s.offen = false; s.pan = 0;
      if (s.warte) cancelAnimationFrame(s.warte);
      for (const [o, n, d] of echteWerte) { if (d) Object.defineProperty(o, n, d); else delete o[n]; }
      delete window.__safari;
      vv.dispatchEvent(new Event('resize')); vv.dispatchEvent(new Event('scroll'));
    };
    // APD-129: scrollTo(0, 0) bzw. scroll(0, 0) der App nimmt die Verschiebung nach dem Drehen weg; Safari meldet es wie gemessen (scroll, vv scroll)
    for (const n of ['scrollTo', 'scroll']) { const orig = window[n].bind(window);
      Object.defineProperty(window, n, { configurable: true, writable: true, value: (...a) => {
        const y = a[0] && typeof a[0] === 'object' ? a[0].top : a[1];
        if (s.rest && !s.weg && y === 0) { s.rest = 0; document.dispatchEvent(new Event('scroll', { bubbles: true })); vv.dispatchEvent(new Event('scroll')); }
        return orig(...a); } }); }
    Object.defineProperty(vv, 'offsetTop', { configurable: true, get: () => s.gemeldet.top + s.rest });
    Object.defineProperty(vv, 'height', { configurable: true, get: () => s.gemeldet.h });
    // APD-36/S-3: Safari rollt die Seite um die Verschiebung, innerHeight schrumpft um sie (ab der Meldung)
    for (const n of ['scrollY', 'pageYOffset']) Object.defineProperty(window, n, { configurable: true, get: () => syEcht() + s.gemeldet.pan + s.rest });
    Object.defineProperty(window, 'innerHeight', { configurable: true, get: () => H() - s.gemeldet.pan });
    // APD-36/S-4: Tastatur folgt dem Fokus (Felder mit Tastatur; Datum, Auswahl und Schalter öffnen keine)
    const mitTastatur = e => e?.matches?.('textarea, input:not([type=date],[type=time],[type=checkbox],[type=radio],[type=button],[type=submit],[type=range],[type=color],[type=file]):not([readonly])');
    if (auto) {
      // APD-127/W-3 (seit 4.57.0): iPhone hoch erst nach aufVerzug, sonst im nächsten Bild
      const spaeter = f => werte.aufVerzug ? setTimeout(f, werte.aufVerzug) : requestAnimationFrame(f);
      document.addEventListener('focusin', e => { if (!s.offen && mitTastatur(e.target)) spaeter(() => { if (!s.offen && mitTastatur(document.activeElement)) s.tastatur(true, s.erneut === document.activeElement ? 'erneut' : 'auf'); }); }, true);
      document.addEventListener('focusout', () => setTimeout(() => { if (s.offen && !mitTastatur(document.activeElement)) s.tastatur(false); }, 100), true);
      // APD-36/S-6 (c): Antippen des Felds, das den Fokus noch hat, bei geschlossener Tastatur öffnet sie wieder (ohne neuen Fokus); wie Safari
      // es bewertet, wenn die App dabei den Fokus neu setzt, ist nicht gemessen – das Modell bleibt auf der sicheren Seite (erneut)
      window.addEventListener('touchstart', e => { s.erneut = !s.offen && e.target === document.activeElement && mitTastatur(e.target) ? e.target : null; }, true);
      document.addEventListener('touchend', e => { if (s.erneut === e.target) requestAnimationFrame(() => { if (!s.offen && s.erneut === document.activeElement) s.tastatur(true, 'erneut'); }); }, true);
    }
    // jede Bewegung (App oder Safari) zeigt sich sofort und wird 2 Bilder später gemeldet
    addEventListener('scroll', () => { if (!s.weg) { s.top(); s.melde(); } }, { capture: true, passive: true });
    // APD-129 Teil 2 (seit 4.59.2, Messung 14.11.2026 arbeit/APD-129/messung-2026-11-14-2137.txt, Zeilen 266–271): beim Drehen ohne Tastatur meldet Safari
    // die sichtbare Höhe schon im ‚resize‘ des Fensters (vh = ih), ‚vv resize‘ folgt danach. Als Hörer mit capture läuft das vor den Hörern der App
    addEventListener('resize', () => {
      if (s.weg || s.fest || s.offen || s.zuT) return;
      const h = s.hoehe(); if (h === s.gemeldet.h) return;
      s.gemeldet = { ...s.gemeldet, h };
      requestAnimationFrame(() => { if (!s.weg) { vv.dispatchEvent(new Event('resize')); vv.dispatchEvent(new Event('scroll')); } });
    }, { capture: true });
    // Antippen einer Schaltfläche nimmt dem Feld den Fokus (Chromium behält ihn); die App setzt ihn danach neu
    document.addEventListener('mousedown', e => {
      const a = document.activeElement;
      if (s.offen && a?.matches?.('input, textarea') && e.target.closest?.('button')) a.blur();
    }, true);
    document.addEventListener('focusout', e => { if (e.target.matches?.('input, textarea')) s.blur = true; }, true);
    // APD-115/N-16 (dritte Messung 07./08.11.2026, W-4): Fokus, den die App selbst setzt (focus() aus dem Programm), während der Finger liegt
    // bzw. im touchend der App – s.finger gilt von touchstart bis nach dem touchend (die Hörer der App laufen vor denen des Modells)
    if (werte.fokusSelbst && !HTMLElement.prototype.focus.__safari) {
      const fokus = HTMLElement.prototype.focus;
      HTMLElement.prototype.focus = function (...a) { s.programm = (s.programm || 0) + 1; try { return fokus.apply(this, a); } finally { s.programm--; } };
      HTMLElement.prototype.focus.__safari = true;
    }
    window.addEventListener('touchstart', () => { s.finger = true; }, true);
    window.addEventListener('touchend', () => setTimeout(() => { s.finger = false; }), true);
    // APD-36/S-7: window vor document – läuft vor jedem Fokus-Hörer der Seite
    window.addEventListener('focusin', e => { const r = e.target.getBoundingClientRect?.(), jetzt = performance.now();
      s.selbst = werte.fokusSelbst && s.finger && s.programm > 0 ? { el: e.target, r: r ? { top: r.top, bottom: r.bottom } : null, top: s.top(), h: s.hoehe() } : null;
      // APD-115/N-11 (Messung 07.11.2026): bei offener Tastatur zählt die Lage beim ersten Fokus – ein neuer Fokus im focusin (APD-36/S-8) ändert sie nicht
      if (!(werte.apd115 && s.offen && s.fokusLage?.el === e.target && jetzt - s.fokusLage.t < 100)) s.fokusLage = r ? { el: e.target, r: { top: r.top, bottom: r.bottom }, t: jetzt } : null;
      // APD-36/S-9: Rollstand beim ersten Fokus eines Felds im Inhalt merken (ein neuer Fokus desselben Felds ändert ihn nicht)
      if (!s.offen && e.target.matches?.('input, textarea') && !e.target.closest('dialog') && s.zurueck?.el !== e.target) {
        let c = e.target.parentElement; while (c && c !== document.body && !/(auto|scroll)/.test(getComputedStyle(c).overflowY)) c = c.parentElement;
        s.zurueck = c && c !== document.body ? { el: e.target, c, y: c.scrollTop } : null;
      } }, true);
    document.addEventListener('focusin', e => {
      if (s.weg || !s.offen || !s.blur || !e.target.matches?.('input, textarea')) return;
      s.blur = false;
      // neuer Fokus bei offener Tastatur: Safari rollt bzw. schiebt nach dem Fokus (im nächsten Bild)
      requestAnimationFrame(() => {
        const vor = s.top();
        // APD-115/N-16 (dritte Messung, iPad quer und iPhone hoch, je W-4 Ort 'Fokus selbst'): setzt die App den Fokus im touchend selbst
        // (focus({ preventScroll: true })) und liegt das Feld dabei ganz über der Tastatur, verschiebt Safari nicht (scrollY und visualViewport.offsetTop
        // bleiben 0, Kopfzeile 0, Fensterkopf 10). Liegt es dabei unter der Tastatur, ist nicht gemessen (APD-115/E-11 (2)) – das Modell bleibt dort auf
        // der sicheren Seite und verschiebt wie beim Antippen durch Safari.
        const sf = s.selbst?.el === e.target ? s.selbst : null;
        s.selbst = null;
        let fest = false;
        for (let x = e.target; sf && x && x !== document.documentElement; x = x.parentElement) if (x.matches('dialog[open]') || getComputedStyle(x).position === 'fixed') { fest = true; break; }
        if (sf?.r && sf.r.bottom - (fest ? sf.top : 0) <= sf.h) { s.top(); s.melde(true); return; }
        s.zumFeld('wechsel');
        if (werte.fokusRollen) scrollTo(0, Math.max(0, Y() + werte.fokusRollen));
        if (werte.fokusSchub) s.schub();
        // APD-115/N-13 (zweite Messung 07.11.2026: ‚scroll‘ iPad 135, iPhone 88 ms nach dem Fokus, Nutzer: ‚ruckelt gleich nach dem Antippen‘):
        // Safaris Verschiebung beim Wechsel ist sofort zu sehen, gemeldet wird sie erst nach wechselVerzug (Vermutung: Safari verschiebt sichtbar
        // und meldet am Ende) – bis dahin stehen feste Leisten um die Verschiebung zu hoch
        if (werte.wechselVerzug && s.top() !== vor) { clearTimeout(s.wechselT);
          s.wechselT = setTimeout(() => { s.wechselT = null; s.top(); s.melde(true); }, werte.wechselVerzug); return; }
        s.top(); s.melde(true);
      });
    }, true);
  }, { werte, leisten, links, auto });
}

// APD-67/S-10 (seit 4.30.2, APD-67, Messung P-65 ‚messung-2026-10-23-0633.txt‘, iOS 26.6.2, Home-Bildschirm, 25 Züge): Berührung, wo der
// Browser senkrecht rollen darf (touch-action auto, manipulation oder pan-y bis hinauf) – Safari beginnt zu rollen, sobald der Finger
// seit dem Aufsetzen **10 px senkrecht** abweicht (gemessen 10–21, 20 von 22 bei 10–16), auch mitten in einer waagrechten Geste
// (bis 289 px waagrecht), und nimmt der Seite den Finger: pointercancel (Lage 0 0), danach rollt der Bereich mit dem Finger;
// touchmove kommt weiter, ist aber nicht mehr verhinderbar. Hat die Seite touchmove bis dahin verhindert, rollt Safari nicht.
// Playwright kennt in WebKit keine Berührung mit Bewegung – die Ereignisse werden in der Seite nachgebildet (isTrusted false).
// safariWischen(p, x, y, schritte): Finger bei x/y aufsetzen, schritte = [[dx, dy, ms], …] (Lage seit dem Aufsetzen, Zeit seit dem
// vorigen Schritt), loslassen. Ergebnis { abgebrochen, gerollt, klick } (gerollt = Änderung des Rollstands in px; klick: Safari schickte
// den Klick nach dem Loslassen, KLICK_NACH).
// APD-129 (Messung 14.11.2026, Zeilen 14–27): iPhone vom Home-Bildschirm quer → hoch – Safari meldet kurz die ganze Bildschirmhöhe (874 statt 812,
// + Statusleiste), dann wieder die Fensterhöhe, und lässt danach die Seite um die Statusleiste verschoben (DREH_REST, drehRest).
// safariDrehenHoch(p): von hoch nach quer und zurück, wie gemessen; das Modell muss gesetzt sein.
// APD-129 Teil 2 (seit 4.59.2, Messung 14.11.2026 arbeit/APD-129/messung-2026-11-14-2137.txt, Zeilen 9–17, 207–216, 263–272): dazu der obere sichere
// Rand, der nachhinkt (safeOben) – bei der ganzen Höhe (Statusleiste über dem Fenster) 62, nach der Meldung der Fensterhöhe noch RAND_NACH ms 62,
// erst mit der Verschiebung 0. Die Prüfumgebung kennt keine sicheren Ränder (env(…) ist 0): safeOben setzt --safe-top über eine Stilregel, die
// jede Angabe der App am Element (style) überstimmt. Dazu wie gemessen Home-Bildschirm (navigator.standalone) und Bildschirmhöhe = Fensterhöhe +
// Statusleiste. Mit { rand: false } ohne den Rand (wie bis 4.59.1). Ergebnis: die Bilder ab der Meldung der Fensterhöhe (bilder, falls an).
// Seit 5.12.0 (APD-168, Testfall-Liste APD-168/T-1 bis T-6 in arbeit/APD-167 0041 Ursachen Wackler.md): { phase } – Dauer der Zwischenphase mit der ganzen
// Bildschirmhöhe in ms, Standard 30 (am Gerät 27 ms, arbeit/APD-129/messung-2026-11-14-0948.txt Zeilen 22–25); eine lange Phase (100 ms) deckt ein Gleiten
// des Fensters beim Drehen sicher auf (gegen 5.11.0 bei 80 ms 4 von 5 rot).
export const { DREH_REST, RAND_NACH } = MODEL;
export async function safeOben(p, px) {
  await p.evaluate(px => { let st = document.getElementById('__safeOben');
    if (!st) { st = document.createElement('style'); st.id = '__safeOben'; document.head.append(st); }
    st.textContent = px ? `html:root { --safe-top: ${px}px; }` : ''; }, px);
}
export async function safariDrehenHoch(p, { rand = true, bilder = null, phase = MODEL.DREH_PHASE } = {}) {
  const hoch = p.viewportSize();
  await p.evaluate(([w, h]) => { Object.defineProperty(navigator, 'standalone', { configurable: true, get: () => true });
    Object.defineProperty(screen, 'width', { configurable: true, get: () => w }); Object.defineProperty(screen, 'height', { configurable: true, get: () => h }); },
    [hoch.width, hoch.height + DREH_REST]);
  await p.setViewportSize({ width: hoch.height, height: hoch.width }); await p.waitForTimeout(500);
  if (rand) await safeOben(p, DREH_REST);
  await p.setViewportSize({ width: hoch.width, height: hoch.height + DREH_REST }); await p.waitForTimeout(phase);
  if (bilder) await p.evaluate(bilder.start);
  await p.setViewportSize(hoch); await p.waitForTimeout(rand ? RAND_NACH : 250);
  // wie gemessen (Zeilen 13, 211, 266): Safari meldet die sichtbare Höhe 812 lange vor der Verschiebung – erst danach drehRest
  await p.waitForFunction(() => Math.abs(visualViewport.height - innerHeight) < 2, null, { timeout: 2000 }).catch(() => {});
  if (rand) await safeOben(p, 0);
  await p.evaluate(px => window.__safari?.drehRest(px), DREH_REST);
  await p.waitForTimeout(400);
  return bilder ? p.evaluate(bilder.ende) : null;
}

// RLB-130 (seit 4.71.1, Kopf oben): festNachResize(p, groesse) – Fenster auf die neue Größe; die festen Elemente (sel) behalten über eine Stilregel
// ihre alte Höhe (oben fest, bottom auto), bis FEST_NACH ms nach dem ersten resize; kommt kein resize, nach 1 s. Danach wie die App es setzt.
export const { FEST_NACH } = MODEL;
export async function festNachResize(p, groesse, { sel = '#side', ms = FEST_NACH } = {}) {
  await p.evaluate(([sel, ms]) => {
    const el = document.querySelector(sel);
    if (!el || getComputedStyle(el).position !== 'fixed' || !el.getBoundingClientRect().height) return;
    let st = document.getElementById('__festNachResize');
    if (!st) { st = document.createElement('style'); st.id = '__festNachResize'; document.head.append(st); }
    st.textContent = `${sel} { bottom: auto !important; height: ${el.getBoundingClientRect().height}px !important; }`;
    const weg = () => { clearTimeout(t); removeEventListener('resize', an); st.textContent = ''; };
    const an = () => { removeEventListener('resize', an); setTimeout(weg, ms); };
    const t = setTimeout(weg, 1000);
    addEventListener('resize', an);
  }, [sel, ms]);
  await p.setViewportSize(groesse);
}

export const { WISCH_SCHWELLE } = MODEL;
// Seit 4.50.0 (APD-108/W-A, Messung arbeit/APD-106 Messungen/2026-11-01 iPhone hoch Muster.txt, Fall 3, Zeilen 73–80; Designrichtlinie 13
// ‚Klick nach dem Wischen‘): Safari schickt nach dem Loslassen einen click an das Element unter dem Aufsetzen, auch nach weitem Weg (gemessen
// bis 154 px), solange nichts gerollt hat (kein pointercancel) – als eigene Aufgabe 1–4 ms nach pointerup, also nach einem setTimeout 0 der
// Seite. Nur, wenn das Element antippbar ist (‚Klick nur mit Hörer‘, safariKlick). iPad: Vermutung (APD-108/W-E). Es gilt für safariWischen,
// finger() (tests/ablauf.mjs) und den Mauszug wie mit dem Finger (mausKlickSpaet).
export const { KLICK_NACH } = MODEL;
export async function safariWischen(p, x, y, schritte, { schwelle = WISCH_SCHWELLE } = {}) {
  return p.evaluate(async ({ x, y, schritte, schwelle, KLICK_NACH }) => {
    const warte = ms => new Promise(r => setTimeout(r, ms));
    const t = document.elementFromPoint(x, y) || document.body;
    const senkrecht = [];
    for (let e = t; e; e = e.parentElement) senkrecht.push(getComputedStyle(e).touchAction);
    const darf = senkrecht.every(a => /auto|manipulation|pan-y/.test(a));
    let roll = t;
    while (roll && roll !== document.documentElement && !(/(auto|scroll)/.test(getComputedStyle(roll).overflowY) && roll.scrollHeight > roll.clientHeight)) roll = roll.parentElement;
    roll ||= document.scrollingElement;
    const r0 = roll.scrollTop, id = 4067;
    const zeiger = (typ, px, py) => t.dispatchEvent(new PointerEvent(typ, { pointerId: id, pointerType: 'touch', isPrimary: true, clientX: px, clientY: py,
      buttons: typ === 'pointerup' || typ === 'pointercancel' ? 0 : 1, bubbles: true, cancelable: typ !== 'pointercancel', composed: true }));
    const finger = (typ, cancelable) => { const e = new Event(typ, { bubbles: true, cancelable, composed: true }); t.dispatchEvent(e); return e; };
    zeiger('pointerdown', x, y); finger('touchstart', true);
    let rollt = false, ab = 0, letzt = [0, 0];
    for (const [dx, dy, ms] of schritte) {
      await warte(ms);
      letzt = [dx, dy];
      if (!rollt) zeiger('pointermove', x + dx, y + dy);
      const tm = finger('touchmove', !rollt);
      if (!rollt && darf && !tm.defaultPrevented && Math.abs(dy) >= schwelle) { rollt = true; ab = dy; zeiger('pointercancel', 0, 0); }
      if (rollt) roll.scrollTop = r0 - (dy - ab);
    }
    finger('touchend', !rollt);
    let klick = false;
    if (!rollt) {
      zeiger('pointerup', x + letzt[0], y + letzt[1]);
      await warte(KLICK_NACH);
      if (t.isConnected && (window.__safariKlick?.antippbar(t) ?? true)) {
        klick = true;
        t.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, composed: true, clientX: x + letzt[0], clientY: y + letzt[1], detail: 1 }));
      }
    }
    return { abgebrochen: rollt, gerollt: Math.round(roll.scrollTop - r0), klick, ziel: t.tagName.toLowerCase() + [...t.classList].map(c => '.' + c).join('') + (t.id ? '#' + t.id : '') };
  }, { x, y, schritte, schwelle, KLICK_NACH });
}

// APD-68/Q-8 (seit 4.45.0): Wischen mit der Maus statt mit dem Finger. Ein Mauszug, der auf einem Link (oder Bild) beginnt, startet in
// Chromium und WebKit Ziehen-und-Ablegen; am Gerät tut das ein kurzer Zug mit dem Finger nie (erst langes Drücken). WebKit schickt danach
// weder pointerup noch pointercancel – der Zeiger gilt als gedrückt, der nächste Klick kommt ohne pointerdown an (Menüs öffnen nicht).
// mausWieFinger(p) verhindert in der Seite dragstart; einmal je Seite, vor dem ersten Mauszug (neu laden entfernt es).
export const mausWieFinger = p => p.evaluate(() => { if (window.__mausWieFinger) return; window.__mausWieFinger = true;
  addEventListener('dragstart', e => e.preventDefault(), true); });
// Seit 4.50.0 (APD-108): Mauszug wie mit dem Finger auch beim Klick – solange an, nimmt das Modell (safariKlick) den Klick des Browsers nach
// dem Loslassen weg und schickt ihn wie Safari KLICK_NACH ms nach pointerup an das Element unter dem Aufsetzen (nicht nach pointercancel).
// Seit 4.54.0 (APD-118, Messung tests/messungen/2026-11-06 iPhone quer Mehr-Menü oberer Rand.txt, Usertest P-97/6; Designrichtlinie 13 ‚Am oberen
// Rand kein Klick‘): iPhone quer vom Home-Bildschirm – eine Berührung bei y ≈ 20 px (und darüber) liefert pointerdown/pointerup, aber keinen click
// (gemessen: 790/20, 792/20 → 804/13 ohne click; 782/26 mit click). obenOhneKlick(p) nimmt im Querformat jeden Klick mit clientY < KEIN_KLICK_OBEN
// weg (window.__safariKlick.obenWeg zählt sie). Nur in den Prüfungen zum oberen Rand eingeschaltet (checkSchichtOben): die Mehr-Schaltfläche steht im
// iPhone quer bei y 1–31, Playwright tippt seine Mitte (y 16) – überall an, fiele der Tipp in allen Prüfungen weg.
// Seit 4.55.0 (APD-121, Messungen tests/messungen/2026-11-07 iPhone quer Mehr-Knopf oben 1.txt und … 2.txt, iOS 18.7): Grenze 21 statt 23 – bis
// y 20 kein click (790/20 am 06.11.2026), ab y 21 schon (Mehr-Schaltfläche bei y 21 viermal geöffnet, bei 23, 26, 27–36 jedes Mal); höher als y 21 kam
// der Finger am Gerät nicht.
export const { KEIN_KLICK_OBEN } = MODEL;
export const obenOhneKlick = (p, an = true) => p.evaluate(y => { if (window.__safariKlick) window.__safariKlick.oben = y; }, an ? KEIN_KLICK_OBEN : 0);
export const mausKlickSpaet = (p, an = true) => p.evaluate(ms => { if (window.__safariKlick) window.__safariKlick.spaet = ms; }, an ? KLICK_NACH : 0);

// Seit 4.48.1 (APD-106, Messung 01.11.2026 mit arbeit/APD-106 Messung.html, iPhone iOS 18.7, Fälle 3–8; Designrichtlinie 13):
// - Antipp-Markierung: Safari legt beim Berühren ein eigenes Grau über das berührte antippbare Element, solange
//   -webkit-tap-highlight-color (vererbt) nicht durchsichtig ist (Variante A grau, B mit transparent nicht). Chromium und WebKit der
//   Prüfumgebung zeichnen es nicht – das Modell meldet es aus dem berechneten Stil.
// - Textauswahl beim langen Drücken: Safari markiert ab etwa 0,5 s das Wort unter dem Finger und zeigt die Lupe, wenn user-select es
//   zulässt (A: selectstart, 8 Zeichen markiert; B mit user-select: none und -webkit-touch-callout: none nicht); in der Smiley-Leiste
//   markierte Safari mit der Frage das ganze Fenster. Nachgebildete Zeiger-Ereignisse lösen das nicht aus.
// safariHalten(p, sel): was Safari beim Berühren und Halten von sel zeigen würde – { grau, markiert, callout }.
export const safariHalten = (p, sel) => p.evaluate(sel => {
  const el = document.querySelector(sel); if (!el) return { fehlt: sel };
  const c = getComputedStyle(el), tap = c.webkitTapHighlightColor || '';
  const textEl = [...el.querySelectorAll('*')].find(x => [...x.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) || el;
  const t = getComputedStyle(textEl), wahl = t.webkitUserSelect || t.userSelect;
  return { grau: !!tap && !/rgba\(0, 0, 0, 0\)|transparent/.test(tap), markiert: wahl !== 'none', callout: (c.webkitTouchCallout ?? 'none') !== 'none' };
}, sel);

// Seit 4.49.1 (APD-109, Messung tests/messungen/2026-11-02 iPad quer Titel antippen Messmodus.txt, Usertest P-90; Testfall-Liste
// arbeit/APD-109 Testfall-Liste.md APD-109/C-1, C-2; Designrichtlinie 13): Klick nur mit Hörer. Safari auf iPad und iPhone schickt nach einem
// Tipp auf ein nicht antippbares Element (Text, Überschrift) weder mousedown/mouseup noch click, wenn weder das Element noch eines darüber
// noch das document einen Hörer dafür hat (click, mousedown, mouseup bzw. onclick …) – ein Hörer am window genügt nicht. Antippbar sind
// Links, Formular-Elemente, label, summary, fokussierbare Elemente (tabindex – Vermutung: iPhone-Kopfzeile nach dem Fokus R-1.8) und
// Elemente mit cursor: pointer. pointerdown/pointerup kommen immer. Gemessen: mit den Hörern des Messmodus am document kam der Klick
// auf span.nb-title (iPad quer, Zeilen 134–139 und 245–258), ohne Messung nicht (Nutzer 02.11.2026). Chromium und WebKit der
// Prüfumgebung schicken jeden Klick – das Modell nimmt ihn weg. Init-Skript (vor allen anderen): pruefe.mjs setzt es in jede Seite.
// Nur echte Klicks (isTrusted, Maus oder Finger der Prüfung); el.click() aus dem Skript kommt wie am Gerät immer an. Hörer, die die
// Prüfumgebung selbst setzt, zählen nicht: window.__safariKlick.ohne(() => document.addEventListener(…)).
export function safariKlick() {
  if (window.__safariKlick) return;
  const TYPEN = new Set(['click', 'mousedown', 'mouseup']), hoerer = new WeakMap();
  let ohne = 0;
  const orig = EventTarget.prototype.addEventListener, origWeg = EventTarget.prototype.removeEventListener;
  EventTarget.prototype.addEventListener = function (typ, fn, o) {
    if (!ohne && TYPEN.has(typ) && fn && this !== window) { const m = hoerer.get(this) || new Map(); m.set(fn, (m.get(fn) || 0) + 1); hoerer.set(this, m); }
    return orig.call(this, typ, fn, o);
  };
  EventTarget.prototype.removeEventListener = function (typ, fn, o) {
    const m = TYPEN.has(typ) && hoerer.get(this); if (m && m.has(fn)) { const n = m.get(fn) - 1; if (n > 0) m.set(fn, n); else m.delete(fn); }
    return origWeg.call(this, typ, fn, o);
  };
  const ANTIPPBAR = 'a[href], area[href], button, input, select, textarea, label, summary, [tabindex], [contenteditable]:not([contenteditable="false"]), video[controls], audio[controls]';
  const hat = n => (hoerer.get(n)?.size > 0) || typeof n.onclick === 'function' || typeof n.onmousedown === 'function' || typeof n.onmouseup === 'function';
  const antippbar = t => {
    for (let n = t?.nodeType === 1 ? t : t?.parentElement; n; n = n.parentElement) {
      if (n.matches(ANTIPPBAR) || hat(n)) return true;
      if (getComputedStyle(n).cursor === 'pointer') return true;
    }
    return window.__safariKlick.docZaehlt && hat(document);   // docZaehlt: nur für den Selbsttest (checkSafariKlick) abschaltbar
  };
  let weg = false, start = null, abgebrochen = false;
  // mausKlickSpaet (APD-108): Klick nach dem Loslassen als eigene Aufgabe an das Element unter dem Aufsetzen, wie Safari
  orig.call(window, 'pointerdown', e => { if (e.isTrusted && e.isPrimary) { start = e.target; abgebrochen = false; } }, true);
  orig.call(window, 'pointercancel', e => { if (e.isTrusted) abgebrochen = true; }, true);
  orig.call(window, 'pointerup', e => {
    const ms = window.__safariKlick.spaet, t = start;
    if (!e.isTrusted || !e.isPrimary || !ms || !t || abgebrochen) return;
    const x = e.clientX, y = e.clientY;
    setTimeout(() => { if (t.isConnected && antippbar(t)) t.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y, detail: 1 })); }, ms);
  }, true);
  const pruefe = e => {
    if (!e.isTrusted) return;
    // APD-118 (seit 4.54.0): am oberen Rand kein Klick (obenOhneKlick) – pointerdown/pointerup kommen, der click nicht
    const oben = window.__safariKlick.oben;
    if (e.type === 'click' && oben && e.clientY < oben && innerWidth > innerHeight) { e.stopImmediatePropagation(); e.preventDefault(); window.__safariKlick.obenWeg++; return; }
    if (e.type === 'click' && window.__safariKlick.spaet) { e.stopImmediatePropagation(); e.preventDefault(); return; }
    if (e.type === 'mousedown') weg = !antippbar(e.target);
    if (!weg) return;
    if (e.type === 'click') weg = false;
    e.stopImmediatePropagation(); e.preventDefault();
    window.__safariKlick.weg++;
  };
  window.__safariKlick = { weg: 0, docZaehlt: true, spaet: 0, oben: 0, obenWeg: 0, antippbar, ohne(fn) { ohne++; try { return fn(); } finally { ohne--; } } };
  for (const typ of TYPEN) orig.call(window, typ, pruefe, true);
}
