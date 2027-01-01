/* ---------- Aufgabe texts: die Texte der App (Zentralkern-Architektur 9.2 und 9.3) ---------- */

// Nennt die App languages, liest diese Aufgabe texts/<Sprache>.json neben index.html. Danach gelten flow.text und flow.language, und die Seite nennt ihre Sprache (VoiceOver).
// Ohne languages bleibt es bis Schritt 3.2 beim Schlüssel. Gelesen wird zugleich mit den Daten. Fehlt die Datei, scheitert der Start: Eine App voller Schlüssel wäre nicht zu bedienen
const textsRead = new WeakMap();
flowTasks.push({
  id: 'texts',
  settings(flow) {
    const { languages } = flow.description; if (!languages) return {};
    const language = chooseLanguage(languages), read = networkPort.readJson(`texts/${language}.json`); read.catch(() => {});   // gemeldet wird es in start
    textsRead.set(flow, { language, read }); return {};
  },
  async start(flow) {
    const found = textsRead.get(flow); if (!found) return;
    const { language, text } = createTexts({ tables: { [found.language]: await found.read } });
    flow.text = text; flow.language = document.documentElement.lang = language;
  },
});
