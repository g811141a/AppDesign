// Eigene Bean der App mit dem Namen einer vorhandenen: erweitert sie, der Rest der App merkt nichts davon
AD.define('decimal', {
  extends: true,
  create: ({ original }, options) => ({ ...original, string: n => n === 0 ? 'kostenlos' : original.string(n) }),
}, 'app');
