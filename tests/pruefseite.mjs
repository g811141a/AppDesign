// AppDesign 4.64.0 · tests/pruefseite.mjs – Bausteine auf der Prüfseite (APD-135 Paket 6 Schritt 2, APD-135/B-3.1, APD-135/U-32; Designmodell 14 ‚Prüfen‘;
// Testfall-Liste notes/APD-135 Paket 6 Schritt 2 Vorschlag.md APD-135/E-2 bis E-12). Bausteine, die ohne den Inhalt einer App gleich laufen,
// prüft AppDesign auf der Prüfseite – der Vorlage (template/index.html) derselben Fassung mit neutralen Daten –, ihre Werte auf der daraus
// abgeleiteten Mindestseite. Kein Playwright hier: die Hülle der App (tests/bausteine-pruefseite.mjs) übergibt es (pw) und den Ausgabeordner.
//   oeffneVorlage(p, { daten, fehler })  – Vorlage mit neutralen Daten (localStorage neueapp.v1); ui.js und design.css der Fassung, in der diese
//                                           Datei liegt (Arbeitsstand: v5/), über p.route – so passen die Pfade in Arbeitsstand und Fassung
//   oeffneMindestseite(p, { fehler })    – aus dem Text der Vorlage: <head>, #dlg, #msg, ui.js; das Skript der App durch Platzhalter ersetzt
//   checkWerte(p)                         – Gruppe A (8 Bausteine mit festen Beispielwerten) auf der Mindestseite; Meldungen ‚R-x.y <Baustein>: …‘
//   pruefseite(pw, { out, teil })         – ein Teil mit Ergebnis und Rückgabewert (pruefe.mjs): ‚werte‘ und seit B-3.2 (APD-135/E-7 bis E-11) die Abläufe
//                                           ‚messung‘ (ablaufMessung), ‚titel-blase‘ (ablaufTitelBlase), ‚titel-oben‘ (ablaufTitelOben), ‚schicht-oben‘
//                                           (ablaufSchichtOben) und ‚grossanzeige‘ (ablaufGrossanzeige) – bis Reiselogbuch 3.57.6 eigene Prüfdateien der App;
//                                           seit 4.65.0 (APD-135/B-3.3 Schritt 1, Testfall-Liste notes/APD-135 Paket 7 Schritt 1 Vorschlag.md APD-135/Q-1
//                                           bis Q-10) ‚menue‘ (ablaufMenue), ‚sprechblase‘ (ablaufSprechblase) und ‚fenster‘ (ablaufFenster);
//                                           seit 4.69.0 (APD-135/B-3.3 Schritt 2, Testfall-Liste notes/0149 APD-135 B-3.3 Schritt 2 Vorschlag.md
//                                           APD-135/F-1 bis F-10) ‚felder‘ (ablaufFelder);
//                                           seit 5.6.0 (APD-142/Q-9, AD-Bean searchfield) ‚suche‘ (ablaufSuche, seit 5.18.0 ablaufListeTreffer, APD-166/T-1 bis T-3);
//                                           seit 5.10.0 (APD-142/T-10, AD-Bean scrollanchor) im Teil ‚werte‘ zusätzlich die Vorlage am iPad drehen (vorlageDrehen)
//                                           seit 5.11.0 (APD-142/T-35, AD-Beans storage und backup) im Teil ‚werte‘ zusätzlich Backup der Vorlage (vorlageBackup)
// Gegenprobe (lauf.mjs --gegenprobe pruefseite): PRUEF_GEGENPROBE=pruefseite:<fall> schleust den Fehler eines Bausteins per Textersetzung in
// ui.js ein (wie gleitenGegenprobe in ablauf.mjs); der Teil muss mit der Meldung dieses Bausteins rot werden (GEGENPROBEN_PRUEFSEITE).
// Die Vorlage in der Fassung (fassung/X.Y.Z/vorlage/index.html) nennt ../fassung/X.Y.Z/… – geladen wird trotzdem nur, was p.route liefert.
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { pruefung, navFertig, warteBis, ruhe } from './pruefe.mjs';
import { arbeitsOrdner, releaseName } from './version.mjs';
import { createCheck, sideListState, sideStands } from './hig.mjs';
import { checkSync } from './abgleich.mjs';
import { checkSearchWords, langDruecken, checkMessung, sucheAuf, checkTitelBlase, titelLang, titelBlaseOffen, checkTitelOben, checkSafariKlick,
  checkSafariWischKlick, checkGleiten, checkSchichtOben, checkGrossanzeige, finger, checkWachsen, checkMehrKnopf, checkMenuPosition, checkFokus, checkFokusZurueck, checkRuhig,
  checkDialogHead, checkFieldErrors, checkCapital, checkSpaces, checkEnterDone, checkClear, checkCursorEnde, checkFeldCursor, checkSearch, checkListSearch,
  checkSucheBeenden, checkCmdF } from './ablauf.mjs';
import { lies as liesMessung, ansicht as messAnsicht } from './abspielen.mjs';
import { obenOhneKlick, festNachResize } from './safari.mjs';
import { checkContextMenus } from './kontextmenue.mjs';
import { checkBackup, checkBackupGeraet, checkSpeicherVoll, kachelHtml } from './backup.mjs';

const hier = path.dirname(fileURLToPath(import.meta.url));
// in der festen Fassung liegen ui.js und vorlage/ neben tests/, im Arbeitsstand ui.js unter vN/ (seit 5.0.0 v5/, arbeitsOrdner)
const inFassung = existsSync(path.join(hier, '..', 'ui.js'));
const basis = inFassung ? path.join(hier, '..') : path.join(hier, '..', arbeitsOrdner(pathToFileURL(path.join(hier, '..') + '/')));
const VORLAGE = path.join(hier, '..', inFassung ? releaseName('template/index.html') : 'template/index.html');
// Messdateien (Designmodell 15.21) gehören nicht zur Fassung (nur Dateien direkt in tests/) – aus der Fassung liest der Ablauf sie aus
// AppDesign/tests/recordings/ (wie bisher die Prüfdatei der App)
const MESSUNGEN = inFassung ? path.join(hier, '..', '..', '..', 'tests', 'recordings') : path.join(hier, 'recordings');
const lies = f => readFileSync(f, 'utf8');
// Fassung, aus der geprüft wird: Ordnername (fassung/X.Y.Z) bzw. im Arbeitsstand die Version von vN/design.css
export const FASSUNG = inFassung ? path.basename(path.join(hier, '..')) : lies(path.join(basis, 'design.css')).match(/--ad-version:\s*"([\d.]+)"/)?.[1];
export const URSPRUNG = 'https://pruefseite.test/';   // seit 4.69.0 https (APD-135/F-2): sicherer Kontext wie die App auf GitHub Pages – sonst fehlt navigator.clipboard
export const SPEICHER = 'neueapp.v1';

// Neutrale Daten: leer bzw. drei Einträge, der erste mit n Unterpunkten (APD-135/E-2: 60).
export function datenNeutral(n = 60) {
  const sub = Object.fromEntries(Array.from({ length: n }, (_, i) => [`u${String(i + 1).padStart(3, '0')}`,
    { text: i % 7 === 3 ? `Unterpunkt mit einem längeren Text, der in einer schmalen Spalte umbrechen muss (${i + 1})` : `Text ${i + 1}` }]));
  return { items: [
    { id: 'a1', title: 'Erster Eintrag', sub },
    { id: 'b2', title: 'Zweiter Eintrag', sub: { u001: { text: 'Café Crème in Zürich' }, u002: { text: 'Rundgang' } } },
    { id: 'c3', title: 'Dritter Eintrag mit einem langen Titel, der in der Seitenleiste umbricht', sub: {} }], deleted: [], settings: { appearance: 'auto', lastItem: 'a1' } };
}
export const DATEN_LEER = { items: [], deleted: [], settings: { appearance: 'auto' } };

// Je Baustein der Gruppe A ein Fehler (APD-135/E-6): Ersetzungen in ui.js; zeichen = die Meldung, die rot werden muss.
const fall = (baustein, was, ersetze, zeichen = new RegExp(`R-\\d+\\.\\d+ ${baustein}: `)) => ({ baustein, was, ersetze, zeichen });
export const GEGENPROBEN_PRUEFSEITE = { werte: {
  version: fall('Version', 'AD_VERSION falsch', [[/const AD_VERSION = '[\d.]+';/, "const AD_VERSION = '0.0.0';"]]),
  icons: fall('Icons', 'Icon ohne aria-hidden', [['viewBox="0 0 24 24" aria-hidden="true"${name', 'viewBox="0 0 24 24"${name']]),
  leer: fall('Leerer Zustand', 'Titel nicht als Überschrift', [['<h3>${esc(title)}</h3>', '<b>${esc(title)}</b>']]),
  hilfen: fall('Hilfen', 'Tausenderkomma statt -punkt', [[".replace(/\\B(?=(\\d{3})+(?!\\d))/g, '.')", ".replace(/\\B(?=(\\d{3})+(?!\\d))/g, ',')"]]),
  suche: fall('Suche', 'markWords markiert nicht', [['m => `<mark>${m}</mark>`', 'm => m']]),
  teilen: fall('Teilen', 'Kopfverlauf endet nicht in #d9d9d9', [['#e9e9e9 75%, #d9d9d9 100%', '#e9e9e9 75%, #e9e9e9 100%']]),
  backup: fall('Backup', 'readBackup lässt savedAt in den Daten', [['delete data.savedAt; delete data.savedOn;', '']]),
  abgleich: fall('Abgleich', 'ältere Änderung gewinnt', [['const useR = ra > la ||', 'const useR = ra < la ||']]),
  // seit 4.66.0 (APD-136/V-3, V-5)
  subat: fall('Abgleich', 'createSync ohne Standardwert für subAt', [['subAt = `${sub}At`, maxFields', 'subAt, maxFields']]),
  // seit 5.10.0 (APD-142/T-10): die AD-Bean scrollanchor rollt nach dem Drehen zum gewählten Eintrag (Stelle wie ROTATE_COUNTERCHECKS.springt, hig.mjs)
  drehen: fall('Drehen', 'scrollanchor rollt nach dem Drehen zum gewählten Eintrag statt oben denselben Eintrag zu halten',
    [['    topHold(l);\n    followInView(l);\n', '    { const c = l.querySelector(current); if (c) reveal(l, c); }\n    followInView(l);\n']], /R-8\.1 .*APD-142\/T-10 Vorlage, Liste gerollt/),
  // seit 5.11.0 (APD-142/T-32, T-27, AD-Beans storage und backup): die Meldung ‚Speichern fehlgeschlagen‘ fehlt bzw. die Werte je Gerät bleiben beim Laden nicht
  speicher: fall('Speicher', 'storage.save meldet ‚Speichern fehlgeschlagen‘ nicht',
    [["        if (!failed?.open && !failed?.queued) failed = presentation.present('alert', { title: 'Speichern fehlgeschlagen', message: 'Der Speicher ist voll oder nicht verfügbar. Bitte ein Backup erstellen.' });\n", '']], /APD-142\/T-32 .*Speichern fehlgeschlagen/),
  geraet: fall('Backup', 'backup setzt die Werte je Gerät beim Laden nicht zurück',
    [["      for (const [k, v] of [['lastBackup', lastBackup], ...eigene]) if (v === undefined) delete jetzt[k]; else jetzt[k] = v;\n", '']], /APD-142\/T-27 nach/),
  // seit 5.12.1 (APD-147/T-29, T-30): kein Fehler in ui.js – ruhe() (pruefe.mjs) ohne Mindest-Ruhezeit bzw. ohne Erkennung laufender Animationen
  // (nachweisRuhe); das springende Fenster bzw. die laufende Animation muss gemeldet werden
  ruheOhneMindestzeit: fall('Ruhe', 'ruhe() ohne Mindest-Ruhezeit (nur drei gleiche Bilder)', [], /R-4\.5 Ruhe: APD-147\/T-29 /),
  ruheOhneAnimation: fall('Ruhe', 'ruhe() ohne Erkennung laufender Animationen', [], /R-4\.5 Ruhe: APD-147\/T-30 /),
  iconname: fall('Icons', 'ic(\'gibtsnicht\') im Code von ui.js', [["${ic('x')}</button></div>\n          <div class=\"mid\"><h3 id=\"msgTitel\">", "${ic('gibtsnicht')}</button></div>\n          <div class=\"mid\"><h3 id=\"msgTitel\">"]]),
},
// B-3.2 (APD-135/E-12): je Ablauf ein Fehler, der den alten Fehler nachbildet; derselbe muss auch die bisherige Prüfdatei der App rot machen
// (Nachweis-Tabelle im CHANGELOG). zeichen = die Meldung des Ablaufs.
messung: {
  eingabeText: fall('Messung', 'Messdatei zeichnet den eingegebenen Text auf statt seiner Länge (Datenschutz)',
    [["hoere(document, 'input', e => 'eingabe ' + (e.target.value?.length ?? 0));", "hoere(document, 'input', e => 'eingabe ' + (e.target.value ?? ''));"]],
    /R-1\.6 Datei enthält den Text ‚Rom‘/),
},
'titel-blase': {
  keineBlase: fall('Titel-Blase', 'langes Drücken auf den gekürzten Titel zeigt keine Sprechblase',
    [['      show(t);\n    }, 600) };', '    }, 600) };']], /R-2\.5 .*(keine Sprechblase|Sprechblase fehlt|ohne Sprechblase)/),
},
'titel-oben': {
  hoererWindow: fall('Titel antippen', 'Hörer von ‚Titel antippen‘ am window statt am document (Safari schickt den Klick nicht)',
    // seit 5.15.0 auch der Hörer der Kachel ‚Backup‘ am window: seit 5.11.0 (APD-142/W-27) hat das document seinetwegen immer einen Klick-Hörer – das
    // Safari-Modell schickte den Klick auf den Titel dann trotz Hörer am window, die Gegenprobe blieb ohne Meldung grün
    [["document.addEventListener('click', e => {\n      const start = titelTipp;", "window.addEventListener('click', e => {\n      const start = titelTipp;"],
      ["document.addEventListener('click', e => { if (e.target.closest?.('#hintBackup'))", "window.addEventListener('click', e => { if (e.target.closest?.('#hintBackup'))"]], /R-2\.7 .*H-1/),
},
'schicht-oben': {
  loslassen: fall('Sperrschicht', 'Sperrschicht schließt nicht beim Loslassen (nur mit Klick)',
    [['    klickVerschlucken(e.clientX, e.clientY);\n    schliessen();\n  });', '  });']], /APD-118\/X-5 Öffner 2: Tipp am oberen Rand ohne Klick schließt nicht/),
  // APD-136/Y-3: Mehr kommt aus commands.toolbar – der Tipp auf Mehr selbst (X-1) läuft über das Loch der Sperrschicht (AD-Bean presentation), nicht über sie
  lochLoslassen: fall('Sperrschicht', 'im Loch der Sperrschicht (Kopfzeile des Menüs) schließt das Loslassen nicht (nur der Klick)',
    [["    klickVerschlucken(e.clientX, e.clientY);\n    remove(t.h, 'user', { restoreFocus: true });\n", '']], /APD-118\/X-1 Tipp bei y \d+ ohne Klick über #mainMore schließt das Menü nicht/),
  // seit 5.16.1 (APD-118/X-10): kommt der Klick auf die andere Schaltfläche der Kopfzeile nicht an, schließt das Menü von selbst
  otherButton: fall('Sperrschicht', 'Tipp ohne Klick auf eine andere Schaltfläche der Kopfzeile lässt das Menü offen',
    [['if (t.other) { setTimeout(closeWithoutClick, BAR_CLICK_WAIT_MS, t.h); return; }', 'if (t.other) return;']], /APD-118\/X-10 Mehr offen, Tipp bei y \d+ ohne Klick auf #\w+: das Menü bleibt offen/),
},
grossanzeige: {
  ohneAusloesen: fall('Großanzeige', 'Loslassen über einer Schaltfläche löst sie nicht aus',
    [['if (k && !k.disabled) { largeContentClick = true;', 'if (false && k && !k.disabled) { largeContentClick = true;']], /R-2\.6 .*L-8/),
},
// B-3.3 Schritt 1 (APD-135/Q-9, seit 4.65.0): je Teil ein Fehler, den bis Reiselogbuch 3.57.7 die bisherige Prüfung der App fand (ablauf-markierung-menues
// bzw. regeln-ablauf; Nachweis-Tabelle im CHANGELOG). zeichen = die Meldung der Prüffunktion.
menue: {
  mehrWaagrecht: fall('Mehr-Schaltfläche', 'Mehr-Schaltfläche kippt bei offenem Menü nicht (bleibt waagrecht)',
    [["if (s) s.innerHTML = ICONS[offen ? 'ellipsis-vertical' : 'ellipsis'];", "if (s) s.innerHTML = ICONS['ellipsis'];"]],
    /R-4\.1 APD-87\/E-1: Mehr-Schaltfläche bei offenem Menü nicht mit drei senkrechten Punkten/),
  menueWaechstNicht: fall('Menü', 'Menü wächst nicht aus seiner Schaltfläche (erscheint ohne Bewegung)',
    // seit 5.14.0 (APD-149/J-10): die Stelle im Stapel (AD-Bean presentation)
    [["if (a && h.kind === 'menu') { placeAt(h.el, a, h.align); measureMenu(h.el, a); wachsen(h.el, a); }", "if (a && h.kind === 'menu') { placeAt(h.el, a, h.align); measureMenu(h.el, a); }"]], /R-4\.13 APD-62\/M-[17] Menü #/),
  // APD-187 (seit 5.21.0): das Menü steht wie bis 5.20.0 immer 8 px unter der Schaltfläche · die Schaltfläche wird gemessen, während sie unter dem Finger gewachsen ist
  leisteEgal: fall('Menü', 'Menü richtet sich nicht nach der festen Leiste', [["const bar = el.classList.contains('menu') ? fixedBar(anchor) : null,", 'const bar = null,']], /R-4\.1 APD-187\/T-1 /),
  gewachsen: fall('Menü', 'Schaltfläche wird unter dem Finger gewachsen gemessen', [["align === 'beside' ? anchor.getBoundingClientRect() : restRect(anchor)", 'anchor.getBoundingClientRect()']], /R-4\.1 APD-187\/T-[23] /),
  // APD-136/Y-10: commands.toolbar nennt dem Stapel die Kapsel statt der Schaltfläche – Mehr der Vorlage (kommt aus commands.toolbar) bleibt bei offenem Menü ungetönt
  toolbarQuelle: fall('Mehr-Schaltfläche', 'commands.toolbar hebt die Schaltfläche des offenen Menüs nicht hervor',
    [["p.present('menu', id, { command: id, commands: bean,", "p.present('menu', id, { command: id, sourceItem: element, commands: bean,"]], /APD-136\/S-6 offenes Menü: Mehr-Schaltfläche in heldItems und blau/),
  // seit 4.67.0 (APD-143, Gegenprobe zu L-1 und L-2): das alte Rollen – die Liste rückt, damit das Menü unter der Kachel Platz hat
  listeRueckt: fall('Kontextmenü', 'die Liste rückt für das Menü unter der Kachel (bis 4.66.0), statt es darüber zu stellen',
    // seit 5.0.0 (APD-153): die Stelle mit ‚sichtbar &&‘ (seit 4.68.0) – vorher fand die Gegenprobe ihre Stelle nicht; ohne den Weg ‚rechtsbündig auf der
    // Kachel‘ (seit 4.68.0, RLB-125), sonst stünde das Menü dort, statt dass die Liste rückt
    [['    if (sichtbar && (r.bottom + 8 + el.offsetHeight <= limit || r.top - 8 - el.offsetHeight >= T)) {', '    if (sichtbar && r.bottom + 8 + el.offsetHeight <= limit) {'],
      ['    if (r.width >= 2 * el.offsetWidth && el.offsetHeight <= limit - T) {', '    if (false) {']],
    /R-4\.2 APD-143\/L-[12] /),
  // seit 4.68.0 (RLB-125/T-13, R-4.14): ein nicht verfügbarer Menüpunkt verliert `disabled` – er ist antippbar
  punktNichtGesperrt: fall('Menü', 'nicht verfügbarer Menüpunkt ohne `disabled` (antippbar)',
    [["data-i=\"${i}\" ${it.disabled ? 'disabled' : ''} role=", "data-i=\"${i}\" role="]], /R-4\.14 RLB-125\/T-13 /),
  // seit 5.7.0 (APD-157/T-4): kein Fehler in ui.js – measure() prüft nicht mehr im selben Bild, ob eine Animation läuft (createCheck({ frameCheck: false })
  // in checkMeasureAfterSettle); das Menü wächst nach ‚ruhig‘, das Zwischenmaß muss gemeldet werden
  noFrameCheck: fall('Messen', 'measure() ohne Prüfung ‚im selben Bild keine Animation‘ (wie bis 5.6.0)', [], /R-4\.9 APD-157\/T-3 /),
},
sprechblase: {
  blaseWaechstNicht: fall('Sprechblase', 'Sprechblase wächst nicht aus ihrer Schaltfläche (erscheint ohne Bewegung)',
    [['    wachsen(pop, visible ? anchor : null);', '']], /R-4\.13 APD-62\/M-[17] Sprechblase/),
},
fenster: {
  haekchenGrau: fall('Fenster', 'Häkchen wird nach einer Änderung nicht blau',
    [["dlg.querySelector('#dlgOk')?.classList.toggle('primary', Boolean(sheetDirty?.()) && !dlg.querySelector('.ad-guidedform-on'));", "dlg.querySelector('#dlgOk')?.classList.toggle('primary', false);"]],
    /R-4\.4 Häkchen wird nach einer Änderung nicht blau/),
  // seit 4.67.0 (APD-136, AD-Bean sourcehighlight, Gegenprobe zu S-9 und S-10)
  quelleNichtGetoent: fall('Hervorgehobene Quelle', 'sourceItem tönt die Quelle nicht (ohne on)',
    [["  const toenen = item => finde(item)?.classList.add('on');", "  const toenen = item => {};"]], /APD-136\/S-9 /),
  releaseGibtNichtFrei: fall('Hervorgehobene Quelle', 'release gibt die Quelle nicht frei',
    [["      freigeben(item); melde(item, false);", "      melde(item, false);"]], /APD-136\/S-10 /),
  // seit 4.70.2 (P-124/F-2): refresh merkt sich den Tausch nicht – release(alt) findet das neu aufgebaute Element nicht
  // seit 5.15.0 an den neuen Code von refresh angepasst (APD-149/J-13: die Quelle behält ihren Platz in der Reihenfolge)
  tauschVergessen: fall('Hervorgehobene Quelle', 'refresh merkt sich den Tausch alt → neu nicht',
    [["getauscht.set(item, neu); return neu;", "return neu;"]], /P-124\/F-2 /),
},
// B-3.3 Schritt 2 (APD-135/F-9, seit 4.69.0): je Baustein ein Fehler, den bis Reiselogbuch 3.58.1 nur die Prüfungen der App mit Feldern fanden
// (regeln-ablauf, ablauf-feld-cursor, ablauf-bedienung; die Nachweis-Tabelle kommt mit dem Streichen in der App). zeichen = die Meldung der Prüffunktion.
felder: {
  keinX: fall('ⓧ', 'ⓧ erscheint nicht (Schaltfläche ohne Klasse ad-field-clear)', [["fxBtn.className = 'ad-field-clear';", "fxBtn.className = 'ad-field-clear-aus';"]], /R-5\.6 #f(Title|Text): kein ⓧ/),
  cursorVorn: fall('Cursor', 'Cursor bleibt beim Aktivieren an der angetippten Stelle (nicht am Ende)',
    [["const ceEnde = f => { try { const n = f.value.length;", "const ceEnde = f => { return; try { const n = f.value.length;"]], /R-5\.11 APD-126\/B-[13] /),
  ohneInvalid: fall('Feldfehler', 'fehlerhaftes Feld ohne aria-invalid', [["if (text) f.setAttribute('aria-invalid', 'true'); else f.removeAttribute('aria-invalid');",
    "f.removeAttribute('aria-invalid');"]], /R-5\.3 fehlerhaftes Feld ohne aria-invalid/),
  kleinAmAnfang: fall('Großschreibung', 'kein Großbuchstabe am Zeilenanfang', [["dlg.addEventListener('beforeinput', capBefore);\n      dlg.addEventListener('input', autoCapital);", ""]],
    /R-5\.2 Großbuchstaben fehlen/),
  enterBleibt: fall('Eingabetaste', 'Eingabetaste schließt die Tastatur im einzeiligen Feld nicht', [["        e.preventDefault();\n        e.target.blur();\n      });", "      });"]],
    /R-5\.5 #fTitle: Eingabetaste schließt/),
  doppelLeer: fall('Leerzeichen', 'doppelte Leerzeichen beim Tippen', [["if (blank(f.value.charAt(f.selectionStart - 1)) || blank(f.value.charAt(f.selectionEnd))) e.preventDefault();", ""]],
    /R-5\.2 doppelte Leerzeichen/),
  waechstNicht: fall('Textfeld wächst', 'Textfeld wächst nicht mit', [["ta.style.height = (ta.scrollHeight + 2) + 'px';", "ta.style.height = '';"]], /R-5\.2 APD-126\/B-[4-7] /),
},
// seit 5.6.0 (APD-142/Q-9): die Pfeile der AD-Bean searchfield sind am Rand nicht gesperrt und laufen vom letzten zum ersten Treffer um (und umgekehrt) –
// checkSearch meldet den Umlauf
suche: {
  umlauf: fall('Suche', 'Pfeile der Suche laufen um', [['const n = treffer().length, next = stand.index + dir;', 'const n = treffer().length, next = (stand.index + dir + n) % n;'],
    ["teil('sprev').disabled = !n || stand.index <= 0;\n    teil('snext').disabled = !n || stand.index >= n - 1;", "teil('sprev').disabled = !n;\n    teil('snext').disabled = !n;"]],
    /R-2\.3 Pfeil nach (oben|unten) beim (ersten|letzten) Treffer springt um/),
  // seit 5.13.0 (APD-135/T-43, APD-135 Schritt 4): Neuaufbau – setHtml ersetzt auch das Feld mit dem Fokus (das Suchfeld); setHtml bleibt eine Funktion der Schnittstelle
  setHtml: fall('Neuaufbau', 'setHtml ersetzt das Feld mit dem Fokus (Suchfeld)',
    [["  if (!f?.matches?.('input, textarea') || !el.contains(f) || !f.id || !tpl.content.getElementById(f.id)) {", '  if (true) {']],
    /R-2\.3 .*beim Tippen .*wird das Suchfeld ersetzt/),
  // seit 5.18.0 (APD-166): Fehler in der Vorlage statt in ui.js (vorlage: […]) – der Filter bis 5.17.0 über Titel und alle Unterpunkte zusammen
  alterFilter: { ...fall('Liste', 'die Liste der Vorlage filtert über Titel und alle Unterpunkte zusammen (0 Treffer)', [], /R-2\.3 APD-166\/T-1 /),
    vorlage: [['all.filter(e => listSearch.resultCountOf(e) > 0)', "all.filter(e => AD.findsAll([e.title, ...Object.values(e.sub).map(s => s.text)].join('\\n'), words))"]] },
} };
const gpFall = () => (process.env.PRUEF_GEGENPROBE || '').match(/^pruefseite:(.+)$/)?.[1] || null;
const gpSuche = name => name && Object.values(GEGENPROBEN_PRUEFSEITE).map(t => t[name]).find(Boolean);
const gegenFehlt = [];
// Text der Vorlage, seit 5.18.0 (APD-166) mit dem Fehler einer Gegenprobe (vorlage: […]); die Stelle muss genau einmal vorkommen
function vorlageText(fehler) {
  let t = lies(VORLAGE); const g = gpSuche(fehler);
  for (const [alt, neu] of g?.vorlage || []) {
    if (t.split(alt).length !== 2) { gegenFehlt.push(`${g.baustein}: Stelle ${alt.slice(0, 60)} ${t.split(alt).length - 1}-mal in der Vorlage`); continue; }
    t = t.replace(alt, () => neu);
  }
  return t;
}

// ui.js mit eingeschleustem Fehler; eine Stelle, die nicht genau einmal vorkommt, wird gemeldet (die Gegenprobe wäre sonst wertlos).
function uiText(fehler) {
  let t = lies(path.join(basis, 'ui.js'));
  const g = gpSuche(fehler);
  if (fehler && !g) gegenFehlt.push(`unbekannter Fehler ‚${fehler}‘`);
  for (const [alt, neu] of g?.ersetze || []) {
    const n = typeof alt === 'string' ? t.split(alt).length - 1 : (t.match(new RegExp(alt.source, 'g')) || []).length;
    if (n !== 1) { gegenFehlt.push(`${g.baustein}: Stelle ${String(alt).slice(0, 60)} ${n}-mal`); continue; }
    t = t.replace(alt, () => neu);
  }
  return t;
}

// Mindestseite aus dem Text der Vorlage (APD-135/E-4): <head>, #dlg, #msg und ui.js bleiben, das Skript der App wird durch die Platzhalter
// ersetzt, die ui.js braucht (render; seit 5.11.0 ohne db und save – ui.js liest die Darstellung aus der AD-Bean storage, ohne sie gilt ‚auto‘, APD-142/W-21), und ein globales sync für checkSync – seit 4.66.0 ohne subAt (Standardwert `${sub}At`, APD-136 b2,
// APD-136/V-3; ohne Standardwert landen die Zeitpunkte der Unterpunkte unter ‚undefined‘ und der Abgleichbericht zeigt sie als Feld, R-9.4).
// Fehlt #dlg oder #msg, wirft sie.
export function mindestseiteHtml(vorlage = lies(VORLAGE)) {
  const teil = (re, was) => { const m = vorlage.match(re); if (!m) throw new Error(`Mindestseite: der Vorlage fehlt ${was}`); return m[0]; };
  const head = teil(/<head>[\s\S]*?<\/head>/, '<head>');
  const dlg = teil(/<dialog id="dlg"[^>]*><\/dialog>/, '#dlg'), msg = teil(/<dialog id="msg"[^>]*><\/dialog>/, '#msg');
  const ui = teil(/<script src="[^"]*ui\.js"><\/script>/, 'ui.js');
  return `<!doctype html>\n<html lang="de">\n${head}\n<body>\n${dlg}\n${msg}\n${ui}\n<script>\n'use strict';\n` +
    "function render() {}\nconst sync = AD.createSync({ list: 'items', sub: 'sub' });\n</script>\n</body>\n</html>\n";
}

// Prüfseite über einen eigenen Ursprung (http://pruefseite.test/), damit localStorage gilt und p.route jede Datei liefern kann.
async function bereite(p, fehler, seite) {
  await p.route(u => u.href.startsWith(URSPRUNG), r => {
    const u = new URL(r.request().url());
    if (u.pathname === '/template/index.html') return r.fulfill({ contentType: 'text/html; charset=utf-8', body: vorlageText(fehler) });
    if (u.pathname === '/template/mindestseite.html') return r.fulfill({ contentType: 'text/html; charset=utf-8', body: seite });
    if (u.pathname.endsWith('/ui.js')) return r.fulfill({ contentType: 'text/javascript; charset=utf-8', body: uiText(fehler) });
    if (u.pathname.endsWith('/design.css')) return r.fulfill({ contentType: 'text/css; charset=utf-8', body: lies(path.join(basis, 'design.css')) });
    return r.fulfill({ status: 404, body: '' });
  });
}
export async function oeffneVorlage(p, { daten = datenNeutral(), fehler = gpFall() } = {}) {
  await bereite(p, fehler, '');
  // die Daten nur beim ersten Laden setzen – ein Neuladen behält, was die Seite gespeichert hat
  await p.addInitScript(([k, d]) => { if (!sessionStorage.getItem('__pruefDaten')) { localStorage.setItem(k, d); sessionStorage.setItem('__pruefDaten', '1'); } },
    [SPEICHER, JSON.stringify(daten)]);
  await p.goto(URSPRUNG + 'template/index.html');
  await p.waitForFunction(() => document.querySelector('#side:not([hidden]), #app #bar'), null, { timeout: 5000 }).catch(() => {});
  return p;
}
export async function oeffneMindestseite(p, { fehler = gpFall() } = {}) {
  await bereite(p, fehler, mindestseiteHtml());
  await p.goto(URSPRUNG + 'template/mindestseite.html');
  return p;
}

// Gruppe A (APD-135/E-3 bis E-5): Werte der Bausteine auf der Mindestseite – je Baustein feste Beispiele.
export async function checkWerte(p) {
  const errors = [], E = (regel, baustein, t) => errors.push(`${regel} ${baustein}: ${t}`);
  for (const f of gegenFehlt.splice(0)) E('R-10.3', 'Gegenprobe', f);
  // Mindestseite: nur #dlg, #msg, Platzhalter und sync; ohne #dlg wirft die Ableitung
  const m = await p.evaluate(() => ({ dlg: !!document.getElementById('dlg'), msg: !!document.getElementById('msg'), app: !!document.getElementById('app'),
    sync: typeof sync === 'object' && !!sync.config, storage: !!AD.storage }));
  if (!m.dlg || !m.msg || m.app || !m.sync || m.storage) E('R-10.3', 'Mindestseite', `Aufbau ${JSON.stringify(m)}, soll #dlg, #msg, sync, keine AD-Bean storage und kein #app`);
  let wirft = '';
  try { mindestseiteHtml(lies(VORLAGE).replace(/<dialog id="dlg"[^>]*><\/dialog>/, '')); } catch (e) { wirft = e.message; }
  if (!/fehlt #dlg/.test(wirft)) E('R-10.3', 'Mindestseite', `Vorlage ohne #dlg ergibt keinen Fehler (${wirft || 'keiner'})`);

  // Version (R-10.3): AD_VERSION = --ad-version = Fassung; die Vorlage braucht dieselbe (AD_NEEDED)
  const v = await p.evaluate(() => ({ js: typeof AD.AD_VERSION === 'string' ? AD.AD_VERSION : '–',
    css: getComputedStyle(document.documentElement).getPropertyValue('--ad-version').trim().replace(/"/g, '') }));
  if (v.js !== FASSUNG || v.css !== FASSUNG) E('R-10.3', 'Version', `AD_VERSION ${v.js}, --ad-version ${v.css || '–'}, soll beide ${FASSUNG}`);
  const needed = lies(VORLAGE).match(/const AD_NEEDED = '([\d.]+)'/)?.[1];
  if (needed !== FASSUNG) E('R-10.3', 'Version', `Vorlage braucht AppDesign ${needed || '–'}, soll ${FASSUNG}`);
  // APD-142/A-8 (seit 5.4.0): die Vorlage nutzt die AD-Bean application – direkt nach AD_NEEDED angelegt (ohne sw.js: serviceWorker ''), Versionszeile
  // und Start über die Bean; kein eigenes adLoaded, keine eigene Versionsprüfung, kein eigener Aufruf der Darstellung beim Start (bis 5.12.1 AD.applyTheme)
  const vtext = lies(VORLAGE), nachNeeded = vtext.split(/^const AD_NEEDED = '[\d.]+';[^\n]*\n/m)[1] ?? '';
  if (!/^(?:\s*\/\/[^\n]*\n|\s*\n)*\s*const application = AD\.createApplication\(\{[^\n]*serviceWorker: ''[^\n]*\}\);/.test(nachNeeded))
    E('R-10.3', 'application', 'die Vorlage legt die AD-Bean application nicht direkt nach AD_NEEDED an (const application = AD.createApplication({ …, serviceWorker: \'\' }))');
  if (/adLoaded|Neue Version wird geladen/.test(vtext)) E('R-10.3', 'application', 'die Vorlage prüft die Version noch selbst (adLoaded bzw. eigener Hinweis) – das macht die AD-Bean application');
  if (!/application\.versionItem\(\)/.test(vtext)) E('R-10.3', 'application', 'die Versionszeile der Vorlage kommt nicht aus application.versionItem()');
  if (!/^application\.launch\(\);$/m.test(vtext) || /^AD\.appearance\.refresh\(\);$/m.test(vtext)) E('R-10.3', 'application', 'der Start der Vorlage läuft nicht über application.launch()');

  const r = await p.evaluate(() => {
    const dom = html => { const d = document.createElement('div'); d.innerHTML = html; return d; };
    const svg = html => { const d = dom(html), s = d.firstElementChild;
      return { n: d.childNodes.length, tag: s?.tagName.toLowerCase(), ic: !!s?.classList.contains('ic'), hidden: s?.getAttribute('aria-hidden'), pfade: s?.querySelectorAll('path, circle, rect').length || 0 }; };
    const leer = html => { const d = dom(html).firstElementChild;
      return { cls: d?.className, sym: !!d?.querySelector(':scope > svg.ic.sym[aria-hidden="true"]'), h3: d?.querySelector(':scope > h3')?.textContent ?? null,
        p: d?.querySelector(':scope > p')?.textContent ?? null, knopf: d?.querySelector(':scope > button.leer-knopf')?.id ?? null, knopfText: d?.querySelector(':scope > button')?.textContent ?? null }; };
    const datei = AD.backupFileOf('Neue App', { items: [{ id: 'x', title: 'A & B', sub: { u001: { text: '„Zitat“ 👍🏽' } } }], deleted: [] });
    return {
      icon: svg(AD.ic('pencil')), iconUnbekannt: (() => { const alt = console.error; let meldung = ''; console.error = (...a) => { meldung = a.join(' '); };
        try { return { html: AD.ic('gibt-es-nicht'), meldung }; } finally { console.error = alt; } })(), symbole: Object.keys(AD.ICONS), ellipsis: dom(AD.ic('ellipsis')).firstElementChild?.hasAttribute('data-mehr'),
      leer: leer(AD.contentUnavailableHtml({ icon: 'calendar', title: 'Noch nichts <b>', description: 'Ein Satz & mehr.', actions: { id: 'leerNeu', label: 'Neu' } })),
      leerKlein: leer(AD.contentUnavailableHtml({ icon: 'book-open', title: 'Noch kein Eintrag', compact: true })), leerSearch: leer(AD.searchUnavailableHtml('a<b')),
      esc: AD.esc(`<a href="x">&'`), escLeer: AD.esc(null), breakable: [AD.breakable('kurz'), AD.breakable('a'.repeat(22)), AD.breakable('🤷🏻‍♂️'.repeat(21))],
      iconText: AD.iconText('☀️', 'Sonne & Mond'), aufz: AD.listHtml(['8×☀️', ['Hotel Krone', '(120,00 €)'], 'Ende']),
      thousands: [AD.thousands(4850), AD.thousands(1234567), AD.thousands('12'), AD.thousands(999.6)], money: [AD.money(4850), AD.money(0.5), AD.money(1234.567), AD.money('x')],
      euro: [AD.formatEuro(4850), AD.formatEuro(0)],
      mark: [AD.markWords('Café Crème in Zürich', AD.searchWords('cafe zurich')), AD.markWords('Sydney', []), AD.markWords('A &amp; B', AD.searchWords('&'))],
      css: AD.outputCss('.rt'), share: ['shared', 'downloaded', 'aborted', 'error'].map(k => AD.shareResultText(k, 'Neue App 2026.11.19 10.05.html')),
      datei: { name: datei.name, type: datei.type, content: datei.content },
    };
  });
  // Icons (R-1.8): svg.ic mit aria-hidden; unbekannter Name gibt kein kaputtes Markup (genau ein svg, nichts daneben)
  if (r.icon.n !== 1 || r.icon.tag !== 'svg' || !r.icon.ic || r.icon.hidden !== 'true' || !r.icon.pfade) E('R-1.8', 'Icons', `ic('pencil') ergibt ${JSON.stringify(r.icon)}, soll ein svg.ic mit aria-hidden="true" und Pfaden`);
  // seit 4.66.0 (APD-136/V-4): ein unbekannter Name gibt kein svg und einen Konsolenfehler mit dem Namen
  if (r.iconUnbekannt.html !== '' || !/ic: unbekanntes Symbol ‚gibt-es-nicht‘/.test(r.iconUnbekannt.meldung)) E('R-1.8', 'Icons', `ic('gibt-es-nicht') ergibt ‚${r.iconUnbekannt.html.slice(0, 80)}‘ mit Meldung ‚${r.iconUnbekannt.meldung}‘, soll kein svg und ‚ic: unbekanntes Symbol ‚gibt-es-nicht‘‘`);
  // seit 4.66.0 (APD-136/V-5): jeder Name in ic('…') in ui.js (wie die Seite es lädt), in der Vorlage und in der App steht in ICONS
  const quellen = [['ui.js', await p.evaluate(async () => (await fetch(document.querySelector('script[src$="ui.js"]').src)).text())], ['Vorlage', lies(VORLAGE)]];
  const appHtml = path.join(process.cwd(), 'index.html');
  if (existsSync(appHtml) && /AD_NEEDED/.test(readFileSync(appHtml, 'utf8'))) quellen.push(['App', readFileSync(appHtml, 'utf8')]);
  for (const [wo, text] of quellen) for (const n of new Set([...text.matchAll(/\bic\('([\w-]+)'/g)].map(m => m[1])))
    if (!r.symbole.includes(n)) E('R-1.8', 'Icons', `${wo}: ic('${n}') – das Symbol steht nicht in ICONS`);
  if (!r.ellipsis) E('R-1.8', 'Icons', 'ic(\'ellipsis\') ohne data-mehr (Mehr-Schaltfläche kippt nicht, R-4.1)');
  // Leerer Zustand (R-7.7): Symbol, Titel als Überschrift, Satz, getönte Schaltfläche; klein nur Symbol und Titel; Suche mit dem Begriff als Text
  const L = r.leer;
  if (L.cls !== 'leer' || !L.sym || L.h3 !== 'Noch nichts <b>' || L.p !== 'Ein Satz & mehr.' || L.knopf !== 'leerNeu' || L.knopfText !== 'Neu')
    E('R-7.7', 'Leerer Zustand', `contentUnavailableHtml ergibt ${JSON.stringify(L)}`);
  if (r.leerKlein.cls !== 'leer klein' || !r.leerKlein.sym || r.leerKlein.h3 !== 'Noch kein Eintrag' || r.leerKlein.p !== null || r.leerKlein.knopf !== null)
    E('R-7.7', 'Leerer Zustand', `contentUnavailableHtml compact ergibt ${JSON.stringify(r.leerKlein)}`);
  if (r.leerSearch.cls !== 'leer suche' || !r.leerSearch.sym || r.leerSearch.h3 !== 'Keine Treffer für ‚a<b‘' || !r.leerSearch.p)
    E('R-7.7', 'Leerer Zustand', `searchUnavailableHtml ergibt ${JSON.stringify(r.leerSearch)}`);
  // Hilfen: esc (R-10.1), breakable (R-6.3), iconText und listHtml (R-10.5), Beträge ‚4.850,00 €‘ (R-5.1)
  if (r.esc !== '&lt;a href=&quot;x&quot;&gt;&amp;&#39;' || r.escLeer !== '') E('R-10.1', 'Hilfen', `esc ergibt ‚${r.esc}‘ bzw. ‚${r.escLeer}‘`);
  const [bk, ba, bs] = r.breakable;
  if (bk !== 'kurz' || ba !== 'a'.repeat(22).split('').join('​') || bs.split('​').length !== 21 || bs.replaceAll('​', '') !== '🤷🏻‍♂️'.repeat(21))
    E('R-6.3', 'Hilfen', `breakable bricht nicht nach jedem Zeichen eines langen Worts (${JSON.stringify(r.breakable.map(x => x.split('​').length))})`);
  if (r.iconText !== '<span class="ict">☀️ Sonne &amp; Mond</span>') E('R-10.5', 'Hilfen', `iconText ergibt ‚${r.iconText}‘`);
  if (r.aufz !== '<span class="ict az">8×☀️<span class="az-n"> ·</span></span> <span class="ict az">Hotel Krone<span class="az-n"> (120,00 €) ·</span></span> <span class="ict az">Ende</span>')
    E('R-10.5', 'Hilfen', `listHtml ergibt ‚${r.aufz}‘`);
  const soll = { thousands: ['4.850', '1.234.567', '12', '1.000'], money: ['4.850,00', '0,50', '1.234,57', '0,00'], euro: ['4.850,00 €', '0,00 €'] };
  for (const k of Object.keys(soll)) if (JSON.stringify(r[k]) !== JSON.stringify(soll[k])) E('R-5.1', 'Hilfen', `${k} ergibt ${JSON.stringify(r[k])}, soll ${JSON.stringify(soll[k])}`);
  // Suche (R-2.3): Wörter, „…“, Akzente (wie ablauf-suche-woerter) und markWords
  for (const f of await checkSearchWords(p)) E('R-2.3', 'Suche', f.replace(/^R-2\.3 /, ''));
  if (r.mark[0] !== '<mark>Café</mark> Crème in <mark>Zürich</mark>' || r.mark[1] !== 'Sydney' || r.mark[2] !== 'A <mark>&amp;</mark> B')
    E('R-2.3', 'Suche', `markWords ergibt ${JSON.stringify(r.mark)}`);
  // Teilen: Mustertabelle (R-6.2) und Hinweisfenster mit Dateinamen (R-10.8)
  for (const s of ['.rt { font: 11pt/1.4', '.rt table.grid thead th { background: linear-gradient(to bottom, #ffffff 0%, #ffffff 25%, #f6f6f6 50%, #e9e9e9 75%, #d9d9d9 100%)',
    '.rt table.grid tbody tr:nth-child(even) { background: #f5f5f5; }', '.rt table.grid tr { break-inside: avoid; }', 'border: 1px solid #999'])
    if (!r.css.includes(s)) E('R-6.2', 'Teilen', `outputCss ohne ‚${s}‘`);
  const fname = '<b class="fname"><span class="fw">Neue</span> <span class="fw">App</span> <span class="fw">2026.11.19</span> <span class="fw">10.05.html</span></b>';
  r.share.forEach((t, i) => { if (!t.startsWith(i < 2 ? '✅ ' : '⚠️ ') || !t.includes(fname)) E('R-10.8', 'Teilen', `shareResultText(${['shared', 'downloaded', 'aborted', 'error'][i]}) ergibt ‚${t.slice(0, 160)}‘`); });
  // Backup: Dateiname (R-10.7), backupFileOf → readBackup ergibt dieselben Daten (R-9.1), Backup-Kachel heute/alt/nie/leer (R-9.1)
  if (!/^Ω Backup Neue App \d{4}\.\d{2}\.\d{2} \d{2}\.\d{2}\.json$/.test(r.datei.name) || r.datei.type !== 'json') E('R-10.7', 'Backup', `Dateiname ‚${r.datei.name}‘ (${r.datei.type})`);
  const rund = await p.evaluate(async c => { try { const f = new File([c], 'b.json', { type: 'application/json' }); const x = await AD.readBackup(f, 'items');
    let fremd = ''; try { await AD.readBackup(new File(['{"trips":[]}'], 'c.json'), 'items'); } catch (e) { fremd = e.message; }
    return { data: x.data, at: typeof x.savedAt, on: typeof x.savedOn, fremd }; } catch (e) { return { fehler: e.message }; } }, r.datei.content);
  const sollDaten = { items: [{ id: 'x', title: 'A & B', sub: { u001: { text: '„Zitat“ 👍🏽' } } }], deleted: [] };
  if (rund.fehler || JSON.stringify(rund.data) !== JSON.stringify(sollDaten) || rund.at !== 'number' || rund.on !== 'string')
    E('R-9.1', 'Backup', `readBackup(backupFileOf(…)) ergibt ${JSON.stringify(rund).slice(0, 200)}, soll dieselben Daten mit savedAt und savedOn getrennt`);
  if (!/kein Backup dieser App/.test(rund.fremd || '')) E('R-9.1', 'Backup', `Backup einer anderen App wird gelesen (${rund.fremd || 'kein Fehler'})`);
  const jetzt = await p.evaluate(() => Date.now()), [heute, alt, nie, leer] = await kachelHtml(p, [[jetzt], [jetzt - 3 * 864e5], [0], [0, true]]);
  const K = { heute, alt, nie, leer }, kachel = t => /class="bhint"/.test(t) && /id="hintBackup"/.test(t);
  if (kachel(K.heute) || !kachel(K.alt) || !kachel(K.nie) || kachel(K.leer) || ![K.heute, K.alt, K.nie, K.leer].every(t => t.startsWith('<div class="side-foot">'))
    || !/Noch kein Backup erstellt\./.test(K.nie) || !/Letztes Backup erstellt am \d{2}\.\d{2}\.\d{4} um \d{2}:\d{2}/.test(K.alt))
    E('R-9.1', 'Backup', `tileHtml: Kachel heute ${kachel(K.heute)}, alt ${kachel(K.alt)}, nie ${kachel(K.nie)}, ohne Einträge ${kachel(K.leer)} – soll nur alt und nie`);
  // Abgleich (R-9.2 bis R-9.4): alle Fälle wie abgleich-regeln, mit sync der Mindestseite
  for (const f of await checkSync(p)) E((f.match(/^R-9\.\d/) || ['R-9.3'])[0], 'Abgleich', f.replace(/^R-9\.\d /, ''));
  return errors;
}

// APD-135/E-2: die Vorlage in iPad quer/hoch, iPhone hoch/quer, hell und dunkel, leer und mit 60 Unterpunkten – Grundregeln nach jedem Schritt
// (t.schritt), ohne Skriptfehler (pruefe.mjs meldet sie); dazu Menü, Kontextmenü, Fenster und Sprechblase im iPad quer und iPhone hoch.
async function vorlageAnsichten(t, b) {
  for (const ansicht of ['iPad quer', 'iPad hoch', 'iPhone hoch', 'iPhone quer']) for (const theme of ['light', 'dark']) for (const voll of [false, true]) {
    const p = await t.seite(b, ansicht, { theme });
    p.setDefaultTimeout(8000);   // ein Fehler soll nicht 30 s je Handlung hängen
    const wo = voll ? 'mit 60 Unterpunkten' : 'leer';
    await t.schritt(p, `Vorlage ${wo}`, () => oeffneVorlage(p, { daten: voll ? datenNeutral(60) : DATEN_LEER }));
    const phone = ansicht.startsWith('iPhone');
    if (voll) {
      t.ist(`Einträge in der Liste (${wo})`, await p.locator('#side .side-row').count(), 3, 'R-7.2');
      if (phone) await t.schritt(p, 'Eintrag öffnen', async () => { await p.click('#side .side-row[data-id="a1"]'); await p.waitForSelector('#app #back'); });
      t.ist(`Unterpunkte im Inhalt (${wo})`, await p.locator('#rolle [data-day]').count(), 60, 'R-7.4');
      if (theme === 'light' && (ansicht === 'iPad quer' || ansicht === 'iPhone hoch')) {
        await t.schritt(p, 'Mehr-Menü des Eintrags', () => p.click('#mainMore'));
        await t.schritt(p, 'Fenster ‚Eintrag bearbeiten‘', () => p.click('.menu .mi:has-text("Eintrag bearbeiten")'));
        await t.schritt(p, 'Fenster schließen', () => p.click('#dlgX'));
        await t.schritt(p, 'Sprechblase ‚Eintrag löschen‘', async () => { await p.click('#mainMore'); await p.click('.menu .mi:has-text("Eintrag löschen")'); });
        await t.schritt(p, 'Abbrechen', () => p.click('.pop button:has-text("Abbrechen")'));
        t.ist('nichts gelöscht', await p.evaluate(() => JSON.parse(localStorage.getItem('neueapp.v1')).items.length), 3, 'R-4.4');
      }
    } else t.ist(`leerer Zustand (${wo})`, await p.evaluate(() => document.querySelector('.leer h3')?.textContent ?? null), 'Noch kein Eintrag', 'R-7.7');
    await p.close();
  }
}

// APD-142/T-10 (seit 5.10.0, R-8.1, AD-Bean scrollanchor; Testfall-Liste notes/APD-142 0037 Möglichkeiten scrollanchor.md Abschnitt 3): die Liste der Vorlage
// (30 Einträge) gerollt, am iPad drehen – quer → hoch → quer und hoch → quer → hoch, Fenster wie am iPad gemessen und die Seitenleiste mit ihrer neuen
// Höhe erst nach resize (Safari-Modell festNachResize, wie Reiselogbuch ablauf-seitenleiste-drehen): oben steht derselbe Eintrag im selben Abstand (±2 px)
// wie vor dem ersten Drehen (sideStands, hig.mjs; in der anderen Lage genügt bei zu kurzem Rollweg: Liste am Ende, der Eintrag ganz sichtbar). Gemessen
// im Endzustand: keine Animation, Lage der Liste über zwei Bilder gleich (höchstens 3 s). Grundregeln nach jedem Drehen. Gegenprobe werte:drehen.
const IPAD_GEMESSEN = { quer: { width: 1194, height: 802 }, hoch: { width: 834, height: 1162 } };
async function vorlageDrehen(t, b) {
  const daten = datenEintraege(Array.from({ length: 30 }, (_, i) => ({ id: `e${String(i + 1).padStart(2, '0')}`, title: `Eintrag ${String(i + 1).padStart(2, '0')}`, n: 2 })));
  const still = p => p.evaluate(async () => {
    const lage = () => { const l = document.querySelector('#side .side-list'); return l ? `${l.scrollTop}|${l.clientHeight}|${l.querySelector('[data-id]')?.getBoundingClientRect().top}` : '-'; };
    const bild = () => new Promise(r => requestAnimationFrame(() => r()));
    const ende = performance.now() + 3000;
    for (let vor = lage(); performance.now() < ende;) {
      await bild(); await bild();
      const jetzt = lage();
      if (jetzt === vor && !document.getAnimations().some(a => a.playState === 'running')) return true;
      vor = jetzt;
    }
    return false;
  });
  for (const start of ['quer', 'hoch']) {
    const p = await t.seite(b, `iPad ${start}`, { theme: 'light' });
    p.setDefaultTimeout(8000);
    const anders = start === 'quer' ? 'hoch' : 'quer';
    try {
      await p.setViewportSize(IPAD_GEMESSEN[start]);
      await vorlageStart(p, daten);
      if (!await p.locator('#side .side-list').isVisible().catch(() => false)) {
        await p.click('[data-side-toggle]'); await bis(p, `!!document.querySelector('#side .side-list')?.clientHeight && ${RUHE}`, 'Seitenleiste offen'); await navFertig(p);
      }
      await p.locator('#side .side-list').evaluate(l => { l.scrollTop = 400; l.dispatchEvent(new Event('scroll')); });
      await still(p);
      const vor0 = await p.evaluate(sideListState, [null, null]);
      t.wahr(`APD-142/T-10 iPad ${start}: die Liste ist gerollt (${vor0 ? `scrollTop ${vor0.top} von ${vor0.max}` : 'keine Liste'})`, !!vor0 && vor0.top > 100, 'R-8.1');
      for (const [i, lage] of [[1, anders], [2, start]]) {
        await t.schritt(p, `APD-142/T-10 ${start} → ${anders} → ${start}: ${i}. Drehen (${lage})`, async () => {
          await festNachResize(p, IPAD_GEMESSEN[lage]);
          if (!await still(p)) throw new Error('die Liste kommt nach dem Drehen nicht zur Ruhe (3 s)');
        });
        const nach = await p.evaluate(sideListState, [null, vor0?.oben]);
        t.ist(`APD-142/T-10 Vorlage, Liste gerollt, iPad ${start} → ${anders} → ${start}, ${i}. Drehen: Liste steht (oben derselbe Eintrag wie vor dem ersten Drehen, ±2 px) – vor dem ersten Drehen ${JSON.stringify(vor0 && { top: vor0.top, oben: vor0.oben, ab: vor0.ab })}`,
          nach && { top: nach.top, max: nach.max, oben: nach.oben, ab: nach.ab, vorSichtbar: nach.vorSichtbar }, x => !!x && sideStands(vor0, { ...nach }, i === 2), 'R-8.1');
      }
    } catch (e) { t.fehler('', `APD-142/T-10 iPad ${start}: Ablauf bricht ab – ${e.message.split('\n')[0]}`); }
    await p.close();
  }
}

// APD-142/T-35 (seit 5.11.0, AD-Beans storage und backup; Testfall-Liste notes/APD-142 0040 Möglichkeiten backup und storage.md Abschnitt 3): die Vorlage
// mit 3 Einträgen – Backup erstellen und laden wie im Reiselogbuch (checkBackup: Mehr-Menü, Fenster ‚Backup‘, Kachel weg, Abfrage, Abbrechen, unlesbare Datei;
// Dateiname im Fenster am iPad quer), iPad quer und iPhone hoch. Am iPad quer vorher: der Satz zum Speicher im Mehr-Menü (noteItem, 15.4) und nach der Ausgabe
// ‚HTML‘ die Erinnerung an ein Backup (Designmodell 10, backup.remind) mit ‚Backup erstellen‘ – danach das Ergebnis im Kasten; nachher ‚Letztes Backup‘
// bleibt beim Laden (APD-142/T-27) und Speicher voll (APD-142/T-32). Gegenproben werte:geraet und werte:speicher.
async function vorlageBackup(t, b) {
  for (const ansicht of ['iPad quer', 'iPhone hoch']) {
    const p = await t.seite(b, ansicht, { theme: 'light' });
    p.setDefaultTimeout(8000);
    const wo = `APD-142/T-35 Vorlage ${ansicht}`, ipad = ansicht === 'iPad quer';
    try {
      const daten = datenNeutral(3);
      await vorlageStart(p, daten, null);
      if (ipad) {
        await t.schritt(p, `${wo}: Mehr-Menü`, async () => { await p.click('#sideMore'); await p.waitForTimeout(250); });
        t.ist(`${wo}: Satz zum Speicher im Mehr-Menü (15.4)`, await p.evaluate(() => document.querySelector('.menu')?.textContent || ''),
          /Die Daten bleiben in Safari gespeichert, solange die App auf dem Home-Bildschirm nicht entfernt wird\.|Safari kann die Daten bei Speichermangel löschen – bitte regelmäßig ein Backup erstellen\./, 'R-1.13');
        await p.keyboard.press('Escape'); await p.waitForTimeout(200);
        await t.schritt(p, `${wo}: Teilen → HTML`, async () => { await p.click('#shareBtn'); await p.waitForTimeout(250); await p.locator('.menu .mi', { hasText: 'HTML' }).click();
          await p.waitForSelector('#msg[open]'); await p.waitForTimeout(300); });
        const vor = await p.evaluate(() => ({ ergebnis: document.querySelector('#msg #result')?.textContent.trim() || '', erinnerung: document.querySelector('#msg #reminder')?.textContent.trim() || '',
          knopf: !!document.querySelector('#msg #reminder #backupNow') }));
        t.ist(`${wo}: nach ‚HTML‘ Ergebnis und Erinnerung an ein Backup mit ‚Backup erstellen‘ (Designmodell 10)`, vor,
          x => x.ergebnis.startsWith('✅') && x.erinnerung.startsWith('💾 Denk daran, auch ein Backup zu erstellen.') && x.knopf, 'R-9.1');
        if (vor.knopf) {
          await t.schritt(p, `${wo}: ‚Backup erstellen‘ in der Erinnerung`, async () => { await p.click('#msg #backupNow'); await p.waitForTimeout(500); });
          const nach = await p.evaluate(() => ({ text: document.querySelector('#msg #reminder')?.textContent.trim() || '', knopf: !!document.querySelector('#msg #reminder button'),
            last: JSON.parse(localStorage.getItem('neueapp.v1')).settings.lastBackup || 0 }));
          t.ist(`${wo}: nach ‚Backup erstellen‘ steht im Kasten das Ergebnis, ‚Letztes Backup‘ ist heute`, nach,
            x => /^✅ .*Ω Backup Neue App/.test(x.text) && !x.knopf && new Date(x.last).toDateString() === new Date().toDateString(), 'R-9.1');
        }
        for (let i = 0; i < 2 && await p.locator('#msg[open]').count(); i++) { await p.click('#msg [data-x]').catch(() => {}); await p.waitForTimeout(250); }
        // für checkBackup wieder ohne Backup heute (Kachel da)
        await p.evaluate(() => { const d = JSON.parse(localStorage.getItem('neueapp.v1')); delete d.settings.lastBackup; localStorage.setItem('neueapp.v1', JSON.stringify(d)); });
        await p.reload(); await p.waitForTimeout(500); await navFertig(p);
      }
      t.wahr(`${wo}: Backup-Kachel in der Seitenleiste`, await p.locator('#side .bhint #hintBackup').count() === 1, 'R-9.1');
      t.liste(await checkBackup(p, { menu: '#sideMore', list: 'items', dateiname: ipad, where: wo }));
      await t.schritt(p, `${wo}: nach Backup erstellen und laden`, async () => {});
      if (ipad) {
        t.liste(await checkBackupGeraet(p, { list: 'items', schluessel: SPEICHER, where: wo }));
        t.liste(await checkSpeicherVoll(p, { schluessel: SPEICHER, where: wo }));
      }
    } catch (e) { t.fehler('', `${wo}: Ablauf bricht ab – ${e.message.split('\n')[0]}`); }
    await p.close();
  }
}

// ---------- B-3.2 (APD-135/E-7 bis E-11): die 5 Abläufe auf der Prüfseite ----------
// Dieselben Fälle wie bis 3.57.6 in den Prüfdateien des Reiselogbuchs (ablauf-messung, -titel-blase, -titel-oben, -schicht-oben, -grossanzeige),
// nur auf der Vorlage mit neutralen Daten (Einträge mit Unterpunkten). Was nur das Reiselogbuch hat (Datum im Fenstertitel, Reisetitel, ‚nichts
// gelöscht‘ an db.trips, ‚Neues Reiselogbuch‘ beim Start ohne Daten), prüft die App in tests/ablauf-bausteine.mjs; hier stehen neutrale Entsprechungen.
// Jede Funktion (t, b) nimmt die Prüfung (pruefe.mjs) und den Browser; Ansichten, Textgrößen, ‚Bewegung reduzieren‘ und Grundregeln wie bisher.
const RUHE = '!document.getAnimations().some(a => a.playState === "running")';
const KOPF = '#bar .ad-navigationbar-title', FTITEL = '#dlg .dlg-head h3';
const tag = n => `u${String(n).padStart(3, '0')}`;
// Einträge für einen Ablauf: [{ id, title, n (Anzahl Unterpunkte), text(i) }] – ohne Backup-Kachel (lastBackup heute), lastItem = erster Eintrag
export function datenEintraege(liste, lastItem = liste[0]?.id) {
  return { items: liste.map(({ id, title, n = 0, text = i => `Text ${i}` }) => ({ id, title, sub: Object.fromEntries(Array.from({ length: n }, (_, i) => [tag(i + 1), { text: text(i + 1) }])) })),
    deleted: [], settings: { appearance: 'auto', lastBackup: Date.now(), ...(lastItem ? { lastItem } : {}) } };
}
// Textgröße vor dem Laden (wie die Einstellung ‚Textgröße‘ am Gerät; html font-size)
const groesse = px => { const s = () => { const e = document.createElement('style'); e.textContent = `html { font-size: ${px}px !important; }`; document.documentElement.prepend(e); };
  if (document.documentElement) s(); else new MutationObserver((m, o) => { if (document.documentElement) { o.disconnect(); s(); } }).observe(document, { childList: true }); };
const zustand = p => p.evaluate(() => `Fenster ${document.getElementById('dlg')?.open ? 'offen' : 'zu'}, Meldung ${document.getElementById('msg')?.open ? 'offen' : 'zu'}, laufend: ${document.getAnimations().filter(a => a.playState === 'running').map(a => a.animationName || a.transitionProperty || a.effect?.target?.className || '?').join(', ') || '–'}`).catch(() => '?');
const bis = async (p, bedingung, was) => { const m = await warteBis(p, bedingung, { was, max: 10000 }); if (m) throw new Error(`${m} (${await zustand(p)})`); };
// Vorlage öffnen; am iPhone (Startliste) den Eintrag id öffnen. Gewartet wird auf Zustände (warteBis), nie fest.
async function vorlageStart(p, daten, id = daten.settings.lastItem) {
  await oeffneVorlage(p, { daten });
  await bis(p, `document.readyState === 'complete' && !!document.querySelector('#side .side-row, #shareBtn') && ${RUHE}`, 'Vorlage aufgebaut'); await navFertig(p);
  if (id && await p.evaluate(() => AD.isPhone()) && await p.locator('#side.page').isVisible()) {
    await p.locator(`#side .side-row[data-id="${id}"]`).click(); await bis(p, `currentId === '${id}' && AD.splitview.topColumn === 'secondary' && !!document.querySelector('#shareBtn') && ${RUHE}`, 'Eintrag offen'); await navFertig(p);
  }
}
const fensterAuf = async p => { await bis(p, `document.getElementById('dlg').open && ${RUHE}`, 'Fenster offen'); await navFertig(p); };
// Fenster zu: das close-Ereignis kommt später als close() – erst danach baut die Vorlage neu auf (render, auch die Seitenleiste); gewartet wird
// darauf, sonst ersetzt der Neuaufbau mitten im nächsten Schritt die Liste, die eine Prüfung gerade beobachtet
const zuFenster = async p => { await p.evaluate(() => { window.__dlgZu = false; AD.dlg.addEventListener('close', () => setTimeout(() => { window.__dlgZu = true; }), { once: true });
  AD.dlg.close(); }); await bis(p, `window.__dlgZu && !document.getElementById('dlg').open && ${RUHE}`, 'Fenster zu'); await navFertig(p); };
// Inhalt eines Fensters zum Rollen: ist er zu kurz, verlängert ihn ein Platzhalter (nur in der Prüfung; Fenster der Vorlage haben ein Feld)
const fensterLang = p => p.evaluate(() => { const b = document.querySelector('#dlg .dlg-body'); if (b.scrollHeight - b.clientHeight < 400) { const d = document.createElement('div'); d.style.height = '1200px'; b.append(d); } });
const gespeichert = p => p.evaluate(k => JSON.parse(localStorage.getItem(k) || '{"items":[]}'), SPEICHER);

// APD-27/F-1 bis F-12 (R-1.6, checkMessung; seit APD-77 erst nach langem Drücken auf die Versionszeile): iPad quer, iPhone hoch dunkel, iPhone quer,
// je mit vielen Unterpunkten und leer. F10 leer: starten und teilen (neutral statt ‚Neues Reiselogbuch‘ beim Start – das prüft die App).
export async function ablaufMessung(t, b) {
  const daten = datenEintraege([{ id: 'a', title: 'Garten', n: 60, text: i => `Zitrone ${i} und Ausflug ans Meer` }, { id: 'b', title: 'Werkstatt' }]);
  for (const [w, h, cs, dev] of [[1194, 802, 'light', 'iPad quer'], [402, 812, 'dark', 'iPhone hoch dunkel'], [874, 402, 'light', 'iPhone quer']]) {
    for (const leer of [false, true]) {
      const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 700 || h < 500, colorScheme: cs, acceptDownloads: true });
      const p = await ctx.newPage(); t.ort = `${dev}${leer ? ' leer' : ''}`;
      p.setDefaultTimeout(10000);
      p.on('pageerror', e => t.fehler('', `Skriptfehler der Seite: ${e.message}`));
      try {
        await oeffneVorlage(p, { daten: leer ? DATEN_LEER : daten });
        await bis(p, `document.readyState === 'complete' && !!document.querySelector('#side .side-head') && ${RUHE}`, 'Vorlage aufgebaut'); await navFertig(p);
        const menu = async () => { if (!await p.locator('#sideMore').isVisible()) { await p.locator('#back, [data-side-toggle]').first().click(); await navFertig(p); await bis(p, RUHE, 'Seitenleiste offen'); } await p.click('#sideMore'); };
        if (leer) {   // F10: leere Vorlage – nach langem Drücken auf die Versionszeile starten, Menü zeigt ‚läuft‘, teilen liefert eine Datei
          await menu(); await bis(p, `!!document.querySelector('.menu .note.halten') && ${RUHE}`, 'Mehr-Menü offen');   // gemessen erst in der Endlage
          const v = await p.locator('.menu .note.halten').boundingBox();
          { const m = await langDruecken(p, { x: v.x + v.width / 2, y: v.y + v.height / 2 }, { ms: 900, offen: '.menu' }); if (m) throw new Error(m); }
          await p.locator('.menu .mi', { hasText: 'Messung starten' }).click(); await bis(p, '!!AD.measurement?.an', 'Messung läuft').catch(() => {});
          if (!await p.evaluate(() => AD.measurement?.an)) t.fehler('', 'R-1.6 leere Vorlage: ‚Messung starten‘ startet keine Messung');
          await menu(); await bis(p, `!!document.querySelector('.menu .mi') && ${RUHE}`, 'Mehr-Menü offen');
          const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 5000 }).catch(() => null), p.locator('.menu .mi', { hasText: 'Messung beenden und teilen' }).click()]);
          if (!dl) t.fehler('', 'R-1.6 leere Vorlage: ‚Messung beenden und teilen‘ liefert keine Datei');
        } else {
          const search = async () => { await sucheAuf(p, '#sideMore'); await bis(p, `!!document.querySelector('#lsearch') && ${RUHE}`, 'Suche offen'); return '#lsearch'; };
          t.liste(await checkMessung(p, { menu, search, secret: ['Garten', 'Werkstatt', 'Zitrone', 'Ausflug'], where: t.ort }));
        }
        await t.schritt(p, 'nach der Messung', async () => {});   // Grundregeln im Endzustand
      } catch (e) { t.fehler('', `Ablauf bricht ab: ${e.message.split('\n')[0]}`); }
      await ctx.close();
    }
  }
}

// APD-101/L-1 bis L-12 (R-2.5, checkTitelBlase): iPhone hoch bei größter Schrift (Text 53) – Kopfzeile (L-2), Fenster ‚Eintrag bearbeiten‘ (L-1),
// Fenster eines Unterpunkts (L-3, neutral: Titel ‚Unterpunkt 4‘), Titel mit 80 Zeichen (L-4); Antippen, Wandern, Rollen, Tipp daneben, Esc (L-6 bis L-10),
// L-8 neutral: nach den Tipps Fenster offen, Titel im Feld und gespeichert unverändert; Drehen (L-11); bei normaler Schrift in allen Ansichten zeigt
// ein ganz sichtbarer Titel (‚Kurz‘) nichts (L-5); Grundregeln nach jedem Schritt (L-12).
export async function ablaufTitelBlase(t, b) {
  const LANG = 'Ein sehr langer Titel eines Eintrags, der in keiner Kopfzeile und keinem Fenster Platz';   // 80 Zeichen
  const TITEL = 'Erster Eintrag mit Unterpunkten';
  const daten = id => datenEintraege([{ id: 'a', title: TITEL, n: 20, text: i => `Text ${i} am Hafen` }, { id: 'b', title: LANG }, { id: 'c', title: 'Kurz' }], id);
  // Die Fenstertitel der Vorlage (‚Eintrag bearbeiten‘, ‚Unterpunkt 4‘) passen bei Text 53 ganz hinein (im Reiselogbuch nicht: ‚Reiselogbuch
  // einstellen‘, ‚Do, 27.08.2026‘) – für L-1, L-3 und L-4 verlängert die Prüfung den Titel des offenen Fensters (nur in der Prüfung, wie der Platzhalter in H-3).
  const langerTitel = (p, zusatz) => p.evaluate(z => { const h = document.querySelector('#dlg .dlg-head h3'); h.textContent += z; }, zusatz);
  const pruefe = async (p, name, opts, soll) => {
    let r = { gekuerzt: false, errors: [] };
    await t.schritt(p, name, async () => { r = await checkTitelBlase(p, { ...opts, where: name }); t.liste(r.errors); });
    if (soll !== undefined) t.ist(`${name}: Titel gekürzt`, r.gekuerzt, soll, 'R-2.5');
    return r;
  };
  // L-1 bis L-3, L-6 bis L-11: iPhone hoch, größte Schrift
  {
    const p = await t.seite(b, 'iPhone hoch', { theme: 'light' });
    t.ort = 'iPhone hoch · Text 53';
    await p.addInitScript(groesse, 53);
    try {
      await vorlageStart(p, daten('a'));
      // L-2: Titel des Eintrags in der Kopfzeile; Tipp auf Teilen und Mehr schließt nur die Blase (kein Menü)
      await pruefe(p, `L-2 Kopfzeile ‚${TITEL}‘`, { sel: KOPF, daneben: ['#mainMore', '#shareBtn'], rollen: '#app > .rolle', esc: true }, true);
      // L-1: Fenster ‚Eintrag bearbeiten‘; Tipp auf x, Häkchen und Feld schließt nur die Blase (Fenster bleibt offen, nichts gespeichert)
      await p.evaluate(() => openItemDialog(getItem('a'))); await fensterAuf(p); await langerTitel(p, `: ${TITEL}`); await fensterLang(p);   // L-9 rollt den Inhalt
      await pruefe(p, 'L-1 Fenster ‚Eintrag bearbeiten‘', { sel: FTITEL, daneben: ['#dlgX', '#dlgOk', '#fTitle'], rollen: '#dlg .dlg-body', esc: true }, true);
      t.ist('L-8 nach den Tipps: Fenster offen, Titel im Feld und gespeichert unverändert',
        [await p.evaluate(() => AD.dlg.open), await p.inputValue('#fTitle'), (await gespeichert(p)).items.find(e => e.id === 'a')?.title], [true, TITEL, TITEL], 'R-2.5');
      // L-11: Drehen schließt die Blase; danach Grundregeln (oberster Eintrag bleibt) – t.schritt
      await titelLang(p, FTITEL);
      t.wahr('L-11 vor dem Drehen ist die Sprechblase offen', await titelBlaseOffen(p), 'R-2.5');
      await t.schritt(p, 'L-11 drehen (hoch → quer → hoch)', async () => {
        await p.setViewportSize({ width: 874, height: 402 }); await warteBis(p, `innerWidth === 874 && !document.querySelector('.ad-expansiontooltip') && ${RUHE}`, { max: 3000 });
        t.wahr('L-11 Drehen schließt die Sprechblase', !await titelBlaseOffen(p), 'R-2.5');
        await p.evaluate(() => { window.__gedreht = 0; }); await p.setViewportSize({ width: 402, height: 812 }); await bis(p, `innerWidth === 402 && ${RUHE} && (window.__gedreht = (window.__gedreht || 0) + 1) > 3`, 'zurückgedreht');
      });
      t.wahr('L-11 nach dem Drehen ist das Fenster noch offen', await p.evaluate(() => AD.dlg.open), 'R-2.5');
      await zuFenster(p);
      // L-3: Fenster eines Unterpunkts (neutral statt des Datums im Reiselogbuch)
      await p.evaluate(k => openSubDialog(getItem('a'), k), tag(4)); await fensterAuf(p);
      t.ist('L-3 Titel des Unterpunkts', await p.textContent(FTITEL), 'Unterpunkt 4', 'R-2.5');
      await langerTitel(p, ` von ‚${TITEL}‘`);
      await pruefe(p, 'L-3 Fenster eines Unterpunkts', { sel: FTITEL, daneben: ['#dlgX'], esc: true }, true);
      await zuFenster(p);
    } catch (e) { t.fehler('', `Ablauf bricht ab: ${e.message.split('\n')[0]}`); }
    await p.close();
  }
  // L-4: Titel mit 80 Zeichen – mehrzeilig, ganz sichtbar, über keiner Schaltfläche
  {
    const p = await t.seite(b, 'iPhone hoch', { theme: 'light' });
    t.ort = 'iPhone hoch · Text 53';
    await p.addInitScript(groesse, 53);
    try {
      await vorlageStart(p, daten('b'));
      await pruefe(p, 'L-4 Kopfzeile, Titel mit 80 Zeichen', { sel: KOPF, esc: false }, true);
      await titelLang(p, KOPF);
      const z = await p.evaluate(() => { const e = document.querySelector('.ad-expansiontooltip'); return e ? Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight)) : 0; });
      t.wahr(`L-4 der lange Titel steht mehrzeilig in der Sprechblase (${z} Zeilen)`, z >= 2, 'R-2.5');
      await p.keyboard.press('Escape');
      await p.evaluate(() => openItemDialog(getItem('b'))); await fensterAuf(p); await langerTitel(p, `: ${LANG}`);
      await pruefe(p, 'L-4 Fenster des langen Eintrags', { sel: FTITEL, daneben: ['#dlgX'], esc: false }, true);
      await zuFenster(p);
    } catch (e) { t.fehler('', `Ablauf bricht ab: ${e.message.split('\n')[0]}`); }
    await p.close();
  }
  // L-5: normale Schrift, alle Ansichten, kurzer Titel ‚Kurz‘ – ganz sichtbar, langes Drücken zeigt nichts
  for (const ansicht of ['iPad quer', 'iPad hoch', 'iPhone hoch', 'iPhone quer']) {
    const p = await t.seite(b, ansicht, { theme: 'light' });
    try {
      await vorlageStart(p, daten('c'));
      await pruefe(p, 'L-5 Kopfzeile', { sel: KOPF }, false);
      await p.evaluate(() => openItemDialog(getItem('c'))); await fensterAuf(p);
      await pruefe(p, 'L-5 Fenster ‚Eintrag bearbeiten‘', { sel: FTITEL }, false);
      await zuFenster(p);
    } catch (e) { t.fehler('', `Ablauf bricht ab: ${e.message.split('\n')[0]}`); }
    await p.close();
  }
}

// APD-62/H-1 bis H-9 (R-2.7, checkTitelOben): Titel antippen rollt den zugehörigen Bereich sanft ganz nach oben – Kopfzeile den Inhalt (H-1),
// Seitenleiste ihre Liste (H-2), Fenster-Kopfzeile den Inhalt des Fensters (H-3); schon oben nichts, langes Drücken nicht, Tipp hält an, ‚Bewegung
// reduzieren‘ sofort oben, während eines Seitenwechsels nichts – 4 Ansichten und 2 mit ‚Bewegung reduzieren‘. APD-109/C-1 bis C-9: alles im
// Safari-Modell ‚Klick nur mit Hörer‘, Selbsttest zuerst (checkSafariKlick). APD-108/W-1 bis W-7: Selbsttest ‚Klick nach dem Wischen‘
// (checkSafariWischKlick), Wischen über den Titel rollt nicht. APD-127/B-5 (R-1.12): mit der Feder nach oben (iPad quer, iPhone hoch).
export async function ablaufTitelOben(t, b) {
  const daten = datenEintraege([{ id: 'a', title: 'Erster Eintrag', n: 40, text: i => `Text ${i}\nzweite Zeile` },
    ...Array.from({ length: 40 }, (_, i) => ({ id: `e${i}`, title: `Eintrag ${String(i + 1).padStart(2, '0')}` }))], 'a');
  const ruht = sel => `(() => { const e = document.querySelector(${JSON.stringify(sel)}); return !!e && e.getBoundingClientRect().height > 0
    && !document.getAnimations().some(a => a.playState === 'running') && !/(^|\\s)(nav-|sheet-gliding|sheet-dragging)/.test(document.documentElement.className); })()`;
  const pruefe = async (p, name, opts) => { await t.schritt(p, name, async () => t.liste(await checkTitelOben(p, { ...opts, where: name }))); };
  // Fenster eines Unterpunkts mit langem Inhalt (H-3): ist er zu kurz zum Rollen, verlängert ihn ein Platzhalter (nur in der Prüfung)
  const fenster = async p => {
    await p.evaluate(k => openSubDialog(getItem('a'), k), tag(3)); await bis(p, ruht('#dlg[open] .dlg-body'), 'Fenster offen'); await ruhe(p);
    await fensterLang(p);
  };
  for (const [ansicht, ruhig] of [['iPad quer', false], ['iPad hoch', false], ['iPhone hoch', false], ['iPhone quer', false], ['iPad quer', true], ['iPhone hoch', true]]) {
    const p = await t.seite(b, ansicht, { theme: 'light', ...(ruhig ? { reducedMotion: 'reduce' } : {}) });
    if (ruhig) t.ort = `${t.ort} · Bewegung reduzieren`;
    try {
      await vorlageStart(p, daten, 'a'); await bis(p, ruht('#shareBtn'), 'Eintrag offen');
      if (!ruhig) await t.schritt(p, 'C-1/C-2 Safari-Modell', async () => t.liste(await checkSafariKlick(p)));
      if (!ruhig) await t.schritt(p, 'APD-108/W-1 Safari-Modell', async () => t.liste(await checkSafariWischKlick(p)));
      const seite = await p.locator('#side .side-list').isVisible();
      // H-1: Titel der Kopfzeile rollt den Inhalt; die Seitenleiste daneben bleibt
      await pruefe(p, 'H-1 Kopfzeile', { titel: KOPF, rolle: '#app > .rolle', still: seite ? ['#side .side-list'] : [], ruhig });
      // APD-127/B-5 (R-1.12): mit der Feder nach oben
      if (!ruhig && (ansicht === 'iPad quer' || ansicht === 'iPhone hoch')) await t.schritt(p, 'APD-127/B-5 Gleiten', async () =>
        t.liste(await checkGleiten(p, { titel: { sel: KOPF, rolle: '#app > .rolle' }, where: 'APD-127/B-5 Kopfzeile' })));
      if (!ruhig) {
        // H-3: Titel des Fensters rollt den Inhalt des Fensters; die Seite dahinter steht still (R-7.3)
        await fenster(p);
        await pruefe(p, 'H-3 Fenster eines Unterpunkts', { titel: FTITEL, rolle: '#dlg .dlg-body', still: ['#app > .rolle'] });
        await zuFenster(p);
        // H-2: Titel der Seitenleiste rollt nur ihre Liste (iPad quer: neben dem Inhalt; iPhone hoch: Startliste)
        if (ansicht === 'iPad quer') await pruefe(p, 'H-2 Seitenleiste', { titel: '#side .side-head h2', rolle: '#side .side-list', still: ['#app > .rolle'] });
        if (ansicht === 'iPhone hoch') {
          await p.locator('#back').click(); await navFertig(p); await bis(p, ruht('#side.page .side-row'), 'Startliste offen');
          await pruefe(p, 'H-2 Startliste', { titel: '#side .side-head h2', rolle: '#side .side-list' });
        }
      }
    } catch (e) { t.fehler('', `Ablauf bricht ab: ${e.message.split('\n')[0]}`); }
    await p.close();
  }
}

// APD-118/X-1 bis X-8 (Designmodell 13 ‚Am oberen Rand kein Klick‘, checkSchichtOben): die Sperrschicht hinter Menü, Untermenü, Kontextmenü und
// Sprechblase schließt beim Loslassen (bis 20 px Weg) und verschluckt den Klick danach. iPhone quer hell und dunkel (am Rand), iPhone hoch, iPad quer
// und hoch (X-4 bis X-6 mit Untermenü ‚Darstellung‘, Kontextmenü und Sprechblase ‚Eintrag löschen‘); danach neutral ‚nichts gelöscht‘ (gespeicherte
// Einträge). X-8: Messung 2026-11-06 nachgespielt; APD-121/Y-5: die Tipps auf die Mehr-Schaltfläche der Liste aus den Messungen vom 07.11.2026.
export async function ablaufSchichtOben(t, b) {
  const daten = datenEintraege([{ id: 'a', title: 'Erster Eintrag', n: 12, text: i => `Text ${i} am Hafen` }, { id: 'b', title: 'Zweiter Eintrag' }], 'a');
  const messung = datei => liesMessung(readFileSync(path.join(MESSUNGEN, datei), 'utf8'));
  const loeschenFrage = async p => { await p.evaluate(() => document.querySelector('#mainMore')?.click()); await p.waitForSelector('.menu .mi');
    await p.locator('.menu .mi', { hasText: 'Eintrag löschen' }).click(); };
  const lang = async (p, n) => { const bx = await p.locator('.side-row', { hasText: n }).boundingBox(); await p.mouse.move(bx.x + 40, bx.y + 20); await p.mouse.down(); await p.waitForTimeout(750); await p.mouse.up(); };
  for (const [ansicht_, theme] of [['iPhone quer', 'light'], ['iPhone quer', 'dark'], ['iPhone hoch', 'light'], ['iPad quer', 'light'], ['iPad hoch', 'light']]) {
    const p = await t.seite(b, ansicht_, { theme });
    try {
      await vorlageStart(p, daten, 'a');
      const amRand = ansicht_ === 'iPhone quer', ipad = ansicht_.startsWith('iPad');
      // iPhone quer, Öffner 2: Mehr offen, Tipp am oberen Rand auf die Sperrschicht neben der Kopfzeilen-Gruppe – sie schließt beim Loslassen
      // Echter Tipp auf Mehr unterhalb der Grenze (y 24, der Klick kommt an): ein click() läge bei 0/0, und den verschluckt die Sperrschicht noch als Klick
      // des Tipps davor (Umkreis 40 px)
      const mehrAuf = async p => { const r = await p.locator('#mainMore').boundingBox(); await p.mouse.click(r.x + r.width / 2, 24); };
      const oeffner = [loeschenFrage, ...(amRand ? [mehrAuf] : []), ...(ipad ? [
        async p => { await p.click('#sideMore'); await p.waitForSelector('.menu .mi'); await p.locator('.menu .mi', { hasText: 'Darstellung' }).click(); },
        p => lang(p, 'Zweiter Eintrag'),
        async p => { await lang(p, 'Zweiter Eintrag'); await p.waitForSelector('.menu.kontext .mi'); await p.locator('.menu.kontext .mi', { hasText: 'Eintrag löschen' }).click(); }] : [])];
      await t.schritt(p, 'Sperrschicht schließt beim Loslassen', async () => t.liste(await checkSchichtOben(p, { mehr: '#mainMore', other: '#shareBtn', oeffner, oben: amRand, where: t.ort })));
      t.ist('nichts gelöscht (gespeicherte Einträge)', (await gespeichert(p)).items.length, 2, 'R-4.4');
    } catch (e) { t.fehler('', `Ablauf bricht ab: ${e.message.split('\n')[0]}`); }
    await p.close();
  }
  // X-8: die Messung nachgespielt (Größe und Gerät aus dem Kopf, gedreht wie gemessen)
  {
    const m = messung('2026-11-06 iPhone quer Mehr-Menü oberer Rand.txt');
    const a = messAnsicht(m), { width: kurz, height: lang_ } = a.viewport;
    const p = await t.seite(b, { ...a, viewport: { width: Math.max(kurz, lang_), height: Math.min(kurz, lang_) } }, { theme: 'light' });
    t.ort = 'Messung iPhone quer';
    try {
      await vorlageStart(p, daten, 'a');
      await t.schritt(p, 'Messung nachgespielt', async () => t.liste(await checkSchichtOben(p, { mehr: '#mainMore', messung: m, where: 'X-8 Messung' })));
    } catch (e) { t.fehler('', `Ablauf bricht ab: ${e.message.split('\n')[0]}`); }
    await p.close();
  }
  // APD-121/Y-5: Tipps auf die Mehr-Schaltfläche der Liste aus den Messungen vom 07.11.2026 nachgespielt (Startliste, #sideMore)
  for (const datei of ['2026-11-07 iPhone quer Mehr-Knopf oben 1.txt', '2026-11-07 iPhone quer Mehr-Knopf oben 2.txt']) {
    const m = messung(datei);
    const ev = m.zeilen.map(z => z.ereignis || '').filter(e => /^(zeiger (down|move|up) \d+ \d+ touch|tippen )/.test(e));
    const tipps = [];
    ev.forEach((e, i) => { const d = e.match(/^zeiger down (\d+) (\d+) touch (?:svg\.ic in )?sideMore$/); if (!d) return;
      const j = ev.findIndex((x, k) => k > i && x.startsWith('zeiger up')), u = ev[j].match(/^zeiger up (\d+) (\d+)/);
      tipps.push({ x0: +d[1], y0: +d[2], x1: +u[1], y1: +u[2], soll: ev[j + 1] === 'tippen sideMore' }); });
    const a = messAnsicht(m), { width: kurz, height: lang_ } = a.viewport;
    const p = await t.seite(b, { ...a, viewport: { width: Math.max(kurz, lang_), height: Math.min(kurz, lang_) } }, { theme: 'light' });
    t.ort = `APD-121/Y-5 ${datei.replace(/\.txt$/, '')}`;
    try {
      await vorlageStart(p, daten, 'a');
      if (await p.locator('#back').isVisible()) { await p.click('#back'); await navFertig(p); await bis(p, `!!document.querySelector('#side.page #sideMore') && ${RUHE}`, 'Startliste offen'); }
      const offen = () => p.evaluate(() => !!document.querySelector('.menu:not(.zu-geist), .layer'));
      t.wahr('APD-121/Y-5 Messung mit Tipps auf die Mehr-Schaltfläche (sonst prüft die Prüfung nichts)', tipps.length >= 6 && (datei.includes('oben 1') || tipps.some(x => x.y0 === 21) && tipps.some(x => !x.soll)), 'APD-121');
      // waagrecht auf die Mitte der Schaltfläche verschoben (am Gerät anderer sicherer Rand: Schaltfläche weiter links), y und Weg wie gemessen
      const mx = await p.evaluate(() => { const r = document.querySelector('#sideMore').getBoundingClientRect(); return r.x + r.width / 2; });
      const dx = Math.round(mx - tipps.map(k => k.x0).sort((a, b) => a - b)[tipps.length >> 1]);
      await obenOhneKlick(p);
      try {
        for (const k of tipps) {
          await p.mouse.move(k.x0 + dx, k.y0); await p.mouse.down(); if (k.x1 !== k.x0 || k.y1 !== k.y0) await p.mouse.move(k.x1 + dx, k.y1, { steps: 3 }); await p.mouse.up();
          await p.waitForTimeout(450);
          const ist = await offen();
          if (ist !== k.soll) t.fehler('13', `APD-121/Y-5 Tipp ${k.x0}/${k.y0}${k.x1 !== k.x0 || k.y1 !== k.y0 ? ` → ${k.x1}/${k.y1}` : ''} auf #sideMore: Menü ${ist ? 'offen' : 'zu'}, gemessen ${k.soll ? 'offen' : 'zu'}`);
          for (let n = 0; n < 3 && await offen(); n++) { await p.keyboard.press('Escape'); await p.waitForTimeout(350); }
        }
      } finally { await obenOhneKlick(p, false); }
      await t.schritt(p, 'Mehr-Schaltfläche oben nachgespielt', async () => {});
    } catch (e) { t.fehler('', `Ablauf bricht ab: ${e.message.split('\n')[0]}`); }
    await p.close();
  }
}

// APD-104/L-1 bis L-9 (R-2.6, checkGrossanzeige): ab AX1 zeigt langes Drücken auf eine Leisten-Schaltfläche Icon und Namen groß in der Mitte; gleiten
// wechselt, Loslassen über einer Schaltfläche löst sie aus, daneben schließt sie nur. Je Ansicht bei AX1 (Text 28): Kopfzeile (Ausgabe → Mehr, daneben der
// Titel), Seitenleiste (Neuer Eintrag → Mehr), Fenster-Kopfzeile (Abbrechen → Fertig), schwebende Schaltflächen (Nach oben → Ans Ende); echt ausgelöst:
// Loslassen über ‚Mehr‘ öffnet das Menü; offenes Menü: keine Anzeige auf verdeckten Schaltflächen; Drehen schließt ohne Auslösen; APD-62/M-9 (R-4.13):
// das Menü wächst nach der Großanzeige aus die Schaltfläche; AX5 (Text 53): die Anzeige wächst mit; Text 17 (L): nichts davon (L-1, L-2).
export async function ablaufGrossanzeige(t, b) {
  const daten = datenEintraege([{ id: 'a', title: 'Erster Eintrag', n: 20, text: i => `Text ${i} mit etwas mehr Inhalt für eine lange Seite` }, { id: 'b', title: 'Zweiter Eintrag' }], 'a');
  const sichtbar = (p, s) => p.evaluate(s => { const e = document.querySelector(s); return !!e && !!e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden'; }, s);
  for (const ansicht of ['iPad quer', 'iPad hoch', 'iPhone hoch', 'iPhone quer']) {
    const p = await t.seite(b, ansicht, { theme: 'light' });
    t.ort = `${ansicht} · Text 28 (AX1)`;
    await p.addInitScript(groesse, 28);
    try {
      await vorlageStart(p, daten, 'a');
      t.wahr('Text 28 ist AX1 (html.ts-ax)', await p.evaluate(() => document.documentElement.classList.contains('ts-ax')), 'R-2.6');
      // Kopfzeile: Ausgabe → Mehr; daneben: der Titel
      await t.schritt(p, 'Kopfzeile', async () => t.liste(await checkGrossanzeige(p, { knoepfe: ['#shareBtn', '#mainMore'], daneben: KOPF, where: 'Kopfzeile' })));
      // echt ausgelöst: 0,7 s auf ‚Mehr‘, loslassen – das Menü öffnet sich genau einmal, die Anzeige ist zu
      await t.schritt(p, 'Kopfzeile – Mehr echt auslösen', async () => {
        await finger(p, '#mainMore', [['warte', 700]], { fangen: false }); await p.waitForTimeout(300);
        t.ist('L-8 Loslassen über ‚Mehr‘ öffnet das Menü', await p.locator('.menu').count(), 1, 'R-2.6');
        t.wahr('L-8 nach dem Loslassen ist die Großanzeige zu', !await p.locator('.ad-largecontentviewer').count(), 'R-2.6');
        // offenes Menü: die Schaltflächen unter der Sperrschicht sind verdeckt – langes Drücken dort zeigt keine Anzeige. APD-136/Y-3: Mehr kommt aus
        // commands.toolbar, ‚Ausgabe‘ in derselben Kopfzeile ist deshalb frei (Durchlass R-1.4) – der verdeckte Fall steht an ‚Ans Ende‘, der freie zusätzlich
        const lang = sel => p.evaluate(async sel => {
          const e = document.querySelector(sel), k = e.getBoundingClientRect(), x = k.left + k.width / 2, y = k.top + k.height / 2, z = document.elementFromPoint(x, y);
          const ev = typ => z.dispatchEvent(new PointerEvent(typ, { pointerId: 9, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, button: 0, buttons: typ === 'pointerup' ? 0 : 1, bubbles: true, cancelable: true }));
          ev('pointerdown'); await new Promise(r => setTimeout(r, 700)); const gross = document.querySelector('.ad-largecontentviewer')?.textContent.trim() ?? null; ev('pointerup');
          return { frei: e.contains(z), gross };
        }, sel);
        const frei = await lang('#shareBtn'); await p.waitForTimeout(450);
        t.ist('bei offenem Menü ist ‚Ausgabe‘ in derselben Kopfzeile frei (R-1.4) – langes Drücken zeigt ihre Großanzeige', frei, { frei: true, gross: 'Ausgabe' }, 'R-2.6');
        t.ist('Loslassen darüber schließt ‚Mehr‘ und öffnet das Ausgabe-Menü', await p.evaluate(() => [document.querySelectorAll('.menu:not(.zu-geist)').length,
          document.querySelector('#shareBtn').getAttribute('aria-expanded'), document.querySelector('#mainMore').getAttribute('aria-expanded')]), [1, 'true', 'false'], 'R-2.6');
        t.wahr('‚Ans Ende‘ ist sichtbar (sonst prüft der verdeckte Fall nichts)', await sichtbar(p, '#toEnd'), 'R-2.6');
        t.ist('bei offenem Menü zeigt langes Drücken auf die verdeckte Schaltfläche ‚Ans Ende‘ keine Großanzeige', await lang('#toEnd'), { frei: false, gross: null }, 'R-2.6');
        // das Loslassen auf der Sperrschicht schließt das Menü schon (APD-118) – Esc nur, wenn noch eins offen ist
        if (await p.locator('.menu').count()) await p.keyboard.press('Escape');
        await p.waitForTimeout(300);
      });
      // APD-62/M-9 (R-4.13): Großanzeige auf ‚Mehr‘, dann wächst das Menü aus der Schaltfläche, Endlage wie ohne Bewegung
      await t.schritt(p, 'Kopfzeile – Mehr wächst nach der Großanzeige', async () => t.liste(await checkWachsen(p, { menue: '#mainMore', gross: true, where: 'Kopfzeile AX1' })));
      // Seitenleiste (iPad: fest links)
      if (await sichtbar(p, '#newItem')) {
        await t.schritt(p, 'Seitenleiste', async () => t.liste(await checkGrossanzeige(p, { knoepfe: ['#newItem', '#sideMore'], where: 'Seitenleiste' })));
        // seit 5.19.2 (P-154/5): das ⓧ der Suche wirkt sonst schon 0,3 s nach dem Aufsetzen – ab AX1 geht die Großanzeige vor, Loslassen darüber leert
        await t.schritt(p, 'Seitenleiste – ⓧ der Suche (APD-124/B-24)', async () => {
          await sucheAuf(p, '#sideMore'); await p.locator('#lsearch').fill('a'); await p.waitForTimeout(300);
          const r = await finger(p, '#lsclear', [['warte', 500], ['merke', 'halb'], ['warte', 250], ['merke', 'lang']], { fangen: false }); await p.waitForTimeout(500);
          t.ist('ⓧ der Suche in der Seitenleiste: nach 0,75 s die Großanzeige, Loslassen darüber leert einmal (APD-124/B-24)', [r.gemerkt?.halb.gross, r.gemerkt?.lang.gross?.text, await p.inputValue('#lsearch')], [null, 'Suche löschen', ''], 'R-2.6');
          await p.click('#lsclose'); await p.waitForTimeout(300);
        });
      }
      // schwebende Schaltflächen: in der Mitte der Seite sind beide sichtbar
      await p.evaluate(() => { const r = document.querySelector('#app > .rolle'); r.scrollTop = (r.scrollHeight - r.clientHeight) / 2; }); await p.waitForTimeout(500);
      if (await sichtbar(p, '#toTop') && await sichtbar(p, '#toEnd'))
        await t.schritt(p, 'schwebende Schaltflächen', async () => t.liste(await checkGrossanzeige(p, { knoepfe: ['#toTop', '#toEnd'], where: 'schwebende Schaltflächen' })));
      else if (ansicht.startsWith('iPad')) t.fehler('R-2.6', 'schwebende Schaltflächen ‚Nach oben‘ und ‚Ans Ende‘ in der Mitte der Seite nicht beide sichtbar');
      // Fenster-Kopfzeile: Abbrechen → Fertig (Fenster ‚Eintrag bearbeiten‘)
      await p.evaluate(() => openItemDialog(getItem('a'))); await fensterAuf(p);
      await t.schritt(p, 'Fenster-Kopfzeile', async () => t.liste(await checkGrossanzeige(p, { knoepfe: ['#dlgX', '#dlgOk'], daneben: FTITEL, where: 'Fenster-Kopfzeile' })));
      // Drehen schließt die Anzeige ohne Auslösen; das Fenster bleibt offen
      await t.schritt(p, 'drehen bei offener Großanzeige', async () => {
        const vp = p.viewportSize();
        const r = await p.evaluate(async () => {
          const k = document.querySelector('#dlgX'), q = k.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2;
          const ev = typ => k.dispatchEvent(new PointerEvent(typ, { pointerId: 10, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, button: 0, buttons: typ === 'pointerup' ? 0 : 1, bubbles: true, cancelable: true }));
          ev('pointerdown'); await new Promise(r => setTimeout(r, 700)); window.__ev = ev; return !!document.querySelector('.ad-largecontentviewer');
        });
        t.wahr('vor dem Drehen ist die Großanzeige offen', r, 'R-2.6');
        await p.setViewportSize({ width: vp.height, height: vp.width }); await p.waitForTimeout(400);
        t.wahr('Drehen schließt die Großanzeige', !await p.locator('.ad-largecontentviewer').count(), 'R-2.6');
        await p.evaluate(() => window.__ev('pointerup')); await p.waitForTimeout(300);
        t.wahr('nach dem Drehen löst das Loslassen ‚Abbrechen‘ nicht aus – das Fenster bleibt offen', await p.evaluate(() => AD.dlg.open), 'R-2.6');
        await p.setViewportSize(vp); await p.waitForTimeout(400);
      });
      await zuFenster(p);
    } catch (e) { t.fehler('', `Ablauf bricht ab: ${e.message.split('\n')[0]}`); }
    await p.close();
  }
  // AX5 (Text 53): die Anzeige wächst mit und bleibt ganz auf dem Bildschirm (iPhone quer ist am niedrigsten)
  for (const ansicht of ['iPhone hoch', 'iPhone quer']) {
    const p = await t.seite(b, ansicht, { theme: 'light' });
    t.ort = `${ansicht} · Text 53 (AX5)`;
    await p.addInitScript(groesse, 53);
    try {
      await vorlageStart(p, daten, 'a');
      await t.schritt(p, 'Kopfzeile AX5', async () => t.liste(await checkGrossanzeige(p, { knoepfe: ['#shareBtn', '#mainMore'], where: 'Kopfzeile AX5' })));
      const r = await finger(p, '#mainMore', [['warte', 700], ['merke', 'g'], ['ohneKlick']]);
      t.wahr(`AX5: die Großanzeige wächst mit der Textgröße (Schrift ${r.gemerkt.g.gross?.schrift} px)`, (r.gemerkt.g.gross?.schrift || 0) >= 52, 'R-2.6');
      await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    } catch (e) { t.fehler('', `Ablauf bricht ab: ${e.message.split('\n')[0]}`); }
    await p.close();
  }
  // L-1, L-2: Text 17 (L) – langes Drücken zeigt nichts und wirkt wie Antippen
  for (const ansicht of ['iPad quer', 'iPhone hoch']) {
    const p = await t.seite(b, ansicht, { theme: 'light' });
    t.ort = `${ansicht} · Text 17 (L)`;
    try {
      await vorlageStart(p, daten, 'a');
      await t.schritt(p, 'Kopfzeile L', async () => t.liste(await checkGrossanzeige(p, { knoepfe: ['#shareBtn', '#mainMore'], ax: false, where: 'Kopfzeile L' })));
    } catch (e) { t.fehler('', `Ablauf bricht ab: ${e.message.split('\n')[0]}`); }
    await p.close();
  }
}
// ---------- B-3.3 Schritt 1 (APD-135/Q-1 bis Q-9, seit 4.65.0): Menü, Sprechblase und Fenster auf der Prüfseite ----------
// Der Baustein-Anteil, den bis Reiselogbuch 3.57.7 ablauf-markierung-menues mitprüfte (checkMehrKnopf, checkWachsen), dazu die Bedienung mit der Tastatur
// (checkFokus, checkFokusZurueck), ‚Bewegung reduzieren‘ (checkRuhig) und das Häkchen des Fensters (checkDialogHead) – dieselben Prüffunktionen wie in den
// Prüfungen der App, hier gegen die Vorlage mit neutralen Daten; Grundregeln nach jedem Schritt (Q-8, t.schritt – auch bei offenem Menü, offener
// Sprechblase und offenem Fenster: der Rest gesperrt, R-1.4; Namen und Rollen, R-1.8).
const datenB33 = () => datenEintraege([{ id: 'a', title: 'Erster Eintrag', n: 20, text: i => `Text ${i} am Hafen` }, { id: 'b', title: 'Zweiter Eintrag', n: 2 },
  { id: 'c', title: 'Dritter Eintrag' }], 'a');
const zuSehen = (p, s) => p.evaluate(s => { const e = document.querySelector(s); return !!e && !!e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden'; }, s);
const menueAuf = async (p, sel) => { await p.click(sel); await bis(p, `!!document.querySelector('.menu:not(.submenu) .mi') && ${RUHE}`, `Menü von ${sel} offen`); };
const allesZu = async p => { for (let n = 0; n < 3 && await p.evaluate(() => !!document.querySelector('.menu, .pop')); n++) await p.keyboard.press('Escape');
  await bis(p, `!document.querySelector('.menu, .pop, .zu-geist, .layer') && ${RUHE}`, 'Menü bzw. Sprechblase zu'); };
// langes Drücken auf die Kachel eines Eintrags (ohne Titel: die oberste) öffnet sein Kontextmenü; neu aufgebaut kann sie kurz fehlen – bis 5 s nachfassen
// (wie in der App, APD-134)
const kachelLang = async (p, titel = null) => { let bx = null;
  const k = titel ? p.locator('#side .side-row', { hasText: titel }) : p.locator('#side .side-row').first();
  for (let t0 = Date.now(); !bx && Date.now() - t0 < 5000; ) { bx = await k.boundingBox().catch(() => null); if (!bx) await p.waitForTimeout(50); }
  if (!bx) throw new Error(`Kachel ‚${titel || 'oben'}‘ nach 5 s nicht zu sehen`);
  await p.mouse.move(bx.x + 40, bx.y + 20); await p.mouse.down(); await p.waitForTimeout(750); await p.mouse.up(); };
// iPad: die Liste steht daneben; iPhone: zurück zur Startliste
const zurListe = async p => { if (await zuSehen(p, '#sideMore')) return;
  await p.click('#back'); await navFertig(p); await bis(p, `!!document.querySelector('#side.page #sideMore') && ${RUHE}`, 'Startliste offen'); };
// Mehr → ‚Eintrag bearbeiten‘ bzw. ‚Eintrag löschen‘ (angetippt)
const ausMehr = (p, punkt) => async () => { await menueAuf(p, '#mainMore'); await p.locator('.menu:not(.submenu) .mi', { hasText: punkt }).click(); };

// APD-157/T-3 (seit 5.7.0, APD-147/W-3): das Menü wächst erst, nachdem ruhe() ‚ruhig‘ gemeldet hat – wie unter Volllast in WebKit, wenn der Klick spät
// verarbeitet wird (Wackler ablauf-markierung-menues: Mehr-Menü 268 bzw. 82 statt 340 px). Ohne Last und ohne feste Zeit nachgestellt: measure() ruft
// beforeMeasure zwischen ruhe() und dem Messen auf, beim ersten Versuch öffnet sie das Menü (Klick in der Seite, das Wachsen beginnt sofort).
// Erwartet: measure() erkennt im selben Bild die laufende Animation, wartet erneut und misst das Endmaß – kein Fund R-3.1 bzw. R-4.9.
// Gegenprobe APD-157/T-4 (Fall noFrameCheck): createCheck({ frameCheck: false }) – das Zwischenmaß wird gemeldet.
export async function checkMeasureAfterSettle(p, { button = '#mainMore', where = '', frameCheck = gpFall() !== 'noFrameCheck' } = {}) {
  const errors = [], check = createCheck({ frameCheck });
  let growing = null;
  await check.measure(p, where, { schnell: true, beforeMeasure: async attempt => { if (attempt > 1) return;
    growing = await p.evaluate(sel => { document.querySelector(sel).click(); return document.getAnimations().some(a => a.playState === 'running' || a.pending); }, button); } });
  const open = await p.evaluate(() => !!document.querySelector('.menu:not(.submenu) .mi'));
  if (!growing || !open) errors.push(`APD-157/T-3 ${where}: das Menü ${open ? 'wuchs nicht' : 'ging nicht auf'} – der Nachweis prüft nichts`);
  const intermediate = check.funde().filter(f => /R-3\.1|R-4\.9|nicht zur Ruhe/.test(f)).sort((x, y) => /R-4\.9 Menü /.test(y) - /R-4\.9 Menü /.test(x));
  if (intermediate.length) errors.push(`R-4.9 APD-157/T-3 ${where}: Zwischenmaß gemessen, obwohl das Menü noch wuchs – ${intermediate.slice(0, 3).join(' · ')}`);
  await allesZu(p);
  return errors;
}

// APD-147/T-29, T-30 (seit 5.12.1, APD-147/M-3): ruhe() prüft in jedem Bild und verlangt eine Mindest-Ruhezeit von 100 ms (pruefe.mjs, RUHE_MIN_MS).
// APD-147/T-29: ein Fenster springt 70 ms nach der ersten Probe von ruhe() (gut 100 ms nach dem Öffnen) an seinen Platz – wie in WebKit unter Last (bis zu 100 ms spät);
// ruhe() muss den Sprung abwarten. APD-147/T-30: eine laufende Animation (600 ms, ohne fill) gilt als unruhig – nach ruhe() läuft keine mehr. Auf der Mindestseite,
// ohne Last und ohne App. Gegenproben pruefseite:ruheOhneMindestzeit (mindestRuhe 0) bzw. pruefseite:ruheOhneAnimation (animationen false).
export async function nachweisRuhe(p, { fall = gpFall() } = {}) {
  const errors = [], E = (t, x) => errors.push(`R-4.5 Ruhe: ${t} ${x}`);
  const opts = fall === 'ruheOhneMindestzeit' ? { mindestRuhe: 0 } : fall === 'ruheOhneAnimation' ? { animationen: false } : {};
  // APD-147/T-29: das Fenster merkt sich die erste Messung seiner Lage (getBoundingClientRect in ruhe()) und springt 70 ms danach 60 px nach unten
  await p.evaluate(() => { const d = document.createElement('dialog'); d.id = 'nachweisRuhe';
    d.style.cssText = 'margin:0;position:fixed;top:100px;left:100px;width:200px;height:100px;padding:0;border:0';
    document.body.append(d); d.showModal(); window.__ruheSprung = 0; let erst = 0;
    const lage = d.getBoundingClientRect.bind(d);
    d.getBoundingClientRect = () => { if (!erst) { erst = performance.now(); setTimeout(() => { d.style.top = '160px'; window.__ruheSprung = performance.now() - erst; }, 70); } return lage(); }; });
  const m29 = await ruhe(p, opts);
  const r29 = await p.evaluate(() => { const d = document.getElementById('nachweisRuhe'), r = { sprung: window.__ruheSprung, top: Math.round(d.getBoundingClientRect().top) }; d.close(); d.remove(); return r; });
  if (m29) E('APD-147/T-29', `ruhe() meldet ‚${m29}‘ – das Fenster steht nach dem Sprung still`);
  else if (!r29.sprung) E('APD-147/T-29', `ruhe() meldete ‚ruhig‘ vor dem Sprung des Fensters (70 ms nach der ersten Probe) – gemessen würde die alte Lage`);
  else if (r29.top !== 160) E('APD-147/T-29', `das Fenster steht nach ruhe() bei ${r29.top} statt 160 px – der Nachweis prüft nichts`);
  // APD-147/T-30: eine Bewegung, die kein Fenster, Menü und keinen Rollstand ändert – nur die Erkennung der Animation hält ruhe() an
  await p.evaluate(() => { const e = document.createElement('div'); e.id = 'nachweisAnimation'; e.style.cssText = 'position:fixed;left:0;top:300px;width:40px;height:40px;background:#888';
    document.body.append(e); e.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(300px)' }], { duration: 600 }); });
  const m30 = await ruhe(p, opts);
  const r30 = await p.evaluate(() => { const e = document.getElementById('nachweisAnimation'), a = e.getAnimations().map(x => x.playState); e.remove(); return a; });
  if (m30) E('APD-147/T-30', `ruhe() meldet ‚${m30}‘ – die Animation endet nach 600 ms`);
  else if (r30.some(x => x === 'running')) E('APD-147/T-30', `ruhe() meldete ‚ruhig‘, während die Animation noch lief (${r30.join(', ')})`);
  return errors;
}

// RLB-125/T-13 (seit 4.68.0, R-4.14): Menü der Kopfzeile mit einem nicht verfügbaren Punkt (`disabled`, `sub`) und einem verfügbaren.
// Erwartet: der Punkt steht sichtbar an seiner Stelle, blass (Deckkraft < 1), mit `disabled` und der grauen Unterzeile ‚Gesperrt‘ als Beschreibung;
// Antippen und Eingabetaste (Fokus darauf) lösen nichts aus, der Fokus beginnt beim ersten verfügbaren Punkt.
async function checkUnavailableItem(p, where) {
  const fehler = [], R = t => fehler.push(`R-4.14 RLB-125/T-13 ${where}: ${t}`);
  await p.evaluate(() => { window.__r414 = 0; AD.presentation.present('menu', [
    { icon: 'settings', label: 'Eintrag einstellen', sub: 'Gesperrt', disabled: true, act: () => { window.__r414++; } },
    { icon: 'share', label: 'Eintrag teilen', act: () => {} }], { sourceItem: '#mainMore' }); });
  await bis(p, `!!document.querySelector('.menu:not(.submenu) .mi') && ${RUHE}`, 'Menü mit nicht verfügbarem Punkt offen');
  const m = await p.evaluate(() => {
    const mi = [...document.querySelectorAll('.menu:not(.submenu) .mi')], e = mi[0], sub = e && document.getElementById(e.getAttribute('aria-describedby') || '-');
    return { n: mi.length, sichtbar: !!e?.getClientRects().length, disabled: !!e?.disabled, blass: e ? +getComputedStyle(e).opacity : 1,
      sub: sub?.textContent || '', subSichtbar: !!sub?.getClientRects().length, fokus: document.activeElement?.textContent || '' };
  });
  if (m.n !== 2 || !m.sichtbar) R('nicht verfügbarer Punkt fehlt im Menü (soll sichtbar an seiner Stelle bleiben)');
  if (!m.disabled) R('nicht verfügbarer Punkt ohne `disabled` – er ist antippbar');
  if (!(m.blass < 1)) R(`nicht verfügbarer Punkt nicht blass (Deckkraft ${m.blass})`);
  if (m.sub !== 'Gesperrt' || !m.subSichtbar) R(`Grund ‚Gesperrt‘ fehlt als graue Unterzeile (gefunden ‚${m.sub}‘)`);
  if (!m.fokus.includes('Eintrag teilen')) R(`Fokus beginnt nicht beim ersten verfügbaren Punkt (‚${m.fokus.trim()}‘)`);
  await p.locator('.menu:not(.submenu) .mi').first().click({ force: true, timeout: 2000 }).catch(() => {});
  await p.waitForTimeout(150);
  // Eingabetaste: ein Punkt mit `disabled` bekommt keinen Fokus – die Taste wird direkt auf ihm ausgelöst (wie ein Tastenkürzel der Tastatursteuerung)
  await p.evaluate(() => { const e = document.querySelector('.menu:not(.submenu) .mi'); e?.focus();
    for (const type of ['keydown', 'keyup']) e?.dispatchEvent(new KeyboardEvent(type, { key: 'Enter', code: 'Enter', bubbles: true })); });
  await p.waitForTimeout(150);
  if (await p.evaluate(() => window.__r414)) R('Antippen bzw. Eingabetaste auf dem nicht verfügbaren Punkt löst die Aktion aus');
  await allesZu(p);
  return fehler;
}

// APD-135/Q-1 bis Q-3, Q-8 (seit 4.65.0; R-4.1, R-4.13, R-4.7, R-1.4, R-1.8): Mehr-Menü der Kopfzeile (#mainMore) und der Liste (#sideMore, am iPhone auf
// der Startliste) mit Untermenü ‚Darstellung‘, Kontextmenü einer Kachel. Q-2 checkMehrKnopf: die Mehr-Schaltfläche kippt und bleibt hervorgehoben, solange ihr
// Menü bzw. Untermenü offen ist; Q-1 checkWachsen: jedes Menü wächst aus seiner Schaltfläche (iPad mit Drehen beim Wachsen; ‚Bewegung reduzieren‘ nur
// Überblenden; nach der Großanzeige bei Text 28 – für Mehr der Kopfzeile im Teil grossanzeige, hier Mehr der Liste); Q-3 checkFokus: Fokus im Menü,
// Pfeile, Esc schließt (auch erst das Untermenü), Fokus zurück auf die Schaltfläche. 4 Ansichten (iPad hoch dunkel), dazu iPad quer mit ‚Bewegung reduzieren‘.
// P-124/F-2 (seit 4.70.2, AD-Bean sourcehighlight; Testfall-Liste notes/0162 P-124 Nachbau und Vorschlag.md F-2.4): Neuaufbau bei offenem Menü, Untermenü bzw.
// offener Sprechblase – refresh tauscht die gehaltene Schaltfläche gegen die neu aufgebaute; beim Schließen gibt release(alt) auch die neue frei (bis 4.70.1
// blieb sie gehalten und blau, bis das Menü wieder aufging). auf: öffnet; knopf: die gehaltene Schaltfläche (wird von render() neu aufgebaut). Gegenprobe
// pruefseite:tauschVergessen (Teil fenster, Bean allein in checkSourcehighlight).
async function nachNeuaufbauFrei(t, p, { name, auf, knopf }) {
  await t.schritt(p, `P-124/F-2 ${name} offen`, auf);
  // der Neuaufbau ist keine Handlung des Nutzers (am Gerät z. B. Abgleich oder Tageswechsel) – die Grundregeln gelten nach dem Schließen (nächster Schritt);
  // mittendrin trüge die neue Schaltfläche noch nicht aria-expanded (gemeldet im Bericht 4.70.2, nicht Teil von P-124/F-2)
  await p.evaluate(k => { window.__altKnopf = document.querySelector(k); render(); }, knopf); await p.waitForTimeout(200);
  t.ist(`P-124/F-2 ${name}: nach dem Neuaufbau ist ${knopf} neu aufgebaut und blau`, await p.evaluate(k => { const n = document.querySelector(k);
    return [!!n && n !== window.__altKnopf && !window.__altKnopf?.isConnected, !!n?.classList.contains('on')]; }, knopf), [true, true], 'R-3.3');
  await t.schritt(p, `P-124/F-2 ${name} zu`, () => allesZu(p));
  t.ist(`P-124/F-2 ${name} nach dem Neuaufbau zu: heldItems leer, ${knopf} frei`, await p.evaluate(k => { delete window.__altKnopf;
    return [AD.sourcehighlight.heldItems.length, !!document.querySelector(k)?.classList.contains('on')]; }, knopf), [0, false], 'R-3.3');
}
export async function ablaufMenue(t, b) {
  const daten = datenB33();
  for (const [ansicht, theme, ruhig] of [['iPad quer', 'light'], ['iPad hoch', 'dark'], ['iPhone hoch', 'light'], ['iPhone quer', 'light'], ['iPad quer', 'light', true]]) {
    const p = await t.seite(b, ansicht, { theme, ...(ruhig ? { reducedMotion: 'reduce' } : {}) });
    if (ruhig) t.ort = `${t.ort} · Bewegung reduzieren`;
    try {
      await vorlageStart(p, daten, 'a');
      const { width: w, height: h } = p.viewportSize(), ipad = ansicht.startsWith('iPad'), wo = x => `${x}${ruhig ? ' (Bewegung reduzieren)' : ''}`;
      // APD-157/T-3 (seit 5.7.0): Messen, wenn das Menü erst nach ‚ruhig‘ wächst – iPad quer hell, ohne Last (Chromium und WebKit)
      if (ansicht === 'iPad quer' && !ruhig) await t.schritt(p, 'APD-157/T-3 Menü wächst erst nach ‚ruhig‘', async () => t.liste(await checkMeasureAfterSettle(p, { where: wo('Kopfzeile') })));
      // Kopfzeile
      await t.schritt(p, 'Q-2 Mehr der Kopfzeile', async () => t.liste(await checkMehrKnopf(p, { sel: '#mainMore', where: wo('Mehr der Kopfzeile') })));
      await t.schritt(p, 'Q-1 Menü der Kopfzeile wächst', async () => t.liste(await checkWachsen(p, { menue: '#mainMore', where: wo('Kopfzeile') })));
      // APD-187/T-1 bis T-3 (seit 5.21.0): Lage des Menüs – Kopfzeile, Fensterkopf und Schaltfläche im Fenster (ohne Leiste)
      if (!ruhig) await t.schritt(p, 'APD-187 Lage des Menüs an der Kopfzeile', async () => t.liste(await checkMenuPosition(p, { sel: '#mainMore', bar: '.ad-navigationbar', where: wo('Kopfzeile') })));
      if (!ruhig) await t.schritt(p, 'APD-187 Lage des Menüs im Fenster', async () => {
        await p.evaluate(() => { const h = AD.presentation.present('sheet', `<form method="dialog">${AD.dlgHead('Prüffenster')}<div class="dlg-body"><button type="button" id="pmBody" class="round" aria-label="Mehr">${AD.ic('ellipsis')}</button><p>Text</p></div></form>`);
          const b = document.createElement('button'); b.type = 'button'; b.id = 'pmHead'; b.className = 'round'; b.setAttribute('aria-label', 'Mehr'); b.innerHTML = AD.ic('ellipsis');
          document.querySelector('#dlg .dlg-head :is(.hr, .hl)').append(b); window.__pm = h;
          for (const x of [b, document.querySelector('#pmBody')]) x.onclick = () => AD.presentation.present('menu', [{ icon: 'check', label: 'Eintrag', act() {} }, { icon: 'x', label: 'Noch ein Eintrag', act() {} }], { sourceItem: x }); });
        await bis(p, `!!document.querySelector('#pmHead') && ${RUHE}`, 'Prüffenster offen');
        t.liste(await checkMenuPosition(p, { sel: '#pmHead', bar: '.dlg-head', where: wo('Fensterkopf') }));
        t.liste(await checkMenuPosition(p, { sel: '#pmBody', where: wo('im Fenster, ohne Leiste') }));
        await p.evaluate(() => AD.presentation.dismiss(window.__pm)); await bis(p, `!document.querySelector('dialog[open]') && ${RUHE}`, 'Prüffenster zu'); });
      if (!ruhig) {
        await t.schritt(p, 'Mehr-Menü der Kopfzeile offen', () => menueAuf(p, '#mainMore'));
        // APD-136/S-6 (seit 4.67.0, AD-Bean sourcehighlight): die Mehr-Schaltfläche ist gehaltene Quelle, solange ihr Menü offen ist, danach ist nichts gehalten
        t.wahr('APD-136/S-6 offenes Menü: Mehr-Schaltfläche in heldItems und blau', await p.evaluate(() => AD.sourcehighlight.heldItems.includes(document.querySelector('#mainMore'))
          && document.querySelector('#mainMore').classList.contains('on')), 'R-3.3');
        await t.schritt(p, 'Mehr-Menü der Kopfzeile zu', () => allesZu(p));
        t.ist('APD-136/S-6 Menü zu: heldItems leer, Mehr-Schaltfläche frei', await p.evaluate(() => [AD.sourcehighlight.heldItems.length, document.querySelector('#mainMore').classList.contains('on')]), [0, false], 'R-3.3');
        await nachNeuaufbauFrei(t, p, { name: 'Mehr-Menü der Kopfzeile', auf: () => menueAuf(p, '#mainMore'), knopf: '#mainMore' });
        await nachNeuaufbauFrei(t, p, { name: 'Sprechblase ‚Eintrag löschen‘', knopf: '#mainMore', auf: async () => { await menueAuf(p, '#mainMore');
          await p.locator('.menu .mi', { hasText: 'Eintrag löschen' }).click(); await bis(p, `!!document.querySelector('.pop') && ${RUHE}`, 'Sprechblase offen'); } });
        await t.schritt(p, 'Q-3 Mehr der Kopfzeile mit der Tastatur', async () => t.liste(await checkFokus(p, { menue: '#mainMore', tab: false, where: 'Mehr der Kopfzeile' })));
      }
      // RLB-125/T-13 (seit 4.68.0, R-4.14): ein nicht verfügbarer Menüpunkt bleibt sichtbar – blass, `disabled`, Grund als graue Unterzeile; Antippen
      // und Eingabetaste lösen nichts aus
      if (!ruhig) await t.schritt(p, 'RLB-125/T-13 nicht verfügbarer Menüpunkt (R-4.14)', async () => t.liste(await checkUnavailableItem(p, wo(ansicht))));
      // Liste mit Untermenü ‚Darstellung‘ und Kontextmenü der zweiten Kachel – im iPhone quer rollte die Liste bis 4.66.0 dafür 8 px und beim Schließen
      // zurück, das Abbild schrumpfte zur alten Lage (Befund B-3.3); seit 4.67.0 steht das Menü darüber, die Liste bleibt (APD-143/L-2)
      await zurListe(p);
      // vor den Kontextmenüs: deren Prüfung schließt bei 5/5, und der nachgebildete Klick (el.click(), Lage 0/0) gälte 700 ms lang als der Klick nach dem Schließen
      if (!ruhig) await t.schritt(p, 'APD-187 Lage des Menüs an der Liste', async () => t.liste(await checkMenuPosition(p, { sel: '#sideMore', bar: '.side-head', where: wo('Liste') })));
      await t.schritt(p, 'Q-2 Mehr der Liste mit Untermenü', async () => t.liste(await checkMehrKnopf(p, { sel: '#sideMore', untermenue: 'Darstellung', where: wo('Mehr der Liste') })));
      await t.schritt(p, 'Q-1 Menü, Untermenü und Kontextmenü der Liste wachsen', async () => t.liste(await checkWachsen(p, { menue: '#sideMore', untermenue: 'Darstellung',
        kontext: () => kachelLang(p, 'Zweiter Eintrag'), drehen: ipad && !ruhig ? [h, w] : null, where: wo('Liste') })));
      // APD-143/L-1 bis L-5, L-8 (seit 4.67.0): Kontextmenü jeder Kachel – Lage, Liste bleibt beim Öffnen und Schließen stehen
      await t.schritt(p, 'APD-143 Kontextmenüs der Liste', async () => t.liste(await checkContextMenus(p, wo(ansicht))));
      if (!ruhig) {
        await t.schritt(p, 'Mehr-Menü der Liste offen', () => menueAuf(p, '#sideMore'));
        await t.schritt(p, 'Untermenü ‚Darstellung‘ offen', async () => { await p.locator('.menu:not(.submenu) .mi', { hasText: 'Darstellung' }).click();
          await bis(p, `!!document.querySelector('.menu.submenu .mi') && ${RUHE}`, 'Untermenü offen'); });
        await t.schritt(p, 'Menü und Untermenü zu', () => allesZu(p));
        await nachNeuaufbauFrei(t, p, { name: 'Untermenü ‚Darstellung‘', knopf: '#sideMore', auf: async () => { await menueAuf(p, '#sideMore');
          await p.locator('.menu:not(.submenu) .mi', { hasText: 'Darstellung' }).click(); await bis(p, `!!document.querySelector('.menu.submenu .mi') && ${RUHE}`, 'Untermenü offen'); } });
        await t.schritt(p, 'Kontextmenü offen', async () => { await kachelLang(p); await bis(p, `!!document.querySelector('.menu.kontext .mi') && ${RUHE}`, 'Kontextmenü offen'); });
        await t.schritt(p, 'Kontextmenü zu', () => allesZu(p));
        if (ipad) await t.schritt(p, 'Q-3 Mehr der Liste mit der Tastatur, Untermenü', async () => t.liste(await checkFokus(p, { menue: '#sideMore', untermenue: 'Darstellung', tab: false, where: 'Mehr der Liste' })));
      }
      t.ist('nichts gelöscht (gespeicherte Einträge)', (await gespeichert(p)).items.length, 3, 'R-4.4');
    } catch (e) { t.fehler('', `Ablauf bricht ab: ${e.message.split('\n')[0]}`); }
    await p.close();
  }
  // Q-3 Mehr der Liste mit der Tastatur am iPhone (Startliste) auf einer eigenen Seite: im WebKit der Prüfung trägt nach checkFokus am Mehr der
  // Kopfzeile und ‚Zurück‘ zur Startliste kein Element mehr :focus-visible (html.tastatur ist gesetzt) – Befund im Bericht zu B-3.3; am iPad auf derselben Seite
  for (const ansicht of ['iPhone hoch', 'iPhone quer']) {
    const p = await t.seite(b, ansicht, { theme: 'light' });
    try {
      await vorlageStart(p, daten, 'a'); await zurListe(p);
      await t.schritt(p, 'Q-3 Mehr der Startliste mit der Tastatur, Untermenü', async () => t.liste(await checkFokus(p, { menue: '#sideMore', untermenue: 'Darstellung', tab: false, where: 'Mehr der Startliste' })));
    } catch (e) { t.fehler('', `Ablauf bricht ab: ${e.message.split('\n')[0]}`); }
    await p.close();
  }
  // Q-1 nach der Großanzeige (APD-62/M-9): iPad quer bei Text 28 (AX1), Mehr der Liste
  {
    const p = await t.seite(b, 'iPad quer', { theme: 'light' });
    t.ort = 'iPad quer · Text 28 (AX1)';
    await p.addInitScript(groesse, 28);
    try {
      await vorlageStart(p, daten, 'a');
      await t.schritt(p, 'Q-1 Menü der Liste wächst nach der Großanzeige', async () => t.liste(await checkWachsen(p, { menue: '#sideMore', gross: true, where: 'Liste AX1' })));
    } catch (e) { t.fehler('', `Ablauf bricht ab: ${e.message.split('\n')[0]}`); }
    await p.close();
  }
}

// APD-135/Q-4, Q-5, Q-8 (seit 4.65.0; R-4.13, R-4.4, R-1.4, R-1.8, R-1.9): rotes ‚Eintrag löschen‘ (Mehr der Kopfzeile, am iPad auch im Kontextmenü einer
// Kachel) – die Sprechblase wächst aus ihrer Schaltfläche (checkWachsen); offen ist der Rest gesperrt (Grundregeln: inert, alertdialog), der Fokus liegt
// auf der Blase, daneben tippen ändert nichts; Esc = Abbrechen: nichts gelöscht, Fokus zurück auf ‚Mehr‘. Q-5: dasselbe mit ‚Bewegung reduzieren‘ – nur
// Überblenden (checkWachsen APD-62/M-7, der Bewegungswächter nach jedem Schritt), dazu checkRuhig (Fenster ohne Verkleinerung der Seite dahinter).
export async function ablaufSprechblase(t, b) {
  const daten = datenB33();
  for (const [ansicht, ruhig] of [['iPad quer'], ['iPad hoch'], ['iPhone hoch'], ['iPhone quer'], ['iPad quer', true], ['iPhone hoch', true]]) {
    const p = await t.seite(b, ansicht, { theme: 'light', ...(ruhig ? { reducedMotion: 'reduce' } : {}) });
    if (ruhig) t.ort = `${t.ort} · Bewegung reduzieren`;
    const q = ruhig ? 'Q-5' : 'Q-4';
    try {
      await vorlageStart(p, daten, 'a');
      const loeschen = ausMehr(p, 'Eintrag löschen');
      await t.schritt(p, `${q} Sprechblase ‚Eintrag löschen‘ wächst aus ‚Mehr‘`, async () => t.liste(await checkWachsen(p, { blase: loeschen, where: `${q} Mehr der Kopfzeile` })));
      if (await zuSehen(p, '#side .side-row')) await t.schritt(p, `${q} Sprechblase ‚Eintrag löschen‘ wächst aus der Kachel`, async () => t.liste(await checkWachsen(p, {
        blase: async () => { await kachelLang(p, 'Zweiter Eintrag'); await bis(p, `!!document.querySelector('.menu.kontext .mi') && ${RUHE}`, 'Kontextmenü offen');
          await p.locator('.menu.kontext .mi', { hasText: 'Eintrag löschen' }).click(); }, where: `${q} Kontextmenü` })));
      // offen: Grundregeln (der Rest gesperrt), Fokus auf der Blase; daneben tippen ändert nichts (APD-30/V-7)
      await t.schritt(p, `${q} Sprechblase offen`, async () => { await loeschen(); await bis(p, `!!document.querySelector('.pop .btns button') && ${RUHE}`, 'Sprechblase offen'); });
      t.wahr(`${q} offene Sprechblase: der Fokus liegt auf der Blase`, await p.evaluate(() => !!document.activeElement?.matches('.pop')), 'R-1.8');
      await t.schritt(p, `${q} daneben tippen`, async () => { const vp = p.viewportSize(); await p.mouse.click(vp.width - 6, vp.height - 6); await bis(p, RUHE, 'nach dem Tipp daneben'); });
      t.wahr(`${q} daneben tippen ändert nichts – die Sprechblase bleibt offen`, await p.locator('.pop').count() === 1, 'R-1.4');
      await t.schritt(p, `${q} Esc = Abbrechen`, async () => { await p.keyboard.press('Escape'); await bis(p, `!document.querySelector('.pop, .zu-geist, .layer') && ${RUHE}`, 'Sprechblase zu'); });
      t.ist(`${q} Esc: nichts gelöscht (gespeicherte Einträge)`, (await gespeichert(p)).items.length, 3, 'R-4.4');
      t.wahr(`${q} Esc: der Fokus liegt wieder auf ‚Mehr‘`, await p.evaluate(() => document.activeElement === document.querySelector('#mainMore')), 'R-1.8');
      if (ruhig) await t.schritt(p, 'Q-5 Fenster mit ‚Bewegung reduzieren‘', async () => t.liste(await checkRuhig(p, { fab: false, fenster: ausMehr(p, 'Eintrag bearbeiten'), where: 'Q-5' })));
      await allesZu(p).catch(() => {});
      t.ist('nichts gelöscht (gespeicherte Einträge)', (await gespeichert(p)).items.length, 3, 'R-4.4');
    } catch (e) { t.fehler('', `Ablauf bricht ab: ${e.message.split('\n')[0]}`); }
    await p.close();
  }
}

// APD-135/Q-6 bis Q-8 (seit 4.65.0; R-4.4, R-4.7, R-3.4, R-1.8, R-7.3): Fenster ‚Eintrag bearbeiten‘ (Mehr der Kopfzeile). Q-6 checkDialogHead: x links,
// Häkchen rechts, erst nach einer Änderung blau, x mit Änderung fragt ‚Änderungen verwerfen‘ / ‚Weiter bearbeiten‘; Q-7 checkFokus: das Fenster öffnet mit
// dem Fokus auf sich, Tab bleibt im Fenster, Esc und ⌘. schließen, die Sprechblase am x mit der Tastatur; checkFokusZurueck: nach dem Schließen liegt der
// Fokus wieder auf der Schaltfläche bzw. der Zeile, die es öffnete (Tastatur mit Ring, angetippt ohne), ohne Rollen. Danach ist nichts gespeichert.
export async function ablaufFenster(t, b) {
  const daten = datenB33(), ZEILE = `#app [data-day="${tag(3)}"]`;
  for (const ansicht of ['iPad quer', 'iPad hoch', 'iPhone hoch', 'iPhone quer']) {
    const p = await t.seite(b, ansicht, { theme: 'light' });
    try {
      await vorlageStart(p, daten, 'a');
      const bearbeiten = ausMehr(p, 'Eintrag bearbeiten'), aendern = () => p.locator('#fTitle').fill('Erster Eintrag geändert'), esc = () => p.keyboard.press('Escape');
      // Grundregeln bei offenem Fenster, vor und nach der Änderung
      await t.schritt(p, 'Q-6 Fenster ‚Eintrag bearbeiten‘ offen', async () => { await bearbeiten(); await fensterAuf(p); });
      await t.schritt(p, 'Q-6 Titel geändert', async () => { await aendern(); await bis(p, RUHE, 'nach der Änderung'); });
      await zuFenster(p);
      await t.schritt(p, 'Q-6 Häkchen erst nach einer Änderung blau', async () => t.liste(await checkDialogHead(p, { open: bearbeiten, change: aendern, where: 'Q-6 Eintrag bearbeiten' })));
      await t.schritt(p, 'Q-7 Fenster mit der Tastatur', async () => t.liste(await checkFokus(p, { fenster: { open: bearbeiten, change: aendern, feld: '#fTitle' }, tab: false, where: 'Q-7 Fenster' })));
      await t.schritt(p, 'Q-7 Fokus zurück nach dem Schließen', async () => t.liste(await checkFokusZurueck(p, [
        { name: 'Unterpunkt mit der Tastatur, Esc', auf: async () => { await p.focus(ZEILE); await p.keyboard.press('Enter'); }, zu: esc, knopf: ZEILE, rolle: '#rolle' },
        { name: 'Mehr → Eintrag bearbeiten mit der Tastatur, Esc', auf: async () => {
          await p.focus('#mainMore'); await p.keyboard.press('Enter'); await bis(p, `!!document.querySelector('.menu .mi') && ${RUHE}`, 'Menü offen');
          for (let n = 0; n < 6 && !await p.evaluate(() => /Eintrag bearbeiten/.test(document.activeElement?.textContent || '')); n++) await p.keyboard.press('ArrowDown');
          await p.keyboard.press('Enter'); }, zu: esc, knopf: '#mainMore' },
        { name: 'Mehr → Eintrag bearbeiten angetippt, x', auf: bearbeiten, zu: () => p.click('#dlgX'), knopf: '#mainMore', tastatur: false },
      ], { where: 'Q-7' })));
      t.ist('nichts gespeichert (Titel der gespeicherten Einträge)', (await gespeichert(p)).items.map(e => e.title), ['Erster Eintrag', 'Zweiter Eintrag', 'Dritter Eintrag'], 'R-4.4');
      if (ansicht === 'iPad quer') await t.schritt(p, 'APD-136/S-9, S-10 AD-Bean sourcehighlight', async () => t.liste(await checkSourcehighlight(p)));
    } catch (e) { t.fehler('', `Ablauf bricht ab: ${e.message.split('\n')[0]}`); }
    await p.close();
  }
}
// APD-136/S-9, S-10 (seit 4.67.0; R-3.3, R-8.1, R-1.13 – notes/0145 APD-136 Bean sourcehighlight Vorschlag.md): die AD-Bean sourcehighlight auf der
// Vorlage. S-9: sourceItem einer zweiten Schaltfläche setzen, während der erste gilt – der erste frei, der zweite blau, sourceItem = zweiter, change je einmal;
// S-10: hold, die Schaltflächen neu aufbauen, refresh – bleibt blau; release – frei; change je einmal. Gegenproben pruefseite:quelleNichtGetoent (S-9) und
// pruefseite:releaseGibtNichtFrei (S-10).
export async function checkSourcehighlight(p) {
  const errors = [], E = t => errors.push(`R-3.3 ${t}`);
  const r = await p.evaluate(() => {
    const s = AD.sourcehighlight, box = document.createElement('div'), knoepfe = '<button type="button" id="shA">A</button><button type="button" id="shB">B</button>';
    box.id = 'shProbe'; box.innerHTML = knoepfe; document.body.append(box);
    const on = id => !!document.getElementById(id)?.classList.contains('on');
    const ev = [], ab = s.on('change', e => ev.push(`${typeof e.item === 'string' ? e.item : e.item?.id} ${e.highlighted}`));
    s.sourceItem = '#shA'; const a1 = on('shA');
    s.sourceItem = '#shB'; const s9 = [on('shA'), on('shB'), s.sourceItem];
    s.sourceItem = ''; const frei9 = !on('shB') && s.sourceItem === '';
    const ev9 = ev.splice(0);
    s.hold('#shA'); box.innerHTML = knoepfe; const vor = on('shA');
    s.refresh(box); const nach = on('shA'), held = s.heldItems.slice();
    s.release('#shA'); const frei10 = !on('shA'), leer = s.heldItems.length; const ev10 = ev.splice(0);
    // P-124/F-2 (seit 4.70.2): gehalten als Element – Neuaufbau, refresh, dann hold und release mit dem alten Element: wirkt auf das neue
    const alt = document.getElementById('shB'); s.hold(alt); box.innerHTML = knoepfe; s.refresh(box);
    const neu = document.getElementById('shB'), tausch = [neu !== alt, s.heldItems.length === 1 && s.heldItems[0] === neu, on('shB')];
    s.hold(alt); const doppelt = s.heldItems.length;
    s.release(alt); const frei11 = [!on('shB'), s.heldItems.length]; ev.splice(0);
    ab(); box.remove();
    return { a1, s9, frei9, ev9, vor, nach, held, frei10, ev10, leer, tausch, doppelt, frei11 };
  });
  if (!r.a1) E('APD-136/S-9 sourceItem = erste Schaltfläche: nicht blau');
  if (JSON.stringify(r.s9) !== JSON.stringify([false, true, '#shB'])) E(`APD-136/S-9 sourceItem auf die zweite Schaltfläche: erster blau ${r.s9[0]}, zweiter blau ${r.s9[1]}, sourceItem ‚${r.s9[2]}‘ (soll: erster frei, zweiter blau, ‚#shB‘)`);
  if (!r.frei9) E('APD-136/S-9 sourceItem = \'\': die zweite Schaltfläche bleibt blau');
  if (JSON.stringify(r.ev9) !== JSON.stringify(['#shA true', '#shA false', '#shB true', '#shB false'])) E(`APD-136/S-9 Ereignis change ${JSON.stringify(r.ev9)} statt je einmal getönt und frei`);
  if (r.vor) E('APD-136/S-10 die neu aufgebaute Schaltfläche ist schon vor refresh blau – die Prüfung prüft nichts');
  if (!r.nach || JSON.stringify(r.held) !== '["#shA"]') E(`APD-136/S-10 nach Neuaufbau und refresh: blau ${r.nach}, heldItems ${JSON.stringify(r.held)}`);
  if (!r.frei10 || r.leer) E(`APD-136/S-10 release: Schaltfläche ${r.frei10 ? 'frei' : 'noch blau'}, heldItems ${r.leer}`);
  if (JSON.stringify(r.ev10) !== JSON.stringify(['#shA true', '#shA false'])) E(`APD-136/S-10 Ereignis change ${JSON.stringify(r.ev10)} statt je einmal getönt und frei`);
  if (JSON.stringify(r.tausch) !== '[true,true,true]') E(`P-124/F-2 hold(Element), Neuaufbau, refresh: neu aufgebaut ${r.tausch[0]}, gehalten ist das neue ${r.tausch[1]}, blau ${r.tausch[2]}`);
  if (r.doppelt !== 1) E(`P-124/F-2 hold(altes Element) nach dem Tausch: ${r.doppelt} gehaltene statt 1 (das neue)`);
  if (JSON.stringify(r.frei11) !== '[true,0]') E(`P-124/F-2 release(altes Element) nach dem Tausch: neue Schaltfläche ${r.frei11[0] ? 'frei' : 'noch blau'}, heldItems ${r.frei11[1]}`);
  return errors;
}
// ---------- B-3.3 Schritt 2 (APD-135/F-1 bis F-8, seit 4.69.0): Felder auf der Prüfseite ----------
// Die Bausteine eines Eingabefelds (ⓧ R-5.6, Cursor am Ende R-5.11, Feldfehler R-5.3, Großschreibung und Leerzeichen R-5.2, Eingabetaste R-5.5, Textfeld wächst
// R-5.2) mit denselben Prüffunktionen wie in den Prüfungen der App (ablauf.mjs), hier an den Feldern der Vorlage: ‚Eintrag bearbeiten‘ (einzeiliges Pflichtfeld
// #fTitle mit Meldung) und ‚Unterpunkt‘ (Textfeld #fText, neu leer bzw. mit Text); Grundregeln nach jedem Schritt (t.schritt). iPad quer und iPhone hoch (F-1).
export async function ablaufFelder(t, b) {
  const daten = datenB33(), ZEILE = `#app [data-day="${tag(3)}"]`;
  for (const ansicht of ['iPad quer', 'iPhone hoch']) {
    const p = await t.seite(b, ansicht, { theme: 'light' });
    const wo = x => `${ansicht} ${x}`;
    try {
      await vorlageStart(p, daten, 'a');
      const zu = async () => { if (!await p.evaluate(() => document.getElementById('dlg').open)) return;
        await p.evaluate(() => document.getElementById('dlg').close()); await bis(p, `!document.getElementById('dlg').open && ${RUHE}`, 'Fenster zu'); };
      const bearbeiten = async () => { await zu(); await ausMehr(p, 'Eintrag bearbeiten')(); await fensterAuf(p); };
      const neuerPunkt = async () => { await zu(); await ausMehr(p, 'Neuer Unterpunkt')(); await fensterAuf(p); };
      const unterpunkt = async () => { await zu(); await p.locator(ZEILE).click(); await fensterAuf(p); };
      await t.schritt(p, 'F-4 Feldfehler (Pflichtfeld Titel)', async () => t.liste(await checkFieldErrors(p, { open: bearbeiten, field: '#fTitle', where: wo('Eintrag bearbeiten') })));
      await t.schritt(p, 'F-8 Eingabetaste einzeilig', async () => t.liste(await checkEnterDone(p, { open: bearbeiten, fields: [{ sel: '#fTitle', text: ' X' }], where: wo('Eintrag bearbeiten') })));
      await t.schritt(p, 'F-8 Eingabetaste mehrzeilig', async () => t.liste(await checkEnterDone(p, { open: neuerPunkt, multi: '#fText', where: wo('Neuer Unterpunkt') })));
      await t.schritt(p, 'F-2 ⓧ einzeilig (Pflichtfeld)', async () => t.liste(await checkClear(p, { open: bearbeiten, fields: [{ sel: '#fTitle', warn: true }], where: wo('Eintrag bearbeiten') })));
      await t.schritt(p, 'F-2 ⓧ mehrzeilig', async () => t.liste(await checkClear(p, { open: unterpunkt, fields: [{ sel: '#fText' }], where: wo('Unterpunkt') })));
      await t.schritt(p, 'F-5 Großschreibung', async () => t.liste(await checkCapital(p, { open: neuerPunkt, field: '#fText', where: wo('Neuer Unterpunkt') })));
      await t.schritt(p, 'F-6 Leerzeichen', async () => t.liste(await checkSpaces(p, { open: neuerPunkt, field: '#fText', where: wo('Neuer Unterpunkt') })));
      await t.schritt(p, 'F-3 Cursor am Ende einzeilig', async () => t.liste(await checkCursorEnde(p, { open: bearbeiten, felder: ['#fTitle'], where: wo('Eintrag bearbeiten') })));
      await t.schritt(p, 'F-3 Cursor am Ende mehrzeilig', async () => t.liste(await checkCursorEnde(p, { open: unterpunkt, felder: ['#fText'], where: wo('Unterpunkt') })));
      await t.schritt(p, 'F-7 Textfeld leer einzeilig, wächst mit', async () => t.liste(await checkFeldCursor(p, { open: neuerPunkt, leer: '#fText', drehen: false, where: wo('Neuer Unterpunkt') })));
      await zu();
      t.ist('nichts gespeichert (Titel der gespeicherten Einträge)', (await gespeichert(p)).items.map(e => e.title), ['Erster Eintrag', 'Zweiter Eintrag', 'Dritter Eintrag'], 'R-4.4');
    } catch (e) { t.fehler('', `Ablauf bricht ab: ${e.message.split('\n')[0]}`); }
    await p.close();
  }
}
// APD-142/Q-9 (seit 5.6.0, R-2.3, R-4.7, Testfall-Liste notes/APD-142 0029 Muster searchfield.md Abschnitt 8): die Suche der Vorlage – AD-Bean searchfield, zwei
// Exemplare – mit denselben Prüfungen wie in den Apps (checkSucheBeenden für Liste und Eintrag, checkCmdF, checkListSearch, checkSearch), iPad quer und iPhone
// quer – wie im Reiselogbuch mit ‚N Treffer‘ je Kachel und ‚beide Suchfelder offen = 1:1‘ (15.4; in der Vorlage seit 5.6.0).
export async function ablaufSuche(t, b) {
  const daten = datenEintraege([{ id: 'a', title: 'Erster Eintrag', n: 60, text: i => i % 2 ? `Text ${i}` : `Hafen ${i} in Sydney` },
    { id: 'b', title: 'Zweiter Eintrag', n: 5, text: i => i === 2 ? 'Oper in Sydney' : `Text ${i}` }, { id: 'c', title: 'Dritter Eintrag', n: 3 }]);
  for (const ansicht of ['iPad quer', 'iPhone quer']) {
    const p = await t.seite(b, ansicht, { theme: 'light' });
    p.setDefaultTimeout(8000);
    const phone = ansicht.startsWith('iPhone'), wo = x => `${ansicht} ${x}`;
    try {
      await vorlageStart(p, daten, phone ? null : 'a');
      await t.schritt(p, 'Suche in allen öffnen und beenden', async () => t.liste(await checkSucheBeenden(p, { mehr: '#sideMore', input: '#lsearch', close: '#lsclose',
        row: '#side [data-ad-bean=searchfield]', item: '#side .side-row', scroll: '#side .side-list', term: 'Sydney', where: wo('Liste') })));
      if (phone) await t.schritt(p, '⌘F in der Startliste', async () => t.liste(await checkCmdF(p, { input: '#lsearch', close: '#lsclose', mehr: '#sideMore', where: wo('Liste') })));
      const zurueck = phone ? async () => { await p.click('#back'); await bis(p, `AD.splitview.topColumn === 'primary' && !!document.querySelector('#side.page .side-row') && ${RUHE}`, 'Startliste'); await navFertig(p); } : null;
      await t.schritt(p, 'Suche in allen', async () => t.liste(await checkListSearch(p, { term: 'Sydney', back: zurueck, where: wo('') })));
      if (phone) { await p.locator('#side .side-row[data-id="a"]').click(); await bis(p, `currentId === 'a' && AD.splitview.topColumn === 'secondary' && !!document.querySelector('#shareBtn') && ${RUHE}`, 'Eintrag offen'); await navFertig(p); }
      // iPad: der Eintrag ist aus der gefilterten Liste mit gefüllter Suche offen (danach 1:1 mit der Liste) – erst beenden
      if (await p.locator('#sclose').count()) { await p.click('#sclose'); await bis(p, `!document.querySelector('#search') && ${RUHE}`, 'Suche im Eintrag zu'); }
      await t.schritt(p, 'Suche im Eintrag', async () => t.liste(await checkSearch(p, { term: 'Sydney', where: wo('Eintrag') })));
      await t.schritt(p, 'Suche im Eintrag öffnen und beenden', async () => t.liste(await checkSucheBeenden(p, { term: 'Sydney', where: wo('Eintrag') })));
      await t.schritt(p, '⌘F im Eintrag', async () => t.liste(await checkCmdF(p, { where: wo('Eintrag') })));
    } catch (e) { t.fehler('', `Ablauf bricht ab: ${e.message.split('\n')[0]}`); }
    await p.close();
  }
}

// APD-166 (seit 5.18.0, R-2.3): ‚Suche in allen‘ der Vorlage zeigt nur Einträge mit mindestens einem Treffer; ‚N von M Einträgen‘ zählt dieselben
//   APD-166/T-1 Wörter in verschiedenen Unterpunkten → Eintrag fehlt · APD-166/T-2 Wort nur im Titel → fehlt · APD-166/T-3 Wort in einem Unterpunkt → ‚N Treffer‘, N ≥ 1
export async function ablaufListeTreffer(t, b) {
  const daten = datenEintraege([{ id: 'a', title: 'Nur im Titel Darwin', n: 2 }, { id: 'b', title: 'Verteilt', n: 2, text: i => i % 2 ? 'Hafen am Morgen' : 'Sydney am Abend' },
    { id: 'c', title: 'Zusammen', n: 3, text: i => i === 2 ? 'Hafen von Sydney, Hafen bei Nacht' : `Text ${i}` }]);
  for (const ansicht of ['iPad quer', 'iPhone hoch']) {
    const p = await t.seite(b, ansicht, { theme: 'light' }), phone = ansicht.startsWith('iPhone');
    p.setDefaultTimeout(8000);
    try {
      await vorlageStart(p, daten, phone ? null : 'c');
      await sucheAuf(p, '#sideMore');
      await bis(p, `!!document.querySelector('#lsearch') && ${RUHE}`, 'Suche in allen offen');
      const suche = async (nr, was, term, soll) => {
        await t.schritt(p, `Suche in allen: ${was} (APD-166/T-${nr})`, async () => { await p.locator('#lsearch').fill(term); await p.waitForTimeout(400); });
        t.ist(`APD-166/T-${nr} ${was}`, await p.evaluate(() => ({ kopf: document.querySelector('#side .side-head small').textContent,
          liste: [...document.querySelectorAll('#side .side-row')].map(r => `${r.querySelector('b').textContent}: ${r.querySelector('.hits')?.textContent}`) })), soll, 'R-2.3');
      };
      await suche(1, 'Wörter in verschiedenen Unterpunkten – Eintrag fehlt', 'Hafen Sydney', { kopf: '1 von 3 Einträgen', liste: ['Zusammen: 3 Treffer'] });
      await suche(2, 'Wort nur im Titel – Eintrag fehlt', 'Darwin', { kopf: '0 von 3 Einträgen', liste: [] });
      await suche(3, 'Wort in einem Unterpunkt – Eintrag mit Trefferzahl', 'Nacht', { kopf: '1 von 3 Einträgen', liste: ['Zusammen: 1 Treffer'] });
    } catch (e) { t.fehler('', `APD-166 Ablauf bricht ab: ${e.message.split('\n')[0]}`); }
    await p.close();
  }
}

const ABLAEUFE = { messung: ablaufMessung, 'titel-blase': ablaufTitelBlase, 'titel-oben': ablaufTitelOben, 'schicht-oben': ablaufSchichtOben, grossanzeige: ablaufGrossanzeige,
  menue: ablaufMenue, sprechblase: ablaufSprechblase, fenster: ablaufFenster, felder: ablaufFelder, suche: async (t, b) => { await ablaufSuche(t, b); await ablaufListeTreffer(t, b); } };

export async function pruefseite(pw, { out, teil = process.env.PRUEF_TEIL || 'werte' } = {}) {
  const t = pruefung('bausteine-pruefseite', pw, { hig: createCheck(), out });
  const fehler = gpFall();
  if (fehler && !GEGENPROBEN_PRUEFSEITE[teil]?.[fehler]) t.fehler('R-10.3', `Gegenprobe ‚${fehler}‘ gehört nicht zum Teil ‚${teil}‘`);
  const b = await t.browser();
  if (teil === 'werte') {
    const p = await t.seite(b, 'iPad quer');
    await oeffneMindestseite(p);
    t.liste(await checkWerte(p));
    t.liste(await nachweisRuhe(p));   // seit 5.12.1 (APD-147/T-29, T-30)
    await p.close();
    // bricht ein Schritt ab (z. B. mit eingeschleustem Fehler), bleiben die Meldungen bis dahin – der Abbruch ist selbst ein Fehler
    try { await vorlageAnsichten(t, b); } catch (e) { t.fehler('', `Vorlage: Ablauf bricht ab – ${e.message.split('\n')[0]}`); }
    try { await vorlageDrehen(t, b); } catch (e) { t.fehler('', `APD-142/T-10 Vorlage drehen: Ablauf bricht ab – ${e.message.split('\n')[0]}`); }   // seit 5.10.0
    try { await vorlageBackup(t, b); } catch (e) { t.fehler('', `APD-142/T-35 Vorlage Backup: Ablauf bricht ab – ${e.message.split('\n')[0]}`); }   // seit 5.11.0
  } else if (ABLAEUFE[teil]) await ABLAEUFE[teil](t, b);
  else t.fehler('', `unbekannter Teil ‚${teil}‘ (werte, ${Object.keys(ABLAEUFE).join(', ')})`);
  // seit 5.15.0: eine Stelle der Gegenprobe, die nicht genau einmal vorkommt, meldet jeder Teil (bis 5.14.0 nur checkWerte im Teil werte – in den
  // übrigen Teilen blieb die Gegenprobe dann ohne Meldung grün, z. B. fenster:tauschVergessen nach dem Umbau von refresh)
  for (const f of gegenFehlt.splice(0)) t.fehler('R-10.3', `Gegenprobe: ${f}`);
  await t.ende(b);
}
