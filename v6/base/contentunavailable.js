// R-7.7 (seit 4.50.0, APD-30, Designrichtlinie 15.23; Testfall-Liste arbeit/APD-30 Testfall-Liste.md L-1 bis L-20): leerer Zustand wie Apple
// ContentUnavailableView – Symbol (für VoiceOver verborgen), Titel als Überschrift, Satz, optional eine getönte Schaltfläche { id, label }, die dasselbe
// auslöst wie die Schaltfläche oder der Menüpunkt, für die sie steht (die App setzt ihren onclick; Schlüssel actions). compact: Seitenleiste neben dem
// Inhalt (nur Symbol und Titel, ohne description und actions aufrufen); search: ‚Keine Treffer für ‚…‘‘ – title und description werden hier maskiert
// (Begriff als Text, nie HTML). Schlüssel englisch seit 5.0.0 (APD-145; vorher titel, satz, aktion, klein, suche).
function contentUnavailableHtml({ icon, title, description = '', actions = null, compact = false, search = false } = {}) {
  return `<div class="leer${compact ? ' klein' : ''}${search ? ' suche' : ''}">${ic(icon, 'sym')}<h3>${esc(title)}</h3>${description ? `<p>${esc(description)}</p>` : ''}`
    + `${actions ? `<button type="button" class="leer-knopf" id="${esc(actions.id)}">${esc(actions.label)}</button>` : ''}</div>`;
}
const searchUnavailableHtml = (term, compact = false) => contentUnavailableHtml({ icon: 'search', title: `Keine Treffer für ‚${term}‘`, description: 'Schreibweise prüfen oder nach etwas anderem suchen.', compact, search: true });

