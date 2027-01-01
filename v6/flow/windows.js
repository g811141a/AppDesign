/* ---------- Mehrere Fenster derselben App halten einander auf dem Laufenden (Zentralkern-Architektur 6.3 und 11.2) ---------- */

// connectWindows({ app, store, data, Channel, page }) → beenden. Was ein Fenster gespeichert hat, sagt es den anderen über den Kanal ‚<App>.changes‘. So hören sich nur Fenster derselben App,
// auch wenn mehrere Apps unter einer Adresse liegen. Wer andere Daten hat, weil ein Fenster inzwischen angehoben hat (format.js), wird überhört. Ist er neuer, liest dieses Fenster neu
// und erfährt so, dass es veraltet ist (outdated in data.js). Darum stellt sich jedes Fenster beim Start kurz vor: Sonst merkte es das alte erst beim nächsten Speichern.
// Hat ein Fenster mit einem Backup alles ersetzt, lesen die anderen neu (refresh in data.js).
// Beim Zurückkehren liest jedes Fenster zusätzlich neu: Im Hintergrund kommt am iPhone nicht alles an, und fehlt der Kanal ganz, ist das der einzige Weg.
// Wann Neues zu sehen ist, entscheidet data.js: nie, während hier ein Fenster oder Feld offen ist
function connectWindows({ app, store, data, Channel = globalThis.BroadcastChannel, page = document }) {
  let channel = null; try { channel = new Channel(`${app}.changes`); } catch { /* gibt es hier nicht */ }
  const off = data.on('write', ({ changes, replaced }) => { try { channel.postMessage({ format: store.format, changes, replaced }); } catch { /* ohne Kanal: die anderen lesen neu, wenn man zu ihnen zurückkehrt */ } });
  if (channel) channel.onmessage = ({ data: message }) => { if (message.format !== store.format) { if (message.format > store.format) data.refresh(); return; } if (message.hello) return; if (message.replaced) data.refresh(); else data.receive(message.changes); };
  try { channel.postMessage({ format: store.format, hello: true }); } catch { /* wie oben */ }
  const back = () => { if (!page.hidden) data.refresh(); }, events = [[page, 'visibilitychange'], [page.defaultView, 'focus'], [page.defaultView, 'pageshow']];
  for (const [target, name] of events) target.addEventListener(name, back);
  return () => { off(); channel?.close(); for (const [target, name] of events) target.removeEventListener(name, back); };
}
