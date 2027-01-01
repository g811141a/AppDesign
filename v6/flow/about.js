/* ---------- Aufgabe about: ‚Über diese App‘ und die technische Auskunft (Zentralkern-Architektur 16.2) ---------- */

// app.about: read() → alles, was beide Seiten zeigen. Was sich gerade nicht sagen lässt, ist null und hält das Übrige nicht auf:
//   app, version, appdesign, requires, beans   Kennung und Versionen, die Beans, die diese App benutzt
//   storage { usage, quota, persisted }        Bytes, gezählt für alle Apps unter dieser Adresse, und ob der Browser die Daten behält
//   lastBackup, offlineReady, errors           Zeitpunkt oder null, ja oder nein, Zahl der Fehler im Protokoll
//   settings { '<bean.einstellung>': { value, from } }   was gilt und woher: appdesign, app, user oder device (settings.js)
//   format, raised { from, at }, entries, recentlyDeleted, unsaved   Datenformat, letzte Umstellung, solange die Kopie davon noch da ist, und Anzahlen
//   launch                                     Millisekunden vom Laden der Seite bis zur fertigen App · journal: die Einträge des Protokolls mit den Schritten davor
// open(quelle) → Griff des Fensters ‚Über diese App‘ (aboutpage.js). Im Mehr-Menü der Liste steht es schon (views.js)
// file(info) → Datei für shareFiles. Zuerst lesen, dann auf den Tipp hin sofort teilen: Safari erlaubt dazwischen kein Warten.
// Nichts davon ist ein Inhalt. Eine Einstellung nennt ihren Wert nur, wenn er eine Zahl, ein Schalter oder einer der vorgesehenen Werte ist, sonst nur die Art
const KIND_WORDS = { string: '(Text)', object: '(Liste oder Objekt)', function: '(Funktion)' };
const shownValue = (value, from, values = []) => value === undefined || value === null ? null : typeof value === 'boolean' || Number.isFinite(value) || values.includes(value) || from === 'appdesign' && typeof value === 'string' ? value : KIND_WORDS[typeof value] ?? '(anderes)';
flowTasks.push({
  id: 'about',
  start(flow) {
    const { app, container, description, journal, settings, levels, beans } = flow, { data } = app, quiet = async run => { try { return await run() ?? null; } catch { return null; } };
    const settingsNow = () => Object.fromEntries(Object.keys(levels.appdesign).filter(key => beans.includes(key.split('.')[0])).sort().map(key => {
      const [bean, name] = key.split('.'), said = settings.get(key), now = PAGE_BEANS[bean] && name in PAGE_BEANS[bean]() ? PAGE_BEANS[bean]()[name] : said, from = now === said ? settings.origin(key) ?? 'appdesign' : 'device';   // hell oder dunkel kann seit dem Start umgestellt sein
      return [key, { value: shownValue(now, from, BRIEFS[bean]?.settings[name]?.values), from }];
    }));
    const about = {
      open: async source => openAbout(flow, await about.read(), source),
      async read() {
        const [usage, persisted, offlineReady, raised, lastBackup] = await Promise.all([storagePort.usage, storagePort.persisted, storagePort.offlineReady, flow.raised, () => beans.includes('backup') && container.get('backup').last || null].map(quiet));
        return { app: description.id, version: description.version, appdesign: AD_VERSION, requires: description.requires, beans, storage: { usage: usage?.usage ?? null, quota: usage?.quota ?? null, persisted }, lastBackup: lastBackup && new Date(lastBackup).toISOString(), offlineReady,
          errors: journal.count, settings: await quiet(settingsNow), format: data.format, raised, entries: data.entries.length, recentlyDeleted: data.recentlyDeleted.length, unsaved: data.unsaved.length, launch: flow.launchTime ?? null, journal: journal.read() };
      },
      file: info => ({ name: `Protokoll ${description.id}.json`, type: 'json', content: JSON.stringify(info, null, 2) }),
    };
    return about;
  },
});
