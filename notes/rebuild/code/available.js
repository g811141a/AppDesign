// available nennt den Schlüssel des Grunds, wenn der Befehl gerade nicht geht
{ id: 'trip.unpack', icon: 'rotate-ccw',
  available: trip => trip.items.some(x => x.packed) ? null : 'trip.unpack.nothing',
  execute: (trip, app) => app.data.update(trip, t => t.items.forEach(x => { x.packed = false; })) },
