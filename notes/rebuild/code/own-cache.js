// Service Worker: löscht beim Aktualisieren nur die eigenen alten Dateien, nie die einer anderen App
const oldCaches = (names, app, version) => names.filter(n => n.startsWith(`${app}@`) && n !== `${app}@${version}`);
