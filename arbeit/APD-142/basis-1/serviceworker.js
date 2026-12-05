// Versuch APD-142 (Sitzung AppDesign 0024, Möglichkeit a, APD-142/J-5): der gemeinsame Teil des Service Workers als eigene Datei,
// eingebunden mit importScripts aus einem Ordner außerhalb des Bereichs des Service Workers (wie später fassung/X.Y.Z/serviceworker.js).
// Inhalt wie Reiselogbuch sw.js 3.62.0, Zeilen 8–69 (APD-142/B-92); Namen englisch (Zusammenarbeit 1), das Netzprotokoll { netz } bleibt.
// Nur für den Versuch – keine Fassung, keine Regel.
(() => {
  const AD = self.AD || (self.AD = {});
  const BASIS = '1';
  const TIMEOUT = 3000;

  AD.createServiceWorker = ({ cache, fassung, files = [], fassungFiles = [] }) => {
    const fassungUrl = new URL(fassung, self.location).href;
    const all = [...files, ...fassungFiles.map(f => fassung + f)];

    self.addEventListener('install', e => {
      e.waitUntil(caches.open(cache).then(c => c.addAll(all.map(f => new Request(f, { cache: 'reload' })))));
      self.skipWaiting();
    });

    self.addEventListener('activate', e => {
      e.waitUntil(caches.keys().then(keys =>
        Promise.all(keys.filter(k => k !== cache).map(k => caches.delete(k)))).then(() => self.clients.claim()));
    });

    const keep = (req, res) => { if (res.ok) { const copy = res.clone(); caches.open(cache).then(c => c.put(req, copy)); } return res; };
    const fromCache = async req => (await caches.match(req, { ignoreSearch: true })) ||
      (req.mode === 'navigate' ? (await caches.match('index.html', { ignoreSearch: true })) || caches.match('./') : undefined);

    let netz = 'an';
    const report = async z => {
      if (z === netz) return;
      netz = z;
      for (const c of await self.clients.matchAll({ type: 'window' })) c.postMessage({ netz });
    };
    const check = async () => {
      const answer = fetch('./', { method: 'HEAD', cache: 'no-store' }).then(r => r.ok || r.type === 'opaqueredirect', () => false);
      const ok = await Promise.race([answer, new Promise(r => setTimeout(() => r(false), TIMEOUT))]);
      await report(ok ? 'an' : 'aus');
    };

    self.addEventListener('message', e => {
      if (!e.data) return;
      // nur im Versuch: welche Basis der Service Worker eingebunden hat
      if (e.data.basis === '?') e.source?.postMessage({ basis: BASIS, cache });
      if (!('netz' in e.data)) return;
      if (e.data.netz === '?') e.source?.postMessage({ netz, id: e.data.id });
      if (e.data.netz === 'pruefe') e.waitUntil(check().then(() => e.source?.postMessage({ netz, id: e.data.id })));
    });

    self.addEventListener('fetch', e => {
      const req = e.request;
      if (req.method !== 'GET' || !req.url.startsWith(self.location.origin)) return;
      // die Fassung ist unveränderlich: zuerst aus dem Speicher
      if (req.url.startsWith(fassungUrl)) {
        e.respondWith(caches.match(req, { ignoreSearch: true }).then(r => r || fetch(req).then(res => keep(req, res))));
        return;
      }
      e.respondWith((async () => {
        const answer = fetch(req, { cache: 'no-cache' }).then(res => { report('an'); return keep(req, res); });
        answer.catch(() => report('aus'));
        const deadline = new Promise(r => setTimeout(() => r('deadline'), TIMEOUT));
        try {
          const first = await Promise.race([answer, deadline]);
          if (first !== 'deadline') return first;
        } catch {}
        const stored = await fromCache(req);
        if (stored) report('aus');
        return stored || answer;
      })());
    });
  };
})();
