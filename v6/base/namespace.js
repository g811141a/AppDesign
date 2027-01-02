// AppDesign 5.26.0 · ui.js – gemeinsame Bausteine der iPad-Web-Apps von g811141a (Apple-like)
// Einbinden am Ende von <body>, vor dem Skript der App:  <script src="../AppDesign/fassung/X.Y.Z/ui.js"></script> (feste Fassung, R-10.3)
// Klassisches Skript. Seit 5.0.0 (APD-145, R-1.14) steht global nur AD: die App ruft AD.<Name>, z. B. AD.setHtml(…), AD.createSync(…), AD.alert.
//
// Die App muss bereitstellen (Schnittstelle):
//   <dialog id="dlg"></dialog> und <dialog id="msg"></dialog> im Dokument
//   optional: function onDialogOpen()                                       – wird bei jedem Öffnen eines Fensters aufgerufen
// Ihre Daten legt die App mit der AD-Bean storage an (AD.createStorage, seit 5.11.0, APD-142 Schritt 4); daraus liest ui.js settings.appearance
// ('auto' | 'light' | 'dark') und settings.glas und speichert sie – bis 5.10.0 über die globalen Namen db und save() der App.
// Von ui.js nutzt die App nur AD.<Name> mit den Namen aus schnittstelle.json (Teil app; R-1.14, Prüfung tests/schnittstelle.mjs, seit 4.64.0;
// Namensraum AD seit 5.0.0).
//
// Inhalt: Icons (ic) · esc · Beträge (money, formatEuro) · Langes Drücken (AD-Bean longpress, seit 5.12.0) · Darstellung
// (AD-Bean appearance mit Glas, seit 5.13.0) · Menüs, Sprechblasen, Fenster und Meldungen (AD-Bean presentation) · gekürzter Titel (Sprechblase, seit 4.47.0) ·
// hervorgehobene Quelle (AD-Bean sourcehighlight, seit 4.67.0) · Stapel und Befehle (AD-Beans presentation und commands, seit 5.0.0) · Hinweis-Kasten (AD-Bean notice, seit 4.70.0) · Suchfeld (AD-Bean searchfield, seit 5.6.0) · Kopfzeile (AD-Bean navigationbar, seit 5.18.0) · App: Versionsprüfung und Start (AD-Bean application, seit 5.4.0) · Fenster (openDialog, dlgHead) ·
// Speicher und Backup (AD-Beans storage und backup, seit 5.11.0) ·
// Berühren (R-3.6) und Großanzeige (R-2.6, seit 4.48.0) · Auswahl-Kapsel und Wischzeile (AD-Bean segmentedcontrol, seit 5.13.0) · Tastatur/sichtbarer Bereich (placeDialogs) · iPhone (isPhone, applyLayout) ·
// Messmodus (measureMenuItems, seit 4.26.0) · Schnellroll-Griff (seit 4.30.0) · Spalten, Navigation und Gesten (AD-Bean splitview,
// seit 5.18.0; Gesten seit 4.30.0) · Bedienungshilfen (Ansage: AD-Bean liveregion, seit 5.12.0; Eingabefelder: AD-Bean field, seit 5.18.0; Fokus und Tasten in Menüs, Sprechblasen
// und Fenstern, seit 4.35.0)
// Regeln dazu: README - Designrichtlinie allgemein.md

'use strict';
// Namensraum AD (seit 5.0.0, APD-145, R-1.14): der ganze Code steht in einer Funktion, seine Namen sind innen. Ohne eigene Einrückung, damit
// Zeilen und Stellen der Gegenproben gleich bleiben. Am Ende gibt sie AD zurück – das Einzige, was global wird.
const AD = (() => {
// Version der Bausteine (R-10.3): die App vergleicht sie beim Start mit der benötigten Fassung.
const AD_VERSION = '5.26.0';
/* ===== part ===== */
// Alter Haken der App, siehe oben: optional function onDialogOpen()
viewport.on('content', () => window.onDialogOpen?.());
/* ---------- Namensraum AD (seit 5.0.0, APD-145, R-1.14) ---------- */
// Global steht nur AD; daran hängen genau die Namen aus schnittstelle.json (Teile app und pruefungen) – nicht mehr und nicht weniger
// (tests/schnittstelle.mjs, checkSchnittstelle). Jeder Name liest die Bindung hier innen; Funktionen und let-Werte lassen sich auch setzen,
// und das gilt dann auch innen: eine Prüfung ersetzt AD.shareFiles oder setzt AD.touchedAt.
// Versiegelt: kein Name kommt dazu, keiner geht weg. Seit Schritt 2.4 nimmt createApplication auch die Beschreibung einer App (flow/launch.js).
return Object.seal({
  get AD_VERSION() { return AD_VERSION; },
  get appearance() { return appearance; },
  get breakable() { return breakable; }, set breakable(v) { breakable = v; },
  get contentUnavailableHtml() { return contentUnavailableHtml; }, set contentUnavailableHtml(v) { contentUnavailableHtml = v; },
  get createAlert() { return createAlert; }, set createAlert(v) { createAlert = v; },
  get createApplication() { return openApplication; }, set createApplication(v) { openApplication = v; },
  get createAutosave() { return createAutosave; }, set createAutosave(v) { createAutosave = v; },
  get createValidation() { return createValidation; }, set createValidation(v) { createValidation = v; },
  get createBackup() { return createBackup; }, set createBackup(v) { createBackup = v; },
  get createCommands() { return createCommands; }, set createCommands(v) { createCommands = v; },
  get calendar() { return calendar; },
  get emojis() { return emojis; },
  get fieldTileHtml() { return fieldTileHtml; },
  get graphemes() { return graphemes; },
  get dateformatter() { return dateformatter; },
  get createDatepicker() { return createDatepickerForApps; }, set createDatepicker(v) { createDatepicker = v; },
  get createDecimal() { return createDecimal; }, set createDecimal(v) { createDecimal = v; },
  get createEmojibar() { return createEmojibar; }, set createEmojibar(v) { createEmojibar = v; },
  get createGuidedform() { return createGuidedform; }, set createGuidedform(v) { createGuidedform = v; },
  get createField() { return createField; }, set createField(v) { createField = v; },
  get createLongpress() { return createLongpress; }, set createLongpress(v) { createLongpress = v; },
  get createNavigationbar() { return createNavigationbar; }, set createNavigationbar(v) { createNavigationbar = v; },
  get createNotice() { return createNotice; }, set createNotice(v) { createNotice = v; },
  get createPresentation() { return createPresentation; }, set createPresentation(v) { createPresentation = v; },
  get createQuicklook() { return createQuicklook; }, set createQuicklook(v) { createQuicklook = v; },
  get createRecentlydeleted() { return createRecentlydeleted; }, set createRecentlydeleted(v) { createRecentlydeleted = v; },
  get createScrollanchor() { return createScrollanchor; }, set createScrollanchor(v) { createScrollanchor = v; },
  get createSearchfield() { return createSearchfield; }, set createSearchfield(v) { createSearchfield = v; },
  get createSourcehighlight() { return createSourcehighlight; }, set createSourcehighlight(v) { createSourcehighlight = v; },
  get createSidebarlist() { return createSidebarlist; }, set createSidebarlist(v) { createSidebarlist = v; },
  get createSplitview() { return createSplitview; },
  get createStorage() { return createStorage; }, set createStorage(v) { createStorage = v; },
  get createSwipeactions() { return createSwipeactions; }, set createSwipeactions(v) { createSwipeactions = v; },
  get createSync() { return createSync; }, set createSync(v) { createSync = v; },
  get createTextview() { return createTextview; }, set createTextview(v) { createTextview = v; },
  get dlg() { return dlg; },
  get dlgHead() { return dlgHead; }, set dlgHead(v) { dlgHead = v; },
  get esc() { return esc; }, set esc(v) { esc = v; },
  get expansiontooltip() { return expansiontooltip; },
  get field() { return field; },
  get findsAll() { return findsAll; },
  get findsAny() { return findsAny; },
  get focus() { return focus; }, set focus(v) { focus = v; },
  get formatEuro() { return formatEuro; }, set formatEuro(v) { formatEuro = v; },
  get highlight() { return highlight; },
  get ic() { return ic; },
  get iconText() { return iconText; },
  get isPhone() { return isPhone; },
  get largecontentviewer() { return largecontentviewer; },
  get listHtml() { return listHtml; }, set listHtml(v) { listHtml = v; },
  get liveregion() { return liveregion; },
  get markWords() { return markWords; }, set markWords(v) { markWords = v; },
  get measureMenuItems() { return measureMenuItems; }, set measureMenuItems(v) { measureMenuItems = v; },
  get money() { return money; }, set money(v) { money = v; },
  get onDayChange() { return onDayChange; }, set onDayChange(v) { onDayChange = v; },
  get outputCss() { return outputCss; },
  get pathmonitor() { return pathmonitor; },
  get presentation() { return presentation; },
  get scrollBy() { return scrollBy; }, set scrollBy(v) { scrollBy = v; },
  get scrollview() { return scrollview; },
  get searchCancelHtml() { return searchCancelHtml; },
  get searchUnavailableHtml() { return searchUnavailableHtml; },
  get searchWords() { return searchWords; }, set searchWords(v) { searchWords = v; },
  get segmentedcontrol() { return segmentedcontrol; },
  get setHtml() { return setHtml; }, set setHtml(v) { setHtml = v; },
  get shareFiles() { return shareFiles; }, set shareFiles(v) { shareFiles = v; },
  get shareResultText() { return shareResultText; },
  get sourcehighlight() { return sourcehighlight; },
  get splitview() { return splitview; },
  get storage() { return storage; },
  get thousands() { return thousands; }, set thousands(v) { thousands = v; },
  get ICONS() { return ICONS; },
  get MEASURE_MAX_MS() { return MEASURE_MAX_MS; },
  get SHARE_RESULT() { return SHARE_RESULT; },
  get alert() { return alert; },
  get backupFileOf() { return backupFileOf; }, set backupFileOf(v) { backupFileOf = v; },
  get blank() { return blank; },
  get measureAllowed() { return measureAllowed; }, set measureAllowed(v) { measureAllowed = v; },
  get measureLine() { return measureLine; }, set measureLine(v) { measureLine = v; },
  get measureOff() { return measureOff; }, set measureOff(v) { measureOff = v; },
  get measureStart() { return measureStart; }, set measureStart(v) { measureStart = v; },
  get measurement() { return measurement; }, set measurement(v) { measurement = v; },
  get msg() { return msg; },
  get navCandidate() { return navCandidate; }, set navCandidate(v) { navCandidate = v; },
  get popoverMargins() { return popoverMargins; }, set popoverMargins(v) { popoverMargins = v; },
  get readBackup() { return readBackup; }, set readBackup(v) { readBackup = v; },
  get reserveSpace() { return reserveSpace; },
  get restoreTop() { return restoreTop; },
  get scrolled() { return scrolled; }, set scrolled(v) { scrolled = v; },
  get tap() { return tap; }, set tap(v) { tap = v; },
  get touchedAt() { return touchedAt; }, set touchedAt(v) { touchedAt = v; },
  get viewportResized() { return viewportResized; }, set viewportResized(v) { viewportResized = v; },
});
})();
