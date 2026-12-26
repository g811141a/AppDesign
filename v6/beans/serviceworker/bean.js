// AppDesign 5.26.0 · serviceworker.js – der gemeinsame Teil des Service Workers der iPad-Web-Apps von g811141a (AD-Bean serviceworker, R-1.5, R-10.3, R-1.13)
// Einbinden in der sw.js der App (Designrichtlinie 11, 15; Vorbild Reiselogbuch) – die App nennt nur Cache-Name, Pfad ihrer Fassung und ihre eigenen Dateien:
//   const CACHE = '<app>-X.Y.Z';
//   const AD_FASSUNG = '../AppDesign/fassung/X.Y.Z/';
//   importScripts(AD_FASSUNG + 'serviceworker.js');
//   AD.createServiceWorker({ cache: CACHE, fassung: AD_FASSUNG, files: ['./', 'index.html', …] });
// Klassisches Skript im Service Worker (kein DOM, darum nicht in ui.js): global steht nur AD mit AD_VERSION und createServiceWorker.
// Seit 5.5.0 (APD-142, Muster arbeit/APD-142 0025 Muster serviceworker.md; Versuch arbeit/APD-142/basis-2/, am iPhone bestätigt V/1–V/5).
// Regeln dazu: README - Designrichtlinie allgemein.md (11 ‚Service Worker‘, 15.20 ‚Offline-Hinweis‘)

'use strict';
const AD = (() => {
// Version dieser Datei (R-10.3): gleich der Fassung, in der sie liegt – setzt das Skript (veroeffentlichen.mjs vorbereiten).
const AD_VERSION = '5.26.0';

/* ---------- AD-Bean serviceworker: Service Worker (seit 5.5.0, APD-142, R-1.5, R-10.3, R-1.13) ---------- */

// Verhalten wie die sw.js des Reiselogbuchs bis 3.62.0 (seit 3.13.2, Fund P-37/3; seit 3.14.0/3.14.1 das Netzprotokoll, APD-6):
//   install: alle Dateien frisch aus dem Netz (cache: 'reload') in den Speicher, sofort aktiv (skipWaiting)
//   activate: fremde Speicher löschen, offene Seiten übernehmen (clients.claim)
//   fetch: zuerst das Netz (cache: 'no-cache' – umgeht den Zwischenspeicher von GitHub, eine neue Version ist sofort da), höchstens timeout lang,
//          dann der Speicher; ohne Netz unter anderer Adresse (index.html?…) die gespeicherte App; jede Datei unter AppDesign/fassung/ zuerst aus
//          dem Speicher (eine Fassung ist unveränderlich)
//   Nachrichten mit der Seite (15.20), wörtlich wie bisher – beim Update übernimmt der neue Service Worker die offene Seite, die noch mit der ui.js
//          der alten Fassung läuft (seit APD-195 dazu { version: '?' } → { version }, unten): { netz: '?' } bzw. { netz: 'pruefe', id } → { netz: 'an' | 'aus', id }; von sich aus { netz } bei einer Änderung
// Neu gegenüber 3.62.0: ui.js und design.css der eigenen Fassung nimmt die Bean selbst in den Speicher (stored); in den Speicher legt sie nur, solange
// es ihn noch gibt (caches.has) – sonst legte der alte Service Worker nach dem Update mit einer späten Antwort seinen gelöschten Speicher neu an
// (Befund aus 0024, APD-142/S-5).
function createServiceWorker({ cache, fassung, files } = {}) {
  const timeout = 3000;
  const stored = Object.freeze([...files, fassung + 'ui.js', fassung + 'design.css']);
  // alle Fassungen liegen nebeneinander in AppDesign/fassung/ – der Ordner über der eigenen
  const sharedRoot = new URL('../', new URL(fassung, self.location)).href;

  self.addEventListener('install', e => {
    e.waitUntil(caches.open(cache).then(c => c.addAll(stored.map(f => new Request(f, { cache: 'reload' })))));
    self.skipWaiting();
  });

  self.addEventListener('activate', e => {
    e.waitUntil(caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== cache).map(k => caches.delete(k)))).then(() => self.clients.claim()));
  });

  const keep = (req, res) => {
    if (res.ok) { const copy = res.clone(); caches.has(cache).then(exists => exists && caches.open(cache).then(c => c.put(req, copy))); }
    return res;
  };
  const fromCache = async req => (await caches.match(req, { ignoreSearch: true })) ||
    (req.mode === 'navigate' ? (await caches.match('index.html', { ignoreSearch: true })) || caches.match('./') : undefined);

  // { netz: 'aus' } sobald aus dem Speicher geliefert wird (kein Netz oder Netz hängt länger als timeout), { netz: 'an' } sobald das Netz antwortet
  let netz = 'an';
  const report = async z => {
    if (z === netz) return;
    netz = z;
    for (const c of await self.clients.matchAll({ type: 'window' })) c.postMessage({ netz });
  };
  // kleiner Abruf ohne Inhalt (HEAD) – die Seite lässt alle 10 s prüfen, solange sie sichtbar ist
  const check = async () => {
    const answer = fetch('./', { method: 'HEAD', cache: 'no-store' }).then(r => r.ok || r.type === 'opaqueredirect', () => false);
    const ok = await Promise.race([answer, new Promise(r => setTimeout(() => r(false), timeout))]);
    await report(ok ? 'an' : 'aus');
  };
  // APD-195 (Entwurf): { version: '?' } → { version } – die Version aus dem Cache-Namen, erst wenn die App wirklich in dieser Version kommt. GitHub Pages kann
  // die neue sw.js schon und index.html noch alt liefern: dann holt die Bean sie bei jeder Frage noch einmal und schweigt, bis beide zusammenpassen.
  const version = cache.match(/\d+\.\d+\.\d+$/)?.[0] || '';
  const names = async res => Boolean(res?.ok) && new RegExp(`(^|[^\\d.])${version.replaceAll('.', '\\.')}($|[^\\d.])`).test(await res.clone().text());
  const ready = async () => {
    if (!version) return false;
    if (await names(await caches.match('./'))) return true;
    const page = new Request('./');
    return names(await fetch(page, { cache: 'no-cache' }).then(res => keep(page, res)));
  };
  self.addEventListener('message', e => {
    if (e.data?.version === '?') e.waitUntil(ready().then(yes => { if (yes) e.source?.postMessage({ version }); }, () => {}));
    if (!e.data || !('netz' in e.data)) return;
    // die Antwort trägt die Nummer der Frage (die Seite verwirft verspätete Antworten)
    if (e.data.netz === '?') e.source?.postMessage({ netz, id: e.data.id });
    // die Seite kennt ‚aus‘ auch von Safari selbst – darum immer eine Antwort, nicht nur bei einer Änderung
    if (e.data.netz === 'pruefe') e.waitUntil(check().then(() => e.source?.postMessage({ netz, id: e.data.id })));
  });

  self.addEventListener('fetch', e => {
    const req = e.request;
    if (req.method !== 'GET' || !req.url.startsWith(self.location.origin)) return;
    if (req.url.startsWith(sharedRoot)) {
      e.respondWith(caches.match(req, { ignoreSearch: true }).then(r => r || fetch(req).then(res => keep(req, res))));
      return;
    }
    e.respondWith((async () => {
      const answer = fetch(req, { cache: 'no-cache' }).then(res => { report('an'); return keep(req, res); });
      answer.catch(() => report('aus'));
      const deadline = new Promise(r => setTimeout(() => r('deadline'), timeout));
      try {
        const first = await Promise.race([answer, deadline]);
        if (first !== 'deadline') return first;
      } catch {}
      const found = await fromCache(req);
      if (found) report('aus');
      return found || answer;   // nichts gespeichert: weiter auf das Netz warten
    })());
  });

  return Object.freeze({ get timeout() { return timeout; }, get stored() { return stored; } });
}

return Object.freeze({
  get AD_VERSION() { return AD_VERSION; },
  get createServiceWorker() { return createServiceWorker; },
});
})();
