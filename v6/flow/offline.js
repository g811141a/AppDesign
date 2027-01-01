/* ---------- Aufgabe offline: Offline-Betrieb und ‚Neue Version‘ (Zentralkern-Architektur 16.4) ---------- */

// Die Bean application meldet sw.js an und fragt nach neuen Versionen. Zuletzt, damit das den Start nicht aufhält: Die erste Ansicht steht dann schon.
// Ohne Offline-Betrieb nennt die App beans: { application: { serviceWorker: '' } }
flowTasks.push({ id: 'offline', start(flow) { if (flow.description.uses.includes('application')) flow.container.get('application').launch(); } });
