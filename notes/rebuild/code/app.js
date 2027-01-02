const app = AD.createApplication({
  id: 'packliste', version: '1.0.0', requires: '6.0.0',
  languages: ['de', 'en'],
  appearance: { form: ['round', 'soft'], color: ['apple', 'slate'] },

  // nur diese Beans kommen in die App, dazu automatisch alles, was sie brauchen
  uses: ['application', 'storage', 'sidebarlist', 'navigationbar', 'searchfield', 'commands', 'swipeactions', 'scrollanchor',
    'textview', 'decimal', 'validation', 'autosave', 'recentlydeleted', 'backup'],

  model: {
    entry: 'trip', format: 1,
    fields: {
      title: { type: 'text', required: true },
      days: { type: 'decimal', maximumFractionDigits: 0, value: 7 },
    },
    items: {
      entry: 'item', check: rules.check,
      fields: {
        title: { type: 'text', required: true },
        perDay: { type: 'decimal' },
        max: { type: 'decimal', maximumFractionDigits: 0 },
        packed: { type: 'toggle' },
      },
    },
  },

  list: { detail: (trip, { text }) => { const p = rules.progress(trip.items); return text('trip.progress', { done: p.done, n: p.all }); } },

  detail: {
    sections: (trip, { text, language }) => [{
      items: rules.sorted(trip.items, language),
      row: item => ({ title: item.title, value: text('item.count', { n: rules.quantity(item, trip.days) }), checked: item.packed }),
    }],
  },

  commands: [
    { id: 'trip.unpack', icon: 'rotate-ccw', execute: (trip, app) => app.data.update(trip, t => t.items.forEach(x => { x.packed = false; })) },
  ],
});

app.launch();
