// app.js – Beschreibung der App (Zentralkern-Architektur 5.2). Alle sichtbaren Texte stehen in texts/de.json
const app = AD.createApplication({
  id: 'neueapp', version: '0.1.0', requires: '5.26.0',
  languages: ['de'],
  uses: ['application', 'storage', 'splitview', 'sidebarlist', 'scrollanchor', 'navigationbar', 'searchfield', 'commands',
    'textview', 'validation', 'autosave', 'recentlydeleted', 'backup', 'quicklook'],
  beans: { application: { serviceWorker: '' } },   // die Vorlage hat kein sw.js

  model: {
    entry: 'entry', format: 1,
    fields: { title: { type: 'text', required: true } },
    items: { entry: 'item', fields: { text: { type: 'textview' } } },
  },

  list: { detail: (entry, { text }) => text('entry.items', { n: entry.items.length }) },

  detail: {
    sections: (entry, { text }) => [{
      items: entry.items,
      row: item => ({ title: text('item.number', { n: rules.number(entry, item) }), value: item.text }),
    }],
  },

  output: (entry, { text, esc }) => ({
    name: entry.title,
    html: `<h1>${esc(entry.title)}</h1><table class="grid"><thead><tr><th>${esc(text('item'))}</th><th>${esc(text('item.text'))}</th></tr></thead><tbody>${
      entry.items.map(item => `<tr><td class="nw">${esc(text('item.number', { n: rules.number(entry, item) }))}</td><td>${esc(item.text)}</td></tr>`).join('')}</tbody></table>`,
  }),
});

app.launch();
