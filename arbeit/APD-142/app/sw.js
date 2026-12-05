// Versuch APD-142 (Möglichkeit a): die sw.js der App nennt nur Cache-Name, Ordner der Basis und eigene Dateien.
const AD_FASSUNG = '../basis-1/';
importScripts(AD_FASSUNG + 'serviceworker.js');
AD.createServiceWorker({ cache: 'versuch-apd142-1', fassung: AD_FASSUNG,
  files: ['./', 'index.html', 'manifest.json'], fassungFiles: ['probe.js'] });
