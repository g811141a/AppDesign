// Bean-Katalog (AppDesign katalog/, APD-140, seit 4.65.0) – AD-Bean `storage` (Speicher, seit 5.11.0, APD-142/J-10, J-11, R-1.13, R-9.1).
// Kennung, Bereich, Anlegen, Schnittstelle (properties, readOnly, methods, events) und Regeln wie in der Liste der AD-Beans (Designrichtlinie 15);
// checkBeans (R-1.13, tests/doku.mjs) vergleicht beides. Wer die Bean ändert, zieht diese Datei in derselben AppDesign-Version nach.
// demo(el, log) baut ‚Ausprobieren‘ mit der echten Bean aus v5/ und gibt eine Abmelde-Funktion zurück – eine eigene storage mit dem Schlüssel
// adkatalog.probe.v1 (AD.storage bleibt die des Katalogs, adkatalog.v1): ‚Drei Einträge (replace)‘, ‚Eintrag dazu (save)‘, ‚Neu anlegen‘ liest den Schlüssel
// wie beim Start, darunter Daten, persisted und der Satz zum Speicher (noteItem).
'use strict';
catalogBean({
  id: 'storage', name: 'Speicher', area: 'Dienste', icon: 'save', since: '5.11.0', section: '1, 14, 15.4',
  abstract: 'Lädt und speichert die Daten der App im localStorage – mit Standardwerten der App, Zeitstempeln für den Abgleich und der Meldung ‚Speichern fehlgeschlagen‘; fordert dauerhaften Speicher an und liefert den Satz zum Speicher fürs Mehr-Menü. Darstellung und Glas liest ui.js daraus.',
  create: "AD.createStorage({ key, formerKeys, normalize, sync, title })",
  properties: [
    ['key', 'Pflicht', 'Schlüssel im localStorage, z. B. reiselogbuch.v1.'],
    ['formerKeys', '[]', 'Frühere Schlüssel – gelesen nur, wenn unter key nichts steht (z. B. reisetagebuch.v1).'],
    ['normalize', 'd => d', 'Funktion der App: Standardwerte, Unbrauchbares weg (beim Laden und bei replace).'],
    ['sync', 'null', 'Ein createSync – dann stempelt save() jede Änderung für den Abgleich.'],
    ['title', "'die App'", 'Name im Satz zum Speicher, mit Artikel (‚solange das Reiselogbuch …‘).'],
  ],
  readOnly: [['data', 'Die Daten – immer dasselbe Objekt (die App hält es als const db = store.data).'], ['persisted', 'Dauerhafter Speicher gewährt.']],
  methods: [['save()', 'Speichert (mit sync: stempelt jede Änderung) → true; scheitert es, Hinweis ‚Speichern fehlgeschlagen‘ → false.'],
    ['replace(data)', 'Neuer Inhalt im selben Objekt, ohne neue Zeitstempel, gespeichert (nach ‚Backup laden‘).'],
    ['noteItem()', 'Satz zum Speicher fürs Mehr-Menü – je nach persisted ‚Die Daten bleiben in Safari gespeichert …‘ bzw. ‚Safari kann die Daten … löschen …‘.']],
  events: [],
  rules: [['R-1.13', 'AD-Beans'], ['R-9.1', 'Backup']],
  history: [['5.11.0', 'Neu (APD-142/J-10, J-11): Laden, Speichern und dauerhafter Speicher aus dem Reiselogbuch (3.67.0) und der Vorlage in eine Bean; ui.js liest Darstellung und Glas daraus statt aus den globalen Namen db und save(); Reiselogbuch 3.68.0.']],
  howTo: '‚Drei Einträge (replace)‘ setzt drei Einträge und speichert · ‚Eintrag dazu (save)‘ hängt einen an · ‚Neu anlegen‘ liest den Schlüssel wie beim Start – die Zahl bleibt · unten der Satz zum Speicher.',
  demo(el, log) {
    const KEY = 'adkatalog.probe.v1';
    const normalize = d => ({ ...d, items: Array.isArray(d.items) ? d.items : [] });
    let s = AD.createStorage({ key: KEY, normalize, title: 'der Bean-Katalog' });
    const zeile = (id, titel, text) => `<div class="irow bk-zeile" id="${id}"><span class="t"><b>${AD.esc(titel)}</b><small>${AD.esc(text)}</small></span></div>`;
    const zeichne = () => {
      el.innerHTML = `<div class="bk-knoepfe"><button type="button" id="bkStDrei">Drei Einträge (replace)</button><button type="button" id="bkStDazu">Eintrag dazu (save)</button>
        <button type="button" id="bkStNeu">Neu anlegen</button></div>
        <div class="ilist">${zeile('bkStDaten', `Daten (data, Schlüssel ${KEY})`, s.data.items.length ? s.data.items.map(x => x.title).join(' · ') : 'keine Einträge')}
        ${zeile('bkStPersisted', 'Dauerhafter Speicher (persisted)', s.persisted ? 'gewährt' : 'nicht gewährt')}${zeile('bkStNote', 'Satz zum Speicher (noteItem)', s.noteItem().note)}</div>`;
      el.querySelector('#bkStDrei').onclick = () => {
        const r = s.replace({ items: ['Sydney', 'Uluru', 'Cairns'].map((title, i) => ({ id: `p${i + 1}`, title })) });
        log(`replace – ${s.data.items.length} Einträge`, r ? 'gespeichert' : 'nicht gespeichert'); zeichne();
      };
      el.querySelector('#bkStDazu').onclick = () => {
        s.data.items.push({ id: `p${Date.now().toString(36)}`, title: `Eintrag ${s.data.items.length + 1}` });
        log(`save – ${s.save() ? 'gespeichert' : 'nicht gespeichert'}`, `${s.data.items.length} Einträge`); zeichne();
      };
      el.querySelector('#bkStNeu').onclick = () => { s = AD.createStorage({ key: KEY, normalize, title: 'der Bean-Katalog' }); log(`neu angelegt – ${s.data.items.length} Einträge`); zeichne(); };
    };
    zeichne();
    return () => { el.innerHTML = ''; };
  },
});
