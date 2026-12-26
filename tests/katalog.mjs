// Bean-Katalog prüfen (seit 4.65.0, APD-140, R-1.13; Testfall-Liste arbeit/APD-140 Testfall-Liste.md Z-2 bis Z-4). Der Katalog (AppDesign katalog/)
// zeigt immer den Arbeitsstand vN/ (seit 5.0.0 v5/, arbeitsOrdner in version.mjs) – darum öffnet diese Prüfung katalog/index.html im Arbeitsstand, auch wenn sie aus einer Fassung geladen wird.
//   Z-2: lädt in Chromium und WebKit, in allen 4 Ansichten, jede Bean geöffnet, ohne Konsolen- oder Skriptfehler; Titel = Name der Bean, Adresse
//        #kennung, ‚Ausprobieren‘ zeigt die Bean (seit 5.5.0, APD-142/S-9: eine Bean ohne Ausprobieren – serviceworker – zeigt unter ‚Einbinden‘
//        ihren Code mit AD.create…); iPhone: Startliste → Bean → Zurück
//   Z-3: nach jedem Schritt die Grundregeln (pruefe.mjs schritt, dieselben Prüfungen wie hig.mjs, ohne Drehen)
//   Z-6: langes Drücken auf Schaltflächen und Kacheln unter ‚Ausprobieren‘ markiert keinen Text (R-1.15, Safari-Modell; seit 4.67.1, P-117/F-2; bis 4.68.0 R-3.6)
//   APD-142/Q-10 (seit 5.6.0): AD-Bean searchfield unter ‚Ausprobieren‘ – ‚Suche öffnen‘, ‚Sydney‘ → ‚1 von 3‘, ⌄ → ‚2 von 3‘, am letzten Treffer ⌄ gesperrt,
//        ⓧ leert, x schließt; Protokoll present, input – Sydney, dismiss; die Listen-Form filtert die Kacheln (2 von 3), ⓧ zeigt alle, x schließt
//   APD-142/T-1 (seit 5.10.0): AD-Bean scrollanchor unter ‚Ausprobieren‘ (30 Kacheln, bei jedem Aufbau neu geschrieben) – gerollt merkt top den obersten
//        Eintrag, hold baut neu auf und die Liste bleibt stehen (der gewählte Eintrag bleibt weggerollt), Neuaufbau mit restore holt ihn ganz ins Bild,
//        reset stellt die Liste beim Aufbau ganz nach oben (gewählt Eintrag 3), reveal zeigt Eintrag 25 ganz; gemessen im Endzustand (Lage über zwei Bilder gleich)
//   APD-142/T-21 (seit 5.11.0): AD-Bean storage unter ‚Ausprobieren‘ (eigener Schlüssel adkatalog.probe.v1) – replace setzt 3 Einträge und speichert, save hängt
//        einen an, ‚Neu anlegen‘ liest den Schlüssel wie beim Start (4 Einträge), der Satz zum Speicher (noteItem) steht da; AD.storage bleibt die des Katalogs
//   APD-142/T-22 (seit 5.11.0): AD-Bean backup unter ‚Ausprobieren‘ (3 Einträge) – Kachel und Mehr-Menü (menuItems), ‚Backup erstellen‘ in der Kachel → Fenster
//        ‚Backup‘ mit ✅, Kachel weg, Fokus auf ‚Mehr‘, change; ‚Backup laden‘ → Abfrage → Abgleichen → load – merge; ‚Kachel zurück‘; Erinnerung mit ‚Backup erstellen‘
//   APD-135/T-2 bis APD-135/T-8, APD-135/T-16 (seit 5.12.0, APD-135/B-3.3 Schritt 3; Testfall-Liste arbeit/APD-135 0041 B-3.3 Schritt 3 Möglichkeiten.md und … Zuschnitt Beans.md):
//        AD-Beans highlight, longpress und liveregion unter ‚Ausprobieren‘, iPad quer und iPhone hoch, nach jedem Schritt die Grundregeln (Z-3) –
//        APD-135/T-2 Schaltfläche hebt sich sofort, Loslassen blendet aus (checkBeruehren knopf) · APD-135/T-3 Zeile im Rollbereich erst nach dem Verzug grau, Rollen bzw.
//        20 px Wegziehen heben es auf (zeile, rollen) · APD-135/T-4 gesperrte Schaltfläche zeigt nichts · APD-135/T-5 langes Drücken auf eine Kachel: ab 0,15 s angehoben,
//        nach 0,6 s Kontextmenü, Wegziehen senkt sie (checkLangDruecken, checkAnheben), nach disconnect() kein Kontextmenü · APD-135/T-6 ‚Bewegung reduzieren‘: nur
//        Schatten (checkAnheben) · APD-135/T-7 Klicksperre: 30 px über die Wischfläche (clickLock) bzw. eine Zeile (cancel) gewischt – der Klick wie in Safari danach
//        löst nichts aus, Antippen gleich danach genau einmal; click(element) kommt trotz Sperre an · APD-135/T-8 Ansage wörtlich im Ansage-Bereich .live-region
//        (aria-live polite), derselbe Text wird geleert und neu gesetzt, delay wartet, eine neue Ansage ersetzt eine wartende, im Hinweisfenster dort.
//        Gegenproben APD-135/T-9 (GEGENPROBEN_KATALOG, lauf.mjs --gegenprobe katalog): je ein eingeschleuster Fehler in ui.js für Berühren, Langes
//        Drücken, Klicksperre und Ansage – genau sein Testfall wird rot; mit Gegenprobe prüft der Katalog nur diese 3 Beans in iPad quer.
//        Seit 5.12.1 (APD-135/B-3.3 Möglichkeit b, Nachweis-Tabelle arbeit/APD-135 0043 Baustein-Anteil Nachweis-Tabelle.md): die App prüft Berühren hell nicht mehr
//        selbst – Gegenprobe gesperrt (APD-135/T-24: die gesperrte Schaltfläche zeigt eine Rückmeldung → APD-135/T-4 rot); beruehren muss APD-135/T-2 und
//        APD-135/T-3 (Zeile im Rollbereich) rot machen (APD-135/T-23).
//   APD-135/T-33 bis T-36, T-38 bis T-42 (seit 5.13.0, APD-135 Schritt 4; Testfall-Liste arbeit/APD-135 0045 Schritt 4 Zuschnitt Beans.md): AD-Beans appearance und
//        segmentedcontrol unter ‚Ausprobieren‘, iPad quer und iPhone hoch, Grundregeln nach jedem Schritt (APD-135/T-33) – APD-135/T-34 Automatisch folgt dem Gerät, Hell und
//        Dunkel übersteuern, genau eine Klasse an <html>, change im Protokoll · APD-135/T-35 Menüpunkt ‚Darstellung‘ (Wert grau rechts, Untermenü mit Häkchen, Schalter
//        ‚Glas‘ im Mehr-Menü der Seitenleiste, iPad quer; checkGlas) · APD-135/T-36 Seite ohne App und ohne storage (iPad quer) · APD-135/T-38 bis T-41 checkKapsel an Kapsel, Kapsel die passt und Zeile, mit
//        ‚Bewegung reduzieren‘, Markierung ::before innen · Gegenproben APD-135/T-42 glas und pfeil (beans: nur diese Bean, iPad quer).
//   APD-149/S-44 bis S-47 (seit 5.18.0, APD-149 Stufe 3): AD-Bean navigationbar an der echten Kopfzeile des Katalogs, vier Ansichten – S-44 der Titel ist Text ·
//        S-45 Zurück nur im iPhone-Aufbau, panel-left nur am iPad ohne Seitenleiste, auch nach dem Drehen · S-46 Symbol mit Namen vor dem Titel · S-47 zehnmal neu
//        aufgebaut: jede Schaltfläche einmal, die vorigen sind abgemeldet, ein Menü. Gegenproben titelhtml (S-44) und abmelden (S-47).
//   APD-149/S-57, APD-149/S-58 (seit 5.18.0, APD-149 Stufe 3): AD-Bean splitview, vier Ansichten – S-57 isCollapsed, topColumn, displayMode und opened passen zum
//        Bild nach Öffnen, Zurück, Ausblenden, Drehen und Wechsel des Aufbaus · S-58 iPhone: Öffnen, Zurück und Zurückwischen melden je einmal willShow und
//        willHide, abgebrochenes Wischen nichts. Gegenprobe wischabbruch (S-58, iPhone hoch).
//   APD-149/S-35 bis APD-149/S-43 (seit 5.17.0, APD-149 Stufe 2; Vorlage arbeit/APD-149 Stufe 2 0057 Entscheidungsvorlage.md): AD-Bean quicklook unter ‚Ausprobieren‘ (Zeilen
//        #bkQuHoch und #bkQuQuer), iPad quer und iPhone hoch, Teilen (navigator.share) und print() nachgebildet – APD-149/S-35 Vorschau hell und dunkel immer hell, Titel, Dateiname,
//        Kapsel, volle Breite, wischbar · APD-149/S-36 (auch iPhone quer) ganz nach rechts gewischt endet der Inhalt vor der Aussparung (R-1.7) · APD-149/S-37 gesichert,
//        abgebrochen, Fehler, ohne Teilen-Menü: Quelle getönt, bis die Meldung zu ist, complete · APD-149/S-38 zweites Teilen während eins läuft · APD-149/S-39 PDF · APD-149/S-40
//        print() übergangen (Gegenprobe aufraeumen) · APD-149/S-41 Seitenmaß hoch und quer (Chromium), zwei Exemplare · APD-149/S-42 Erinnerung ans Backup · APD-149/S-43 langer
//        Name, leerer und sehr langer Inhalt
//   APD-149/S-90 bis APD-149/S-95 (seit 5.19.0, APD-149 Stufe 5): AD-Bean emojibar unter ‚Ausprobieren‘, iPad quer und iPhone hoch – antippen fügt über textview ein
//        (leeres Feld, hinter einem Smiley, mitten im Text), Abfrage ‚Entfernen‘ erst nach 1 s, count passt die Zähler an und holt Entferntes zurück, refresh und
//        Antippen lassen die Lage der gewischten Leiste, ↺ stellt alles zurück. Gegenprobe smileyfrist
//   APD-149/S-98 (seit 5.19.0, APD-149 Stufe 5; Bau-Vorlage ‚APD-149 Stufe 5 0061‘): AD-Bean notice als Hinweisleiste (style 'bar') unter ‚Ausprobieren‘, iPad quer und
//        iPhone hoch, hell und dunkel, Text 17, 33 und 53, mit und ohne x – Farben und Maße des Hinweises ‚gesperrt‘, Text links, nichts ragt hinaus, iPhone: Schaltfläche unter dem
//        Text und bündig mit ihm; action und close im Protokoll, nach close ist die Leiste weg; danach wieder der Kasten (mittig). Gegenprobe leiste
//   APD-136/Y-34 bis Y-36 (seit 5.20.0, APD-136 Paket 3): AD-Bean scrollview unter ‚Ausprobieren‘ – to, by, end, open, stop und das Ereignis scroll mit 5 und 60 Zeilen
//       (alle Ansichten); scrollButtons, fastScroll und scrollsToTop aus und ein (iPad quer, iPhone hoch; Gegenproben rollKapsel, rollGriff, rollTitel);
//       Textgröße 17, 33, 40, 17 und 23: contentSizeCategoryChange, oberste Zeile bleibt (iPad quer)
//   APD-136/Y-41 (seit 5.20.0, APD-136 Paket 4): AD-Bean pathmonitor unter ‚Ausprobieren‘, iPad quer und iPhone hoch – Netz aus und an wie von Safari gemeldet, je zweimal:
//        status, change nur beim Wechsel, Zeile und Meldung mit ihrem Text, Ansage, Antippen schließt die Meldung
//   APD-136/Y-42 (seit 5.20.0, APD-136 Paket 4; Bau-Vorlage ‚APD-136 Paket 4 0061‘): AD-Bean expansiontooltip unter ‚Ausprobieren‘, iPad quer und iPhone hoch – langer Titel im
//        Fenster: checkTitelBlase und current (Titel, nach dem nächsten Tippen null); kurzer Titel: nichts
//   APD-136/Y-43 (seit 5.20.0, APD-136 Paket 4): AD-Bean largecontentviewer unter ‚Ausprobieren‘, iPad quer und iPhone hoch, im Fenster aus #bkLcFenster – Text 17: current bleibt null;
//        Text 28 (AX1): 0,7 s auf ‚Abbrechen‘, zu ‚Fertig‘ gleiten – current wechselt; Esc: current null, das Loslassen löst nichts aus. Gegenprobe grossanzeige
//   APD-136/Y-23 bis APD-136/Y-26 (seit 5.18.0, APD-136 Paket 2): AD-Bean field unter ‚Ausprobieren‘, iPad quer und iPhone hoch –
//        APD-136/Y-23 die sieben Prüfungen der Felder (checkClear, checkCursorEnde, checkFeldCursor, checkCapital, checkSpaces, checkEnterDone, checkFieldErrors) an der Vorführung ·
//        APD-136/Y-24 später eingefügtes Feld: ⓧ, clear und undo je einmal mit dem richtigen Feld · APD-136/Y-25 clearButtonMode 'never' und zurück (Gegenprobe kreuzAus) ·
//        APD-136/Y-26 setError mit zwei Feldern und einer Meldung, danach leer
//   APD-149/S-83 und APD-149/S-84 (seit 5.19.0, APD-149 Stufe 4; Vorlage arbeit/APD-149 Stufe 4 0063 Textentwurf.md): AD-Bean textview unter ‚Ausprobieren‘, iPad quer und iPhone hoch –
//        appendLine (leeres Feld, Text mit und ohne leere letzte Zeile, Cursor oben, Zeile im Bild, danach kein altes Rückgängig) · insertSymbol (leere Zeile, hinter Smiley,
//        mitten im Text, ganz am Anfang vor einer leeren Zeile); Gegenprobe rollenVergessen
//   APD-149/S-70 bis APD-149/S-74 (seit 5.19.0): AD-Bean decimal, Betrag und Kilometer – von leer getippt (S-70) · in der Mitte geändert mit Cursor (S-71, mit APD-142/T-41 bis T-50;
//        Gegenprobe cursorEnde) · eingefügt (S-72) · ⓧ und Rückgängig (S-73) · verlassen (S-74); dazu die Breite: Zahl und ⓧ passen in das Feld, auch mit Text 33 und 53 (S-77)
//   APD-149/S-80 (seit 5.19.0): AD-Bean dateformatter – acht Formen für drei Tage in Berlin und New York; Gegenprobe utcTag
//   APD-149/S-78 (seit 5.19.0): AD-Bean datepicker – Datum wählen und leeren, change je einmal, Breite wie das Datum auch bei Textgröße 33, Abstand zum Icon
//   APD-136/Y-7 (arbeit/APD-136 0060 Testfall-Liste.md): die Liste der AD-Beans steht still (AD-Bean scrollanchor, R-8.1) – die letzte Bean geöffnet: ihre Kachel ist ganz im Bild;
//        eine andere gewählt: die Liste bleibt stehen; iPad quer → hoch → quer (Safari-Modell festNachResize): oben dieselbe Kachel; iPhone: nach ‚Zurück‘ steht die
//        Startliste, wo sie stand
//   APD-136/Y-8: Vorführungen mit Menü, Sprechblase und Meldung (backup, longpress, recentlydeleted, sourcehighlight, swipeactions) und das Mehr-Menü der Seitenleiste
//        über commands bzw. presentation – gehen auf und zu, die Quelle ist getönt, solange sie offen sind, das Protokoll nennt die Wahl; iPad quer und iPhone hoch
//   Z-4: lädt vN/ui.js und vN/design.css des Arbeitsstands; AD.AD_VERSION = --ad-version = AD_VERSION in vN/ui.js; Versionszeile im Mehr-Menü nennt AD_VERSION
// Die Liste ↔ katalog/ (Z-1, Gegenprobe Z-5) prüft checkBeans (doku.mjs, checkKatalog).
// Seit 5.0.0 (APD-149) mit Teilen: teil 'presentation' prüft die AD-Beans presentation und commands an ihrer Vorführung im Katalog (tests/presentation.mjs,
// APD-149/S-1 bis S-18, L-1 bis L-4); ohne Teil der Katalog wie bisher.
// Seit 5.20.0 (APD-136 Paket 3): der Katalog nach Gerät geteilt – teil 'iPad' bzw. 'iPhone' nur diese Ansichten, ohne Teil alle; mit allen Beans lief er in die
// Zeitgrenze von 10:00 (Chromium 9:52, WebKit 10:00).
// Einbinden in der App (tests/bean-katalog.mjs):  import { katalog } from '../../AppDesign/fassung/X.Y.Z/tests/katalog.mjs';
//                                                 await katalog(pw, { out: new URL('out/', import.meta.url), teil: process.env.PRUEF_TEIL });
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { pruefung, rolle, warteBis } from './pruefe.mjs';
import { createCheck, checkGlas } from './hig.mjs';
import { safariHalten, festNachResize } from './safari.mjs';
import { checkBeruehren, checkLangDruecken, langDruecken, checkAnheben, checkKapsel, wischKlick, ansage, finger, checkClear, checkCursorEnde, checkFeldCursor, checkCapital, checkSpaces, checkEnterDone,
  checkFieldErrors, textGroesseSetzen, checkTitelBlase, titelLang, checkClearTouch, checkTouchDuration, checkSearchClearTouch, checkPressPosition } from './ablauf.mjs';
import { arbeitsOrdner } from './version.mjs';
import { presentation } from './presentation.mjs';
import { tippenKatalog, GEGENPROBEN_TIPPEN } from './tippen-katalog.mjs';

const ORDNER = new URL(import.meta.url.includes('/fassung/') ? '../../../' : '../', import.meta.url), V = arbeitsOrdner(ORDNER);

// Gegenproben APD-135/T-9 (seit 5.12.0): je ein eingeschleuster Fehler in vN/ui.js – genau die Meldung seines Testfalls muss rot werden (lauf.mjs --gegenprobe katalog);
// jede Stelle steht genau einmal im Arbeitsstand (doku.mjs, checkGegenproben)
export const GEGENPROBEN_KATALOG = {
  // seit 5.12.1 (APD-135/T-23): rot mit APD-135/T-2 (Schaltfläche) und APD-135/T-3 (Zeile im Rollbereich) – beide Meldungen müssen in der Ausgabe stehen
  beruehren: { was: 'APD-135/T-2, APD-135/T-3: Berühren setzt .highlighted nicht', ersetze: [["el.classList.remove('highlight-fade'); el.classList.add('highlighted');", "el.classList.remove('highlight-fade');"]],
    zeichen: /^(?=[\s\S]*APD-135\/T-2 highlight: R-3\.6 B-1)(?=[\s\S]*APD-135\/T-3 highlight: R-3\.6 B-3)/ },
  // seit 5.12.1 (APD-135/T-24): die gesperrte Schaltfläche gilt als Ziel des Berührens – sie zeigt eine Rückmeldung
  gesperrt: { was: 'APD-135/T-4: eine gesperrte Schaltfläche zeigt beim Berühren eine Rückmeldung',
    ersetze: [["if (el.matches('button')) return el.disabled || el.getAttribute('aria-disabled') === 'true' || el.closest('.menu .note') ? null : el;", "if (el.matches('button')) return el.closest('.menu .note') ? null : el;"]],
    zeichen: /APD-135\/T-4 highlight: R-3\.6 gesperrte Schaltfläche #bkHlAus zeigt beim Berühren eine Rückmeldung/ },
  langdruecken: { was: 'APD-135/T-5: langes Drücken bricht beim Wandern nicht ab', ersetze: [['  hoere(\'pointermove\', e => { if (timer && Math.hypot(e.clientX - x0, e.clientY - y0) > allowableMovement) stop(); });\n', '']],
    zeichen: /APD-135\/T-5 longpress: R-3\.5 L1/ },
  klicksperre: { was: 'APD-135/T-7: die Sperre (clickLock) verbraucht keinen Klick', ersetze: [['take() { if (klickEigen || performance.now() >= bis) return false;', 'take() { if (klickEigen || true) return false;']],
    zeichen: /APD-135\/T-7 highlight: clickLock/ },
  ansage: { was: 'APD-135/T-8: announce setzt den Text nicht', ersetze: [['ansageUhr = setTimeout(() => { ansageBereich().textContent = text; }, 50);', 'ansageUhr = setTimeout(() => {}, 50);']],
    zeichen: /APD-135\/T-8 liveregion: ‚Jetzt ansagen‘/ },
  // seit 5.13.0 (APD-135/T-42, APD-135 Schritt 4): je AD-Bean ein Fehler; beans: welche Beans der Katalog dann prüft (sonst highlight, longpress, liveregion)
  glas: { was: 'APD-135/T-42: Glas bleibt bei ‚aus‘ (appearance setzt ad-appearance-reduced-transparency nicht)', beans: ['appearance'],
    ersetze: [["root.classList.toggle('ad-appearance-reduced-transparency', bean.reducedTransparency);", "root.classList.toggle('ad-appearance-reduced-transparency', false);"]],
    zeichen: /APD-135\/T-35 appearance: R-3\.9 APD-120\/J-1 Schalter aus/ },
  pfeil: { was: 'APD-135/T-42: der Pfeil › bleibt am Ende (segmentedcontrol)', beans: ['segmentedcontrol'],
    ersetze: [["box.querySelector(':scope > .ad-segmentedcontrol-arrow.trailing')?.classList.toggle('visible', r);", "box.querySelector(':scope > .ad-segmentedcontrol-arrow.trailing')?.classList.toggle('visible', true);"]],
    zeichen: /APD-135\/T-38 bis APD-135\/T-40 segmentedcontrol: R-5\.4 K3 Ende/ },
  // seit 5.17.0 (APD-149 Stufe 2): ohne Aufräumen beim Schließen der Meldung bleibt der Dateiname Seitentitel und der Druckbereich voll, wenn iOS print() übergeht
  aufraeumen: { was: 'APD-149/S-40: quicklook räumt nach übergangenem Drucken nicht auf', beans: ['quicklook'], ersetze: [['      h.result.then(cleanup);\n', '']],
    zeichen: /APD-149\/S-40 quicklook: [^\n]*nach der Meldung – Titel und Druckbereich wie vorher/ },
  // seit 5.18.0 (APD-149 Stufe 3, AD-Bean navigationbar): der Titel wird nicht maskiert bzw. die Schaltflächen des vorigen Aufbaus bleiben angemeldet
  titelhtml: { was: 'APD-149/S-44: navigationbar setzt den Titel als HTML ein', beans: ['navigationbar'], ersetze: [["symbol(bean.titleSymbol)}${esc(bean.title ?? '')}</span>", "symbol(bean.titleSymbol)}${bean.title ?? ''}</span>"]],
    zeichen: /APD-149\/S-44 navigationbar: Titel mit HTML/ },
  abmelden: { was: 'APD-149/S-47: navigationbar meldet die Schaltflächen des vorigen Aufbaus nicht ab', beans: ['navigationbar'], ersetze: [['      toolbarOff?.(); toolbarOff = null;\n', '']],
    zeichen: /APD-149\/S-47 navigationbar: nach zehnmal neu aufbauen/ },
  // seit 5.18.0 (APD-149/S-58, AD-Bean splitview): auch ein abgebrochenes Zurückwischen meldet willShow
  wischabbruch: { was: 'APD-149/S-58: splitview meldet auch beim abgebrochenen Wischen', beans: ['splitview'], ansicht: 'iPhone hoch', ersetze: [["    else navFahre('phone', p, 1, z.w, () => navApp.back.below(false));", "    else { navApp.sidebar.announce(true); navFahre('phone', p, 1, z.w, () => navApp.back.below(false)); }"]],
    zeichen: /APD-149\/S-58 splitview: abgebrochenes Wischen/ },
  // seit 5.19.0 (APD-149 Stufe 5): das x der Hinweisleiste meldet close nicht
  leiste: { was: 'APD-149/S-98: das x der Hinweisleiste meldet close nicht (notice)', beans: ['notice'], ersetze: [["melde('close'); if (x.isConnected) bean.remove();", 'if (x.isConnected) bean.remove();']],
    zeichen: /APD-149\/S-98 notice: [^\n]*x angetippt/ },
  // seit 5.20.0 (APD-136/Y-35): je Schalter der AD-Bean scrollview ein Fehler – der Wert wird nicht beachtet
  rollKapsel: { was: 'APD-136/Y-35: scrollview beachtet scrollButtons nicht', beans: ['scrollview'], ersetze: [["    f.classList.toggle('off', !scrollButtons);\n", '']],
    zeichen: /APD-136\/Y-35 scrollview: scrollButtons aus/ },
  rollGriff: { was: 'APD-136/Y-35: scrollview beachtet fastScroll nicht', beans: ['scrollview'], ersetze: [['return fastScroll && !!e', 'return !!e']],
    zeichen: /APD-136\/Y-35 scrollview: fastScroll aus/ },
  rollTitel: { was: 'APD-136/Y-35: scrollview beachtet scrollsToTop nicht', beans: ['scrollview'], ersetze: [['      if (!scrollsToTop) return;\n', '']],
    zeichen: /APD-136\/Y-35 scrollview: scrollsToTop aus/ },
  // seit 5.20.0 (APD-136/Y-43): Esc schließt die Großanzeige und löst dabei die gezeigte Schaltfläche aus
  grossanzeige: { was: 'APD-136/Y-43: Esc löst die gezeigte Schaltfläche aus (largecontentviewer)', beans: ['largecontentviewer'],
    ersetze: [['if (press.open) verbrauchen(e); hide();', 'if (press.open) { verbrauchen(e); largeContentClick = true; highlight.click(press.button); largeContentClick = false; } hide();']],
    zeichen: /APD-136\/Y-43 largecontentviewer: [^\n]*Esc/ },
  // seit 5.23.0 (APD-139/T-5): ‚Weiter‘ prüft nicht auf Fehler
  weiterMitFehler: { was: 'APD-139/T-5: ‚Weiter‘ geht trotz Fehler zur nächsten Seite (guidedform)', beans: ['guidedform'], ersetze: [['if (!running || !current || blocked()) return;', 'if (!running || !current) return;']],
    zeichen: /APD-139\/T-5 guidedform: mit Fehler bleibt die Seite/ },
  // seit 5.19.0 (APD-149/S-91): die Abfrage ‚Entfernen‘ kommt schon nach 0,6 s statt nach 1 s
  smileyfrist: { was: 'APD-149/S-91: langes Drücken auf einen Smiley fragt schon nach 0,6 s (emojibar)', beans: ['emojibar'],
    ersetze: [['press = createLongpress(b, { minimumPressDuration: 1000 });', 'press = createLongpress(b, { minimumPressDuration: 600 });']],
    zeichen: /APD-149\/S-91 emojibar: [^\n]*nach 0,8 s losgelassen/ },
  // seit 5.19.0 (APD-149 Stufe 4)
  utcTag: { was: 'APD-149/S-80: dateformatter liest JJJJ-MM-TT als Mitternacht in UTC', beans: ['dateformatter'], ersetze: [['const d = day ? new Date(day[1], day[2] - 1, day[3]) : new Date(date);', 'const d = new Date(date);']],
    zeichen: /APD-149\/S-80 dateformatter America\/New_York: 2026-03-05 als JJJJ-MM-TT/ },
  cursorEnde: { was: 'APD-149/S-71: decimal setzt den Cursor nicht', beans: ['decimal'], ersetze: [['if (document.activeElement === input) input.setSelectionRange(pos, pos);', '']],
    zeichen: /APD-149\/S-71 decimal: APD-142\/T-41 / },
  // seit 5.19.1 (P-148/1): ohne die Auswahl vor der Eingabe rät decimal, was neu ist
  auswahlVergessen: { was: 'APD-149/S-102: decimal merkt sich die Auswahl vor der Eingabe nicht', beans: ['decimal'], ersetzen: true, ersetze: [['const typed = ({ data, inputType } = {}) => {', 'const typed = ({ data, inputType } = {}) => { data = selected = null;']],
    zeichen: /APD-149\/S-102 decimal: Betrag ‚\[12\.000,00\]‘, eingesetzt ‚12\.50‘/ },
  rollenVergessen: { was: 'APD-149/S-83: appendLine rollt nicht zur neuen Zeile', beans: ['textview'], ersetze: [['if (d > 0) c.scrollTop += d;', '']],
    zeichen: /APD-149\/S-83 textview: neue letzte Zeile im Fenster ist zu sehen/ },
  // seit 5.18.0 (APD-136 Paket 2)
  // seit 5.19.1 (P-148): die Schaltfläche im Feld verliert beim Berühren ihre Lage
  kreuzRutscht: { was: 'APD-124/B-15: ⓧ rutscht beim Berühren unter dem Finger weg', beans: ['field'], finger: true,
    ersetze: [["el.classList.remove('highlight-fade'); el.classList.add('highlighted');", "el.classList.remove('highlight-fade'); el.classList.add('highlighted'); if (el.matches('.ad-field-clear')) el.style.position = 'relative';"]],
    zeichen: /APD-136\/Y-23 field Seite: [^\n]*rutscht beim Drücken \d+ px weg[^\n]*APD-124\/B-15/ },
  // seit 5.19.2 (P-154/5): wirkt nur bei gemeldetem Loslassen bzw. der verspätete Klick der Berührung davor wirkt noch einmal
  kreuzOhneEnde: { was: 'APD-124/B-18: ⓧ wirkt nicht, wenn Safari das Loslassen nicht meldet', beans: ['field'], finger: true, ersetze: [['setTimeout(() => fire(Infinity), TOUCH_END_MAX)', '0']],
    zeichen: /APD-136\/Y-23 field Seite: [^\n]*ohne gemeldetes Loslassen: danach[^\n]*APD-124\/B-18/ },
  kreuzDoppelt: { was: 'APD-124/B-18: der verspätete Klick wirkt noch einmal', beans: ['field'], finger: true, ersetze: [['fire(Infinity)', 'fire(performance.now())']],
    zeichen: /APD-136\/Y-23 field Seite: [^\n]*APD-124\/B-18/ },
  kreuzAus: { was: 'APD-136/Y-25: field beachtet clearButtonMode nicht', beans: ['field'], ersetze: [["const an = mode !== 'never' && f?.matches?.(FX)", 'const an = f?.matches?.(FX)']],
    zeichen: /APD-136\/Y-25 field: clearButtonMode never/ },
  ...GEGENPROBEN_TIPPEN,   // seit 5.24.0 (Sitzung 0070): Teil ‚tippen‘
};
const gpKatalog = () => (process.env.PRUEF_GEGENPROBE || '').match(/^katalog:(\w+)$/)?.[1] || '';

// Seit 5.12.1 (APD-147/M-3, APD-147/T-33): nach dem Öffnen einer Bean bzw. dem Zurück zur Startliste statt fest 900 ms warten, bis der Zustand da ist – keine
// Navigation mehr (nav-…, blatt-… an html; wie navFertig) und die Bean-Seite (Adresse #<kennung>, Name im Kopf, ‚Ausprobieren‘ bzw. ‚Einbinden‘ gefüllt) bzw.
// die Startliste; höchstens 5 s (danach melden die folgenden Prüfungen, was fehlt).
const NAV_FERTIG = `!/(^|\\s)(nav-|sheet-gliding|sheet-dragging)/.test(document.documentElement.className)`;
const beanDa = (p, kennung) => warteBis(p, `${NAV_FERTIG} && location.hash === ${JSON.stringify('#' + kennung)} && !!document.querySelector('.bk-kopf h1')?.textContent
  && (!!document.querySelector('#bkProbe')?.children.length || !!document.querySelector('#bkCode')?.textContent.trim())`, { max: 5000 });
const startlisteDa = p => warteBis(p, `${NAV_FERTIG} && side.classList.contains('page') && !side.hidden`, { max: 5000 });

// APD-135/T-2 bis T-4, T-7 (seit 5.12.0): ‚Ausprobieren‘ der AD-Bean highlight (katalog/highlight.js: #bkHlKnopf, #bkHlAus, #bkHlListe [data-z], #bkHlWisch, #bkHlEigen)
async function highlightAusprobieren(t, p) {
  const E = (was, ist, soll, regel = 'R-3.6') => t.ist(was, ist, soll, regel);
  const mitte = async sel => { await p.evaluate(s => document.querySelector(s)?.scrollIntoView({ block: 'center' }), sel); await p.waitForTimeout(300); };
  await t.schritt(p, 'highlight: Schaltfläche berühren (APD-135/T-2)', async () => { await mitte('#bkHlKnopf'); t.liste(await checkBeruehren(p, { knopf: '#bkHlKnopf', where: 'APD-135/T-2 highlight' })); });
  await t.schritt(p, 'highlight: Zeile im Rollbereich berühren (APD-135/T-3)', async () => { await mitte('#bkHlListe');
    t.liste(await checkBeruehren(p, { zeile: '#bkHlListe [data-z="2"]', rollen: '#bkHlListe', where: 'APD-135/T-3 highlight' })); });
  await t.schritt(p, 'highlight: gesperrte Schaltfläche (APD-135/T-4)', async () => { await mitte('#bkHlAus'); t.liste(await checkBeruehren(p, { gesperrt: '#bkHlAus', where: 'APD-135/T-4 highlight' })); });
  // APD-135/T-7: wischen wie Safari (der Klick kommt KLICK_NACH ms nach dem Loslassen), danach kurz antippen – nach links (nach rechts ist am iPhone Zurückwischen)
  let w;
  await t.schritt(p, 'highlight: über die Wischfläche wischen (APD-135/T-7)', async () => { await mitte('#bkHlWisch'); w = await wischKlick(p, '#bkHlWisch', [[-10, 0], [-20, 0], [-30, 0]], { tipp: true }); });
  E('APD-135/T-7 highlight: clickLock – 30 px gewischt, Klick danach gesperrt; Antippen gleich danach genau einmal', [w.wisch, w.tipp], [0, 1]);
  await t.schritt(p, 'highlight: über eine Zeile wischen (APD-135/T-7)', async () => { await mitte('#bkHlListe'); w = await wischKlick(p, '#bkHlListe [data-z="3"]', [[-10, 0], [-20, 0], [-30, 0]], { tipp: true }); });
  E('APD-135/T-7 highlight: cancel – 30 px über eine Zeile gewischt, Klick danach gesperrt; Antippen gleich danach genau einmal', [w.wisch, w.tipp], [0, 1]);
  const eigen = await p.evaluate(() => { const z = document.querySelector('#bkHlWisch'); let n = 0; const h = () => n++; z.addEventListener('click', h);
    document.querySelector('#bkHlEigen').click(); z.removeEventListener('click', h); return n; });
  E('APD-135/T-7 highlight: clickLock – click(element) kommt trotz Sperre an', eigen, 1);
  E('APD-135/T-2 highlight: current ohne Finger', await p.evaluate(() => AD.highlight.current), null);
}

// APD-135/T-5, APD-135/T-6 (seit 5.12.0): ‚Ausprobieren‘ der AD-Bean longpress (katalog/longpress.js: Kacheln #bkLp1 bis #bkLp3, #bkLpAb)
async function longpressAusprobieren(t, p) {
  const mitte = async sel => { await p.evaluate(s => document.querySelector(s)?.scrollIntoView({ block: 'center' }), sel); await p.waitForTimeout(300); };
  const where = 'APD-135/T-5 longpress';
  await t.schritt(p, 'longpress: langes Drücken und Wegziehen (APD-135/T-5)', async () => { await mitte('#bkLp1');
    t.liste(await checkLangDruecken(p, { sel: '#bkLp1', frage: '.menu', where }));
    for (let i = 0; i < 3 && await p.locator('.menu').count(); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(300); }
    t.liste(await checkAnheben(p, { sel: '#bkLp1', frage: '.menu', where })); });
  await t.schritt(p, 'longpress: ‚Bewegung reduzieren‘ (APD-135/T-6)', async () => { await p.emulateMedia({ reducedMotion: 'reduce' });
    try { t.liste(await checkAnheben(p, { sel: '#bkLp2', frage: '.menu', where: 'APD-135/T-6 longpress' })); } finally { await p.emulateMedia({ reducedMotion: null }); } });
  for (let i = 0; i < 3 && await p.locator('.menu').count(); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(300); }
  await t.schritt(p, 'longpress: Kachel 3 abmelden (disconnect)', async () => { await mitte('#bkLpAb'); await p.click('#bkLpAb'); await p.waitForTimeout(200); });
  const r = await finger(p, '#bkLp3', [['warte', 750], ['merke', 'lang']]);
  t.wahr('APD-135/T-5 longpress: nach disconnect() kein Anheben und kein Kontextmenü', !r.gemerkt?.lang.frage && !r.gemerkt?.lang.lifted, 'R-3.5');
  for (let i = 0; i < 2 && await p.locator('.menu').count(); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(300); }
}

// APD-135/T-8 (seit 5.12.0): ‚Ausprobieren‘ der AD-Bean liveregion (katalog/liveregion.js: #bkLrJetzt, #bkLrPause, #bkLrFenster)
async function liveregionAusprobieren(t, p) {
  const E = (was, ist, soll) => t.ist(`APD-135/T-8 liveregion: ${was}`, ist, soll, 'R-1.8');
  const tippe = (sel, was) => t.schritt(p, `liveregion: ${was}`, async () => { await p.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'center' }), sel); await p.click(sel); });
  // Verlauf des Ansage-Bereichs der Seite (MutationObserver): jeder neue Text
  const mitschreiben = () => p.evaluate(() => { window.__lr = []; window.__lrObs?.disconnect();
    const a = document.body.querySelector(':scope > .live-region'); if (!a) return;
    const o = window.__lrObs = new MutationObserver(() => window.__lr.push(a.textContent));
    o.observe(a, { subtree: true, childList: true, characterData: true }); });
  const verlauf = () => p.evaluate(() => window.__lr || []);
  await mitschreiben();
  await tippe('#bkLrJetzt', '‚Jetzt ansagen‘');
  E('‚Jetzt ansagen‘ – Text im Ansage-Bereich', await ansage(p, 300), 'Drei Treffer');
  E('Ansage-Bereich höflich (aria-live polite, .live-region)', await p.evaluate(() => document.body.querySelector(':scope > .live-region')?.getAttribute('aria-live') ?? null), 'polite');
  await mitschreiben();
  await tippe('#bkLrJetzt', '‚Jetzt ansagen‘ noch einmal');
  await p.waitForTimeout(300);
  E('derselbe Text noch einmal – erst geleert, dann neu gesetzt', (await verlauf()).filter((x, i, a) => x !== a[i - 1]), ['', 'Drei Treffer']);
  await tippe('#bkLrPause', '‚Nach 0,7 s ansagen‘');
  E('delay 700 – nach 0,3 s noch der alte Text', await ansage(p, 300), 'Drei Treffer');
  E('delay 700 – nach 1,5 s der neue Text', await ansage(p, 1200), 'Zwei Treffer');
  await tippe('#bkLrPause', '‚Nach 0,7 s ansagen‘, gleich danach ‚Jetzt ansagen‘');
  await p.click('#bkLrJetzt');
  E('eine neue Ansage ersetzt eine wartende', await ansage(p, 1500), 'Drei Treffer');
  await tippe('#bkLrFenster', '‚Im Hinweisfenster ansagen‘');
  E('im offenen Hinweisfenster – Ansage-Bereich im Fenster', await ansage(p, 400), 'Im Hinweisfenster angesagt');
  for (let i = 0; i < 3 && await p.locator('#msg[open]').count(); i++) { await p.click('#msg [data-x]').catch(() => p.keyboard.press('Escape')); await p.waitForTimeout(300); }
  await p.evaluate(() => window.__lrObs?.disconnect());
}

// APD-142/Q-10 (seit 5.6.0): ‚Ausprobieren‘ der AD-Bean searchfield (katalog/searchfield.js: ids mit prefix bk bzw. bkl)
async function searchfieldAusprobieren(t, p) {
  const E = (was, ist, soll) => t.ist(`APD-142/Q-10 searchfield: ${was}`, ist, soll, 'R-2.3');
  const lage = () => p.evaluate(() => ({ feld: !!document.querySelector('#bksearch'), wert: document.querySelector('#bksearch')?.value ?? null,
    n: document.querySelector('#bkscount')?.textContent.trim() || '', weiter: document.querySelector('#bksnext')?.disabled ?? null,
    prot: [...document.querySelectorAll('#bkProt li')].map(li => li.firstChild?.textContent.trim() || ''),
    kacheln: document.querySelectorAll('#bkSl .bk-kachel').length, liste: !!document.querySelector('#bklsearch') }));
  await t.schritt(p, 'searchfield: Suche öffnen, ‚Sydney‘', async () => { await p.click('#bkSfOpen'); await p.waitForTimeout(200); await p.locator('#bksearch').fill('Sydney'); await p.waitForTimeout(300); });
  let l = await lage();
  E('‚Sydney‘ – Anzeige', l.n, '1 von 3');
  t.liste(await checkPressPosition(p, { where: 'searchfield, Suche mit Text' }));   // seit 5.19.1 (APD-124/B-17)
  await t.schritt(p, 'searchfield: ⌄', async () => { await p.click('#bksnext'); await p.waitForTimeout(200); });
  E('⌄ – Anzeige', (await lage()).n, '2 von 3');
  await p.click('#bksnext'); await p.waitForTimeout(200);
  l = await lage();
  E('am letzten Treffer – Anzeige und ⌄ gesperrt', [l.n, l.weiter], ['3 von 3', true]);
  await p.click('#bksclear'); await p.waitForTimeout(200);
  l = await lage();
  E('ⓧ leert das Feld', [l.feld, l.wert, l.n], [true, '', '']);
  await p.click('#bksclose'); await p.waitForTimeout(200);
  l = await lage();
  E('x schließt die Suchzeile', l.feld, false);
  E('Protokoll present, input – Sydney, dismiss', ['present', 'input – Sydney', 'dismiss'].every(x => l.prot.includes(x)), true);
  await t.schritt(p, 'searchfield: Finger auf ⓧ (APD-124/B-22, APD-124/B-23)', async () => { await p.click('#bkSfOpen'); await p.waitForTimeout(200);
    t.liste(await checkSearchClearTouch(p, { input: '#bksearch', clear: '#bksclear', text: 'Sydney', where: 'searchfield' })); await p.click('#bksclose'); await p.waitForTimeout(200); });   // seit 5.19.2 (P-154/5)
  await t.schritt(p, 'searchfield: Listen-Form, ‚Sydney‘', async () => { await p.click('#bkSlOpen'); await p.waitForTimeout(200); await p.locator('#bklsearch').fill('Sydney'); await p.waitForTimeout(300); });
  E('Listen-Form filtert (Kacheln)', (await lage()).kacheln, 2);
  await t.schritt(p, 'searchfield: Finger auf ⓧ der Listen-Form (APD-124/B-22, APD-124/B-23)', async () => t.liste(await checkSearchClearTouch(p, { input: '#bklsearch', clear: '#bklsclear', text: 'Sydney', where: 'searchfield Liste' })));   // seit 5.19.2 (P-154/5)
  await p.click('#bklsclear'); await p.waitForTimeout(200);
  E('Listen-Form: ⓧ zeigt alle Kacheln', (await lage()).kacheln, 3);
  await p.click('#bklsclose'); await p.waitForTimeout(200);
  E('Listen-Form: x schließt die Suchzeile', (await lage()).liste, false);
}

// APD-149/S-44 bis APD-149/S-47 (seit 5.18.0): AD-Bean navigationbar – die echte Kopfzeile des Katalogs (bar) und ihre Vorführung (katalog/navigationbar.js: #bkNb…)
// APD-149/S-57, APD-149/S-58 (seit 5.18.0): AD-Bean splitview – der Katalog selbst ist das Beispiel; am Ende steht die Seite wieder wie vorher
async function splitviewAusprobieren(t, p, ansicht) {
  const phone = ansicht.startsWith('iPhone'), fertig = bedingung => warteBis(p, `${NAV_FERTIG} && ${bedingung}`, { max: 5000 });
  const E = (nr, was, ist, soll, regel) => t.ist(`APD-149/${nr} splitview: ${was}`, ist, soll, regel);
  // Zustand der Bean und was wirklich zu sehen ist (Liste, Inhalt)
  const stand = () => p.evaluate(() => { const s = AD.splitview, da = e => !!e && !e.hidden && e.getClientRects().length > 0;
    return [s.isCollapsed, s.topColumn, s.displayMode, s.opened, da(document.getElementById('side')), !!document.querySelector('#app > .rolle')].join(' · '); });
  const breite = await p.evaluate(() => { const r = side.hidden ? null : side.getBoundingClientRect().width; return r === null || Math.abs(r - AD.splitview.primaryColumnWidth) <= 0.5; });
  E('S-57', 'primaryColumnWidth ist die Breite der Seitenleiste', breite, true, 'R-7.1');
  await p.evaluate(() => { window.__sv = []; for (const n of ['willShow', 'willHide', 'collapse']) AD.splitview.on(n, e => window.__sv.push(`${n} ${e.column ?? e.isCollapsed}`)); });
  const meldungen = () => p.evaluate(() => { const m = window.__sv.join(', '); window.__sv.length = 0; return m; });
  if (phone) {
    E('S-57', 'iPhone, Eintrag offen', await stand(), 'true · secondary · twoBesideSecondary · true · false · true', 'R-7.5');
    const wischen = async (weg, zeit) => { const k = await p.evaluate(() => { const r = document.querySelector('.bk-kopf p').getBoundingClientRect(); return [r.left + 20, r.top + r.height / 2]; });
      await p.mouse.move(...k); await p.mouse.down();
      for (let i = 1; i <= 10; i++) { await p.mouse.move(k[0] + weg * i / 10, k[1]); await p.waitForTimeout(zeit); }
      await p.waitForTimeout(150); await p.mouse.up(); };
    await t.schritt(p, 'splitview: Wischen abbrechen', async () => { await wischen(70, 20); await fertig("AD.splitview.topColumn === 'secondary'"); });
    E('S-58', 'abgebrochenes Wischen meldet nichts, der Eintrag bleibt', [await meldungen(), await stand()], ['', 'true · secondary · twoBesideSecondary · true · false · true'], 'R-7.5');
    await t.schritt(p, 'splitview: zurückwischen', async () => { await wischen(await p.evaluate(() => innerWidth * 0.7), 20); await fertig("AD.splitview.topColumn === 'primary'"); });
    E('S-58', 'Zurückwischen meldet je einmal', [await meldungen(), await stand()], ['willHide secondary, willShow primary', 'true · primary · twoBesideSecondary · true · true · false'], 'R-7.5');
    const oeffnen = () => t.schritt(p, 'splitview: öffnen', async () => { await p.click('#side [data-bean="splitview"]'); await fertig("AD.splitview.topColumn === 'secondary'"); });
    await oeffnen();
    E('S-58', 'Öffnen meldet je einmal', [await meldungen(), await stand()], ['willHide primary, willShow secondary', 'true · secondary · twoBesideSecondary · true · false · true'], 'R-7.5');
    await t.schritt(p, 'splitview: Zurück', async () => { await p.click('#back'); await fertig("AD.splitview.topColumn === 'primary'"); });
    E('S-58', 'Zurück meldet je einmal', await meldungen(), 'willHide secondary, willShow primary', 'R-7.5');
    await oeffnen();
    return;
  }
  const neben = 'false · secondary · twoBesideSecondary · true · true · true', ohne = 'false · secondary · secondaryOnly · true · false · true', vp = p.viewportSize();
  E('S-57', 'iPad mit Seitenleiste', await stand(), neben, 'R-7.1');
  await t.schritt(p, 'splitview: Seitenleiste aus', async () => { await p.click('#bkSv'); await fertig('side.hidden'); });
  E('S-57', 'ausgeblendet', [await stand(), await meldungen()], [ohne, 'willHide primary'], 'R-7.1');
  await t.schritt(p, 'splitview: drehen', () => festNachResize(p, { width: vp.height, height: vp.width }));
  E('S-57', 'nach dem Drehen weiter ausgeblendet', [await stand(), await meldungen()], [ohne, ''], 'R-8.1');
  await t.schritt(p, 'splitview: iPhone-Aufbau', () => festNachResize(p, { width: 402, height: 874 }));
  E('S-57', 'iPhone-Aufbau mit dem Eintrag', [await stand(), await meldungen()], ['true · secondary · secondaryOnly · true · false · true', 'collapse true'], 'R-8.1');
  await t.schritt(p, 'splitview: iPad-Aufbau', () => festNachResize(p, vp));
  E('S-57', 'wieder iPad-Aufbau', [await stand(), await meldungen()], [ohne, 'collapse false'], 'R-8.1');
  await t.schritt(p, 'splitview: Seitenleiste ein', async () => { await p.click('#bar [data-side-toggle]'); await fertig('!side.hidden'); });
  E('S-57', 'eingeblendet', [await stand(), await meldungen()], [neben, 'willShow primary'], 'R-7.1');
}

async function navigationbarAusprobieren(t, p, ansicht) {
  const phone = ansicht.startsWith('iPhone');
  const E = (nr, was, ist, soll, regel) => t.ist(`APD-149/${nr} navigationbar: ${was}`, ist, soll, regel);
  const neu = () => { bar.element.outerHTML = bar.html(); bar.refresh(); };
  // S-44: der Titel ist Text – die Bean maskiert ihn
  await p.evaluate(`bar.title = '<b>Fett</b> & Co'; (${neu})()`);
  E('S-44', 'Titel mit HTML erscheint wörtlich', await p.evaluate(() => { const e = document.querySelector('#bar .ad-navigationbar-title'); return [e.textContent, e.children.length]; }), ['<b>Fett</b> & Co', 0], 'R-2.2');
  // S-45: Zurück nur im iPhone-Aufbau, panel-left nur am iPad ohne Seitenleiste – auch nach dem Drehen und nach dem Wechsel in den iPhone-Aufbau
  const links = () => p.evaluate(() => [...document.querySelectorAll('#bar .ad-navigationbar-leading button')].filter(b => b.getClientRects().length).map(b => b.getAttribute('aria-label')));
  if (phone) E('S-45', 'links Zurück mit dem Namen aus backTitle', await links(), ['AD-Beans'], 'R-2.2');
  else {
    E('S-45', 'mit Seitenleiste links nichts', await links(), [], 'R-7.5');
    await t.schritt(p, 'navigationbar: Seitenleiste ausblenden', async () => { await p.click('#sideHide'); await warteBis(p, `${NAV_FERTIG} && side.hidden`, { max: 5000 }); });
    E('S-45', 'ohne Seitenleiste panel-left', await links(), ['Seitenleiste einblenden'], 'R-7.5');
    const vp = p.viewportSize();
    await t.schritt(p, 'navigationbar: drehen', () => festNachResize(p, { width: vp.height, height: vp.width }));
    E('S-45', 'nach dem Drehen panel-left', await links(), ['Seitenleiste einblenden'], 'R-8.1');
    await t.schritt(p, 'navigationbar: iPhone-Aufbau', () => festNachResize(p, { width: 402, height: 874 }));
    E('S-45', 'im iPhone-Aufbau Zurück', await links(), ['AD-Beans'], 'R-8.1');
    await t.schritt(p, 'navigationbar: zurück zum iPad-Aufbau', () => festNachResize(p, vp));
    await t.schritt(p, 'navigationbar: Seitenleiste einblenden', async () => { await p.click('#bar [data-side-toggle]'); await warteBis(p, `${NAV_FERTIG} && !side.hidden`, { max: 5000 }); });
    E('S-45', 'eingeblendet – panel-left ist weg', await links(), [], 'R-7.5');
  }
  // S-46: Symbol mit Namen vor dem Titel, danach wieder weg
  const lk = () => p.evaluate(() => { const s = document.querySelector('#bar .ad-navigationbar-symbol'), t = document.querySelector('#bar .ad-navigationbar-title');
    return s ? [s.getAttribute('role'), s.getAttribute('aria-label'), t.firstChild === s, s.querySelector('svg').getClientRects().length] : null; });
  await t.schritt(p, 'navigationbar: Schloss an', () => p.click('#bkNbSchloss'));
  E('S-46', 'Schloss vor dem Titel mit Namen ‚Gesperrt‘', await lk(), ['img', 'Gesperrt', true, 1], 'R-1.8');
  await t.schritt(p, 'navigationbar: Schloss aus', () => p.click('#bkNbSchloss'));
  E('S-46', 'Schloss wieder weg', await lk(), null, 'R-1.8');
  // S-47: zehnmal neu aufbauen – jede Schaltfläche einmal, nur die letzte Kopfzeile ist angemeldet, Mehr öffnet ein Menü
  await t.schritt(p, 'navigationbar: Schaltflächen an', () => p.click('#bkNbKnoepfe'));
  const offen = await p.evaluate(`(() => { const c = bar.commands, alt = c.toolbar; let n = 0; bar.refresh();
    c.toolbar = (...a) => { n++; const off = alt.apply(c, a); return () => { n--; off(); }; };
    for (let i = 0; i < 10; i++) (${neu})(); c.toolbar = alt; return [n, document.querySelectorAll('#bar [data-command]').length]; })()`);
  E('S-47', 'nach zehnmal neu aufbauen – angemeldete Kopfzeilen und Schaltflächen', offen, [1, 2], 'R-1.13');
  await t.schritt(p, 'navigationbar: Mehr antippen', async () => { await p.click('#bkNbMore'); await p.waitForTimeout(400); });
  E('S-47', 'Mehr öffnet ein Menü', await p.locator('.menu').count(), 1, 'R-3.3');
  await p.keyboard.press('Escape'); await allClosed(p);
  // Suchzeile in der Kopfzeile, x blendet sie aus
  await t.schritt(p, 'navigationbar: Suchzeile an', () => p.click('#bkNbSuche'));
  E('S-47', 'Suchzeile als zweite Zeile der Kopfzeile', await p.evaluate(() => { const s = document.querySelector('#bar .ad-searchfield')?.getBoundingClientRect(), k = document.querySelector('#bar .ad-navigationbar-title').getBoundingClientRect(); return !!s && s.top >= k.bottom; }), true, 'R-2.3');
  await t.schritt(p, 'navigationbar: Suche beenden', async () => { await p.click('#nbsclose'); await p.waitForTimeout(200); });
  E('S-47', 'x blendet die Suchzeile aus', await p.locator('#bar .ad-searchfield').count(), 0, 'R-2.3');
  await t.schritt(p, 'navigationbar: Schaltflächen aus', () => p.click('#bkNbKnoepfe'));
}

// APD-142/T-1 (seit 5.10.0): ‚Ausprobieren‘ der AD-Bean scrollanchor (katalog/scrollanchor.js: Liste #bkSaListe, Schaltflächen #bkSa…)
async function scrollanchorAusprobieren(t, p) {
  const E = (was, ist, soll) => t.ist(`APD-142/T-1 scrollanchor: ${was}`, ist, soll, 'R-8.1');
  // Lage der Liste im Endzustand: scrollTop über zwei Bilder gleich (höchstens 2 s); oberster sichtbarer Eintrag, ganz sichtbare Einträge
  const lage = () => p.evaluate(async () => {
    const l = () => document.querySelector('#bkSaListe'), bild = () => new Promise(r => requestAnimationFrame(() => r()));
    for (let vor = l()?.scrollTop, ende = performance.now() + 2000; performance.now() < ende;) { await bild(); await bild(); if (l()?.scrollTop === vor) break; vor = l()?.scrollTop; }
    const el = l(); if (!el) return null;
    const lr = el.getBoundingClientRect(), rows = [...el.querySelectorAll('[data-id]')];
    const ganz = rows.filter(r => { const b = r.getBoundingClientRect(); return b.top >= lr.top - 1 && b.bottom <= lr.bottom + 1; }).map(r => r.dataset.id);
    return { top: Math.round(el.scrollTop), oben: rows.find(r => r.getBoundingClientRect().bottom > lr.top + 1)?.dataset.id || null, ganz, n: rows.length,
      prot: [...document.querySelectorAll('#bkProt li')].map(li => li.firstChild?.textContent.trim() || '') };
  });
  const rolle = y => p.evaluate(y => { const l = document.querySelector('#bkSaListe'); l.scrollIntoView({ block: 'center' }); l.scrollTop = y; l.dispatchEvent(new Event('scroll')); }, y);
  const tippe = async (sel, was) => t.schritt(p, `scrollanchor: ${was}`, async () => { await p.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'center' }), sel); await p.click(sel); });
  let l = await lage();
  E('30 Kacheln', l?.n, 30);
  await rolle(400);
  const vor = await lage();
  E('gerollt – der gewählte Eintrag k01 ist weggerollt', [vor.top > 300, vor.ganz.includes('k01')], [true, false]);
  await tippe('#bkSaTop', 'top');
  l = await lage();
  E(`top nennt den obersten Eintrag (${vor.oben})`, l.prot.some(x => x.startsWith(`top – ${vor.oben} · `)), true);
  await tippe('#bkSaHold', 'hold – neu aufbauen');
  l = await lage();
  E(`hold – die Liste bleibt stehen (scrollTop ${vor.top}, oben ${vor.oben})`, [Math.abs(l.top - vor.top) <= 1, l.oben, l.ganz.includes('k01')], [true, vor.oben, false]);
  await tippe('#bkSaRestore', 'Neu aufbauen (restore)');
  l = await lage();
  E('Neuaufbau mit restore – der gewählte Eintrag k01 ganz im Bild', l.ganz.includes('k01'), true);
  // reset mit dem gewählten Eintrag k03 (oben ganz sichtbar): ohne reset holte restore ihn von scrollTop 400 nur bis an den oberen Rand
  await tippe('#bkSaListe [data-id="k03"]', 'Eintrag 3 wählen');
  await rolle(400); await lage();
  await tippe('#bkSaReset', 'reset');
  l = await lage();
  E('reset – die Liste steht ganz oben (gewählt k03)', [l.top, l.ganz.includes('k03')], [0, true]);
  await tippe('#bkSaReveal', 'reveal – Eintrag 25');
  l = await lage();
  E('reveal – Eintrag 25 ganz sichtbar', l.ganz.includes('k25'), true);
}

// APD-142/T-21 (seit 5.11.0): ‚Ausprobieren‘ der AD-Bean storage (katalog/storage.js: Schaltflächen #bkSt…, Zeilen #bkStDaten, #bkStNote)
async function storageAusprobieren(t, p) {
  const E = (was, ist, soll) => t.ist(`APD-142/T-21 storage: ${was}`, ist, soll, 'R-1.13');
  const lage = () => p.evaluate(() => ({ daten: document.querySelector('#bkStDaten small')?.textContent || '', note: document.querySelector('#bkStNote small')?.textContent || '',
    gespeichert: JSON.parse(localStorage.getItem('adkatalog.probe.v1') || '{}').items?.length ?? 0, seite: AD.storage?.key || null,
    prot: [...document.querySelectorAll('#bkProt li')].map(li => li.firstChild?.textContent.trim() || '') }));
  const tippe = (sel, was) => t.schritt(p, `storage: ${was}`, async () => { await p.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'center' }), sel); await p.click(sel); await p.waitForTimeout(200); });
  await tippe('#bkStDrei', 'Drei Einträge (replace)');
  let l = await lage();
  E('replace – drei Einträge, gespeichert', [l.daten, l.gespeichert, l.prot.some(x => x.startsWith('replace – 3 Einträge'))], ['Sydney · Uluru · Cairns', 3, true]);
  await tippe('#bkStDazu', 'Eintrag dazu (save)');
  l = await lage();
  E('save – vier Einträge gespeichert', [l.gespeichert, l.prot.some(x => x.startsWith('save – gespeichert'))], [4, true]);
  await tippe('#bkStNeu', 'Neu anlegen');
  l = await lage();
  E('neu angelegt – liest den Schlüssel wie beim Start', l.prot.some(x => x.startsWith('neu angelegt – 4 Einträge')), true);
  E('Satz zum Speicher (noteItem)', l.note, /^(Die Daten bleiben in Safari gespeichert, solange der Bean-Katalog auf dem Home-Bildschirm nicht entfernt wird\.|Safari kann die Daten bei Speichermangel löschen – bitte regelmäßig ein Backup erstellen\.)$/);
  E('AD.storage bleibt die des Katalogs (das erste Exemplar der Seite)', l.seite, 'adkatalog.v1');
}

// APD-142/T-22 (seit 5.11.0): ‚Ausprobieren‘ der AD-Bean backup (katalog/backup.js: #bkBuMehr, #bkBuErinnerung, #bkBuZurueck, Fuß #bkBuFuss; Schlüssel adkatalog.backup.v1)
async function backupAusprobieren(t, p) {
  const E = (was, ist, soll, regel = 'R-9.1') => t.ist(`APD-142/T-22 backup: ${was}`, ist, soll, regel);
  const lage = () => p.evaluate(() => ({ kachel: document.querySelectorAll('#bkBuFuss .bhint #hintBackup').length, offl: document.querySelectorAll('#bkBuFuss .ad-pathmonitor-line').length,
    msg: document.querySelector('#msg[open]') ? { title: document.querySelector('#msg h3')?.textContent || '', text: document.querySelector('#msg .ad-alert-message')?.textContent.trim() || '' } : null,
    fokus: document.activeElement?.id || '', prot: [...document.querySelectorAll('#bkProt li')].map(li => li.firstChild?.textContent.trim() || '') }));
  const zu = async () => { for (let i = 0; i < 3 && await p.locator('#msg[open]').count(); i++) { await p.click('#msg [data-x]').catch(() => {}); await p.waitForTimeout(300); } };
  const mitte = sel => p.evaluate(s => document.querySelector(s)?.scrollIntoView({ block: 'center' }), sel);
  let l = await lage();
  E('Kachel und Offline-Zeile im Fuß (tileHtml)', [l.kachel, l.offl], [1, 1]);
  await mitte('#bkBuMehr');
  await t.schritt(p, 'backup: Mehr', async () => { await p.click('#bkBuMehr'); await p.waitForTimeout(250); });
  const menue = await p.evaluate(() => [...document.querySelectorAll('.menu .mi')].map(e => e.textContent.trim() + (e.nextElementSibling?.classList.contains('sub') ? ' | ' + e.nextElementSibling.textContent.trim() : '')));
  E('Mehr-Menü (menuItems)', menue, ['Backup erstellen | Noch kein Backup erstellt.', 'Backup laden']);
  await p.keyboard.press('Escape'); await p.waitForTimeout(250);
  await mitte('#bkBuFuss');
  await t.schritt(p, 'backup: ‚Backup erstellen‘ in der Kachel', async () => { await p.click('#bkBuFuss #hintBackup'); await p.waitForSelector('#msg[open]', { timeout: 4000 }); await p.waitForTimeout(300); });
  l = await lage();
  E('create – Fenster ‚Backup‘ mit ✅', l.msg && [l.msg.title, l.msg.text.startsWith('✅')], ['Backup', true]);
  await zu();
  l = await lage();
  E('create – Kachel weg, Fokus auf ‚Mehr‘, change', [l.kachel, l.fokus, l.prot.some(x => x.startsWith('change'))], [0, 'bkBuMehr', true]);
  const datei = await p.evaluate(() => JSON.stringify({ ...JSON.parse(localStorage.getItem('adkatalog.backup.v1')), savedAt: Date.now() - 3600e3, savedOn: 'iPhone' }));
  await mitte('#bkBuMehr');
  await t.schritt(p, 'backup: ‚Backup laden‘ → Abfrage', async () => {
    await p.click('#bkBuMehr'); await p.waitForTimeout(250);
    const [ch] = await Promise.all([p.waitForEvent('filechooser'), p.locator('.menu .mi', { hasText: 'Backup laden' }).click()]);
    await ch.setFiles({ name: 'Ω Backup Bean-Katalog.json', mimeType: 'application/json', buffer: Buffer.from(datei) }); await p.waitForTimeout(400);
  });
  E('open – Abfrage mit Abgleichen und Ersetzen', await p.locator('.pop .tile button').allTextContents(), ['Abgleichen', 'Ersetzen'], 'R-9.2');
  await t.schritt(p, 'backup: Abgleichen', async () => { await p.locator('.pop .tile button', { hasText: 'Abgleichen' }).click(); await p.waitForTimeout(600); });
  l = await lage();
  E('open – Ergebnis und load – merge', [l.msg?.title || '', l.prot.some(x => x.startsWith('load – merge'))], ['Abgleichen', true], 'R-9.2');
  await zu();
  await mitte('#bkBuZurueck');
  await t.schritt(p, 'backup: Kachel zurück', async () => { await p.click('#bkBuZurueck'); await p.waitForTimeout(250); });
  E('Kachel zurück – die Kachel steht wieder', (await lage()).kachel, 1);
  await mitte('#bkBuErinnerung');
  await t.schritt(p, 'backup: Erinnerung (remind)', async () => { await p.click('#bkBuErinnerung'); await p.waitForSelector('#msg[open]', { timeout: 4000 }); await p.waitForTimeout(300); });
  E('remind – Erinnerung mit ‚Backup erstellen‘', await p.evaluate(() => ({ text: document.querySelector('#msg #reminder')?.textContent.trim().slice(0, 44) || '', knopf: !!document.querySelector('#msg #reminder #backupNow') })),
    { text: '💾 Denk daran, auch ein Backup zu erstellen.', knopf: true });
  await zu();
}

// APD-135/T-34, APD-135/T-35 (seit 5.13.0, APD-135 Schritt 4): ‚Ausprobieren‘ der AD-Bean appearance (katalog/appearance.js: #bkApAuto, #bkApHell, #bkApDunkel,
// #bkApGlas, Werte #bkApWerte) – Automatisch folgt dem Gerät, Hell und Dunkel übersteuern, an <html> genau eine Klasse, change im Protokoll; am iPad (mit
// Seitenleiste) im Mehr-Menü der Seitenleiste #sideMore (dort steht er in einer App, R-1.2) der Menüpunkt ‚Darstellung‘ mit dem Wert grau rechts, Untermenü
// mit Häkchen und dem Schalter ‚Glas‘ (checkGlas: Menü bleibt offen, deckend, neu laden → Wahl bleibt).
const darstellung = p => p.evaluate(() => { const c = document.documentElement.classList;
  return { klassen: ['ad-appearance-light', 'ad-appearance-dark'].filter(k => c.contains(k)).join(' '), gilt: AD.appearance.colorScheme, wahl: AD.appearance.preferredColorScheme,
    hell: (m => m && (+m[1] + +m[2] + +m[3]) / 3 > 128)(getComputedStyle(document.body).backgroundColor.match(/(\d+), (\d+), (\d+)/)) }; });
async function appearanceAusprobieren(t, p, { menue = true } = {}) {
  const where = 'APD-135/T-34 appearance', geraet = await p.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const soll = async (was, schema, wahl) => { const d = await darstellung(p);
    t.ist(`${where}: ${was} – Klasse an <html> (genau eine)`, d.klassen, `ad-appearance-${schema}`, 'R-1.2');
    t.ist(`${where}: ${was} – colorScheme · preferredColorScheme · Seite hell`, [d.gilt, d.wahl, d.hell], [schema, wahl, schema === 'light'], 'R-1.2'); };
  const tippe = (sel, was) => t.schritt(p, `appearance: ${was}`, async () => { await p.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'center' }), sel); await p.click(sel); await p.waitForTimeout(250); });
  const geraetWird = async schema => { await p.emulateMedia({ colorScheme: schema }); await p.waitForTimeout(250); };
  try {
    await tippe('#bkApAuto', '‚Automatisch‘');
    await geraetWird('dark'); await soll('Automatisch, Gerät dunkel', 'dark', 'auto');
    await geraetWird('light'); await soll('Automatisch, Gerät hell', 'light', 'auto');
    t.ist(`${where}: Gerät wechselt bei ‚Automatisch‘ – change im Protokoll`, await p.evaluate(() => document.querySelector('#bkProt')?.textContent || ''), /change · auto · gilt light/, 'R-1.13');
    await tippe('#bkApDunkel', '‚Dunkel‘ bei hellem Gerät'); await soll('Dunkel übersteuert das helle Gerät', 'dark', 'dark');
    t.ist(`${where}: Dunkel – change im Protokoll`, await p.evaluate(() => document.querySelector('#bkProt')?.textContent || ''), /change · dark · gilt dark/, 'R-1.13');
    await geraetWird('dark'); await tippe('#bkApHell', '‚Hell‘ bei dunklem Gerät'); await soll('Hell übersteuert das dunkle Gerät', 'light', 'light');
    await geraetWird('light'); await soll('Hell bleibt, wenn das Gerät wechselt', 'light', 'light');
    await tippe('#bkApAuto', 'zurück auf ‚Automatisch‘'); await soll('wieder Automatisch', 'light', 'auto');
    if (!menue) return;
    // APD-135/T-35: der Menüpunkt im Mehr-Menü der Seitenleiste, wie eine App ihn dorthin stellt
    const w35 = 'APD-135/T-35 appearance';
    await t.schritt(p, 'appearance: Mehr-Menü der Seitenleiste', async () => { await p.click('#sideMore'); await p.waitForTimeout(250); });
    const m = await p.evaluate(() => { const mi = [...document.querySelectorAll('.menu:not(.submenu) .mi')].find(b => /^Darstellung/.test(b.textContent.trim())), v = mi?.querySelector('.val');
      const probe = document.body.appendChild(Object.assign(document.createElement('span'), { style: 'color: var(--muted)' })), grau = getComputedStyle(probe).color; probe.remove();
      return mi && { wert: v?.textContent.trim() || '', farbe: v ? getComputedStyle(v).color : '', grau, rechts: !!v && v.getBoundingClientRect().left > mi.getBoundingClientRect().left + mi.getBoundingClientRect().width / 2,
        unter: mi.getAttribute('aria-haspopup') }; });
    if (!m) t.fehler('R-1.2', `${w35}: kein Menüpunkt ‚Darstellung‘ im Mehr-Menü der Seitenleiste`);
    else t.ist(`${w35}: Menüpunkt ‚Darstellung‘ – Wert, grau (--muted), rechts, Untermenü`, [m.wert, m.farbe, m.rechts, m.unter], ['Automatisch', m.grau, true, 'menu'], 'R-1.2');
    await t.schritt(p, 'appearance: Untermenü Darstellung', async () => { await p.locator('.menu:not(.submenu) .mi', { hasText: 'Darstellung' }).first().click(); await p.waitForTimeout(300); });
    const u = await p.evaluate(() => { const sub = document.querySelector('.menu.submenu'); if (!sub) return null;
      const mis = [...sub.querySelectorAll('.mi')], name = b => b.textContent.replace(/\s+/g, ' ').trim();
      return { punkte: mis.filter(b => b.hasAttribute('aria-checked') && b.getAttribute('role') !== 'switch').map(b => `${name(b)}${b.getAttribute('aria-checked') === 'true' ? ' ✓' : ''}`).join(' · '),
        glas: mis.filter(b => b.getAttribute('role') === 'switch').map(b => `${name(b)} ${b.getAttribute('aria-checked')}`).join(' · '),
        glasZuletzt: mis.at(-1)?.getAttribute('role') === 'switch' }; });
    if (!u) t.fehler('R-1.2', `${w35}: Untermenü ‚Darstellung‘ öffnet sich nicht`);
    else t.ist(`${w35}: Untermenü – Häkchen bei der Wahl, darunter der Schalter ‚Glas‘`, [u.punkte, u.glas, u.glasZuletzt], ['Automatisch ✓ · Hell · Dunkel', 'Glas true', true], 'R-3.9');
    if (u) { await t.schritt(p, 'appearance: im Untermenü ‚Dunkel‘ wählen', async () => { await p.locator('.menu.submenu .mi', { hasText: 'Dunkel' }).first().click(); await p.waitForTimeout(300); });
      await soll('im Untermenü ‚Dunkel‘ gewählt', 'dark', 'dark'); }
    for (let i = 0; i < 3 && await p.locator('.menu').count(); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(200); }
    await tippe('#bkApAuto', 'zurück auf ‚Automatisch‘');
    // Schalter ‚Glas‘: Menü bleibt offen, aus → deckend, neu laden → Wahl bleibt (gespeichert in den Daten des Katalogs), wieder ein → Glas
    t.liste(await checkGlas(p, { menue: '#sideMore', schalter: 'Darstellung', where: w35 }));
  } finally { await p.emulateMedia({ colorScheme: geraet }); }
}

// APD-135/T-36 (seit 5.13.0): eine Seite ohne App (nur ui.js und design.css, ohne AD-Bean storage) – Automatisch und Glas ein; die Wahl gilt auf der Seite,
// gespeichert wird nichts, nach dem Neuladen wieder Automatisch und Glas ein. Die Seite liegt in out/ und lädt den Arbeitsstand bzw. die Gegenprobe (route).
async function appearanceOhneStorage(t, b, ansicht, out, route) {
  const where = 'APD-135/T-36 appearance ohne storage', datei = new URL('katalog-ohne-storage.html', out);
  mkdirSync(new URL('./', datei), { recursive: true });
  // Gerüst wie die Vorlage (ui.js braucht #side, #app, #dlg, #msg), ohne Skript der App
  writeFileSync(datei, `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Ohne storage</title>
<link rel="stylesheet" href="${new URL(`${V}/design.css`, ORDNER).href}"></head><body><aside id="side" hidden></aside>
<main id="app"><button type="button" id="mehr" aria-haspopup="menu" aria-expanded="false">Mehr</button></main>
<dialog id="dlg"></dialog><dialog id="msg"></dialog>
<script src="${new URL(`${V}/ui.js`, ORDNER).href}"></script>
<script>document.getElementById('mehr').onclick = e => AD.presentation.present('menu', [AD.appearance.menuItem()], { sourceItem: e.currentTarget }); AD.appearance.refresh();</script></body></html>`);
  const p = await t.seite(b, ansicht, { colorScheme: 'dark' });
  try {
    if (route) await route(p);
    p.on('pageerror', e => t.fehler('R-1.13', `${where}: Skriptfehler ${e.message.split('\n')[0]}`));
    const stand = () => p.evaluate(() => ({ klassen: ['ad-appearance-light', 'ad-appearance-dark', 'ad-appearance-reduced-transparency'].filter(k => document.documentElement.classList.contains(k)).join(' '),
      wahl: AD.appearance.preferredColorScheme, deckend: AD.appearance.reducedTransparency, speicher: JSON.stringify(Object.entries(localStorage)) }));
    await p.goto(datei.href); await p.waitForFunction(() => typeof AD !== 'undefined' && !!AD.appearance); await p.waitForTimeout(200);
    const vor = await stand();
    t.ist(`${where}: beim Start – Klassen, preferredColorScheme, reducedTransparency`, [vor.klassen, vor.wahl, vor.deckend], ['ad-appearance-dark', 'auto', false], 'R-3.9');
    await p.click('#mehr'); await p.waitForTimeout(250);
    await p.locator('.menu:not(.submenu) .mi', { hasText: 'Darstellung' }).first().click(); await p.waitForTimeout(250);
    await p.locator('.menu.submenu [role="switch"]').click(); await p.waitForTimeout(250);
    await p.locator('.menu.submenu .mi', { hasText: 'Hell' }).first().click(); await p.waitForTimeout(250);
    const da = await stand();
    t.ist(`${where}: Hell und Glas aus gelten auf der Seite`, [da.klassen, da.wahl, da.deckend], ['ad-appearance-light ad-appearance-reduced-transparency', 'light', true], 'R-3.9');
    t.ist(`${where}: nichts gespeichert (localStorage)`, da.speicher, vor.speicher, 'R-3.9');
    await p.reload(); await p.waitForFunction(() => typeof AD !== 'undefined' && !!AD.appearance); await p.waitForTimeout(200);
    const neu = await stand();
    t.ist(`${where}: nach dem Neuladen wieder Automatisch und Glas ein`, [neu.klassen, neu.wahl, neu.deckend], ['ad-appearance-dark', 'auto', false], 'R-3.9');
  } finally { await p.close(); }
}

// APD-135/T-38 bis T-41 (seit 5.13.0): ‚Ausprobieren‘ der AD-Bean segmentedcontrol (katalog/segmentedcontrol.js: Rollflächen #bkScKapsel, #bkScPasst, #bkScZeile) –
// checkKapsel (K1–K3 Pfeile, K12 Überblenden 0,2 s bzw. mit ‚Bewegung reduzieren‘ sofort, K9/K10 unter dem Pfeil wählen, K6 drehen bzw. K7 schmaler, K5 alles passt),
// die Markierung als eigene Form innen (::before, inset 3px), die Zeile ohne Kapsel-Form; passt alles, weder Verlauf noch Pfeil.
async function segmentedcontrolAusprobieren(t, p, ansicht) {
  const mitte = async sel => { await p.evaluate(s => document.querySelector(s)?.scrollIntoView({ block: 'center' }), sel); await p.waitForTimeout(300); };
  const iPad = ansicht.startsWith('iPad'), w38 = 'APD-135/T-38 bis APD-135/T-40 segmentedcontrol';
  await t.schritt(p, 'segmentedcontrol: Kapsel wischen (APD-135/T-38 bis T-40)', async () => { await mitte('#bkScKapsel');
    t.wahr(`${w38}: die Kapsel mit 14 Tagen wischt nicht – die Prüfung prüft nichts`, await p.evaluate(() => { const s = document.querySelector('#bkScKapsel'); return s.scrollWidth > s.clientWidth + 2; }), 'R-5.4');
    t.liste(await checkKapsel(p, { sel: '#bkScKapsel', drehen: !iPad, schmaler: iPad ? 700 : null, where: w38 })); });
  await t.schritt(p, 'segmentedcontrol: Kapsel mit ‚Bewegung reduzieren‘ (APD-135/T-38)', async () => { await p.emulateMedia({ reducedMotion: 'reduce' });
    try { t.liste(await checkKapsel(p, { sel: '#bkScKapsel', where: 'APD-135/T-38 segmentedcontrol, Bewegung reduzieren' })); } finally { await p.emulateMedia({ reducedMotion: null }); } });
  // APD-135/T-39: die Markierung ist eine eigene Form innen (::before, 3 px Abstand), keine Fläche der Schaltfläche
  const mark = await p.evaluate(() => { const k = document.querySelector('#bkScKapsel [aria-pressed="true"]'); if (!k) return null; const v = getComputedStyle(k, '::before');
    return [v.content !== 'none' && v.position === 'absolute', [v.top, v.right, v.bottom, v.left].join(' '), /rgba\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(k).backgroundColor)]; });
  t.ist('APD-135/T-39 segmentedcontrol: Markierung der gewählten Schaltfläche – eigene Form (::before), innen 3 px, Schaltfläche ohne Fläche', mark, [true, '3px 3px 3px 3px', true], 'R-5.4');
  // APD-135/T-40: passt alles, gibt es weder Verlauf noch Pfeil
  await t.schritt(p, 'segmentedcontrol: Kapsel, die passt (APD-135/T-40)', async () => { await mitte('#bkScPasst');
    t.liste(await checkKapsel(p, { sel: '#bkScPasst', where: 'APD-135/T-40 segmentedcontrol, passt' }));
    const v = await p.evaluate(() => { const s = document.querySelector('#bkScPasst'), c = getComputedStyle(s);
      return { passt: s.scrollWidth <= s.clientWidth + 2, verlauf: s.classList.contains('fade-leading') || s.classList.contains('fade-trailing') || (c.maskImage || c.webkitMaskImage || 'none') !== 'none' }; });
    t.ist('APD-135/T-40 segmentedcontrol: Kapsel mit 3 Einträgen passt ganz – ohne Verlauf', [v.passt, v.verlauf], [true, false], 'R-5.4'); });
  // APD-135/T-41: die Zeile (row: true) – ohne Kapsel-Form, dieselben Verläufe und Pfeile
  await t.schritt(p, 'segmentedcontrol: Wischzeile (APD-135/T-41)', async () => { await mitte('#bkScZeile');
    const z = await p.evaluate(() => { const s = document.querySelector('#bkScZeile'), box = s.parentElement, c = getComputedStyle(box);
      return { row: box.matches('.ad-segmentedcontrol-row:not(.ad-segmentedcontrol)'), form: c.borderRadius !== '0px' || !/rgba\(0, 0, 0, 0\)|transparent/.test(c.backgroundColor), wischt: s.scrollWidth > s.clientWidth + 2 }; });
    t.ist('APD-135/T-41 segmentedcontrol: Zeile (row: true) ohne Kapsel-Form', [z.row, z.form], [true, false], 'R-5.4');
    if (!iPad) t.wahr('APD-135/T-41 segmentedcontrol: die Zeile wischt am iPhone nicht – die Prüfung prüft nichts', z.wischt, 'R-5.4');
    t.liste(await checkKapsel(p, { sel: '#bkScZeile', drehen: !iPad, where: 'APD-135/T-41 segmentedcontrol, Zeile' })); });
}

// APD-136/Y-8: eine Vorführung öffnet Menü, Sprechblase bzw. Meldung – offen: Quelle getönt; danach: alles zu, nichts mehr getönt, Protokoll nennt die Wahl
const OPEN = '.menu, .pop, #msg[open]';
const isTinted = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); return { on: !!e?.classList.contains('on'), held: AD.sourcehighlight.heldItems.length }; }, sel);
const logLines = p => p.evaluate(() => [...document.querySelectorAll('#bkProt li')].map(li => li.firstChild?.textContent.trim() || ''));
const allClosed = p => warteBis(p, `!document.querySelector('${OPEN}') && ${NAV_FERTIG}`, { max: 3000 });
async function menusAusprobieren(t, p, kennung) {
  const E = (was, ist, soll, regel = 'R-3.3') => t.ist(`APD-136/Y-8 ${kennung}: ${was}`, ist, soll, regel);
  const center = async sel => { await p.evaluate(s => document.querySelector(s)?.scrollIntoView({ block: 'center' }), sel); await p.waitForTimeout(300); };
  const open = async (sel, how, frage = '.menu') => {
    await center(sel);
    await t.schritt(p, `${kennung}: ${how === 'long' ? 'lange drücken auf' : 'antippen'} ${sel} (APD-136/Y-8)`, async () => {
      if (how === 'long') await finger(p, sel, [['warte', 750]]); else await p.click(sel);
      await warteBis(p, `!!document.querySelector('${frage}')`, { max: 3000 }); await p.waitForTimeout(300); });
    E(`${sel} – offen, Quelle getönt`, { offen: await p.locator(frage).count(), ...await isTinted(p, sel) }, { offen: 1, on: true, held: 1 });
  };
  const choose = async (text, frage = '.menu .mi') => { await p.locator(frage, { hasText: text }).first().click(); await p.waitForTimeout(350); };
  const closed = async (sel, log) => {
    await allClosed(p);
    E(`${sel} – zu, Quelle frei`, { offen: await p.locator(OPEN).count(), ...await isTinted(p, sel) }, { offen: 0, on: false, held: 0 });
    if (log) E(`Protokoll ‚${log}‘`, (await logLines(p)).some(x => x.startsWith(log)), true, 'R-1.13');
  };
  if (kennung === 'longpress') { await open('#bkLp1', 'long'); await choose('Nur Vorführung'); await closed('#bkLp1', 'Menüpunkt gewählt'); }
  if (kennung === 'sourcehighlight') {
    await open('#bkMenu', 'tap'); await choose('Nur Vorführung'); await closed('#bkMenu', 'Menüpunkt gewählt');
    await open('#bkMenu', 'tap'); await p.keyboard.press('Escape'); await closed('#bkMenu');
  }
  if (kennung === 'swipeactions') {
    const row = '#bkListe [data-k="k1"]';
    await open(row, 'long');
    E('Kontextmenü', await p.locator('.menu .mi').evaluateAll(l => l.map(e => e.textContent.trim())), ['Einstellungen', '‚Erster Eintrag: Rom, Florenz, Siena und Lucca‘ löschen'], 'R-4.2');
    await choose('löschen');
    E('Löschen fragt mit einer Sprechblase an der Kachel', { text: await p.evaluate(() => (document.querySelector('.pop')?.textContent || '').includes('löschen? (nur Vorführung')),
      buttons: await p.locator('.pop button').allTextContents(), ...await isTinted(p, row) }, { text: true, buttons: ['Löschen', 'Abbrechen'], on: true, held: 1 }, 'R-4.12');
    await choose('Abbrechen', '.pop button'); await closed(row, '‚Löschen‘ abgebrochen');
    await open(row, 'long'); await choose('löschen'); await choose('Löschen', '.pop button');
    await closed(row, 'Aktion ‚Löschen‘ bestätigt');
  }
  if (kennung === 'recentlydeleted') {
    await center('#bkRd [data-del="k1"]');
    await t.schritt(p, 'recentlydeleted: Löschen und die Liste öffnen (APD-136/Y-8)', async () => { await p.click('#bkRd [data-del="k1"]'); await p.waitForTimeout(250);
      await p.locator('#bkRd button', { hasText: 'Zuletzt gelöscht' }).click(); await warteBis(p, `!!document.querySelector('#bkRd [data-id="k1"]')`); });
    await open('#bkRd [data-id="k1"]', 'long'); await choose('Wiederherstellen'); await allClosed(p);
    E('Wiederherstellen – nichts mehr offen, nichts getönt', { offen: await p.locator(OPEN).count(), held: (await isTinted(p, '#bkRd')).held }, { offen: 0, held: 0 });
    E('Protokoll ‚restore – k1‘', (await logLines(p)).some(x => x.startsWith('restore – k1')), true, 'R-7.10');
  }
  if (kennung === 'backup') {
    await open('#bkBuMehr', 'tap'); await p.keyboard.press('Escape'); await closed('#bkBuMehr');
    await center('#bkBuErinnerung');
    await t.schritt(p, 'backup: Erinnerung, Meldung ‚HTML‘ (APD-136/Y-8)', async () => { await p.click('#bkBuErinnerung'); await p.waitForSelector('#msg[open]', { timeout: 4000 }); await p.waitForTimeout(300); });
    E('Meldung mit Titel und Dateiname', await p.evaluate(() => [document.querySelector('#msg h3')?.textContent, (document.querySelector('#msg')?.textContent || '').includes('Bean-Katalog.html')]), ['HTML', true], 'R-10.8');
    await p.click('#msg [data-x]'); await closed('#bkBuErinnerung');
  }
}

// APD-136/Y-23 bis APD-136/Y-26 (seit 5.18.0): ‚Ausprobieren‘ der AD-Bean field (katalog/field.js: #bkFiLine, #bkFiText, #bkFiMode, #bkFiInsert, #bkFiOpen)
async function fieldAusprobieren(t, p, { nurSchalter = false, nurFinger = false } = {}) {
  if (nurFinger) return t.schritt(p, 'field: Finger auf ⓧ', async () => t.liste(await checkClear(p, { fields: [{ sel: '#bkFiLine' }], where: 'APD-136/Y-23 field Seite' })));
  const E = (nr, was, ist, soll, regel = 'R-5.6') => t.ist(`APD-136/Y-${nr} field: ${was}`, ist, soll, regel);
  const center = sel => p.evaluate(s => document.querySelector(s)?.scrollIntoView({ block: 'center' }), sel);
  const tap = async (sel, ms = 200) => { await center(sel); await p.click(sel); await p.waitForTimeout(ms); };
  const button = () => p.evaluate(() => { const x = document.querySelector('.ad-field-clear'); return x?.getClientRects().length ? `${x.classList.contains('undo') ? 'undo' : 'x'} an ${x.previousElementSibling?.id}` : null; });
  // APD-136/Y-25
  await t.schritt(p, 'field: ⓧ abschalten (APD-136/Y-25)', async () => { await tap('#bkFiMode'); await tap('#bkFiLine'); });
  E(25, "clearButtonMode never – kein ⓧ im Feld mit Text und Fokus", [await p.evaluate(() => AD.field.clearButtonMode), await button()], ['never', null]);
  await t.schritt(p, 'field: ⓧ wieder einschalten (APD-136/Y-25)', async () => { await tap('#bkFiMode'); await tap('#bkFiLine'); });
  E(25, 'whileEditing – wieder das ⓧ', [await p.evaluate(() => AD.field.clearButtonMode), await button()], ['whileEditing', 'x an bkFiLine']);
  E(25, 'active nennt das Feld mit dem Fokus', await p.evaluate(() => AD.field.active?.id), 'bkFiLine', 'R-1.13');
  await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(150);
  E(25, 'active ohne Fokus', await p.evaluate(() => AD.field.active), null, 'R-1.13');
  if (nurSchalter) return;
  // APD-136/Y-24
  await p.evaluate(() => { window.__fi = []; window.__fiOff = ['clear', 'undo'].map(k => AD.field.on(k, e => window.__fi.push(`${k} ${e.field.id} ‚${e.field.value}‘`))); });
  await t.schritt(p, 'field: Feld einfügen und tippen (APD-136/Y-24)', async () => { await tap('#bkFiInsert'); await tap('#bkFiNew'); await p.keyboard.type('Uluru'); await p.waitForTimeout(150); });
  E(24, 'später eingefügt – ⓧ am neuen Feld', await button(), 'x an bkFiNew');
  E(24, 'später eingefügt – Eingabetaste ‚Fertig‘', await p.evaluate(() => document.querySelector('#bkFiNew').getAttribute('enterkeyhint')), 'done', 'R-5.5');
  await t.schritt(p, 'field: ⓧ antippen (APD-136/Y-24)', async () => { await p.click('#bkFiNew + .ad-field-clear'); await p.waitForTimeout(150); });
  E(24, 'nach dem ⓧ das Rückgängig', await button(), 'undo an bkFiNew');
  await t.schritt(p, 'field: Rückgängig antippen (APD-136/Y-24)', async () => { await p.click('#bkFiNew + .ad-field-clear'); await p.waitForTimeout(150); });
  E(24, 'clear und undo je einmal mit dem richtigen Feld', await p.evaluate(() => { window.__fiOff.forEach(f => f()); return window.__fi; }), ['clear bkFiNew ‚‘', 'undo bkFiNew ‚Uluru‘'], 'R-1.13');
  // seit 5.19.2 (P-154/5): Tippdauer, gewandert, Maus und VoiceOver
  await t.schritt(p, 'field: Tippdauer auf ⓧ (APD-124/B-19 bis APD-124/B-21)', async () => { await center('#bkFiLine'); await p.locator('#bkFiLine').fill('Eins zwei'); await p.locator('#bkFiLine').focus(); await p.waitForTimeout(300);
    const list = []; await checkTouchDuration(p, '#bkFiLine', (sel, x) => list.push(`APD-136/Y-24 field ${sel}: ${x}`)); t.liste(list); });
  // APD-136/Y-26
  const error = text => p.evaluate(async text => { const [a, b] = ['bkFiLine', 'bkFiText'].map(id => document.getElementById(id));
    let w = document.getElementById('fiProbe'); if (!w) { w = document.createElement('div'); w.className = 'warn'; w.id = 'fiProbe'; w.hidden = true; b.after(w); }
    const live = () => document.body.querySelector(':scope > .live-region'); let said = 0; const o = new MutationObserver(() => { if (text && live()?.textContent === text) said++; });
    o.observe(document.body, { subtree: true, childList: true, characterData: true });
    const result = AD.field.setError([a, b], w, text); AD.field.setError([a, b], w, text); await new Promise(r => setTimeout(r, 300)); o.disconnect();
    const r = { result, shown: !w.hidden && w.textContent, invalid: [a, b].map(f => f.getAttribute('aria-invalid')), linked: [a, b].map(f => (f.getAttribute('aria-describedby') || '').split(' ').includes(w.id)),
      red: [a, b].map(f => f.classList.contains('ad-field-invalid')), said };
    if (!text) w.remove(); return r; }, text);
  E(26, 'setError mit zwei Feldern und einer Meldung – beide ungültig und verknüpft, eine Ansage', await error('Von und Bis passen nicht zusammen.'),
    { result: true, shown: 'Von und Bis passen nicht zusammen.', invalid: ['true', 'true'], linked: [true, true], red: [true, true], said: 1 }, 'R-5.3');
  E(26, 'leerer Text nimmt alles weg', await error(''), { result: false, shown: false, invalid: [null, null], linked: [false, false], red: [false, false], said: 0 }, 'R-5.3');
  // APD-136/Y-23: dieselben Prüfungen wie auf der Prüfseite (Teil felder) – im Fenster, was die Bean nur dort macht bzw. was das Häkchen braucht
  const open = async () => { await p.evaluate(() => document.getElementById('dlg').open && document.getElementById('dlg').close()); await warteBis(p, `!document.querySelector('#dlg[open]') && ${NAV_FERTIG}`, { max: 3000 });
    await tap('#bkFiOpen', 0); await warteBis(p, `!!document.querySelector('#dlg[open] #bkFiTitle') && ${NAV_FERTIG}`, { max: 4000 }); await p.waitForTimeout(300); };
  const where = x => `APD-136/Y-23 field ${x}`, run = (was, fn) => t.schritt(p, `field: ${was} (APD-136/Y-23)`, async () => t.liste(await fn()));
  await run('Feldfehler im Fenster', () => checkFieldErrors(p, { open, field: '#bkFiTitle', where: where('Fenster') }));
  await run('Großschreibung im Fenster', () => checkCapital(p, { open, field: '#bkFiNote', where: where('Fenster') }));
  await run('Leerzeichen im Fenster', () => checkSpaces(p, { open, field: '#bkFiNote', where: where('Fenster') }));
  await run('Eingabetaste im Fenster', () => checkEnterDone(p, { open, fields: [{ sel: '#bkFiTitle', text: ' X' }], multi: '#bkFiNote', where: where('Fenster') }));
  await run('ⓧ', () => checkClear(p, { fields: [{ sel: '#bkFiLine' }, { sel: '#bkFiText' }], where: where('Seite') }));
  await p.locator('#bkFiText').fill('Zwei Zeilen mit Text'); await p.locator('#bkFiText').blur();
  await run('Cursor am Ende', () => checkCursorEnde(p, { felder: ['#bkFiLine', '#bkFiText'], tab: ['#bkFiLine', '#bkFiText'], where: where('Seite') }));
  await p.locator('#bkFiText').fill(''); await p.locator('#bkFiText').blur();
  await run('Textfeld leer einzeilig, wächst mit', () => checkFeldCursor(p, { leer: '#bkFiText', drehen: false, where: where('Seite') }));
}

// APD-149/S-83, APD-149/S-84 (seit 5.19.0): ‚Ausprobieren‘ der AD-Bean textview (katalog/textview.js: #bkTvText, #bkTvLine, #bkTvEmpty, #bkTvSymbol, #bkTvOpen → #bkTw…)
async function textviewAusprobieren(t, p, { nurFenster = false } = {}) {
  // Feld auf Text und Cursor setzen, Schaltfläche antippen, Ergebnis lesen: Text mit | am Cursor, Meldungen change
  const act = async (text, pos, button) => {
    await p.evaluate(([text, pos]) => { const f = document.querySelector('#bkTvText'); f.focus(); f.value = text; f.dispatchEvent(new Event('input', { bubbles: true })); f.setSelectionRange(pos, pos); }, [text, pos]);
    await p.evaluate(() => { window.__tv = 0; document.querySelector('#bkTvText').addEventListener('input', () => window.__tv++, { once: true }); document.querySelector('#bkTvText').scrollIntoView({ block: 'center' }); });
    await p.click(button); await p.waitForTimeout(80);
    return p.evaluate(() => { const f = document.querySelector('#bkTvText'), v = f.value;
      return [v.slice(0, f.selectionStart) + '|' + v.slice(f.selectionStart), document.activeElement === f, f.clientHeight >= f.scrollHeight - 1, window.__tv]; });
  };
  const V = 'Fahrt nach Sydney', E = async (nr, was, text, pos, button, soll) => t.schritt(p, `textview: ${was} (APD-149/S-${nr})`, async () =>
    t.ist(`APD-149/S-${nr} textview: ${was} – Text mit Cursor, Fokus, Feld hoch genug, change`, await act(text, pos, button), [soll, true, true, 1], 'R-5.2'));
  if (!nurFenster) {
    await E(83, 'Vorschlag ins leere Feld', '', 0, '#bkTvLine', `${V}|`);
    await E(83, 'Vorschlag nach Text ohne leere letzte Zeile', 'Hafen', 5, '#bkTvLine', `Hafen\n${V}|`);
    await E(83, 'Vorschlag nach leerer letzter Zeile', 'Hafen\n', 6, '#bkTvLine', `Hafen\n${V}|`);
    await E(83, 'Vorschlag mit Cursor ganz oben', 'Hafen\nOper', 0, '#bkTvLine', `Hafen\nOper\n${V}|`);
    await E(83, 'leere Zeile', 'Hafen', 2, '#bkTvEmpty', 'Hafen\n|');
    await E(83, 'leere Zeile, wenn die letzte schon leer ist', 'Hafen\n', 2, '#bkTvEmpty', 'Hafen\n|');
    await E(84, 'Smiley ins leere Feld', '', 0, '#bkTvSymbol', '😋 |');
    await E(84, 'Smiley in leerer Zeile', 'Hafen\n', 6, '#bkTvSymbol', 'Hafen\n😋 |');
    await E(84, 'Smiley hinter Smiley (zusammengesetzt)', 'Hafen\n🤷🏻‍♂️ ', 14, '#bkTvSymbol', 'Hafen\n🤷🏻‍♂️😋 |');
    await E(84, 'Smiley mitten im Text', 'Hafen am Morgen', 5, '#bkTvSymbol', 'Hafen\n😋 |am Morgen');   // seit 5.25.0 nur ein Leerzeichen (R-5.2, Nutzer 24.12.2026)
    await E(84, 'Smiley ganz am Anfang vor einer leeren Zeile', '\nHafen', 0, '#bkTvSymbol', '😋 |\nHafen');
    // nach ⓧ ein Vorschlag: das Rückgängig verfällt, sonst holte es den alten Text zurück und der Vorschlag wäre weg (R-5.6, APD-124/E-3)
    await t.schritt(p, 'textview: ⓧ, dann Vorschlag (APD-149/S-83)', async () => { await act('Hafen', 5, '#bkTvText + .ad-field-clear'); await p.click('#bkTvLine'); await p.waitForTimeout(150); });
    t.ist('APD-149/S-83 textview: nach ⓧ und Vorschlag steht das ⓧ, kein altes Rückgängig', await p.evaluate(() => [document.querySelector('#bkTvText').value, document.querySelector('.ad-field-clear')?.classList.contains('undo')]),
      [V, false], 'R-5.6');
  }
  // im Fenster: 30 Zeilen, Bereich oben – die neue Zeile liegt unter dem Rand und rollt ins Bild
  await t.schritt(p, 'textview: Vorschlag im Fenster (APD-149/S-83)', async () => {
    await p.evaluate(() => document.querySelector('#bkTvOpen').scrollIntoView({ block: 'center' })); await p.click('#bkTvOpen');
    await warteBis(p, `!!document.querySelector('#dlg[open] #bkTwText') && ${NAV_FERTIG}`, { max: 4000 }); await p.waitForTimeout(300);
    await p.evaluate(() => { document.querySelector('#dlg .dlg-body').scrollTop = 0; }); await p.click('#bkTwLine'); await p.waitForTimeout(300);
  });
  t.ist('APD-149/S-83 textview: neue letzte Zeile im Fenster ist zu sehen', await p.evaluate(() => { const f = document.querySelector('#bkTwText'), c = f.closest('.dlg-body');
    return [f.value.endsWith('\nFahrt nach Sydney'), f.getBoundingClientRect().bottom <= c.getBoundingClientRect().bottom + 1]; }), [true, true], 'R-4.5');
}

// APD-149/S-70 bis APD-149/S-74 (seit 5.19.0): ‚Ausprobieren‘ der AD-Bean decimal (katalog/decimal.js: #bkDcMoney, #bkDcKm). Erwartet: [Text, value]
const M = '#bkDcMoney', K = '#bkDcKm';
const DECIMAL_TYPED = [
  [M, '12', '12', 12], [M, '1500,5', '1.500,5', 1500.5], [M, '0,8', '0,8', 0.8], [M, ',5', '0,5', 0.5], [M, '007', '7', 7], [M, '0', '0', 0], [M, '00', '0', 0], [M, '1,25', '1,25', 1.25],
  [M, '1,255', '1,25', 1.25], [M, '123456789', '123.456.789', 123456789], [M, '1234567890', '123.456.789', 123456789], [M, '1,2,3', '1,23', 1.23], [M, ',', '0,', 0], [M, 'a', '', null], [M, '-5', '5', 5], [M, '1 2', '12', 12],
  [K, '6', '6', 6], [K, '14', '14', 14], [K, '0,8', '0,8', 0.8], [K, ',5', '0,5', 0.5], [K, '007', '7', 7], [K, '07', '7', 7], [K, '0', '0', null], [K, '123', '12', 12], [K, '12,5', '12,5', 12.5], [K, '1,25', '1,2', 1.2],
  // ein getippter Punkt gilt als Komma (Nutzer 22.12.2026, Sitzung AppDesign 0061)
  [M, '12.50', '12,50', 12.5], [M, '.5', '0,5', 0.5], [M, '1.234.5', '1,23', 1.23], [K, '12.5', '12,5', 12.5],
  [K, '1500,5', '15,5', 15.5], [K, '1,2,3', '1,2', 1.2], [K, 'a', '', null], [K, ',', '0,', null],
];
// [Name, Feld, Text vorher, Cursor, Tasten, Text mit | am Cursor, value]
const DECIMAL_EDITED = [
  ['APD-142/T-41 ‚15‘ vor die 2', M, '234,00', 0, ['1', '5'], '15|.234,00', 15234],
  ['APD-142/T-42 die 2 löschen, dann 9', M, '1.234,00', 3, ['Backspace', '9'], '1.9|34,00', 1934],
  ['APD-142/T-45 die 1 vor Nullen löschen, dann 5', M, '1.000,00', 1, ['Backspace', '5'], '5|.000,00', 5000],
  ['APD-142/T-48 Ziffer zu viel vorn', K, '12,5', 0, ['3'], '|12,5', 12.5],
  ['APD-142/T-49 Ziffer zu viel in der Mitte', K, '12,5', 2, ['3'], '12|,5', 12.5],
  ['APD-142/T-50 die 6 löschen, dann 7', K, '6,5', 1, ['Backspace', '7'], '7|,5', 7.5],
  ['Nachkommastelle zu viel in der Mitte', M, '1.234,56', 7, ['9'], '1.234,5|6', 1234.56],
  ['zehnte Ziffer in der Mitte', M, '123.456.789,00', 5, ['0'], '123.4|56.789,00', 123456789],
  ['zweites Komma', M, '1.234,56', 1, [','], '1|.234,56', 1234.56],
  ['Komma mit zu vielen Stellen dahinter', M, '12.345', 1, [','], '1|2.345', 12345],
  ['Komma in der Mitte', M, '1.234', 3, [','], '12,|34', 12.34],
  ['Punkt in der Mitte', M, '1.234', 3, ['.'], '12,|34', 12.34],
  ['Punkt als zweites Komma', M, '1.234,56', 1, ['.'], '1|.234,56', 1234.56],
  ['Rücktaste hinter dem Tausenderpunkt', M, '1.234,00', 2, ['Backspace', 'Backspace'], '|234,00', 234],
  ['Komma löschen, zu viele Ziffern', K, '12,5', 3, ['Backspace', 'Backspace'], '1|,5', 1.5],
  ['Null vorn', M, '5,00', 0, ['0'], '|5,00', 5],
];
// APD-149/S-102 (seit 5.19.1, P-148/1): [Feld, Text vorher, Auswahl von, bis, eingesetzt, Text, value] – der neue Text beginnt wie der alte
const DECIMAL_REPLACED = [
  [M, '12.000,00', 0, 9, '12.50', '12,50', 12.5], [M, '12.000,00', 0, 9, '12,50', '12,50', 12.5], [M, '1.250,00', 0, 8, '1.25', '1,25', 1.25], [M, '1.250,00', 0, 8, '1.250', '1.250', 1250],
  [M, '12,50', 0, 5, '12.50', '12,50', 12.5], [M, '12.000,00', 0, 6, '12.5', '12,5', 12.5], [M, '1.234', 0, 3, '12.', '1.234', 1234], [M, '125', 1, 3, '25', '125', 125], [M, '1.000', 1, 1, '0', '10.000', 10000],
  // passt der eingesetzte Betrag nicht zum vorhandenen, ersetzt er ihn ganz (Nutzer 23.12.2026, Sitzung AppDesign 0065: ‚Ja, ersetzen‘); was kein Betrag ist oder allein nicht passt, ändert nichts
  [M, '1.250,00', 8, 8, '12.50', '12,50', 12.5], [M, '80,00', 0, 0, '12.50', '12,50', 12.5], [M, '1.250,00', 8, 8, '50', '50', 50], [M, '1.250,00', 8, 8, 'abc', '1.250,00', 1250], [M, '1.250,00', 8, 8, '1234567890', '1.250,00', 1250],
  [M, '1.234', 3, 3, '56', '125.634', 125634], [K, '12,5', 4, 4, '6,5 km', '6,5', 6.5], [K, '12,5', 4, 4, '1.250', '12,5', 12.5],
  [K, '12,5', 0, 4, '12.3', '12,3', 12.3], [K, '12,5', 0, 4, '1.2', '1,2', 1.2],
];
const DECIMAL_PASTED = [
  [M, '1.234,50 €', '1.234,50', 1234.5], [M, '1,234.50', '1.234,50', 1234.5], [M, '12.50', '12,50', 12.5], [M, '1.250', '1.250', 1250], [M, '1.234.567', '1.234.567', 1234567], [M, '1.234.567,89', '1.234.567,89', 1234567.89],
  [M, 'abc', '77,00', 77], [M, '-12', '77,00', 77], [M, '1234567890', '77,00', 77], [M, '1,2,3.4.5', '77,00', 77], [M, '0.5', '0,5', 0.5],
  // seit 5.19.1 (P-148/1): Satz- und Anführungszeichen am Rand gehören nicht zum Betrag, Tausender nur in Dreiergruppen
  [M, '12.50.', '12,50', 12.5], [M, '12.50,', '12,50', 12.5], [M, '12.50 .', '12,50', 12.5], [M, '‚12.50‘', '12,50', 12.5], [M, '„12.50“', '12,50', 12.5], [M, '‚12.50‘.', '12,50', 12.5], [M, '1.250.', '1.250', 1250], [M, '1.234,50.', '1.234,50', 1234.5],
  [M, ',5', '0,5', 0.5], [M, '12.50.30', '77,00', 77], [M, '1.23,45', '77,00', 77],
  [K, '12.5 km', '12,5', 12.5], [K, '6,0 km', '6,0', 6], [K, '1.250', '77,0', 77], [K, 'abc', '77,0', 77],
];
async function decimalAusprobieren(t, p, { nurCursor = false, nurErsetzen = false } = {}) {
  const read = sel => p.evaluate(s => { const f = document.querySelector(s); return [f.value, document.querySelector('#bkProbe').__decimal[s.slice(1)].value, f.selectionStart]; }, sel);
  // Wert setzen wie die App, Fokus, warten, bis der Cursor ruht (AD-Bean field setzt ihn ans Ende)
  const focus = async (sel, value) => { await p.evaluate(() => document.activeElement?.blur());
    await p.evaluate(([s, v]) => { document.querySelector('#bkProbe').__decimal[s.slice(1)].value = v; document.querySelector(s).scrollIntoView({ block: 'center' }); }, [sel, value]); await p.focus(sel); await p.waitForTimeout(60); };
  const R = 'R-5.1', name = sel => sel === M ? 'Betrag' : 'Kilometer';
  if (!nurErsetzen) await t.schritt(p, 'decimal: in der Mitte ändern (APD-149/S-71)', async () => {
    for (const [was, sel, text, at, keys, soll, value] of DECIMAL_EDITED) {
      await focus(sel, null); await p.keyboard.insertText(text);
      await p.evaluate(([s, n]) => document.querySelector(s).setSelectionRange(n, n), [sel, at]); await p.waitForTimeout(20);
      const [vor, , cur] = await read(sel);
      t.ist(`APD-149/S-71 decimal: ${was} – vorher (sonst prüft die Prüfung nichts)`, [vor, cur], [text, at], R);
      for (const k of keys) await p.keyboard.press(k);
      const [v, n, c] = await read(sel);
      t.ist(`APD-149/S-71 decimal: ${was} – Text mit Cursor, value`, [v.slice(0, c) + '|' + v.slice(c), n], [soll, value], R);
    }
  });
  // APD-149/S-102: über eine Auswahl eingesetzt – feste Fälle, dann jeder Wert × jede Auswahl × jeder Text gegen eine eigene Rechnung
  const ersetzen = async () => {
    await t.schritt(p, 'decimal: über eine Auswahl einsetzen (APD-149/S-102)', async () => {
      for (const [sel, text, from, to, insert, soll, value] of DECIMAL_REPLACED) {
        await focus(sel, null); await p.keyboard.insertText(text);
        await p.evaluate(([s, a, b]) => document.querySelector(s).setSelectionRange(a, b), [sel, from, to]); await p.waitForTimeout(20);
        t.ist(`APD-149/S-102 decimal: ${name(sel)} ‚${text}‘ – vorher (sonst prüft die Prüfung nichts)`, (await read(sel))[0], text, R);
        await p.keyboard.insertText(insert);
        t.ist(`APD-149/S-102 decimal: ${name(sel)} ‚${text.slice(0, from)}[${text.slice(from, to)}]${text.slice(to)}‘, eingesetzt ‚${insert}‘`, (await read(sel)).slice(0, 2), [soll, value], R);
      }
    });
    // die Seite setzt value und meldet input, ohne Auswahl und Text: der Betrag steht wie gesetzt da
    for (const [vor, text, value] of [['15.234,00', '1.234,00', 1234], ['12.000,00', '12,50', 12.5], ['', '1.250,00', 1250]]) {
      await focus(M, null); if (vor) await p.keyboard.insertText(vor);
      await p.evaluate(([s, t]) => { const f = document.querySelector(s); f.value = t; f.dispatchEvent(new Event('input', { bubbles: true })); }, [M, text]);
      t.ist(`APD-149/S-102 decimal: value ‚${text}‘ statt ‚${vor}‘ gesetzt und gemeldet`, (await read(M)).slice(0, 2), [text, value], R);
    }
    await focus(M, null);
    const r = await p.evaluate(sel => {
      const f = document.querySelector(sel), d = document.querySelector('#bkProbe').__decimal[sel.slice(1)], plain = x => x.replace(/\./g, ''), number = x => { const [i, k] = x.split(','); return x === '' ? null : Number(`${i || 0}.${k || 0}`); };
      // [eingesetzt, gelesen]; null: nicht anzunehmen
      const TEXTS = [['12.50', '12,50'], ['12,50', '12,50'], ['1.250', '1250'], ['1.250,00', '1250,00'], ['1.25', '1,25'], ['12.', '12'], ['12.50.', '12,50'], ['‚12.50‘', '12,50'], ['50', '50'], ['12.50 €', '12,50'], ['abc', null]], wrong = []; let n = 0;
      for (const w of [null, 5, 12.5, 125, 1250, 12000, 12500]) { d.value = w; const alt = f.value;
        for (let a = 0; a <= alt.length; a++) for (let b = a; b <= alt.length; b++) for (const [text, read] of TEXTS) {
          d.value = w; f.setSelectionRange(a, b);
          f.dispatchEvent(new InputEvent('beforeinput', { bubbles: true, inputType: 'insertFromPaste', data: text })); f.setRangeText(text, a, b, 'end'); f.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertFromPaste' }));
          const rest = plain(alt.slice(0, a)) + '|' + plain(alt.slice(b)), raw = read === null ? '' : rest.replace('|', read), [i, k = '', more] = raw.split(',');
          const ok = read !== null && more === undefined && k.length <= 2 && i.replace(/^0+/, '').length <= 9 && !(/[.,]/.test(text) && rest.includes(','));
          const soll = ok ? number(raw) : read === null ? w : number(read); n++;   // passt nicht: ersetzt ganz
          if (d.value !== soll) wrong.push(`${alt.slice(0, a)}[${alt.slice(a, b)}]${alt.slice(b)} + ${text} → ${f.value} statt ${soll}`);
        } }
      d.value = null; return { n, wrong: wrong.length, first: wrong.slice(0, 3) };
    }, M);
    t.wahr('APD-149/S-102 decimal: alle Auswahlen – zu wenige Fälle, die Prüfung prüft nichts', r.n > 1000, R);
    t.ist(`APD-149/S-102 decimal: Betrag, ${r.n} Fälle Wert × Auswahl × Text`, [r.wrong, r.first], [0, []], R);
  };
  if (nurErsetzen) return ersetzen();
  if (nurCursor) return;
  await t.schritt(p, 'decimal: tippen (APD-149/S-70)', async () => {
    for (const [sel, keys, text, value] of DECIMAL_TYPED) {
      await focus(sel, null); await p.keyboard.type(keys);
      const [v, n, c] = await read(sel);
      t.ist(`APD-149/S-70 decimal: ${name(sel)} ‚${keys}‘ getippt – Text, value, Cursor am Ende`, [v, n, c], [text, value, text.length], R);
    }
  });
  await t.schritt(p, 'decimal: einfügen (APD-149/S-72)', async () => {
    for (const [sel, paste, text, value] of DECIMAL_PASTED) {
      await focus(sel, 77); await p.evaluate(s => document.querySelector(s).select(), sel); await p.keyboard.insertText(paste);
      t.ist(`APD-149/S-72 decimal: ${name(sel)} ‚${paste}‘ statt ‚77‘ eingefügt`, (await read(sel)).slice(0, 2), [text, value], R);
    }
    await focus(M, null); await p.keyboard.insertText('1.234'); await p.evaluate(s => document.querySelector(s).setSelectionRange(3, 3), M); await p.keyboard.insertText('56');
    t.ist('APD-149/S-72 decimal: ‚56‘ in die Mitte von ‚1.234‘ eingefügt – Text, value, Cursor', await read(M), ['125.634', 125634, 5], R);
  });
  await ersetzen();
  await t.schritt(p, 'decimal: ⓧ und Rückgängig (APD-149/S-73)', async () => {
    for (const [sel, value, text, muster] of [[M, 1234.5, '1.234,50', '0,00'], [K, 12.5, '12,5', '0,0']]) {
      await p.evaluate(s => { window.__dc = []; document.querySelector('#bkProbe').__decimal[s.slice(1)].on('change', e => window.__dc.push(e.value)); }, sel);
      await focus(sel, value); await p.click(`${sel} + .ad-field-clear`); await p.waitForTimeout(80);
      t.ist(`APD-149/S-73 decimal: ${name(sel)} nach ⓧ leer mit Muster`, [...(await read(sel)).slice(0, 2), await p.getAttribute(sel, 'placeholder'), await p.evaluate(s => document.querySelector(s).matches(':placeholder-shown'), sel)], ['', null, muster, true], 'R-5.6');
      await p.click(`${sel} + .ad-field-clear.undo`); await p.waitForTimeout(80);
      t.ist(`APD-149/S-73 decimal: ${name(sel)} nach Rückgängig`, [...(await read(sel)).slice(0, 2), await p.evaluate(() => window.__dc)], [text, value, [null, value]], 'R-5.6');
    }
  });
  // seit 5.19.1 (P-148): der Finger liegt 130 ms auf ⓧ und Pfeil (APD-124/B-15, APD-124/B-16)
  await t.schritt(p, 'decimal: Finger auf ⓧ und Pfeil (APD-124/B-15)', async () => { const l = []; for (const sel of [M, K]) await checkClearTouch(p, sel, (s, x) => l.push(`decimal: R-5.6 ${s}: ${x}`), '12'); t.liste(l); });
  await t.schritt(p, 'decimal: verlassen (APD-149/S-74)', async () => {
    for (const [sel, keys, text, value] of [[M, '12', '12,00', 12], [M, '12,5', '12,50', 12.5], [M, '0', '0,00', 0], [M, '', '', null], [M, ',', '0,00', 0], [K, '12', '12,0', 12], [K, '12,5', '12,5', 12.5], [K, '0', '', null], [K, '', '', null]]) {
      await focus(sel, null); await p.keyboard.type(keys); await p.evaluate(() => document.activeElement.blur());
      t.ist(`APD-149/S-74 decimal: ${name(sel)} mit ‚${keys}‘ verlassen`, (await read(sel)).slice(0, 2), [text, value], R);
    }
  });
  for (const [sel, value] of [[M, 123456789.99], [M, 100000], [K, 99.9]]) {
    await t.schritt(p, `decimal: Breite ${value}`, async () => { await focus(sel, value); await p.waitForTimeout(100); });
    t.ist(`APD-149/S-74 decimal: ${name(sel)} ${value} passt mit ⓧ ins Feld`, await p.evaluate(s => { const f = document.querySelector(s); return [f.nextElementSibling.matches('.ad-field-clear'), f.scrollWidth <= f.clientWidth]; }, sel), [true, true], R);
  }
  // APD-149/S-77: auch mit Text 33 und 53 bleibt das Feld in der Seite, ⓧ steht darin, und die Zahl ist ohne Fokus ganz zu sehen. Ausnahme iPhone hoch bei 53:
  // 100.000,00 € ist breiter als die Seite, dort rollt die Zahl im Feld
  for (const ts of ['ax2', 'ax5']) {
    await t.schritt(p, `decimal: Textgröße ${ts} (APD-149/S-77)`, () => textGroesseSetzen(p, ts));
    for (const [sel, value] of [[M, 4850], [M, 100000], [K, 99.9]]) {
      const size = () => p.evaluate(s => { const f = document.querySelector(s), x = f.parentElement.querySelector('.ad-field-clear')?.getBoundingClientRect(), r = f.getBoundingClientRect(), u = f.parentElement.querySelector('.ad-decimal-unit').getBoundingClientRect();
        return { number: f.scrollWidth <= f.clientWidth + 1, clear: !!x && x.width > 0 && x.right <= r.right + 1, inside: u.right <= innerWidth - 16, px: [f.scrollWidth, f.clientWidth, Math.round(u.right), innerWidth] }; }, sel);
      await focus(sel, value); await p.waitForTimeout(150); const an = await size();
      await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(400); const aus = await size();
      const narrow = an.px[3] < 500 && ts === 'ax5';
      t.wahr(`APD-149/S-77 decimal: ${name(sel)} ${value} bei ${ts} mit Fokus – in der Seite, ⓧ im Feld (${an.px})`, an.inside && an.clear && (narrow || an.number), 'R-1.10');
      t.wahr(`APD-149/S-77 decimal: ${name(sel)} ${value} bei ${ts} ohne Fokus – in der Seite, Zahl ganz zu sehen (${aus.px})`, aus.inside && (narrow && value === 100000 || aus.number), 'R-1.10');
    }
  }
  await textGroesseSetzen(p, null);
  t.ist('APD-149/S-74 decimal: string – wie nach dem Verlassen, auch ohne Feld', await p.evaluate(() => { const d = document.querySelector('#bkProbe').__decimal, f = AD.createDecimal(null, { maximumFractionDigits: 1 });
    return [d.bkDcMoney.string(4850), d.bkDcKm.string(0), d.bkDcMoney.string(null), d.bkDcMoney.string(0.005), f.string(1234.56), f.string(0)]; }), ['4.850,00', '', '', '0,01', '1.234,6', '0,0'], R);
  await p.evaluate(() => document.activeElement?.blur());
}

// APD-149/S-80 (seit 5.19.0): AD-Bean dateformatter. [Datum, Zeitpunkt [Jahr, Monat ab 0, Tag, Stunde, Minute] am Gerät, acht Formen]
const DATE_STYLES = ['date', 'dayMonth', 'weekday', 'full', 'time', 'dateTime', 'file', 'fileTime'];
const DATE_TEXTS = [
  ['2026-03-05', [2026, 2, 5, 14, 7], ['05.03.2026', '05.03.', 'Do, 05.03.', 'Donnerstag, 05.03.2026', '14:07', '05.03.2026 um 14:07', '2026.03.05', '2026.03.05 14.07']],
  ['2028-02-29', [2028, 1, 29, 23, 59], ['29.02.2028', '29.02.', 'Di, 29.02.', 'Dienstag, 29.02.2028', '23:59', '29.02.2028 um 23:59', '2028.02.29', '2028.02.29 23.59']],
  ['2027-01-01', [2027, 0, 1, 0, 5], ['01.01.2027', '01.01.', 'Fr, 01.01.', 'Freitag, 01.01.2027', '00:05', '01.01.2027 um 00:05', '2027.01.01', '2027.01.01 00.05']],
];
async function dateformatterPruefen(t, b, ansicht, url, route) {
  for (const timezoneId of ['Europe/Berlin', 'America/New_York']) {
    const p = await t.seite(b, ansicht, { timezoneId });
    try {
      if (route) await route(p);
      await p.goto(url); await p.waitForFunction(() => window.__katalog);
      for (const [iso, at, soll] of DATE_TEXTS) {
        const r = await p.evaluate(([iso, at, styles]) => { const d = new Date(...at), f = AD.dateformatter.string; return { ms: styles.map(s => f(d.getTime(), s)), date: styles.map(s => f(d, s)),
          iso: styles.map(s => f(iso, s)), zone: Intl.DateTimeFormat().resolvedOptions().timeZone }; }, [iso, at, DATE_STYLES]);
        t.ist(`APD-149/S-80 dateformatter ${timezoneId}: ${iso} als Zeitpunkt in ms und als Date`, [r.zone, r.ms, r.date], [timezoneId, soll, soll], 'R-10.7');
        t.ist(`APD-149/S-80 dateformatter ${timezoneId}: ${iso} als JJJJ-MM-TT bleibt derselbe Tag`, r.iso, soll.map((x, i) => i === 4 ? '00:00' : i === 5 ? `${soll[0]} um 00:00` : i === 7 ? `${soll[6]} 00.00` : x), 'R-10.7');
      }
      t.ist(`APD-149/S-80 dateformatter ${timezoneId}: separator, leer, ungültig`, await p.evaluate(() => { const f = AD.dateformatter.string;
        return [f(new Date(2026, 2, 5, 14, 7), 'dateTime', { separator: ' ' }), f('', 'date'), f(null, 'date'), f('abc', 'full')]; }), ['05.03.2026 14:07', '', '', ''], 'R-10.7');
    } finally { await p.close(); }
  }
}

// APD-149/S-78 (seit 5.19.0): ‚Ausprobieren‘ der AD-Bean datepicker (katalog/datepicker.js: #bkDpDate)
async function datepickerAusprobieren(t, p) {
  // Breite des Datums (gemessen mit der Schrift des Felds) gegen die Fläche links vom Icon; gap: Luft zwischen Datum und Icon
  const size = () => p.evaluate(() => { const f = document.querySelector('#bkDpDate'), cs = getComputedStyle(f), i = f.parentElement.querySelector('.ic').getBoundingClientRect(), r = f.getBoundingClientRect(), c = document.createElement('canvas').getContext('2d');
    c.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; const d = new Date((f.value || '2000-12-28') + 'T12:00');
    const w = Math.max(c.measureText(d.toLocaleDateString()).width, c.measureText(d.toLocaleDateString(undefined, { day: '2-digit', month: '2-digit', year: 'numeric' })).width);
    return { gap: Math.round(i.left - (r.left + parseFloat(cs.paddingLeft) + w)), inside: i.right <= r.right && i.left > r.left, font: parseFloat(cs.fontSize) }; });
  const near = g => g.inside && g.gap >= 0 && g.gap <= 40;
  await p.evaluate(() => { window.__dp = []; document.querySelector('#bkProbe').__datepicker.on('change', e => window.__dp.push(e.value)); document.querySelector('#bkDpDate').scrollIntoView({ block: 'center' }); });
  const a = await size(); t.wahr(`APD-149/S-78 datepicker: so breit wie das Datum, Icon mit kurzem Abstand (${a.gap} px)`, near(a), 'R-5.1');
  await t.schritt(p, 'datepicker: Datum wählen (APD-149/S-78)', () => p.fill('#bkDpDate', '2028-12-28'));
  t.ist('APD-149/S-78 datepicker: Datum gewählt – change einmal, value', await p.evaluate(() => [window.__dp, document.querySelector('#bkProbe').__datepicker.value]), [['2028-12-28'], '2028-12-28'], 'R-5.1');
  await t.schritt(p, 'datepicker: leeren (APD-149/S-78)', () => p.fill('#bkDpDate', ''));
  t.ist('APD-149/S-78 datepicker: geleert – change einmal, value', await p.evaluate(() => [window.__dp, document.querySelector('#bkProbe').__datepicker.value]), [['2028-12-28', ''], ''], 'R-5.1');
  t.ist('APD-149/S-78 datepicker: setzen meldet nichts, Grenzen am Feld', await p.evaluate(() => { const d = document.querySelector('#bkProbe').__datepicker; d.value = '2026-03-05'; d.minimumDate = '2026-03-01'; d.maximumDate = '2026-03-31';
    const r = [window.__dp.length, d.element.min, d.element.max]; d.minimumDate = d.maximumDate = ''; return [...r, d.element.hasAttribute('min')]; }), [2, '2026-03-01', '2026-03-31', false], 'R-5.1');
  await t.schritt(p, 'datepicker: Textgröße 33 (APD-149/S-78)', async () => { await textGroesseSetzen(p, 'ax2'); await p.waitForTimeout(400); });
  const b = await size(); t.wahr(`APD-149/S-78 datepicker: Textgröße 33 – Schrift größer (${a.font} → ${b.font} px), Breite wächst mit (Abstand ${b.gap} px)`, b.font > a.font && near(b), 'R-1.10');
  await textGroesseSetzen(p, null);
}

// APD-149/S-35 bis APD-149/S-43 (seit 5.17.0): ‚Ausprobieren‘ der AD-Bean quicklook (katalog/quicklook.js: #bkQuHoch mit output.…, #bkQuQuer mit wide.… und backup)
// APD-199/T-1 bis APD-199/T-5 (seit 5.26.0): ‚Ausprobieren‘ der AD-Bean autosave (katalog/autosave.js) – nur ansehen speichert nichts · nach 10 s · App im Hintergrund · Verwerfen · Häkchen
async function autosaveAusprobieren(t, p) {
  const E = (nr, was, ist, soll) => t.ist(`${nr} autosave: ${was}`, ist, soll, 'R-5.10'), ruhe = () => warteBis(p, () => !document.querySelector('.zu-geist') && !document.getAnimations().some(a => a.playState === 'running'), { max: 3000 });
  const stand = () => p.evaluate(() => document.querySelector('#bkAsStand').textContent.replace('Gespeichert: ', '')), kopf = () => p.evaluate(() => document.querySelector('#dlgSub')?.textContent || '');
  const melde = art => p.evaluate(art => [...document.querySelectorAll('#bkProt li')].filter(l => l.textContent.startsWith(art)).length, art);
  const auf = () => t.schritt(p, 'autosave: Fenster öffnen', async () => { await p.click('#bkAsOpen'); await p.waitForTimeout(400); await ruhe(); });
  const zu = async (knopf, dann) => { await p.click(knopf); await p.waitForTimeout(300); if (dann) await p.locator('.pop button', { hasText: dann }).click(); await p.waitForTimeout(400); await ruhe(); };
  // die Uhr des Fensters schneller stellen: setInterval der Seite 10 s → 300 ms
  await p.evaluate(() => { const alt = window.setInterval; window.__asAlt = alt; window.setInterval = (fn, ms, ...a) => alt(fn, ms === 10000 ? 300 : ms, ...a); });
  try {
    const m0 = await melde('save');
    await auf(); await p.waitForTimeout(700); E('APD-199/T-1', 'nur ansehen: keine Meldung, nichts gespeichert', [await kopf(), await melde('save') - m0], ['', 0]);
    await p.fill('#bkAsText', 'Hafen und Markt'); await p.waitForTimeout(700); E('APD-199/T-2', 'nach Ablauf der Zeit gespeichert, mit Meldung im Kopf', [await stand(), /^Automatisch gespeichert um \d\d?:\d\d$/.test(await kopf())], ['Hafen und Markt', true]);
    await zu('#dlgX', 'verwerfen'); E('APD-199/T-4', '‚Änderungen verwerfen‘ stellt den Stand vom Öffnen her', [await stand(), await melde('revert') > 0], ['Hafen', true]);
  } finally { await p.evaluate(() => { window.setInterval = window.__asAlt; }); }
  await auf(); await p.fill('#bkAsText', 'Nur kurz');
  await p.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); delete document.visibilityState; });
  E('APD-199/T-3', 'App in den Hintergrund: sofort gespeichert', await stand(), 'Nur kurz');
  await p.fill('#bkAsText', 'Fertig'); await zu('#dlgOk'); E('APD-199/T-5', 'Häkchen speichert', [await stand(), await p.evaluate(() => AD.dlg.open)], ['Fertig', false]);
  const m1 = await melde('save'); await p.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); dispatchEvent(new Event('pagehide')); }); E('APD-199/T-5', 'nach dem Schließen speichert nichts mehr', await melde('save') - m1, 0);
}
// APD-201/T-1 bis APD-201/T-4 (seit 5.26.0): ‚Ausprobieren‘ der AD-Bean sidebarlist (katalog/sidebarlist.js) – Aufbau mit Abschnitten · antippen und lange drücken · leer · dazu
// AD.calendar, AD.graphemes, AD.emojis und AD.fieldTileHtml (reine Funktionen)
async function sidebarlistAusprobieren(t, p) {
  const E = (nr, was, ist, soll) => t.ist(`${nr} sidebarlist: ${was}`, ist, soll, 'R-7.6'), protokoll = () => p.evaluate(() => [...document.querySelectorAll('#bkProt li')].map(l => l.textContent).join(' | '));
  const bau = () => p.evaluate(() => [...document.querySelectorAll('#bkSlBox .side-list > *')].map(e => e.matches('h3') ? `# ${e.textContent}` : e.matches('.side-row') ? `${e.classList.contains('current') ? '*' : ''}${e.querySelector('b').textContent}` : e.className));
  E('APD-201/T-1', 'Kopf und Zeilen mit Abschnitten', [await p.evaluate(() => document.querySelector('#bkSlBox .side-head .ttl').innerText.replace(/\s+/g, ' ').trim()), await bau()], ['Ausflüge 3 Ausflüge', ['# 2026', '*Hafen', 'Markt', '# 2025', 'Leuchtturm']]);
  const zeile = p.locator('#bkSlBox [data-id="b"]'); await t.schritt(p, 'sidebarlist: antippen', async () => { await zeile.scrollIntoViewIfNeeded(); await zeile.click(); await p.waitForTimeout(300); });
  E('APD-201/T-2', 'antippen wählt aus', [(await bau())[2], /select.*b/.test(await protokoll())], ['*Markt', true]);
  await t.schritt(p, 'sidebarlist: lange drücken', async () => { const r = await p.locator('#bkSlBox [data-id="c"]').boundingBox(); await p.mouse.move(r.x + 40, r.y + r.height / 2); await p.mouse.down(); await p.waitForTimeout(900); await p.mouse.up(); await p.waitForTimeout(200); });
  E('APD-201/T-2', 'lange drücken meldet contextmenu und wählt nicht aus', [/contextmenu.*c/.test(await protokoll()), (await bau()).includes('*Leuchtturm')], [true, false]);
  await t.schritt(p, 'sidebarlist: leer', async () => { await p.click('#bkSlEmpty'); await p.waitForTimeout(200); }); E('APD-201/T-3', 'leerer Zustand', await p.evaluate(() => document.querySelector('#bkSlBox .side-list').innerText.trim()), 'Noch kein Ausflug');
  E('APD-201/T-4', 'Kalendertage über Zeitumstellung, Schaltjahr und Jahreswechsel', await p.evaluate(() => { const c = AD.calendar; return [c.adding('2026-03-28', 2), c.adding('2026-10-24', 2), c.adding('2028-02-28', 1), c.adding('2026-01-01', -1), c.days('2026-03-28', '2026-03-30'), c.isDate('2026-1-1'), c.isDate(c.today())]; }), ['2026-03-30', '2026-10-26', '2028-02-29', '2025-12-31', 2, false, true]);
  E('APD-201/T-4', 'Zeichen und Smileys', await p.evaluate(() => [AD.graphemes('a🤷🏻‍♂️b').length, AD.emojis('Tee ☕️ und 🤷🏻‍♂️ 3'), AD.graphemes(null)]), [3, ['☕️', '🤷🏻‍♂️'], []]);
  E('APD-201/T-4', 'Kachel mit Feldern: leere fehlen', await p.evaluate(() => { const d = document.createElement('div'); d.innerHTML = AD.fieldTileHtml({ headHtml: 'Mo', fields: [{ label: 'Verlauf', word: true, valueHtml: 'Hafen' }, { label: '🚶km', valueHtml: '' }, { label: '🚶km', valueHtml: '4' }], interactive: true }); const b = d.firstElementChild; return [b.getAttribute('role'), [...b.querySelectorAll('.kv')].map(k => k.innerText.replace(/\s+/g, ''))]; }), ['button', ['VerlaufHafen', '🚶km4']]);
}
// APD-200/T-1 bis APD-200/T-4 (seit 5.26.0): ‚Ausprobieren‘ der AD-Bean validation (katalog/validation.js) mit der Auswahl von segmentedcontrol – Meldung erst nach einer Eingabe · Häkchen
// zeigt alles, Fokus auf dem ersten Feld bzw. der ersten Schaltfläche · alles ausgefüllt schließt
async function validationAusprobieren(t, p) {
  const E = (nr, was, ist, soll) => t.ist(`${nr} validation: ${was}`, ist, soll, 'R-5.3'), ruhe = () => warteBis(p, () => !document.getAnimations().some(a => a.playState === 'running'), { max: 3000 });
  const warn = () => p.evaluate(() => ['#bkVaTitleWarn', '#bkVaKindWarn'].map(s => document.querySelector(s).hidden ? '' : document.querySelector(s).textContent)), T = 'Bitte einen Titel eingeben.', K = 'Bitte mindestens eine Art wählen.';
  const fokus = () => p.evaluate(() => document.activeElement?.id || document.activeElement?.dataset?.kind || ''), art = k => p.click(`#bkVaKind [data-kind="${k}"]`);
  await t.schritt(p, 'validation: Fenster öffnen', async () => { await p.click('#bkVaOpen'); await p.waitForTimeout(400); await ruhe(); });
  E('APD-200/T-1', 'beim Öffnen keine Meldung', await warn(), ['', '']);
  await p.fill('#bkVaTitle', 'H'); E('APD-200/T-1', 'nach einer Eingabe keine Meldung', await warn(), ['', '']);
  await p.fill('#bkVaTitle', ''); E('APD-200/T-1', 'geleert: Meldung beim Titel, noch keine bei der Auswahl', await warn(), [T, '']);
  await t.schritt(p, 'validation: Häkchen mit Fehlern', async () => { await p.click('#dlgOk'); await p.waitForTimeout(600); });
  E('APD-200/T-2', 'Häkchen zeigt alle fehlenden Angaben, das Fenster bleibt, Fokus im ersten Feld', [await warn(), await p.evaluate(() => AD.dlg.open), await fokus()], [[T, K], true, 'bkVaTitle']);
  await p.fill('#bkVaTitle', 'Hafen'); await p.click('#dlgOk'); await p.waitForTimeout(600);
  E('APD-200/T-2', 'fehlt nur die Auswahl: Fokus auf ihrer ersten Schaltfläche', [await warn(), await fokus()], [['', K], 'Wandern']);
  await art('Strand'); await art('Wandern'); E('APD-200/T-3', 'Auswahl: aria-pressed, Meldung weg', [await p.evaluate(() => [...document.querySelectorAll('#bkVaKind [aria-pressed="true"]')].map(b => b.dataset.kind)), await warn()], [['Wandern', 'Strand'], ['', '']]);
  await art('Strand'); await art('Wandern'); E('APD-200/T-3', 'alles abgewählt: Meldung wieder da', await warn(), ['', K]);
  await art('Stadt'); await p.click('#dlgOk'); await p.waitForTimeout(500); await ruhe();
  E('APD-200/T-4', 'alles ausgefüllt: das Häkchen schließt', [await p.evaluate(() => AD.dlg.open), await p.evaluate(() => [...document.querySelectorAll('#bkProt li')].some(l => l.textContent.includes('Hafen · Stadt')))], [false, true]);
}
// APD-149/S-90 bis APD-149/S-95 (seit 5.19.0): ‚Ausprobieren‘ der AD-Bean emojibar (katalog/emojibar.js: #bkEmoji, #bkEmojiText, #bkEmojiStand, #bkEmojiCount, #bkEmojiRefresh)
async function emojibarAusprobieren(t, p) {
  const E = (nr, was, ist, soll, regel = 'R-3.5') => t.ist(`APD-149/${nr} emojibar: ${was}`, ist, soll, regel);
  const smiley = m => `#bkEmoji [data-m="${m}"]`, zu = () => warteBis(p, () => !document.querySelector('.pop, .zu-geist') && !document.getAnimations().some(a => a.playState === 'running'), { max: 3000 });
  const leiste = () => p.evaluate(() => [...document.querySelectorAll('#bkEmoji [data-m]')].map(b => b.dataset.m));
  const stand = () => p.evaluate(() => document.querySelector('#bkEmojiStand').textContent);
  const feld = () => p.evaluate(() => document.querySelector('#bkEmojiText').value);
  const melde = art => p.evaluate(art => [...document.querySelectorAll('#bkProt li')].map(l => l.textContent).filter(x => x.startsWith(art)).length, art);
  const schreibe = (text, pos = text.length) => p.evaluate(([text, pos]) => { const a = document.querySelector('#bkEmojiText'); a.value = text; a.focus(); a.setSelectionRange(pos, pos); }, [text, pos]);
  const tippe = (sel, was) => t.schritt(p, `emojibar: ${was}`, async () => { await p.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'center', inline: 'center' }), sel); await p.waitForTimeout(150); await p.click(sel); await p.waitForTimeout(150); });
  const druecke = (sel, ms, offen, was) => t.schritt(p, `emojibar: ${was}`, async () => { await p.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'center', inline: 'center' }), sel); await p.waitForTimeout(150);
    const m = await langDruecken(p, sel, { ms, offen, mitte: true }); if (m) throw new Error(m); });
  const start = await leiste();
  // S-90: Designrichtlinie 8 – neben Smileys in derselben Zeile, sonst in einer neuen
  for (const [was, text, pos, soll] of [['leeres Feld', '', 0, '😊 '], ['hinter einem Smiley', '🙂 ', 3, '🙂😊 '], ['mitten im Text', 'gut heute', 4, 'gut \n😊 heute']]) {
    await schreibe(text, pos);
    const vorher = await melde('select');
    await tippe(smiley('😊'), `😊 antippen, ${was} (APD-149/S-90)`);
    E('S-90', `${was}: Text im Feld`, await feld(), soll);
    E('S-90', `${was}: select einmal`, await melde('select') - vorher, 1);
  }
  // S-91: erst nach 1 s fragen
  await druecke(smiley('😉'), 800, null, '😉 drücken, nach 0,8 s loslassen (APD-149/S-91)');
  E('S-91', 'nach 0,8 s losgelassen – keine Abfrage', await p.locator('.pop').count(), 0);
  if (await p.locator('.pop').count()) { await p.keyboard.press('Escape'); await zu(); }
  await druecke(smiley('😉'), 1200, '.pop', '😉 1,2 s drücken (APD-149/S-91)');
  await tippe('.pop .btns button:last-child, .pop button:last-of-type', '‚Abbrechen‘ (APD-149/S-91)'); await zu();
  E('S-91', '‚Abbrechen‘ – 😉 bleibt, kein change', [(await leiste()).includes('😉'), await melde('change')], [true, 0]);
  await druecke(smiley('😉'), 1200, '.pop', '😉 noch einmal 1,2 s drücken (APD-149/S-91)');
  await t.schritt(p, 'emojibar: ‚Entfernen‘ (APD-149/S-91)', async () => { await p.locator('.pop button', { hasText: 'Entfernen' }).click(); await zu(); });
  E('S-91', '‚Entfernen‘ – 😉 ist weg, change einmal, in der Liste der App', [(await leiste()).includes('😉'), await melde('change'), (await stand()).endsWith('entfernt: 😉')], [false, 1, true]);
  // S-92, S-93: Zähler
  await schreibe('😉 schön\n👍👍 🍕');
  await tippe('#bkEmojiCount', 'Text mit 😉 und zwei 👍 zählen (APD-149/S-92)');
  E('S-93', 'Zähler nach mehr Smileys', await stand(), 'Zähler: 😉 1, 👍 2, 🍕 1 · entfernt: keine', 'R-9.2');
  E('S-92', 'count zeichnet nicht neu', (await leiste()).includes('😉'), false);
  await tippe('#bkEmojiRefresh', '‚Neu zeichnen‘ (APD-149/S-92)');
  E('S-92', 'der getippte 😉 steht wieder in der Leiste, nach Häufigkeit', (await leiste()).slice(0, 4), ['👍', '😉', '🍕', '🙂']);
  await schreibe('👍');
  await tippe('#bkEmojiCount', 'Text mit weniger Smileys zählen (APD-149/S-93)');
  E('S-93', 'Zähler nach weniger Smileys – 0 fällt weg', await stand(), 'Zähler: 👍 1 · entfernt: keine', 'R-9.2');
  // S-94: die Lage der Leiste bleibt
  const lage = () => p.evaluate(() => { const s = document.querySelector('#bkEmojiStrip'); return { x: s.scrollLeft, max: s.scrollWidth - s.clientWidth }; });
  const ziel = await p.evaluate(() => { const s = document.querySelector('#bkEmojiStrip'); s.scrollLeft = Math.round((s.scrollWidth - s.clientWidth) / 2); return s.scrollLeft; });
  t.wahr('APD-149/S-94 emojibar: die Leiste ist wischbar', ziel > 20, 'R-5.4');
  await p.evaluate(() => document.querySelector('#bkEmojiRefresh').click()); await p.waitForTimeout(150);
  t.wahr(`APD-149/S-94 emojibar: Lage nach refresh (${ziel} → ${(await lage()).x})`, Math.abs((await lage()).x - ziel) <= 1, 'R-5.4');
  const sichtbar = await p.evaluate(() => { const s = document.querySelector('#bkEmojiStrip').getBoundingClientRect(), m = s.left + s.width / 2;
    return [...document.querySelectorAll('#bkEmoji [data-m]')].map(b => [b.dataset.m, Math.abs(b.getBoundingClientRect().left + 24 - m)]).sort((a, b) => a[1] - b[1])[0][0]; });
  await t.schritt(p, `emojibar: ${sichtbar} in der gewischten Leiste antippen (APD-149/S-94)`, async () => { await p.click(smiley(sichtbar)); await p.waitForTimeout(200); });
  t.wahr(`APD-149/S-94 emojibar: Lage nach dem Antippen (${ziel} → ${(await lage()).x})`, Math.abs((await lage()).x - ziel) <= 1, 'R-5.4');
  // S-95: ↺
  await druecke(smiley('🙂'), 1200, '.pop', '🙂 1,2 s drücken (APD-149/S-95)');
  await t.schritt(p, 'emojibar: ‚Entfernen‘ (APD-149/S-95)', async () => { await p.locator('.pop button', { hasText: 'Entfernen' }).click(); await zu(); });
  await tippe('#bkEmoji .reset', '↺ antippen (APD-149/S-95)');
  await warteBis(p, () => !!document.querySelector('.pop') && !document.getAnimations().some(a => a.playState === 'running'), { max: 3000 });
  await t.schritt(p, 'emojibar: ‚Zurücksetzen‘ (APD-149/S-95)', async () => { await p.locator('.pop button', { hasText: 'Zurücksetzen' }).click(); await zu(); });
  E('S-95', 'Standardreihenfolge, Zähler leer', [await leiste(), await stand()], [start, 'Zähler: leer · entfernt: keine']);
}

// APD-139/T-1 bis APD-139/T-6 und APD-139/T-9 (seit 5.23.0): ‚Ausprobieren‘ der AD-Bean guidedform (katalog/guidedform.js: #bkGfOpen, #bkGfThird, Felder #bkGfName, #bkGfPlace,
// #bkGfNote, #bkGfCode, Meldung #bkGfWarn) – Testfall-Liste arbeit/APD-139 0061 Entscheidungsvorlage.md
async function guidedformAusprobieren(t, p) {
  const E = (nr, was, ist, soll, regel = 'R-1.13') => t.ist(`APD-139/T-${nr} guidedform: ${was}`, ist, soll, regel);
  const ruhig = () => warteBis(p, () => !document.getAnimations().some(a => a.playState === 'running'), { max: 3000 });
  const tu = (was, fn) => t.schritt(p, `guidedform: ${was}`, async () => { await fn(); await p.waitForTimeout(60); await ruhig(); });
  const tippe = (sel, was) => tu(was, () => p.click(sel));
  const WEITER = '.ad-guidedform-foot button', FORT = '.ad-guidedform-step';
  const stand = () => p.evaluate(() => { const zu = e => e && e.getClientRects().length > 0, d = document.querySelector('#dlg');
    return { titel: zu(d.querySelector('.ad-guidedform-title h4')) ? d.querySelector('.ad-guidedform-title h4').textContent : null, schritt: d.querySelector('.ad-guidedform-step')?.textContent ?? null,
      knopf: d.querySelector('.ad-guidedform-foot')?.textContent ?? null, kopf: [...d.querySelectorAll('.dlg-head button')].filter(zu).map(b => b.getAttribute('aria-label')),
      felder: [...d.querySelectorAll('input, textarea')].filter(zu).map(f => f.id) }; });
  const auf = async () => { await tippe('#bkGfOpen', '‚Im Fenster öffnen‘'); await warteBis(p, () => document.querySelector('#dlg')?.open && !document.getAnimations().some(a => a.playState === 'running'), { max: 3000 }); };
  const zu = () => tu('Fenster schließen', async () => { await p.evaluate(() => AD.presentation.stack.forEach(h => h.dismiss())); await warteBis(p, () => !document.querySelector('#dlg').open, { max: 3000 }); });
  const X = ['Abbrechen', 'Geführt erfassen', 'Fertig'], Z = ['Zurück', 'Geführt erfassen', 'Fertig'], ALLE = ['bkGfName', 'bkGfPlace', 'bkGfNote', 'bkGfCode'];
  await auf();
  const maske = await p.evaluate(() => document.querySelector('#dlg .dlg-body').innerText);
  E(1, 'die Maske vorher', [(await stand()).felder, (await stand()).kopf], [ALLE, X]);
  // APD-139/T-1: nur die Felder der ersten Seite, auch mit Tab
  await tippe('.ad-guidedform-toggle', 'Icon ‚Geführt erfassen‘ (APD-139/T-1)');
  E(1, 'erste Seite', await stand(), { titel: 'Ziel', schritt: 'Schritt 1 von 3', knopf: 'Überspringen', kopf: X, felder: ['bkGfName', 'bkGfPlace'] });
  E(1, 'Name des Felds bleibt für VoiceOver (unsichtbare Beschriftung)', await p.evaluate(() => { const l = document.querySelector('#bkGfName').labels[0], r = l.getBoundingClientRect(); return [l.textContent, getComputedStyle(l).display !== 'none', r.width <= 1]; }), ['1Ziel', true, true], 'R-1.8');
  await p.focus('#bkGfName');
  const tab = []; for (let i = 0; i < 12; i++) { await p.keyboard.press('Tab'); tab.push(await p.evaluate(() => document.activeElement?.id || '')); }
  E(1, 'mit Tab nur Felder der Seite', tab.filter(x => ['bkGfNote', 'bkGfCode'].includes(x)), [], 'R-4.7');
  // APD-139/T-2: Weiter, Zurück, Übersicht, Sprung; Kopfzeile nie mit Abbrechen, Zurück und Fertig zusammen
  await tippe(WEITER, '‚Überspringen‘ (APD-139/T-2)');
  E(2, 'zweite Seite', await stand(), { titel: 'Notiz', schritt: 'Schritt 2 von 3', knopf: 'Überspringen', kopf: Z, felder: ['bkGfNote'] }, 'R-4.6');
  E(9, 'Ansage der Seite', await warteBis(p, () => [...document.querySelectorAll('[aria-live]')].some(e => e.textContent === 'Schritt 2 von 3, Notiz'), { max: 2000 }), null, 'R-1.8');
  await tu('Notiz schreiben', () => p.fill('#bkGfNote', 'Baden\nEis essen'));
  E(2, 'ausgefüllt heißt es ‚Weiter‘', (await stand()).knopf, 'Weiter');
  await tippe('.ad-guidedform-back', '‚Zurück‘ (APD-139/T-2)');
  E(2, 'nach ‚Zurück‘', [(await stand()).titel, (await stand()).kopf], ['Ziel', X], 'R-4.6');
  await tippe(FORT, '‚Schritt 1 von 3‘ öffnet die Übersicht (APD-139/T-2)');
  E(2, 'Übersicht', { ...await stand(), zeilen: await p.evaluate(() => [...document.querySelectorAll('.ad-guidedform-list .irow')].map(z => z.innerText.trim().split('\n').map(x => x.trim()).filter(Boolean).join(' | '))) },
    { titel: null, schritt: 'Übersicht', knopf: 'Fertig', kopf: Z, felder: [], zeilen: ['Ziel | noch leer', 'Notiz | Baden · Eis essen', 'Kennwort | noch leer'] });
  E(2, 'die Übersicht ist so breit wie die Seite', await p.evaluate(() => { const l = document.querySelector('.ad-guidedform-list').getBoundingClientRect(), f = document.querySelector('.ad-guidedform-foot button').getBoundingClientRect(); return Math.abs(l.width - f.width) <= 1; }), true);
  await tippe('.ad-guidedform-list [data-page="2"]', 'Zeile ‚Kennwort‘ (APD-139/T-2)');
  E(2, 'Sprung zur dritten Seite', [(await stand()).titel, (await stand()).schritt], ['Kennwort', 'Schritt 3 von 3']);
  // APD-139/T-5: ein Fehler hält auf der Seite
  await tu('Ziffer eintippen', () => p.fill('#bkGfCode', 'abc1'));
  await tippe(WEITER, '‚Weiter‘ mit Fehler (APD-139/T-5)');
  E(5, 'mit Fehler bleibt die Seite, die Meldung ist zu sehen, der Cursor steht im Feld', [(await stand()).titel, await p.locator('#bkGfWarn').isVisible(), await p.evaluate(() => document.activeElement?.id)], ['Kennwort', true, 'bkGfCode'], 'R-5.3');
  await tu('Fehler beheben', () => p.fill('#bkGfCode', 'abc'));
  await tippe(WEITER, '‚Weiter‘ ohne Fehler (APD-139/T-5)');
  E(5, 'ohne Fehler geht es zur Übersicht', (await stand()).schritt, 'Übersicht', 'R-5.3');
  // APD-139/T-2: Fertig – wieder die Maske, alles wie vorher
  await tippe(WEITER, '‚Fertig‘ (APD-139/T-2)');
  E(2, 'nach ‚Fertig‘ steht die Maske wieder da', { ...await stand(), gleich: await p.evaluate(() => document.querySelector('#dlg .dlg-body').innerText) === maske, reste: await p.evaluate(() => document.querySelectorAll('#dlg [class*="ad-guidedform-"]:not(.ad-guidedform-toggle, .ad-guidedform-back)').length) },
    { titel: null, schritt: null, knopf: null, kopf: X, felder: ALLE, gleich: true, reste: 0 });
  E(2, 'complete einmal gemeldet', await p.evaluate(() => [...document.querySelectorAll('#bkProt li')].filter(l => l.textContent.startsWith('complete')).length), 1);
  // APD-139/T-4: Eingabetaste
  await tippe('.ad-guidedform-toggle', 'wieder geführt (APD-139/T-4)');
  E(4, 'Eingabetaste heißt ‚Weiter‘', await p.getAttribute('#bkGfName', 'enterkeyhint'), 'next', 'R-5.5');
  await p.focus('#bkGfName'); await tu('Eingabetaste im ersten Feld (APD-139/T-4)', () => p.keyboard.press('Enter'));
  E(4, 'im ersten einzeiligen Feld: zum nächsten Feld der Seite', [(await stand()).titel, await p.evaluate(() => document.activeElement?.id)], ['Ziel', 'bkGfPlace'], 'R-5.5');
  await tu('Eingabetaste im letzten Feld (APD-139/T-4)', () => p.keyboard.press('Enter'));
  E(4, 'im letzten: zur nächsten Seite, der Cursor geht mit', [(await stand()).titel, await p.evaluate(() => document.activeElement?.id)], ['Notiz', 'bkGfNote'], 'R-5.5');
  await tu('Eingabetaste im mehrzeiligen Feld (APD-139/T-4)', () => p.keyboard.press('Enter'));
  E(4, 'mehrzeilig: neue Zeile, dieselbe Seite', [(await stand()).titel, await p.inputValue('#bkGfNote')], ['Notiz', 'Baden\nEis essen\n'], 'R-5.5');
  // APD-139/T-6: Tastatur offen, auch mit großer Schrift: ‚Weiter‘ steht über ihr, das Feld mit dem Cursor ist zu sehen
  const vp = p.viewportSize();
  for (const ts of [null, 'ax1']) {
    await textGroesseSetzen(p, ts);
    await tu(`Tastatur auf, Text ${ts || 'normal'} (APD-139/T-6)`, () => p.evaluate(h => { Object.defineProperty(visualViewport, 'height', { get: () => h, configurable: true }); visualViewport.dispatchEvent(new Event('resize')); }, Math.round(vp.height * .5)));
    await p.waitForTimeout(400);
    const m = await p.evaluate(() => { const r = s => document.querySelector(s).getBoundingClientRect(), h = visualViewport.height, w = r('.ad-guidedform-foot button'), b = r('#dlg .dlg-body');
      return { weiter: w.top >= 0 && w.bottom <= h, platz: b.height >= 44, breite: document.querySelector('#dlg form').scrollWidth <= document.querySelector('#dlg form').clientWidth + 1 }; });
    E(6, `Tastatur offen, Text ${ts || 'normal'}: ‚Weiter‘ über der Tastatur, Platz für ein Feld`, m, { weiter: true, platz: true, breite: true }, 'R-4.5');
    await tu('Tastatur zu', () => p.evaluate(() => { delete visualViewport.height; visualViewport.dispatchEvent(new Event('resize')); }));
  }
  await textGroesseSetzen(p, null);
  await zu();
  // APD-139/T-3: eine Seite mit when fehlt
  await tippe('#bkGfThird', '‚Dritte Seite‘ aus (APD-139/T-3)');
  await auf(); await tippe('.ad-guidedform-toggle', 'geführt ohne dritte Seite (APD-139/T-3)');
  await tippe(WEITER, 'zur zweiten Seite (APD-139/T-3)');
  E(3, 'die Seite fehlt, die Zählung stimmt', (await stand()).schritt, 'Schritt 2 von 2');
  await tippe(WEITER, 'zur Übersicht (APD-139/T-3)');
  E(3, 'auch in der Übersicht fehlt sie', await p.locator('.ad-guidedform-list .irow').count(), 2);
  await zu();
}

// APD-149/S-98 (seit 5.19.0): die Hinweisleiste der AD-Bean notice (katalog/notice.js: #bkNotice, Fälle [data-n]). Farben und Maße wie der Hinweis ‚gesperrt‘ des
// Reiselogbuchs bis dahin (gemessen am 22.12.2026, arbeit/APD-149 Stufe 5 0064 Stand.md).
async function noticeAusprobieren(t, p, phone) {
  const E = (was, ist, soll, regel = 'R-3.10') => t.ist(`APD-149/S-98 notice: ${was}`, ist, soll, regel);
  const fall = (k, was) => t.schritt(p, `notice: ${was} (APD-149/S-98)`, async () => { await p.evaluate(k => document.querySelector(`[data-n="${k}"]`).scrollIntoView({ block: 'center' }), k);
    await p.click(`[data-n="${k}"]`); await p.evaluate(() => document.querySelector('#bkNotice')?.scrollIntoView({ block: 'center' })); await p.waitForTimeout(250); });
  const FARBEN = { light: 'rgb(255, 247, 234) rgb(243, 215, 166)', dark: 'rgb(43, 33, 18) rgb(94, 69, 25)' };
  const mass = () => p.evaluate(() => {
    const n = document.querySelector('#bkNotice'), k = n.querySelector('.ad-notice-content'); if (!k) return null;
    const r = e => e.getBoundingClientRect(), s = getComputedStyle(k), box = r(k), tx = n.querySelector('.ad-notice-text'), bt = n.querySelector('.ad-notice-buttons button'), ic = n.querySelector('.ad-notice-icon svg'), x = n.querySelector('.ad-notice-close');
    const teile = [tx, bt, ic, ...(x ? [x] : [])];
    return { farben: `${s.backgroundColor} ${s.borderTopColor}`, masse: [s.borderTopLeftRadius, s.paddingTop, s.paddingLeft, s.columnGap, `${r(ic).width}`].join(' '), links: getComputedStyle(tx).textAlign !== 'center',
      haftet: getComputedStyle(n).position, x: !!x, xName: x?.getAttribute('aria-label') || '', role: k.getAttribute('role'),
      ragt: teile.filter(e => r(e).left < box.left - 0.5 || r(e).right > box.right + 0.5 || r(e).top < box.top - 0.5 || r(e).bottom > box.bottom + 0.5 || (e !== ic && e.scrollWidth > e.clientWidth + 1)).map(e => e.className?.baseVal ?? e.className ?? '?'),
      unter: r(bt).top >= r(tx).bottom - 0.5, buendig: Math.abs(r(bt).left - r(tx).left) <= 1, mitte: x ? Math.abs((r(x).top + r(x).height / 2) - (r(bt).top + r(bt).height / 2)) <= 1 : true };
  });
  const groesse = px => p.evaluate(px => { document.getElementById('pruef-text98')?.remove(); if (!px) return; const s = document.createElement('style'); s.id = 'pruef-text98'; s.textContent = `html { font-size: ${px}px !important; }`; document.documentElement.prepend(s); }, px);
  const geraet = await p.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  try {
    for (const [k, mitX] of [['leiste', false], ['leisteX', true]]) for (const px of [17, 33, 53]) for (const schema of px === 17 ? ['light', 'dark'] : ['light']) {
      await p.emulateMedia({ colorScheme: schema }); await groesse(px === 17 ? 0 : px); await p.waitForTimeout(350);
      const wo = `Leiste ${mitX ? 'mit' : 'ohne'} x, Text ${px} ${schema === 'dark' ? 'dunkel' : 'hell'}`;
      await fall(k, wo);
      const m = await mass();
      if (!m) { t.fehler('R-3.10', `APD-149/S-98 notice: ${wo} – keine Leiste (.ad-notice-content)`); continue; }
      E(`${wo}: Farben`, m.farben, FARBEN[schema], 'R-3.9');
      E(`${wo}: Radius, Innenabstand oben und links, Abstand, Symbol`, m.masse, '16px 12px 14px 12px 26');
      E(`${wo}: Text links, haftet unter der Kopfzeile (ab AX1 rollt sie mit), role`, [m.links, m.haftet, m.role], [true, px < 28 ? 'sticky' : 'static', 'status']);
      E(`${wo}: x`, [m.x, m.xName], mitX ? [true, 'Hinweis ausblenden'] : [false, ''], 'R-1.8');
      E(`${wo}: nichts ragt hinaus`, m.ragt, [], 'R-6.3');
      if (phone) E(`${wo}: Schaltfläche unter dem Text, bündig`, [m.unter, m.buendig], [true, true]);
      if (px === 17) E(`${wo}: x auf der Mitte der Schaltfläche`, m.mitte, true);
    }
  } finally { await groesse(0); await p.emulateMedia({ colorScheme: geraet }); await p.waitForTimeout(350); }
  // action und close zählt die Prüfung an der Bean selbst (das Protokoll hält nur die letzten Zeilen)
  await fall('leisteX', 'Leiste mit x');
  await t.schritt(p, 'notice: ‚Entsperren‘ antippen (APD-149/S-98)', async () => { await p.click('#bkNotice .ad-notice-buttons button'); await p.waitForTimeout(200); });
  E('‚Entsperren‘ angetippt: action mit id', (await logLines(p))[0], /^action – bkUnlock/, 'R-1.13');
  await t.schritt(p, 'notice: x antippen (APD-149/S-98)', async () => { await p.click('#bkNotice .ad-notice-close'); await p.waitForTimeout(250); });
  E('x angetippt: close im Protokoll, Leiste weg', [(await logLines(p))[0]?.startsWith('close') || false, await p.locator('#bkNotice').count()], [true, 0], 'R-1.13');
  await fall('knopf', 'wieder der Kasten');
  E('zurück zum Kasten: mittig, ohne Leiste', await p.evaluate(() => { const n = document.querySelector('#bkNotice'); return [getComputedStyle(n).textAlign, n.classList.contains('bar'), getComputedStyle(n).position, !!n.querySelector('.ad-notice-content')]; }),
    ['center', false, 'static', false]);
}

// APD-136/Y-34 bis Y-36 (seit 5.20.0, APD-136 Paket 3): ‚Ausprobieren‘ der AD-Bean scrollview (katalog/scrollview.js); sie rollt die Katalogseite selbst.
// Y-34 in allen vier Ansichten mit 5 und 60 Zeilen, Y-35 (die drei Schalter) iPad quer und iPhone hoch, Y-36 (Textgröße) iPad quer.
const svZeilen = async (p, n) => { if (await p.locator('#bkSvList [data-keep]').count() !== n) { await p.evaluate(() => { AD.scrollview.to(0); document.querySelector('#bkSvRows').click(); }); await p.waitForTimeout(200); } };
const svOben = p => p.evaluate(() => { const k = document.querySelector('.ad-navigationbar').getBoundingClientRect().bottom; return [...document.querySelectorAll('#bkSvList [data-keep]')].find(e => e.getBoundingClientRect().bottom > k + 1)?.dataset.keep || null; });
async function scrollviewRollen(t, p) {
  for (const n of [5, 60]) {
    await svZeilen(p, n);
    const E = (was, ist, soll) => t.ist(`APD-136/Y-34 scrollview, ${n} Zeilen: ${was}`, ist, soll, 'R-2.1');
    const r = await p.evaluate(async () => {
      const s = AD.scrollview, e = s.element, bild = () => new Promise(f => requestAnimationFrame(() => requestAnimationFrame(f))), out = [];
      const max = () => e.scrollHeight - e.clientHeight, ab = (a, b) => Math.abs(a - b) <= 1;
      const pruefe = (was, soll) => { out.push([was, ab(e.scrollTop, soll) && ab(s.y, e.scrollTop) && ab(s.max, max()) && ab(s.remaining, max() - e.scrollTop) ? 'ok' : `y ${s.y} (${e.scrollTop}), max ${s.max} (${max()}), remaining ${s.remaining}, soll ${soll}`]); };
      s.to(0); await bild(); pruefe('to(0)', 0);
      s.to(60); await bild(); pruefe('to(60)', 60);
      s.by(40); await bild(); pruefe('by(40)', 100);
      s.by(-30); await bild(); pruefe('by(-30)', 70);
      s.to(1e6); await bild(); pruefe('to(1e6) endet am Ende', max());
      s.to(0); s.end(); await bild(); pruefe('end()', max() - (parseFloat(e.style.getPropertyValue('--platz')) || 0));
      const zeile = document.querySelector('#bkSvList [data-keep="bkSv4"]'), kante = document.querySelector('.ad-navigationbar').getBoundingClientRect().bottom;
      s.open(zeile); await bild();
      const ziel = zeile.getBoundingClientRect().top;
      out.push(['open(Zeile 4) steht direkt unter dem Kopf', ab(ziel, kante) || (ziel > kante && s.remaining <= 1) ? 'ok' : `${ziel} statt ${kante}`]);
      s.open(null); await bild(); pruefe('open(null)', 0);
      return out;
    });
    for (const [was, ist] of r) E(`${was}, y, max und remaining`, ist, 'ok');
  }
  // Ereignis scroll: höchstens einmal je Bild, mit der Lage; danach abgemeldet
  const ev = await p.evaluate(async () => {
    const s = AD.scrollview, bild = () => new Promise(f => requestAnimationFrame(() => requestAnimationFrame(f))), l = [], bilder = [];
    let nr = 0, an = true; const z = () => { nr++; if (an) requestAnimationFrame(z); }; requestAnimationFrame(z);
    s.to(0); await bild(); await bild();
    const off = s.on('scroll', e => { l.push(e.y); bilder.push(nr); });
    for (let i = 1; i <= 5; i++) { s.to(i * 30); s.to(i * 30 + 5); await bild(); }
    await bild(); off(); const n = l.length; s.to(0); await bild(); await bild(); an = false;
    return { gemeldet: n > 0, letzte: l[n - 1], doppelt: bilder.length - new Set(bilder).size, danach: l.length - n }; });
  t.ist('APD-136/Y-34 scrollview: scroll höchstens einmal je Bild, mit der Lage, nach dem Abmelden nichts', ev, { gemeldet: true, letzte: 155, doppelt: 0, danach: 0 }, 'R-1.13');
  // stop während weichem Rollen
  const halt = await p.evaluate(async () => {
    const s = AD.scrollview, warte = ms => new Promise(f => setTimeout(f, ms)); s.to(0); await warte(100); s.to(s.max, true);
    for (let i = 0; i < 100 && s.y < 20; i++) await new Promise(f => requestAnimationFrame(f));
    s.stop(); const y = s.y; await warte(400); return { gerollt: y >= 20, vorDemEnde: y < s.max - 20, steht: Math.abs(s.y - y) <= 1 }; });
  t.ist('APD-136/Y-34 scrollview: stop() hält ein weiches Rollen an', halt, { gerollt: true, vorDemEnde: true, steht: true }, 'R-2.1');
  await p.evaluate(() => AD.scrollview.to(0));
}
async function scrollviewSchalter(t, p) {
  const E = (was, ist, soll, regel) => t.ist(`APD-136/Y-35 scrollview: ${was}`, ist, soll, regel);
  await svZeilen(p, 60);
  // rollen in die Mitte und sehen, was da ist; mit dem Titel antippen als zweitem Schritt
  const teile = async () => { await p.evaluate(() => AD.scrollview.to(0)); await p.waitForTimeout(150); await p.evaluate(() => AD.scrollview.to(AD.scrollview.max / 2)); await p.waitForTimeout(250);
    return p.evaluate(() => { const da = e => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility === 'visible', g = document.querySelector('.ad-scrollview-fastscroll');
      return { kapsel: da(document.querySelector('#toTop')) && da(document.querySelector('#toEnd')), griff: !!g && !g.hidden && !g.classList.contains('idle') && da(g.querySelector('.ad-scrollview-handle')) }; }); };
  const titel = async () => { await p.evaluate(() => AD.scrollview.to(400)); await p.waitForTimeout(150); await p.click('#bar .ad-navigationbar-title'); await p.waitForTimeout(900); return p.evaluate(() => Math.round(AD.scrollview.y)); };
  const setze = async (k, an) => { await p.evaluate(([k, an]) => { const id = { scrollsToTop: 'bkSvTop', scrollButtons: 'bkSvButtons', fastScroll: 'bkSvFast' }[k]; if (AD.scrollview[k] !== an) document.getElementById(id).click(); }, [k, an]); };
  E('alles ein – Kapsel und Griff', await teile(), { kapsel: true, griff: true }, 'R-3.2');
  E('scrollsToTop ein – Titel antippen rollt nach oben', await titel(), 0, 'R-2.7');
  await setze('scrollButtons', false);
  E('scrollButtons aus – nur die Kapsel fehlt', await teile(), { kapsel: false, griff: true }, 'R-3.2');
  await setze('scrollButtons', true); await setze('fastScroll', false);
  E('fastScroll aus – nur der Griff fehlt', await teile(), { kapsel: true, griff: false }, 'R-3.2');
  await setze('fastScroll', true); await setze('scrollsToTop', false);
  E('scrollsToTop aus – Titel antippen rollt nicht', await titel(), 400, 'R-2.7');
  await setze('scrollsToTop', true);
  E('alles wieder ein – Kapsel und Griff', await teile(), { kapsel: true, griff: true }, 'R-3.2');
  E('alles wieder ein – Titel antippen rollt nach oben', await titel(), 0, 'R-2.7');
}
async function scrollviewText(t, p) {
  const E = (was, ist, soll, regel = 'R-1.10') => t.ist(`APD-136/Y-36 scrollview: ${was}`, ist, soll, regel);
  await svZeilen(p, 60);
  await p.evaluate(() => { window.__sv = []; window.__svOff = AD.scrollview.on('contentSizeCategoryChange', e => window.__sv.push(e.contentSizeCategory)); AD.scrollview.open(document.querySelector('[data-keep="bkSv20"]')); });
  await p.waitForTimeout(300);
  const stand = async () => [await p.evaluate(() => window.__sv.splice(0)), await p.evaluate(() => AD.scrollview.contentSizeCategory), await svOben(p)];
  try {
    E('Text 17', await stand(), [[], 'normal', 'bkSv20']);
    await textGroesse(p, 33); await p.waitForTimeout(600);
    E('Text 33: contentSizeCategoryChange einmal, oberste Zeile bleibt', await stand(), [['ax'], 'ax', 'bkSv20'], 'R-8.1');
    await textGroesse(p, 40); await p.waitForTimeout(600);
    E('Text 40: dieselbe Stufe, kein Ereignis', (await stand()).slice(0, 2), [[], 'ax']);
    await textGroesse(p, 0); await p.waitForTimeout(600);
    E('zurück auf Text 17: einmal, oberste Zeile bleibt', await stand(), [['normal'], 'normal', 'bkSv20'], 'R-8.1');
    await textGroesse(p, 23); await p.waitForTimeout(600);
    E('Text 23: xxl', (await stand()).slice(0, 2), [['xxl'], 'xxl']);
  } finally { await textGroesse(p, 0); await p.evaluate(() => { window.__svOff(); AD.scrollview.to(0); }); }
}

// APD-136/Y-41 (seit 5.20.0): ‚Ausprobieren‘ der AD-Bean pathmonitor (katalog/pathmonitor.js: #bkPmAus, #bkPmAn, #bkPmStatus, #bkPmZeile)
async function pathmonitorAusprobieren(t, p) {
  const E = (was, ist, soll, regel = 'R-1.5') => t.ist(`APD-136/Y-41 pathmonitor: ${was}`, ist, soll, regel);
  const LINE = 'Offline – alles bleibt auf diesem Gerät', OFF = 'Du bist offline Die App arbeitet weiter; alles bleibt auf diesem Gerät.', ON = 'Wieder online';
  await p.evaluate(() => { window.__pm = []; window.__pmOff = AD.pathmonitor.on('change', e => window.__pm.push(e.status)); });
  const state = () => p.evaluate(() => { const l = document.querySelector('#bkPmZeile .ad-pathmonitor-line'), t = [...document.querySelectorAll('.ad-pathmonitor-toast')];
    return { status: AD.pathmonitor.status, shown: document.querySelector('#bkPmStatus').textContent, changes: window.__pm.join(), line: l.getClientRects().length ? l.innerText.trim() : null,
      toast: t.map(x => x.innerText.replace(/\s+/g, ' ').trim()) }; });
  const tippe = (sel, was) => t.schritt(p, `pathmonitor: ${was} (APD-136/Y-41)`, async () => { await p.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'center' }), sel); await p.click(sel); await p.waitForTimeout(150); });
  const weg = async () => { await p.click('.ad-pathmonitor-toast'); await p.waitForTimeout(100); };
  E('online', await state(), { status: 'satisfied', shown: 'satisfied', changes: '', line: null, toast: [] });
  await tippe('#bkPmAus', 'Netz aus');
  E('offline – status, change, Zeile und Meldung', await state(), { status: 'unsatisfied', shown: 'unsatisfied', changes: 'unsatisfied', line: LINE, toast: [OFF] });
  E('offline – Ansage', await ansage(p, 200), /^Du bist offline\./, 'R-1.8');
  await weg();
  await tippe('#bkPmAus', 'noch einmal Netz aus');
  E('zweimal offline – kein change, keine neue Meldung', await state(), { status: 'unsatisfied', shown: 'unsatisfied', changes: 'unsatisfied', line: LINE, toast: [] });
  await tippe('#bkPmAn', 'Netz an');
  E('wieder online', await state(), { status: 'satisfied', shown: 'satisfied', changes: 'unsatisfied,satisfied', line: null, toast: [ON] });
  await weg();
  await tippe('#bkPmAn', 'noch einmal Netz an');
  E('zweimal online – kein change, keine neue Meldung', await state(), { status: 'satisfied', shown: 'satisfied', changes: 'unsatisfied,satisfied', line: null, toast: [] });
  await p.evaluate(() => { window.__pmOff(); });
  await tippe('#bkPmAus', 'Netz aus nach dem Abmelden'); await tippe('#bkPmAn', 'Netz an nach dem Abmelden');
  E('on(…) gibt die Abmelde-Funktion zurück', await p.evaluate(() => window.__pm.length), 2, 'R-1.13');
  await weg();
}

// APD-136/Y-42 (seit 5.20.0): ‚Ausprobieren‘ der AD-Bean expansiontooltip (katalog/expansiontooltip.js: #bkExLang, #bkExKurz)
async function expansiontooltipAusprobieren(t, p) {
  const E = (was, ist, soll) => t.ist(`APD-136/Y-42 expansiontooltip: ${was}`, ist, soll, 'R-2.5');
  const current = () => p.evaluate(() => AD.expansiontooltip.current?.textContent.trim() ?? null);
  const auf = id => t.schritt(p, `expansiontooltip: Fenster ${id} öffnen (APD-136/Y-42)`, async () => { await p.click(id); await warteBis(p, `!!document.querySelector('#dlg[open]')`, { max: 4000 }); await p.waitForTimeout(700); });
  const zu = async () => { await p.click('#dlgX'); await warteBis(p, `!document.querySelector('#dlg[open]') && ${NAV_FERTIG}`, { max: 4000 }); await p.waitForTimeout(200); };
  await auf('#bkExLang');
  const titel = await p.evaluate(() => document.querySelector('#dlg .dlg-head h3').textContent.trim());
  E('current vor dem Drücken', await current(), null);
  const r = await checkTitelBlase(p, { sel: '#dlg .dlg-head h3', where: 'APD-136/Y-42 expansiontooltip' });
  t.liste(r.errors); E('der lange Titel ist gekürzt', r.gekuerzt, true);
  await titelLang(p, '#dlg .dlg-head h3');
  E('current nach langem Drücken, auch im Protokoll', [await current(), (await logLines(p))[0]?.includes(titel) ?? false], [titel, true]);
  await p.mouse.click(await p.evaluate(() => innerWidth / 2), await p.evaluate(() => { const b = document.querySelector('#dlg .dlg-body').getBoundingClientRect(); return b.bottom - 8; })); await p.waitForTimeout(250);
  E('nach dem nächsten Tippen: current null, das Fenster bleibt', [await current(), await p.evaluate(() => AD.dlg.open)], [null, true]);
  await zu(); await auf('#bkExKurz');
  await titelLang(p, '#dlg .dlg-head h3');
  E('ganz sichtbarer Titel: langes Drücken zeigt nichts', await current(), null);
  await zu();
}

// Textgröße der Seite setzen (px, 0 = zurück) – wie noticeAusprobieren, seit 5.20.0 für APD-136/Y-43
const textGroesse = async (p, px) => { await p.evaluate(px => { document.getElementById('pruef-text43')?.remove(); if (!px) return;
  const s = document.createElement('style'); s.id = 'pruef-text43'; s.textContent = `html { font-size: ${px}px !important; }`; document.documentElement.prepend(s); }, px); await p.waitForTimeout(400); };
// APD-136/Y-43 (seit 5.20.0): ‚Ausprobieren‘ der AD-Bean largecontentviewer (katalog/largecontentviewer.js: #bkLcFenster)
async function largecontentviewerAusprobieren(t, p) {
  const E = (was, ist, soll) => t.ist(`APD-136/Y-43 largecontentviewer: ${was}`, ist, soll, 'R-2.6');
  const auf = was => t.schritt(p, `largecontentviewer: Fenster öffnen, ${was} (APD-136/Y-43)`, async () => { await p.click('#bkLcFenster'); await warteBis(p, `!!document.querySelector('#dlg[open]')`, { max: 4000 }); await p.waitForTimeout(700); });
  const zu = async () => { if (await p.evaluate(() => AD.dlg.open)) await p.click('#dlgX'); await warteBis(p, `!document.querySelector('#dlg[open]') && ${NAV_FERTIG}`, { max: 4000 }); await p.waitForTimeout(200); };
  await auf('Text 17');
  let r = await finger(p, '#dlgX', [['warte', 700], ['merke', 'lang'], ['ohneKlick']]);
  E('Text 17: langes Drücken zeigt nichts, current null', [r.gemerkt.lang.gross, r.gemerkt.lang.current], [null, null]);
  await zu();
  try {
    await textGroesse(p, 28); await auf('Text 28');
    r = await finger(p, '#dlgX', [['merke', 'gleich'], ['warte', 700], ['merke', 'a'], ['zuEl', '#dlgOk'], ['warte', 50], ['merke', 'b'], ['taste', 'Escape'], ['merke', 'esc']]);
    const g = r.gemerkt;
    E('Text 28: current gleich beim Aufsetzen, nach 0,7 s, nach dem Gleiten', [g.gleich.current, g.a.current, g.b.current], [null, 'dlgX', 'dlgOk']);
    E('Text 28: die Anzeige nennt die Schaltflächen', [g.a.gross?.text, g.b.gross?.text], ['Abbrechen', 'Fertig']);
    E('Esc: Anzeige zu, current null', [g.esc.gross, g.esc.current], [null, null]);
    E('Esc löst nichts aus, auch nicht das Loslassen danach – das Fenster bleibt offen', [r.klicks, await p.evaluate(() => AD.dlg.open)], [[], true]);
    await zu();
  } finally { await textGroesse(p, 0); }
}

// APD-149/S-98 im schmalen Inhalt (seit 5.19.0, APD-156, R-6.6): neben der Seitenleiste am iPad ist die Leiste schmaler als 668 px (Inhalt unter 700 px) – sie misst
// sich selbst und bricht um wie am iPhone: Schaltfläche unter dem Text, bündig mit ihm, Symbol und Text oben. Ab 668 px steht die Schaltfläche daneben.
async function noticeSchmal(t, p) {
  const lage = w => p.evaluate(async w => {
    const n = document.querySelector('#bkNotice'); n.style.width = `${w}px`; await new Promise(f => requestAnimationFrame(() => requestAnimationFrame(f)));
    const r = q => n.querySelector(q).getBoundingClientRect(), tx = r('.ad-notice-text'), bt = r('.ad-notice-buttons button'), x = r('.ad-notice-close'), k = r('.ad-notice-content');
    return { unter: bt.top >= tx.bottom - 0.5, buendig: Math.abs(bt.left - tx.left) <= 1, symbolOben: Math.abs(r('.ad-notice-icon').top - tx.top) <= 1, xDaneben: x.top < bt.bottom && x.right <= k.right }; }, w);
  await t.schritt(p, 'notice: Leiste mit x, schmaler Inhalt (APD-149/S-98)', async () => { await p.click('[data-n="leisteX"]'); await p.waitForTimeout(250); });
  try {
    for (const w of [369, 435, 625, 667]) t.ist(`APD-149/S-98 notice: Leiste ${w} px breit – Schaltfläche unter dem Text, bündig, Symbol oben`, await lage(w), { unter: true, buendig: true, symbolOben: true, xDaneben: true }, 'R-6.6');
    for (const w of [668, 795]) t.ist(`APD-149/S-98 notice: Leiste ${w} px breit – Schaltfläche neben dem Text`, (await lage(w)).unter, false, 'R-6.6');
  } finally { await p.evaluate(() => { document.querySelector('#bkNotice').style.width = ''; }); }
}

const QUICKLOOK = {   // Lage der Seite: Fenster, Meldung, Quelle, Titel, Druckbereich, Protokoll
  state: p => p.evaluate(() => { const d = document.querySelector('#dlg[open]'), m = document.querySelector('#msg[open]'), a = document.getElementById('printout');
    return { preview: !!d?.querySelector('.ad-quicklook'), msg: m ? { title: m.querySelector('h3')?.textContent || '', text: m.querySelector('.ad-alert-message')?.innerText.trim() || '', reminder: !!m.querySelector('#reminder') } : null,
      held: AD.sourcehighlight.heldItems.map(e => (e.closest('#dlg') ? '#dlg ' : '') + (e.dataset.command || e.id)), title: document.title, printout: a ? a.innerHTML.length : 0,
      complete: window.__ql?.complete || 0, last: document.querySelector('#bkProt li')?.textContent.replace(/\s+/g, ' ').trim() || '',
      shares: window.__ql?.shares || 0, prints: window.__ql?.prints.length || 0, print: window.__ql?.prints.at(-1) || null }; }),
  // Teilen: ok (gesichert), abort, error, none (kein Teilen-Menü), wait (bleibt offen, bis __ql.done()); print(): opens (beforeprint und afterprint wie Safari) oder ignored
  mock: (p, { share = 'ok', print = 'opens' } = {}) => p.evaluate(({ share, print }) => {
    // das Protokoll des Katalogs (ereignisse) hält nur die letzten 6 Zeilen – complete wird darum beim Eintragen gezählt
    if (!window.__ql) { window.__ql = { shares: 0, prints: [], names: [], complete: 0 }; const add = ereignisse.unshift;
      ereignisse.unshift = function (...x) { if (x[0][1].startsWith('complete')) window.__ql.complete++; return add.apply(this, x); }; }
    const q = window.__ql;
    const set = (k, value) => Object.defineProperty(navigator, k, { value, configurable: true });
    set('canShare', share === 'none' ? undefined : () => true);
    set('share', d => { q.shares++; q.names.push(d.files[0].name);
      if (share === 'wait') return new Promise(r => { q.done = r; });
      return new Promise((r, x) => setTimeout(() => share === 'abort' ? x(new DOMException('', 'AbortError')) : share === 'error' ? x(new Error('kaputt')) : r(), 150)); });
    window.print = () => { if (print === 'opens') dispatchEvent(new Event('beforeprint'));
      const a = document.getElementById('printout'); q.prints.push({ title: document.title, content: a?.textContent.trim().length || 0, pages: a?.querySelectorAll('style').length ? [...a.querySelectorAll('style')].filter(s => s.textContent.includes('@page')).length : 0 });
      if (print === 'opens') dispatchEvent(new Event('afterprint')); };
  }, { share, print }),
};
async function quicklookAusprobieren(t, p, ansicht) {
  const { state, mock } = QUICKLOOK, HOCH = '#bkQuHoch', QUER = '#bkQuQuer', name = 'Vorführung hoch 2026.12.22 V001';
  const E = (nr, was, ist, soll, regel = 'R-6.4') => t.ist(`APD-149/S-${nr} quicklook: ${was}`, ist, soll, regel);
  const btn = (box, cmd) => `${box} [data-command="${cmd}"]`;
  const center = sel => p.evaluate(s => document.querySelector(s)?.scrollIntoView({ block: 'center' }), sel);
  const tap = (sel, was, frage) => t.schritt(p, `quicklook: ${was}`, async () => { await center(sel); await p.click(sel); if (frage) await warteBis(p, frage, { max: 4000 }); await p.waitForTimeout(350); });
  const MSG = `!!document.querySelector('#msg[open]')`;
  const closeMsg = async () => { await p.click('#msg [data-x]'); await warteBis(p, `!document.querySelector('#msg[open]')`, { max: 3000 }); await p.waitForTimeout(200); };
  const closePreview = async () => { await p.click('#dlgX'); await warteBis(p, `!document.querySelector('#dlg[open]') && ${NAV_FERTIG}`, { max: 3000 }); await p.waitForTimeout(200); };
  // APD-149/S-36: ganz nach rechts gewischt endet die Tabelle vor der Aussparung (59 px, iPhone quer rechts) – auch im breiten Exemplar
  if (ansicht.startsWith('iPhone')) for (const [box, prefix] of [[HOCH, 'output'], [QUER, 'wide']]) {
    await p.evaluate(() => document.documentElement.style.setProperty('--safe-right', '59px'));
    try {
      await tap(btn(box, `${prefix}.preview`), `Vorschau ${prefix} mit Aussparung (APD-149/S-36)`, `!!document.querySelector('#dlg[open] .ad-quicklook')`);
      const r = await p.evaluate(() => { const b = document.querySelector('#dlg .ad-quicklook'); b.scrollLeft = 1e6;
        return { swipes: b.scrollLeft > 0, gap: Math.round(document.querySelector('#dlg').getBoundingClientRect().right - b.querySelector('table').getBoundingClientRect().right) }; });
      E(36, `${prefix}: ganz rechts bleibt der Inhalt vor der Aussparung`, [r.swipes, r.gap >= 59], [true, true], 'R-1.7');
      await closePreview();
    } finally { await p.evaluate(() => document.documentElement.style.removeProperty('--safe-right')); }
  }
  if (ansicht === 'iPhone quer') return;
  const title0 = (await state(p)).title;
  // APD-149/S-35: immer hell, auch wenn die Seite dunkel ist; Titel, Dateiname, Kapsel, Breite
  await mock(p);
  const scheme = await p.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  for (const colorScheme of ['light', 'dark']) {
    await p.emulateMedia({ colorScheme }); await p.waitForTimeout(200);
    for (const [box, prefix, width] of [[HOCH, 'output', 760], [QUER, 'wide', 960]]) {
      await tap(btn(box, `${prefix}.preview`), `Vorschau ${prefix} ${colorScheme} (APD-149/S-35)`, `!!document.querySelector('#dlg[open] .ad-quicklook')`);
      const r = await p.evaluate(() => { const d = document.querySelector('#dlg'), b = d.querySelector('.ad-quicklook'), g = [...d.querySelectorAll('.dlg-head .grp button')], a = b.querySelector('a');
        const lum = c => { const [r, g, bl] = c.match(/[\d.]+/g).map(Number); return (0.2126 * r + 0.7152 * g + 0.0722 * bl) / 255; }, s = getComputedStyle(b);
        return { light: lum(s.backgroundColor) > .9 && lum(s.color) < .3, head: d.querySelector('.dlg-head')?.innerText.replace(/\s+/g, ' ').trim(), capsule: g.map(x => x.textContent.trim() || x.getAttribute('aria-label')).join(' · '),
          full: b.getBoundingClientRect().width >= d.clientWidth - 2, width: b.querySelector('.rt').getBoundingClientRect().width, swipes: b.scrollWidth > b.clientWidth + 1, room: b.clientWidth, overflow: s.overflowX, link: `${a.target} ${a.rel}` }; });
      E(35, `${prefix} ${colorScheme}: immer hell, Kapsel, volle Breite, Link in einem neuen Fenster`, [r.light, r.capsule, r.full, r.link], [true, 'PDF · Teilen', true, '_blank noopener']);
      E(35, `${prefix} ${colorScheme}: Kopf mit ‚Vorschau‘ und Dateiname`, [r.head.includes('Vorschau'), r.head.includes(prefix === 'output' ? name : name.replace('hoch', 'quer'))], [true, true]);
      E(35, `${prefix} ${colorScheme}: mindestens ${width} px breit, sonst seitlich wischbar`, [r.width >= width - 1, r.swipes === r.room < width || r.swipes, r.overflow], [true, true, 'auto']);
      await closePreview();
    }
  }
  await p.emulateMedia({ colorScheme: scheme }); await p.waitForTimeout(200);
  // APD-149/S-37: Teilen auf jedem Weg – Quelle getönt, bis die Meldung zu ist; complete
  for (const [share, text, ok] of [['ok', 'Teilen-Menü abgeschlossen für', true], ['abort', 'Teilen-Menü abgebrochen – nicht gespeichert:', false], ['error', 'Konnte nicht übergeben werden:', false], ['none', 'Wird geladen:', true]]) {
    await mock(p, { share });
    const vor = await state(p);
    await tap(btn(HOCH, 'output.share'), `Teilen ${share} (APD-149/S-37)`, MSG);
    const s = await state(p);
    E(37, `${share}: Meldung mit Titel, Text und Dateiname`, [s.msg?.title, s.msg?.text.includes(text), s.msg?.text.includes(`${name}.html`)], ['Ausgabe hoch', true, true], 'R-10.8');
    E(37, `${share}: Teilen getönt, solange die Meldung offen ist`, s.held, ['output.share'], 'R-3.3');
    E(37, `${share}: complete genau einmal, completed ${ok}`, [s.complete - vor.complete, new RegExp(`^complete – share · Ausgabe hoch · completed ${ok}`).test(s.last)], [1, true], 'R-1.13');
    await closeMsg();
    E(37, `${share}: danach nichts mehr getönt`, (await state(p)).held, [], 'R-3.3');
  }
  // APD-149/S-37 aus der Vorschau: sie bleibt offen, getönt ist ihre eigene Schaltfläche
  await mock(p);
  await tap(btn(HOCH, 'output.preview'), 'Vorschau (APD-149/S-37)', `!!document.querySelector('#dlg[open] .ad-quicklook')`);
  await t.schritt(p, 'quicklook: in der Vorschau teilen (APD-149/S-37)', async () => { await p.click('#dlg [data-command="output.share"]'); await warteBis(p, MSG, { max: 4000 }); await p.waitForTimeout(350); });
  { const s = await state(p); E(37, 'aus der Vorschau: sie bleibt offen, Teilen darin getönt', [s.preview, s.held.includes('#dlg output.share')], [true, true], 'R-3.3'); }
  await closeMsg(); await closePreview();
  // APD-149/S-38: zweites Teilen, während eins läuft
  await mock(p, { share: 'wait' });
  { const vor = await state(p);
    await tap(btn(HOCH, 'output.share'), 'Teilen bleibt offen (APD-149/S-38)');
    await p.evaluate(s => document.querySelector(s).click(), btn(HOCH, 'output.share')); await p.evaluate(s => document.querySelector(s).click(), btn(QUER, 'wide.share')); await p.waitForTimeout(250);
    let s = await state(p);
    E(38, 'zweites Teilen während eins läuft: kein zweites Teilen-Menü, keine Meldung', [s.shares - vor.shares, s.msg, s.held], [1, null, ['output.share']], 'R-3.3');
    await p.evaluate(() => window.__ql.done()); await warteBis(p, MSG, { max: 4000 }); await p.waitForTimeout(350);
    s = await state(p);
    E(38, 'danach genau ein complete und eine Meldung', [s.complete - vor.complete, s.msg?.title], [1, 'Ausgabe hoch'], 'R-1.13');
    await closeMsg(); E(38, 'keine zweite Meldung', (await state(p)).msg, null); }
  // APD-149/S-39: PDF
  await mock(p);
  { const vor = await state(p);
    await tap(btn(HOCH, 'output.pdf'), 'PDF (APD-149/S-39)', `(window.__ql?.prints.length || 0) > ${vor.prints}`);
    const s = await state(p);
    E(39, 'beim Drucken: Dateiname als Seitentitel, Druckbereich gefüllt, eine Seitenlage', [s.print?.title, s.print?.content > 50, s.print?.pages], [name, true, 1]);
    E(39, 'Meldung ‚Drucken-Menü geöffnet‘, Quelle PDF, complete genau einmal', [s.msg?.text.includes('Drucken-Menü geöffnet für'), s.msg?.text.includes(`${name}.pdf`), s.held, s.complete - vor.complete, /complete – print · Ausgabe hoch · completed true/.test(s.last)],
      [true, true, ['output.pdf'], 1, true], 'R-10.8');
    await closeMsg(); const nach = await state(p);
    E(39, 'danach Titel, Druckbereich und Tönung wie vorher', [nach.title, nach.printout, nach.held], [title0, 0, []]); }
  // APD-149/S-40: iOS übergeht print() (RLB-124)
  await mock(p, { print: 'ignored' });
  { const vor = await state(p);
    await tap(btn(HOCH, 'output.pdf'), 'PDF, print() übergangen (APD-149/S-40)', `(window.__ql?.prints.length || 0) > ${vor.prints}`);
    E(40, 'print() übergangen: kein complete', (await state(p)).complete - vor.complete, 0, 'R-1.13');
    await closeMsg(); const nach = await state(p);
    E(40, 'print() übergangen: nach der Meldung – Titel und Druckbereich wie vorher', [nach.title, nach.printout], [title0, 0]);
    // ein späteres Drucken der Seite (⌘P) meldet nichts mehr nach
    await p.evaluate(() => { dispatchEvent(new Event('beforeprint')); dispatchEvent(new Event('afterprint')); });
    E(40, 'print() übergangen: späteres Drucken der Seite meldet kein complete', (await state(p)).complete - vor.complete, 0, 'R-1.13'); }
  // APD-149/S-41: Seitenmaß je Exemplar (Chromium druckt ein PDF und liest /MediaBox); zwei Exemplare nacheinander und zugleich
  await mock(p);
  const pageSizes = async () => { if (p.context().browser()?.browserType().name() !== 'chromium') return null;
    const pdf = (await p.pdf({ preferCSSPageSize: true })).toString('latin1');
    return [...new Set([...pdf.matchAll(/\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)/g)].map(m => `${Math.round(m[1])}×${Math.round(m[2])}`))].join(', '); };
  for (const [box, prefix, size, css] of [[HOCH, 'output', '595×842', '210mm 297mm'], [QUER, 'wide', '842×595', '297mm 210mm'], [HOCH, 'output', '595×842', '210mm 297mm']]) {
    await tap(btn(box, `${prefix}.pdf`), `PDF ${prefix} (APD-149/S-41)`, MSG);
    E(41, `${prefix}: @page`, await p.evaluate(() => [...document.querySelectorAll('#printout style')].map(s => s.textContent.match(/@page\s*\{\s*size: ([^;]+)/)?.[1]).filter(Boolean)), [css]);
    const pt = await pageSizes(); if (pt !== null) E(41, `${prefix}: Seitenmaß im PDF (pt)`, pt, size);
    await closeMsg();
  }
  await t.schritt(p, 'quicklook: zwei Exemplare zugleich (APD-149/S-41)', async () => { await p.evaluate(([a, b]) => { document.querySelector(a).click(); document.querySelector(b).click(); }, [btn(HOCH, 'output.pdf'), btn(QUER, 'wide.pdf')]);
    await warteBis(p, MSG, { max: 4000 }); await p.waitForTimeout(400); });
  { const s = await state(p); E(41, 'zugleich: es druckt nur das zweite Exemplar', [s.title === title0 || s.title === name.replace('hoch', 'quer'), await p.evaluate(() => document.querySelector('#printout h1')?.textContent)], [true, 'Querformat']); }
  await closeMsg(); for (let i = 0; i < 2 && await p.locator('#msg[open]').count(); i++) await closeMsg();
  { const s = await state(p); E(41, 'zugleich: danach Titel und Druckbereich wie vorher', [s.title, s.printout], [title0, 0]); }
  // APD-149/S-42: Erinnerung nur mit backup, nie nach Abbruch oder Fehler, nicht mehr nach einem Backup heute
  const reminder = async (box, prefix, share, cmd = 'share') => { await mock(p, { share }); await tap(btn(box, `${prefix}.${cmd}`), `${cmd} ${share} (APD-149/S-42)`, MSG); const r = (await state(p)).msg?.reminder; return r; };
  for (const [box, prefix, share, cmd, soll] of [[HOCH, 'output', 'ok', 'share', false], [QUER, 'wide', 'abort', 'share', false], [QUER, 'wide', 'error', 'share', false], [QUER, 'wide', 'ok', 'pdf', true], [QUER, 'wide', 'ok', 'share', true]]) {
    E(42, `Erinnerung ans Backup (${prefix}, ${cmd}, ${share})`, await reminder(box, prefix, share, cmd), soll, 'R-9.1');
    if (soll && cmd === 'share') await t.schritt(p, 'quicklook: ‚Backup erstellen‘ in der Meldung (APD-149/S-42)', async () => { await p.click('#msg #reminder button'); await p.waitForTimeout(600); });
    await closeMsg();
  }
  E(42, 'heute schon ein Backup: keine Erinnerung', await reminder(QUER, 'wide', 'ok'), false, 'R-9.1'); await closeMsg();
  // APD-149/S-43: langer Name, leerer Inhalt (nur Überschrift und ‚Keine Einträge‘) und sehr langer Inhalt – eigene Exemplare
  await mock(p);
  await p.evaluate(() => { window.__qlItem = null; const c = AD.createCommands(); window.__qlBean = AD.createQuicklook({ item: () => window.__qlItem, commands: c, prefix: 'probe' });
    window.__qlRows = n => `<div class="rt"><table class="grid"><thead><tr><th>Ort</th><th>Notiz</th></tr></thead><tbody>${Array.from({ length: n }, (_, i) => `<tr><td>Ort ${i + 1}</td><td>Donaudampfschifffahrtsgesellschaftskapitän ${'und weiter '.repeat(12)}</td></tr>`).join('')}</tbody></table></div>`; });
  const lang = 'Reiselogbuch ' + 'Australien und Neuseeland mit Zwischenstopp in Singapur '.repeat(4).trim();
  for (const [was, nm, rows] of [['langer Name', lang, 3], ['leerer Inhalt', 'Leer', -1], ['sehr langer Inhalt', 'Lang', 200]]) {
    await t.schritt(p, `quicklook: ${was}, Vorschau (APD-149/S-43)`, async () => { await p.evaluate(({ nm, rows }) => { window.__qlItem = { title: 'Ausgabe', name: nm, html: rows < 0 ? '<div class="rt"><h1>Leer</h1><p>Keine Einträge</p></div>' : window.__qlRows(rows), css: AD.outputCss('.rt') }; window.__qlBean.preview({ sourceItem: '#bkQuHoch button' }); }, { nm, rows });
      await warteBis(p, `!!document.querySelector('#dlg[open] .ad-quicklook')`, { max: 4000 }); await p.waitForTimeout(400); });
    const r = await p.evaluate(() => { const b = document.querySelector('#dlg .ad-quicklook'), d = document.querySelector('#dlg').getBoundingClientRect(), x = [...document.querySelectorAll('#dlg .dlg-head button')].map(e => e.getBoundingClientRect());
      const cells = [...b.querySelectorAll('td')].filter(c => c.scrollWidth > c.clientWidth + 1).length; b.scrollTop = 1e6;
      return { inside: x.every(k => k.left >= d.left && k.right <= d.right + 1), cells, open: window.__qlBean.open, scrolls: b.scrollTop > 0 }; });
    E(43, `${was}: Vorschau offen, Kopf passt, keine Zelle läuft über`, [r.open, r.inside, r.cells], [true, true, 0], 'R-6.3');
    if (rows > 100) E(43, `${was}: die Vorschau rollt`, r.scrolls, true);
    await closePreview();
    await t.schritt(p, `quicklook: ${was}, PDF (APD-149/S-43)`, async () => { await p.evaluate(() => window.__qlBean.print({ sourceItem: '#bkQuHoch button' })); await warteBis(p, MSG, { max: 4000 }); await p.waitForTimeout(350); });
    E(43, `${was}: Meldung nennt den ganzen Dateinamen`, (await state(p)).msg?.text.replace(/[\u00ad\u200b]/g, '').replace(/\s+/g, ' ').includes(`${nm}.pdf`), true, 'R-10.8');
    if (rows > 100 && p.context().browser()?.browserType().name() === 'chromium')
      E(43, `${was}: das PDF hat mehrere Seiten`, ((await p.pdf({ preferCSSPageSize: true })).toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length > 3, true);
    await closeMsg();
  }
  await p.evaluate(() => { window.__qlItem = null; window.__qlBean.preview(); window.__qlBean.share(); window.__qlBean.print(); }); await p.waitForTimeout(300);
  { const s = await state(p); E(43, 'item liefert nichts: es geschieht nichts', [s.preview, s.msg, s.title, s.printout], [false, null, title0, 0]); }
}

// APD-136/Y-7: die Liste der AD-Beans (AD-Bean scrollanchor); gemessen im Endzustand: Lage der Liste über zwei Bilder gleich, keine laufende Animation (höchstens 3 s)
async function listeStehtStill(t, b, ansicht, url) {
  const p = await t.seite(b, ansicht), phone = ansicht.startsWith('iPhone');
  p.setDefaultTimeout(8000);
  const state = id => p.evaluate(async id => {
    const l = () => document.querySelector('#side .side-list'), frame = () => new Promise(r => requestAnimationFrame(() => r()));
    const at = () => `${l()?.scrollTop}|${l()?.clientHeight}`;
    for (let before = at(), end = performance.now() + 3000; performance.now() < end;) { await frame(); await frame(); const now = at(); if (now === before && !document.getAnimations().some(a => a.playState === 'running')) break; before = now; }
    const el = l(); if (!el?.clientHeight) return null;
    const lr = el.getBoundingClientRect(), rows = [...el.querySelectorAll('[data-bean]')], top = rows.find(r => r.getBoundingClientRect().bottom > lr.top + 1);
    const whole = r => { const x = r?.getBoundingClientRect(); return !!x && x.top >= lr.top - 1 && x.bottom <= Math.min(lr.bottom, innerHeight) + 1; };
    return { top: Math.round(el.scrollTop), max: el.scrollHeight - el.clientHeight, first: top?.dataset.bean || null, offset: top ? Math.round(top.getBoundingClientRect().top - lr.top) : 0,
      whole: whole(id ? el.querySelector(`[data-bean="${id}"]`) : null), seen: rows.filter(whole).map(r => r.dataset.bean) };
  }, id);
  const scroll = y => p.locator('#side .side-list').evaluate((l, y) => { l.scrollTop = y; l.dispatchEvent(new Event('scroll')); }, y);
  const E = (was, ist, soll) => t.ist(`APD-136/Y-7 ${ansicht}: ${was}`, ist, soll, 'R-8.1');
  try {
    await t.schritt(p, 'APD-136/Y-7 Katalog öffnen', async () => { await p.goto(url); await p.waitForFunction(() => window.__katalog); await p.waitForTimeout(400); });
    const last = await p.evaluate(() => [...document.querySelectorAll('#side [data-bean]')].at(-1)?.dataset.bean);
    if (phone) {
      await scroll(300);
      const before = await state();
      E('die Startliste ist gerollt', before?.top > 100, true);
      const id = before.seen[1];
      await t.schritt(p, `APD-136/Y-7 ${id} öffnen und zurück`, async () => { await p.click(`#side [data-bean="${id}"]`); await beanDa(p, id); await p.click('#back'); await startlisteDa(p); });
      const after = await state();
      E(`nach ‚Zurück‘ steht die Startliste, wo sie stand (${before.first}, ${before.top})`, [after?.first, Math.abs((after?.top ?? -99) - before.top) <= 2], [before.first, true]);
      return;
    }
    // iPad: neu laden mit der letzten Bean in der Adresse – ihre Kachel ist ganz im Bild (vorher stand die Liste oben)
    await p.goto('about:blank');
    await t.schritt(p, `APD-136/Y-7 Katalog mit ${last} öffnen`, async () => { await p.goto(`${url}#${last}`); await p.waitForFunction(() => window.__katalog); await p.waitForTimeout(400); });
    let s = await state(last);
    E('die Liste ist länger als der Platz', s?.max > 100, true);
    E(`letzte Bean ${last} geöffnet – ihre Kachel ganz im Bild`, s?.whole, true);
    await scroll(Math.round(s.max / 2));
    const before = await state(), id = before.seen[2];
    await t.schritt(p, `APD-136/Y-7 ${id} wählen`, async () => { await p.click(`#side [data-bean="${id}"]`); await beanDa(p, id); });
    s = await state(id);
    E(`${id} gewählt – die Liste bleibt stehen (${before.first}, ${before.top}), Kachel ganz im Bild`, [s?.first, Math.abs((s?.top ?? -99) - before.top) <= 2, s?.whole], [before.first, true, true]);
    const size = { 'iPad quer': [{ width: 834, height: 1162 }, { width: 1194, height: 802 }], 'iPad hoch': [{ width: 1194, height: 802 }, { width: 834, height: 1162 }] }[ansicht];
    await p.setViewportSize(size[1]); const start = await state(id);
    for (const [i, g] of size.entries()) await t.schritt(p, `APD-136/Y-7 ${i + 1}. Drehen`, async () => { await festNachResize(p, g); s = await state(id); if (!i) E('nach dem 1. Drehen ist die gewählte Bean ganz im Bild', s?.whole, true); });
    E(`zurückgedreht – oben dieselbe Kachel im selben Abstand (${start.first}, ${start.offset})`, [s?.first, Math.abs((s?.offset ?? -99) - start.offset) <= 2, s?.whole], [start.first, true, true]);
  } catch (e) { t.fehler('R-8.1', `APD-136/Y-7 ${ansicht}: Ablauf bricht ab – ${e.message.split('\n')[0]}`); }
  finally { await p.close(); }
}

// APD-149/S-103, APD-149/S-104 (seit 5.26.0): ‚Änderungen‘ unter der Zentralkern-Architektur – neueste Version oben, jede genannte Bean gibt es, Antippen öffnet sie;
// ihr Verlauf nennt jede Version, in der sie sich geändert hat
async function changesPage(t, p, phone, ver) {
  const S3 = (was, ist, soll) => t.ist(`APD-149/S-103 ${was}`, ist, soll, 'R-1.13');
  S3('Grundlagen: Konzept und Umsetzungsplan als PDF, darunter Änderungen', await p.evaluate(() => [...document.querySelectorAll('#side .side-list > *')].slice(0, 4).map(e => e.id || e.textContent)), ['Grundlagen', 'bkDoc-architecture', 'bkDoc-plan', 'bkChanges']);
  // APD-149/S-106 (seit 5.27.0): jeder Link nennt die Version des Texts und führt auf ein vorhandenes PDF
  const docs = await p.evaluate(() => [...document.querySelectorAll('#side a[id^="bkDoc-"]')].map(a => ({ href: a.getAttribute('href').split('?')[0], text: a.querySelector('small').textContent })));
  const source = [['zentralkern-architektur.pdf', 'README - Zentralkern-Architektur.md'], ['umsetzungsplan.pdf', 'arbeit/umbau/Umsetzungsplan.md']].map(([href, f]) => { const [, v, state] = /^\*\*Version ([\d.]+)\*\* · Stand [\d.]+(?: · (.+))?$/m.exec(readFileSync(new URL(f, ORDNER), 'utf8')); return { href, text: `Version ${v}${/entwurf/i.test(state) ? ' · Entwurf' : ''} · PDF` }; });
  t.ist('APD-149/S-106 Links nennen die letzte Version', docs, source, 'R-1.13');
  t.ist('APD-149/S-106 PDF sind da', docs.map(d => existsSync(new URL(`katalog/${d.href}`, ORDNER))), [true, true], 'R-1.13');
  await t.schritt(p, 'APD-149/S-103 Änderungen öffnen', async () => { await p.click('#bkChanges'); await p.waitForFunction(() => document.querySelector('.bk-version')); await p.waitForTimeout(500); });
  const r = await p.evaluate(() => ({ title: document.querySelector('#bar .ad-navigationbar-title')?.textContent, first: document.querySelector('#rolle .bk-abschnitt')?.textContent.split(' · ')[0], count: document.querySelectorAll('.bk-version').length === BEAN_CHANGES.length,
    unknown: [...new Set([...document.querySelectorAll('[data-open]')].map(x => x.dataset.open))].filter(id => !window.__katalog.beans().includes(id)), blue: document.querySelector('#side .current')?.id || null,
    missing: BEAN_CHANGES.flatMap(c => [...c.inner, ...c.topics.flatMap(x => x.beans)].map(id => [id, c.version])) }));
  S3('Titel, neueste Version oben, jede Version da, keine unbekannte Bean', [r.title, r.first, r.count, r.unknown], ['Änderungen', `AppDesign ${ver}`, true, []]);
  if (!phone) S3('Zeile blau', r.blue, 'bkChanges');
  const id = await p.evaluate(() => document.querySelector('[data-open]').dataset.open);
  await t.schritt(p, `APD-149/S-104 ${id} aus den Änderungen öffnen`, async () => { await p.click('[data-open]'); await beanDa(p, id); });
  const gaps = await p.evaluate(all => { const out = []; for (const id of new Set(all.map(x => x[0]))) { const b = BEANS.find(x => x.id === id), d = document.createElement('div'); d.innerHTML = teilVerlauf(b);
    const shown = [...d.querySelectorAll('.irow b')].map(x => x.textContent.replace('AppDesign ', '')); for (const [i, v] of all) if (i === id && !shown.includes(v)) out.push(`${id} ${v}`); } return out; }, r.missing);
  t.ist('APD-149/S-104 der Verlauf jeder Bean nennt jede geänderte Version', gaps, [], 'R-1.13');
  if (phone) { await p.evaluate(() => AD.splitview.show('primary')); await startlisteDa(p); }
}

// APD-149/K-8 bis APD-149/K-13: Seiten ‚Regeln‘, ‚Quellen‘ und ‚Dokumente‘, die Vergleichsbilder und die kurzen Seiten der Beans ohne Katalogdatei. Ob die Daten vollständig sind, prüft
// tests/catalog-pages.mjs; hier, ob alles zu sehen und zu bedienen ist, nach jedem Schritt mit den Grundregeln.
//   K-8 Seite aus der Seitenleiste öffnen, ihre Daten lädt sie erst dann · K-9 jede Zeile steht einmal da, jeder Verweis hat ein Ziel, Links öffnen sich in einem neuen Fenster ·
//   K-10 Suchen filtert und zählt, ohne Treffer der leere Zustand, x zeigt wieder alles · K-11 ein Tipp auf eine Bean öffnet ihre Seite · K-12 Bilder laden, mit Alternativtext ·
//   K-13 ohne Verbindung steht ein Hinweis da, ‚Erneut laden‘ holt die Seite (iPad quer)
// Einzeln: teil ‚pages‘ oder ‚pages iPhone hoch‘. Gegenproben PRUEF_GEGENPROBE=catalogpages:<Name> – ein Fehler in katalog/index.html, die genannte Prüfung wird rot:
const PAGE_FAULTS = {
  eager: ['K-8', '<script src="page-index.js"></script>', '<script src="page-index.js"></script><script>function catalogPage() {}</script><script src="page-rules.js"></script>'],
  target: ['K-9', "data-open=\"${id}\">${mark(beanName(id))}", "data-open=\"${id}x\">${mark(beanName(id))}"],
  filter: ['K-10', 'list.filter(row => search.matches(row))', 'list.filter(() => true)'],
  chip: ['K-11', "showBean(x.dataset.open)", "showBean('alert')"],
  alt: ['K-12', 'loading="lazy" alt="${AD.esc(p.alt)}"', 'loading="lazy" alt=""'],
  reload: ['K-13', "reload.onclick = () => {", "reload.ondblclick = () => {"],
};
const CATALOG_ROWS = { rules: "[...document.querySelectorAll('#rolle .bk-zeile b')].map(e => e.textContent.split(' · ')[0])", sources: "[...document.querySelectorAll('#rolle .bk-link')].map(e => e.getAttribute('href'))", documents: "[...document.querySelectorAll('#rolle a.bk-zeile')].map(e => e.getAttribute('href'))" };
const pageDa = (p, id) => warteBis(p, `${NAV_FERTIG} && location.hash === '#${id}' && ${CATALOG_ROWS[id]}.length > 0`, { was: `Seite ${id}`, max: 5000 });
async function dataPages(t, p, phone, ansicht) {
  const E = (nr, was, ist, soll, regel = 'R-1.13') => t.ist(`APD-149/${nr} ${was}`, ist, soll, regel);
  const home = async () => { if (phone) { await p.evaluate(() => AD.splitview.show('primary')); await startlisteDa(p); } };
  const texts = { rules: 'Regeln', sources: 'Quellen', documents: 'Dokumente' };
  const open = async (id, row) => { await home(); await p.click(row); const late = await pageDa(p, id); if (late) t.fehler('R-1.13', `APD-149/K-8 ${late}`); };
  for (const [id, title] of Object.entries(texts)) {
    const row = `#bk${id[0].toUpperCase()}${id.slice(1)}`, before = await p.evaluate(id => [...performance.getEntriesByType('resource')].some(r => r.name.includes(`page-${id}.js`)) || Boolean(pageData[id]) || [...document.scripts].some(s => s.src.includes(`page-${id}.js`)), id);
    E('K-8', `${title}: Daten erst mit der Seite geladen`, before, false);
    await t.schritt(p, `APD-149/K-8 ${title} öffnen`, () => open(id, row));
    const s = await p.evaluate(([rows]) => { const shown = eval(rows), ids = [...document.querySelectorAll('#rolle [data-open]')].map(e => e.dataset.open), links = [...document.querySelectorAll('#rolle a[href]')];
      return { title: document.querySelector('#bar .ad-navigationbar-title')?.textContent, blue: document.querySelector('#side .current')?.id || null, count: shown.length, double: shown.filter((x, i) => shown.indexOf(x) !== i),
        dead: [...new Set(ids)].filter(i => !BEANS.some(b => b.id === i) && !PARTS[i]), links: links.filter(a => !/^https:/.test(a.href) || a.target !== '_blank' || a.rel !== 'noopener').map(a => a.href), deviations: [...document.querySelectorAll('#rolle small')].filter(e => e.textContent.startsWith('entschieden am')).length, counts: PAGE_COUNTS }; }, [CATALOG_ROWS[id]]);
    E('K-8', `${title}: Titel${phone ? '' : ' und blaue Zeile'}`, phone ? [s.title] : [s.title, s.blue], phone ? [title] : [title, row.slice(1)], 'R-2.2');
    E('K-9', `${title}: jede Zeile einmal, Verweise und Links haben ein Ziel`, { count: s.count, double: s.double, dead: s.dead, links: s.links }, { count: s.counts[id], double: [], dead: [], links: [] });
    if (id === 'sources') E('K-9', 'Quellen: jede Abweichung', s.deviations, s.counts.deviations);
    await t.schritt(p, `APD-149/K-9 ${title}: in der Mitte`, () => rolle(p, '50%'));
    await t.schritt(p, `APD-149/K-9 ${title}: am Ende`, () => rolle(p, 'ende'));
    if (id === 'documents') continue;
    // K-10 Suchen über das Mehr-Menü, wie im Eintrag (R-2.3)
    await t.schritt(p, `APD-149/K-10 ${title}: Mehr-Menü`, () => p.click('#pageMore'));
    await t.schritt(p, `APD-149/K-10 ${title}: Suchen`, async () => { await p.click('.menu .mi'); await p.waitForSelector('#pagesearch'); });
    await t.schritt(p, `APD-149/K-10 ${title}: ‚Kachel‘ eingeben`, () => p.keyboard.type('Kachel'));
    const found = await p.evaluate(([rows]) => { const list = [...document.querySelectorAll('#rolle .bk-zeile')]; return { some: list.length, without: list.filter(e => !/kachel/i.test(e.textContent)).length, marks: document.querySelectorAll('#rolle mark').length > 0,
      text: document.querySelector('#bkCount')?.textContent, shown: eval(rows).length, focus: document.activeElement?.id, y: AD.scrollview.y }; }, [CATALOG_ROWS[id]]);
    E('K-10', `${title}: nur Zeilen mit dem Begriff, markiert, Anzahl darüber, Feld behält den Fokus, ganz oben`, [found.some > 0 && found.shown < s.count, found.without, found.marks, found.text?.startsWith(`${found.shown} von ${s.count} `), found.focus, found.y], [true, 0, true, true, 'pagesearch', 0], 'R-2.3');
    await t.schritt(p, `APD-149/K-10 ${title}: ohne Treffer`, () => p.keyboard.type('xyz'));
    E('K-10', `${title}: leerer Zustand`, await p.evaluate(() => [document.querySelectorAll('#rolle .bk-zeile').length, document.querySelector('#rolle .leer h3')?.textContent]), [0, 'Keine Treffer für ‚Kachelxyz‘'], 'R-7.7');
    await t.schritt(p, `APD-149/K-10 ${title}: Suche beenden`, () => p.click('#pagesclose'));
    E('K-10', `${title}: danach wieder alle Zeilen, Fokus auf ‚Mehr‘`, await p.evaluate(([rows]) => [eval(rows).length, Boolean(document.querySelector('#pagesearch')), document.activeElement?.id], [CATALOG_ROWS[id]]), [s.count, false, 'pageMore'], 'R-2.3');
    // K-11 der erste Verweis, der nicht auf die erste Bean des Katalogs führt
    const bean = await p.evaluate(() => [...document.querySelectorAll('#rolle [data-open]')].map(e => e.dataset.open).find(i => i !== 'alert' && BEANS.some(b => b.id === i)) ?? document.querySelector('#rolle [data-open]').dataset.open);
    await t.schritt(p, `APD-149/K-11 ${title}: ${bean} antippen`, async () => { await p.locator(`#rolle [data-open="${bean}"]`).first().click(); await beanDa(p, bean); });
    E('K-11', `${title}: ${bean} ist offen, ganz oben`, await p.evaluate(() => [location.hash.slice(1), document.querySelector('.bk-kopf h1')?.textContent === BEANS.find(b => b.id === location.hash.slice(1))?.name, AD.scrollview.y]), [bean, true, 0]);
  }
  // K-12 jede Bean mit Vergleichsbild; Bilder laden beim Rollen, hier alle auf einmal
  const places = await p.evaluate(() => [...new Set([...PICTURES.flatMap(x => x.beans), ...Object.keys(PARTS)])]);
  for (const id of places) {
    await t.schritt(p, `APD-149/K-12 ${id} mit Vergleichsbildern`, async () => { await p.evaluate(id => { if (AD.isPhone()) AD.splitview.show('secondary', () => window.__katalog.showBean(id), { animated: false }); else window.__katalog.showBean(id); }, id); await p.waitForTimeout(200);
      await p.evaluate(() => { document.querySelector('.bk-picture')?.scrollIntoView({ block: 'center' }); }); });
    const s = await p.evaluate(async id => { const list = [...document.querySelectorAll('#rolle .bk-picture')], wanted = PICTURES.filter(x => x.beans.includes(id));
      const wrong = []; for (const [i, e] of list.entries()) { const img = e.querySelector('img'), link = e.querySelector('a'); img.loading = 'eager'; await img.decode().catch(() => {});
        if (!img.naturalWidth || Math.abs(img.clientWidth / img.clientHeight - img.naturalWidth / img.naturalHeight) > .02) wrong.push(`${wanted[i]?.file} lädt nicht oder ist verzerrt`); if (img.alt !== wanted[i]?.alt || !img.alt) wrong.push(`${wanted[i]?.file} ohne Alternativtext`);
        if (link.target !== '_blank' || link.href !== img.src || img.clientWidth > 220) wrong.push(`${wanted[i]?.file}: nicht verkleinert oder ohne Link auf das Original`); }
      return { title: document.querySelector('.bk-kopf h1')?.textContent, count: list.length === wanted.length, wrong, rules: document.querySelector('#rolle').textContent.includes('Regeln') }; }, id);
    E('K-12', `${id}: Name, Bilder und Regeln`, [Boolean(s.title), s.count, s.wrong, s.rules], [true, true, [], true]);
  }
  await home();
}
// K-13: eigene Seite, damit die absichtlich gesperrte Datei nicht als Konsolenfehler zählt
async function dataPageOffline(t, b, url, prepare) {
  const p = await t.seite(b, 'iPad quer'); let blocked = true; await prepare(p);
  await p.route(/page-rules\.js/, r => blocked ? r.abort() : r.fallback());
  try {
    await t.schritt(p, 'APD-149/K-13 Regeln ohne Verbindung öffnen', async () => { await p.goto(`${url}#rules`); await p.waitForSelector('#bkReload', { timeout: 5000 }); });
    t.ist('APD-149/K-13 Hinweis statt leerer Seite', await p.evaluate(() => document.querySelector('#rolle .leer h3')?.textContent), 'Seite nicht geladen', 'R-7.7');
    blocked = false;
    let late; await t.schritt(p, 'APD-149/K-13 Erneut laden', async () => { await p.click('#bkReload'); late = await pageDa(p, 'rules'); });
    t.ist('APD-149/K-13 danach stehen die Regeln da', late, null, 'R-7.7');
  } catch (e) { t.fehler('R-7.7', `APD-149/K-13 Ablauf bricht ab – ${e.message.split('\n')[0]}`); }
  finally { await p.close(); }
}
async function pagesOnly(pw, { out, only }) {
  const t = pruefung('bean-katalog', pw, { hig: createCheck(), out }), url = new URL('katalog/index.html', ORDNER).href, b = await t.browser();
  const name = (process.env.PRUEF_GEGENPROBE || '').match(/^catalogpages:(\w+)$/)?.[1], fault = name && PAGE_FAULTS[name]; let body = null;
  if (name) { const html = readFileSync(new URL(url), 'utf8'); if (!fault || html.split(fault[1]).length !== 2) t.fehler('R-1.13', `Gegenprobe catalogpages:${name}: Stelle nicht genau einmal in katalog/index.html`); else body = html.replace(fault[1], () => fault[2]); }
  const prepare = async p => { if (body) await p.route(/katalog\/index\.html/, r => r.fulfill({ body, contentType: 'text/html' })); };
  for (const ansicht of ['iPad quer', 'iPad hoch', 'iPhone hoch', 'iPhone quer'].filter(a => name ? a === 'iPad quer' : a.startsWith(only))) {
    const p = await t.seite(b, ansicht); await prepare(p);
    p.on('console', m => { if (m.type() === 'error') t.fehler('R-1.13', `APD-149/K-8 Konsolenfehler: ${m.text().split('\n')[0]}`); });
    await t.schritt(p, 'Katalog öffnen', async () => { await p.goto(url); await p.waitForFunction(() => window.__katalog); await p.waitForTimeout(400); });
    await dataPages(t, p, ansicht.startsWith('iPhone'), ansicht).catch(e => t.fehler('R-1.13', `APD-149/K-8 bis APD-149/K-12 Ablauf bricht ab – ${e.message.split('\n')[0]}`));
    await p.close();
    if (ansicht === 'iPad quer') await dataPageOffline(t, b, url, prepare);
  }
  await t.ende(b);
}

export async function katalog(pw, { out, teil = '' } = {}) {
  if (/^pages(?: |$)/.test(teil) || /^catalogpages:/.test(process.env.PRUEF_GEGENPROBE || '')) return pagesOnly(pw, { out, only: teil.replace(/^pages ?/, '') });
  if (teil === 'presentation') return presentation(pw, { out });
  if (/^tippen( iPad| iPhone| Text \d+)?$/.test(teil) || /^katalog:tippen/.test(process.env.PRUEF_GEGENPROBE || '')) return tippenKatalog(pw, { out, teil });   // seit 5.24.0 (0070)
  if (teil && !['iPad', 'iPhone'].includes(teil)) { console.log(`✗ R-1.13 bean-katalog: unbekannter Teil ‚${teil}‘ (iPad, iPhone, presentation, tippen iPad, tippen iPhone, tippen Text 53, pages, pages iPhone hoch oder ohne)`); process.exit(1); }
  const t = pruefung('bean-katalog', pw, { hig: createCheck({ skipTargets: ['.dlg-body.ad-quicklook a'] }), out });
  const url = new URL('katalog/index.html', ORDNER).href;
  // Gegenprobe APD-135/T-9 (seit 5.12.0): vN/ui.js mit eingeschleustem Fehler; eine Stelle, die nicht genau einmal vorkommt, ist ein Fehler
  const gpName = gpKatalog(), gp = gpName ? GEGENPROBEN_KATALOG[gpName] : null;
  if (gpName && !gp) t.fehler('R-1.13', `unbekannte Gegenprobe ‚${gpName}‘`);
  const ersetzt = gp && (() => { let text = readFileSync(new URL(`${V}/ui.js`, ORDNER), 'utf8');
    for (const [alt, neu] of gp.ersetze) { if (text.split(alt).length !== 2) t.fehler('R-1.13', `Gegenprobe ${gpName}: Stelle nicht genau einmal in ${V}/ui.js`); text = text.replace(alt, neu); }
    return text; })();
  const ver = readFileSync(new URL(`${V}/ui.js`, ORDNER), 'utf8').match(/const AD_VERSION = '([\d.]+)'/)?.[1];
  const b = await t.browser();
  for (const ansicht of gp ? [gp.ansicht || 'iPad quer'] : ['iPad quer', 'iPad hoch', 'iPhone hoch', 'iPhone quer'].filter(a => a.startsWith(teil))) {
    const phone = ansicht.startsWith('iPhone');
    const p = await t.seite(b, ansicht);
    if (ersetzt) await p.route(new RegExp(`/${V}/ui\\.js(\\?.*)?$`), r => r.fulfill({ body: ersetzt, contentType: 'text/javascript' }));
    p.on('console', m => { if (m.type() === 'error') t.fehler('R-1.13', `Z-2 Konsolenfehler: ${m.text().split('\n')[0]}`); });
    await t.schritt(p, 'Katalog öffnen', async () => { await p.goto(url); await p.waitForFunction(() => window.__katalog); await p.waitForTimeout(400); });
    // Z-4: Arbeitsstand vN
    const v = await p.evaluate(V => ({ ui: [...document.scripts].some(s => s.src.endsWith(`/${V}/ui.js`)), css: [...document.querySelectorAll('link[rel=stylesheet]')].some(l => l.href.endsWith(`/${V}/design.css`)),
      ad: typeof AD.AD_VERSION === 'string' ? AD.AD_VERSION : '', cssVer: getComputedStyle(document.documentElement).getPropertyValue('--ad-version').trim().replace(/['"]/g, ''),
      beans: window.__katalog.beans() }), V);
    t.wahr(`Z-4 lädt ${V}/ui.js und ${V}/design.css`, v.ui && v.css, 'R-1.13');
    t.ist('Z-4 AD_VERSION der Seite', v.ad, ver, 'R-1.13');
    t.ist('Z-4 --ad-version', v.cssVer, ver, 'R-1.13');
    if (phone) t.wahr('Z-2 iPhone: Startliste ohne blauen Eintrag', await p.evaluate(() => side.classList.contains('page') && !side.hidden && !side.querySelector('.current')), 'R-7.2');
    await t.schritt(p, 'Mehr-Menü der Seitenleiste', () => p.click('#sideMore'));
    t.ist('Z-4 Versionszeile', await p.evaluate(() => document.querySelector('.menu')?.textContent || ''), new RegExp(`AppDesign ${ver.replace(/\./g, '\\.')}`), 'R-1.13');
    t.ist('APD-136/Y-8 Mehr-Menü der Seitenleiste – offen, Quelle getönt', { offen: await p.locator('.menu').count(), ...await isTinted(p, '#sideMore') }, { offen: 1, on: true, held: 1 }, 'R-3.3');
    await t.schritt(p, 'Mehr-Menü schließen', () => p.keyboard.press('Escape'));
    await allClosed(p);
    t.ist('APD-136/Y-8 Mehr-Menü der Seitenleiste – zu, Quelle frei', { offen: await p.locator('.menu').count(), ...await isTinted(p, '#sideMore') }, { offen: 0, on: false, held: 0 }, 'R-3.3');
    if (!gp) await changesPage(t, p, phone, ver);   // seit 5.26.0 (APD-149/S-103, APD-149/S-104)
    if (!gp) await dataPages(t, p, phone, ansicht).catch(e => t.fehler('R-1.13', `APD-149/K-8 bis APD-149/K-12 Ablauf bricht ab – ${e.message.split('\n')[0]}`));
    if (!gp && ansicht === 'iPad quer') await dataPageOffline(t, b, url, async () => {});
    // Z-2: jede Bean öffnen
    for (const kennung of gp ? v.beans.filter(k => (gp.beans || ['highlight', 'longpress', 'liveregion']).includes(k)) : v.beans) {
      await t.schritt(p, `Bean ${kennung} öffnen`, async () => {
        if (phone && !(await p.evaluate(() => side.classList.contains('page') && !side.hidden))) { await p.evaluate(() => AD.splitview.show('primary')); await startlisteDa(p); }
        await p.click(`#side [data-bean="${kennung}"]`); await beanDa(p, kennung);
      });
      const s = await p.evaluate(k => ({ titel: document.querySelector('#bar .ad-navigationbar-title')?.textContent || '', hash: location.hash,
        name: document.querySelector('.bk-kopf h1')?.textContent || '', probe: document.querySelector('#bkProbe')?.children.length || 0,
        code: document.querySelector('#bkCode')?.textContent.trim() || '',
        blau: document.querySelector('#side .current')?.dataset.bean || null }), kennung);
      t.ist(`Z-2 ${kennung}: Titel = Name`, s.titel, s.name || '‹Name fehlt›', 'R-2.2');
      t.ist(`Z-2 ${kennung}: Adresse`, s.hash, `#${kennung}`, 'R-1.13');
      // seit 5.5.0 (APD-142/S-9): eine Bean ohne Ausprobieren (serviceworker, läuft im Service Worker) zeigt unter ‚Einbinden‘ ihren Code in der App
      if (s.code) t.wahr(`Z-2 ${kennung}: ‚Einbinden‘ zeigt AD.create… (ohne ‚Ausprobieren‘)`, s.probe === 0 && s.code.toLowerCase().includes(`ad.create${kennung}(`), 'R-1.13');
      else t.wahr(`Z-2 ${kennung}: ‚Ausprobieren‘ zeigt die Bean`, s.probe > 0, 'R-1.13');
      if (!gp) t.liste(await checkPressPosition(p, { where: kennung }));   // seit 5.19.1 (APD-124/B-17)
      if (!phone) t.ist(`Z-2 ${kennung}: Kachel blau`, s.blau, kennung, 'R-7.1');
      // Z-6 (P-117/1, P-117/4, P-117/F-2): langes Drücken auf eine Schaltfläche oder Kachel unter ‚Ausprobieren‘ markiert keinen Text und zeigt
      // keine Lupe (Safari-Modell safariHalten) – am iPad markierte Safari den Text von ‚Erste Schaltfläche‘ und beim Kontextmenü der Kachel die ganze Seite.
      const n = await p.evaluate(() => { const k = [...document.querySelectorAll('#bkProbe button')]; k.forEach((x, i) => x.dataset.pruefHalten = i); return k.length; });
      // Z-7 (P-118/1, P-118/F-1): jede Schaltfläche hebt sich beim Berühren und wird größer (R-3.6 Variante B) – auch außerhalb der Leisten
      if (kennung === 'sourcehighlight') for (const k of ['#bkMenu', '#bkQ1']) {
        if (!(await p.$(k))) { t.fehler('R-3.6', `Z-7 ${kennung}: ${k} fehlt`); continue; }
        // in die Mitte rollen wie der Finger, der nur eine sichtbare Schaltfläche drückt (iPhone quer: sonst halb unter dem Rand)
        await p.evaluate(k => document.querySelector(k).scrollIntoView({ block: 'center' }), k); await p.waitForTimeout(300);
        t.liste(await checkBeruehren(p, { knopf: k, where: `Z-7 ${kennung}` }));
        if (await p.$('.menu')) { await p.keyboard.press('Escape'); await p.waitForTimeout(400); }
      }
      for (let i = 0; i < n; i++) {
        const h = await safariHalten(p, `#bkProbe [data-pruef-halten="${i}"]`);
        const name = await p.evaluate(i => document.querySelector(`#bkProbe [data-pruef-halten="${i}"]`)?.textContent.trim().slice(0, 40) || 'Icon', i);
        if (h.markiert || h.callout) t.fehler('R-1.15', `Z-6 ${kennung}: langes Drücken auf ‚${name}‘ würde in Safari ${[h.markiert && 'Text markieren (Lupe)', h.callout && 'das Callout zeigen'].filter(Boolean).join(' und ')}`);
      }
      // seit 5.12.0 (APD-135/T-2 bis T-8): iPad quer und iPhone hoch; bricht ein Schritt ab, bleibt es eine Meldung und die übrigen Beans werden noch geprüft
      const bedienung = { highlight: highlightAusprobieren, longpress: longpressAusprobieren, liveregion: liveregionAusprobieren }[kennung];
      if (bedienung && ['iPad quer', 'iPhone hoch'].includes(ansicht)) {
        await bedienung(t, p).catch(e => t.fehler('R-1.13', `APD-135 ${kennung}: Ablauf bricht ab – ${e.message.split('\n')[0]}`));
        for (let i = 0; i < 3 && await p.locator('.menu, .pop, #msg[open]').count(); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(300); }
      }
      // seit 5.13.0 (APD-135/T-34 bis T-36, T-38 bis T-41): AD-Beans appearance und segmentedcontrol, iPad quer und iPhone hoch
      if (kennung === 'appearance' && ['iPad quer', 'iPhone hoch'].includes(ansicht)) {
        await appearanceAusprobieren(t, p, { menue: !phone }).catch(e => t.fehler('R-1.2', `APD-135/T-34 appearance: Ablauf bricht ab – ${e.message.split('\n')[0]}`));
        for (let i = 0; i < 3 && await p.locator('.menu, .pop, #msg[open]').count(); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(300); }
        if (ansicht === 'iPad quer') await appearanceOhneStorage(t, b, ansicht, out, ersetzt && (q => q.route(new RegExp(`/${V}/ui\\.js(\\?.*)?$`), r => r.fulfill({ body: ersetzt, contentType: 'text/javascript' }))))
          .catch(e => t.fehler('R-3.9', `APD-135/T-36 appearance ohne storage: Ablauf bricht ab – ${e.message.split('\n')[0]}`));
      }
      if (kennung === 'segmentedcontrol' && ['iPad quer', 'iPhone hoch'].includes(ansicht))
        await segmentedcontrolAusprobieren(t, p, ansicht).catch(e => t.fehler('R-5.4', `APD-135/T-38 segmentedcontrol: Ablauf bricht ab – ${e.message.split('\n')[0]}`));
      // APD-136/Y-8: Menü, Sprechblase und Meldung der Vorführungen, iPad quer und iPhone hoch
      if (!gp && ['longpress', 'sourcehighlight', 'swipeactions', 'recentlydeleted', 'backup'].includes(kennung) && ['iPad quer', 'iPhone hoch'].includes(ansicht)) {
        await menusAusprobieren(t, p, kennung).catch(e => t.fehler('R-1.13', `APD-136/Y-8 ${kennung}: Ablauf bricht ab – ${e.message.split('\n')[0]}`));
        for (let i = 0; i < 3 && await p.locator(OPEN).count(); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(300); }
      }
      // seit 5.19.0 (APD-149/S-90 bis S-95): die Smiley-Leiste, iPad quer und iPhone hoch
      if (kennung === 'emojibar' && ['iPad quer', 'iPhone hoch'].includes(ansicht))
        await emojibarAusprobieren(t, p).catch(e => t.fehler('R-3.5', `APD-149/S-90 emojibar: Ablauf bricht ab – ${e.message.split('\n')[0]}`));
      // seit 5.26.0 (APD-199, APD-200): automatisch speichern, Pflichtfelder, Auswahl – iPad quer und iPhone hoch
      if (kennung === 'autosave' && ['iPad quer', 'iPhone hoch'].includes(ansicht)) await autosaveAusprobieren(t, p).catch(e => t.fehler('R-5.10', `APD-199/T-1 autosave: Ablauf bricht ab – ${e.message.split('\n')[0]}`));
      if (kennung === 'sidebarlist' && ['iPad quer', 'iPhone hoch'].includes(ansicht)) await sidebarlistAusprobieren(t, p).catch(e => t.fehler('R-7.6', `APD-201/T-1 sidebarlist: Ablauf bricht ab – ${e.message.split('\n')[0]}`));
      if (kennung === 'validation' && ['iPad quer', 'iPhone hoch'].includes(ansicht)) await validationAusprobieren(t, p).catch(e => t.fehler('R-5.3', `APD-200/T-1 validation: Ablauf bricht ab – ${e.message.split('\n')[0]}`));
      // seit 5.23.0 (APD-139): die geführte Erfassung in jeder Lage
      if (kennung === 'guidedform') await guidedformAusprobieren(t, p).catch(e => t.fehler('R-1.13', `APD-139/T-1 guidedform: Ablauf bricht ab – ${e.message.split('\n')[0]}`));
      // seit 5.19.0 (APD-149/S-98): die Hinweisleiste, iPad quer und iPhone hoch
      if (kennung === 'notice' && ['iPad quer', 'iPhone hoch'].includes(ansicht))
        await noticeAusprobieren(t, p, phone).catch(e => t.fehler('R-3.10', `APD-149/S-98 notice: Ablauf bricht ab – ${e.message.split('\n')[0]}`));
      // seit 5.20.0 (APD-136 Paket 3)
      if (kennung === 'scrollview') {
        const ab = (nr, regel) => e => t.fehler(regel, `APD-136/${nr} scrollview: Ablauf bricht ab – ${e.message.split('\n')[0]}`);
        if (!gp) await scrollviewRollen(t, p).catch(ab('Y-34', 'R-2.1'));
        if (['iPad quer', 'iPhone hoch'].includes(ansicht)) await scrollviewSchalter(t, p).catch(ab('Y-35', 'R-3.2'));
        if (!gp && ansicht === 'iPad quer') await scrollviewText(t, p).catch(ab('Y-36', 'R-1.10'));
      }
      // seit 5.20.0 (APD-136 Paket 4)
      if (kennung === 'pathmonitor' && ['iPad quer', 'iPhone hoch'].includes(ansicht))
        await pathmonitorAusprobieren(t, p).catch(e => t.fehler('R-1.5', `APD-136/Y-41 pathmonitor: Ablauf bricht ab – ${e.message.split('\n')[0]}`));
      if (kennung === 'expansiontooltip' && ['iPad quer', 'iPhone hoch'].includes(ansicht))
        await expansiontooltipAusprobieren(t, p).catch(e => t.fehler('R-2.5', `APD-136/Y-42 expansiontooltip: Ablauf bricht ab – ${e.message.split('\n')[0]}`));
      if (kennung === 'largecontentviewer' && ['iPad quer', 'iPhone hoch'].includes(ansicht))
        await largecontentviewerAusprobieren(t, p).catch(e => t.fehler('R-2.6', `APD-136/Y-43 largecontentviewer: Ablauf bricht ab – ${e.message.split('\n')[0]}`));
      if (kennung === 'notice' && ansicht === 'iPad quer' && !gp)
        await noticeSchmal(t, p).catch(e => t.fehler('R-6.6', `APD-149/S-98 notice schmal: Ablauf bricht ab – ${e.message.split('\n')[0]}`));
      // seit 5.18.0 (APD-136/Y-23 bis APD-136/Y-26): iPad quer und iPhone hoch, mit Gegenprobe nur der Schalter
      if (kennung === 'field' && ['iPad quer', 'iPhone hoch'].includes(ansicht)) {
        await fieldAusprobieren(t, p, { nurSchalter: !!gp && !gp.finger, nurFinger: !!gp?.finger }).catch(e => t.fehler('R-5.6', `APD-136/Y-23 bis APD-136/Y-26 field: Ablauf bricht ab – ${e.message.split('\n')[0]}`));
        for (let i = 0; i < 3 && await p.locator('#dlg[open], .menu, .pop').count(); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(300); }
      }
      // seit 5.19.0 (APD-149/S-83, APD-149/S-84): iPad quer und iPhone hoch, mit Gegenprobe nur das Fenster
      if (kennung === 'textview' && ['iPad quer', 'iPhone hoch'].includes(ansicht)) {
        await textviewAusprobieren(t, p, { nurFenster: !!gp }).catch(e => t.fehler('R-5.2', `APD-149/S-83, APD-149/S-84 textview: Ablauf bricht ab – ${e.message.split('\n')[0]}`));
        for (let i = 0; i < 3 && await p.locator('#dlg[open], .menu, .pop').count(); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(300); }
      }
      // seit 5.19.0 (APD-149/S-70 bis APD-149/S-74): iPad quer und iPhone hoch, mit Gegenprobe nur der Cursor
      if (kennung === 'decimal' && ['iPad quer', 'iPhone hoch'].includes(ansicht)) await decimalAusprobieren(t, p, { nurCursor: !!gp && !gp.ersetzen, nurErsetzen: !!gp?.ersetzen }).catch(e => t.fehler('R-5.1', `APD-149/S-70 bis APD-149/S-74 decimal: Ablauf bricht ab – ${e.message.split('\n')[0]}`));
      // seit 5.19.0 (APD-149/S-80): einmal, eigene Seiten mit fester Zeitzone
      if (kennung === 'dateformatter' && ansicht === 'iPad quer') await dateformatterPruefen(t, b, ansicht, url, ersetzt && (q => q.route(new RegExp(`/${V}/ui\\.js(\\?.*)?$`), r => r.fulfill({ body: ersetzt, contentType: 'text/javascript' }))))
        .catch(e => t.fehler('R-10.7', `APD-149/S-80 dateformatter: Ablauf bricht ab – ${e.message.split('\n')[0]}`));
      // seit 5.19.0 (APD-149/S-78): iPad quer und iPhone hoch
      if (kennung === 'datepicker' && ['iPad quer', 'iPhone hoch'].includes(ansicht)) await datepickerAusprobieren(t, p).catch(e => t.fehler('R-5.1', `APD-149/S-78 datepicker: Ablauf bricht ab – ${e.message.split('\n')[0]}`));
      // seit 5.17.0 (APD-149/S-35 bis APD-149/S-43): iPad quer und iPhone hoch, iPhone quer nur APD-149/S-36
      if (kennung === 'quicklook' && ansicht !== 'iPad hoch') {
        await quicklookAusprobieren(t, p, ansicht).catch(e => t.fehler('R-6.4', `APD-149/S-35 bis APD-149/S-43 quicklook: Ablauf bricht ab – ${e.message.split('\n')[0]}`));
        for (let i = 0; i < 4 && await p.locator('#msg[open], #dlg[open], .menu, .pop').count(); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(300); }
      }
      if (kennung === 'navigationbar') await navigationbarAusprobieren(t, p, ansicht).catch(e => t.fehler('R-2.1', `APD-149/S-44 bis APD-149/S-47 navigationbar: Ablauf bricht ab – ${e.message.split('\n')[0]}`));
      if (kennung === 'splitview') await splitviewAusprobieren(t, p, ansicht).catch(e => t.fehler('R-7.5', `APD-149/S-57 bis APD-149/S-58 splitview: Ablauf bricht ab – ${e.message.split('\n')[0]}`));
      if (kennung === 'searchfield') await searchfieldAusprobieren(t, p);
      if (kennung === 'scrollanchor') await scrollanchorAusprobieren(t, p);   // seit 5.10.0 (APD-142/T-1)
      // seit 5.11.0 (APD-142/T-21, T-22); bricht ein Schritt ab, bleibt es eine Meldung und die übrigen Beans werden noch geprüft
      if (kennung === 'storage' && ansicht === 'iPad quer') await storageAusprobieren(t, p).catch(e => t.fehler('R-1.13', `APD-142/T-21 storage: Ablauf bricht ab – ${e.message.split('\n')[0]}`));
      if (kennung === 'backup' && ansicht === 'iPad quer') {
        await backupAusprobieren(t, p).catch(e => t.fehler('R-9.1', `APD-142/T-22 backup: Ablauf bricht ab – ${e.message.split('\n')[0]}`));
        for (let i = 0; i < 3 && await p.locator('#msg[open], .menu, .pop').count(); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(300); }
      }
    }
    if (phone) {
      await t.schritt(p, 'Zurück zur Startliste', async () => { await p.click('#back'); await startlisteDa(p); });
      t.wahr('Z-2 iPhone: Zurück führt zur Startliste', await p.evaluate(() => side.classList.contains('page') && !side.hidden), 'R-7.2');
    }
    await p.close();
  }
  if (!gp) for (const ansicht of ['iPad quer', 'iPad hoch', 'iPhone hoch'].filter(a => a.startsWith(teil))) await listeStehtStill(t, b, ansicht, url);   // APD-136/Y-7
  await t.ende(b);
}
