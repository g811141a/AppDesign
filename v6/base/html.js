/* ---------- Hilfen ---------- */

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
/* ===== part ===== */
// Seit 5.26.0 (APD-201, R-6.5, R-6.6): Kachel mit Feldern statt einer Tabelle – Kopf und je Feld Bezeichnung und Wert; Felder ohne Wert fehlen. headHtml und valueHtml sind HTML der App.
//   fieldTileHtml({ headHtml, fields: [{ label, valueHtml, word }], className, attributes, interactive }) – word: die Bezeichnung ist ein Wort in normaler Schrift, sonst Emojis mit
//   mittigen Buchstaben daneben · attributes: weitere Attribute (z. B. { 'data-day': … }) · interactive: antippbar (role=button, mit Tab erreichbar)
function fieldTileHtml({ headHtml = '', fields = [], className = '', attributes = {}, interactive = false } = {}) {
  const field = f => f.valueHtml ? `<div class="kv"><span class="k ${f.word ? 'word' : ''}"><span class="l">${f.word ? f.label : f.label.replace(/\p{L}+/gu, w => `<span class="w">${w}</span>`)}</span></span><span class="v">${f.valueHtml}</span></div>` : '';
  return `<div class="box ${className}"${Object.entries(attributes).map(([k, v]) => ` ${k}="${v}"`).join('')}${interactive ? ' role="button" tabindex="0"' : ''}>
      <div class="h">${headHtml}</div>
      ${fields.map(field).join('\n      ')}
    </div>`;
}
function breakable(text) {
  return String(text ?? '').replace(/\S{21,}/gu, w => graphemes(w).join('\u200B'));
}
// Seit 4.42.0 (APD-90, R-10.5): Icon und Text eines Eintrags bleiben zusammen – ein Eintrag ist ein Block in der Zeile (.ict), die Zeile
// bricht nur zwischen den Einträgen um; ist ein Eintrag allein zu lang, bricht er im Text, nie direkt nach dem Icon (festes Leerzeichen).
const iconText = (icon, text) => `<span class="ict">${esc(icon)}\u00a0${esc(text)}</span>`;
// Seit 4.57.0 (RLB-122, R-10.5): Aufz\u00e4hlung mit Trennpunkt (z. B. \u201a8\u00d7\u2600\ufe0f \u00b7 6\u00d7\ud83c\udf27\ufe0f\u2018) \u2013 der \u201a\u00b7\u2018 bleibt am Ende der
// Zeile, umgebrochen wird nur danach, die neue Zeile beginnt mit dem n\u00e4chsten Eintrag.
// Seit 4.59.0 (RLB-121, R-10.5): auch lange Eintr\u00e4ge (z. B. Quartiere \u201aHotel Krone (120,00 \u20ac) \u00b7 \u2026\u2018). Jeder Eintrag ist ein Block (.ict.az,
// inline-block, h\u00f6chstens so breit wie die Zeile): passt er in die Zeile, bleibt er am St\u00fcck; ist er allein breiter, bricht er im Text um.
// Der \u201a\u00b7\u2018 steht mit gesch\u00fctztem Leerzeichen im Block des Eintrags davor (.az-n, nowrap) \u2013 nach einem inline-block br\u00e4che der Browser
// sonst vor dem \u201a\u00b7\u2018 um (Chromium und WebKit gemessen); ein Zusatz in Klammern (z. B. der Preis) steht ebenso darin und bleibt ganz.
// liste: Texte oder [Text, Zusatz], z. B. ['Hotel Krone', '(120,00\u00a0\u20ac)'].
function listHtml(liste) {
  return liste.map((x, i) => {
    const [text, zusatz] = Array.isArray(x) ? x : [x, ''];
    const n = (zusatz ? '\u00a0' + esc(zusatz) : '') + (i < liste.length - 1 ? '\u00a0\u00b7' : '');
    return `<span class="ict az">${esc(text)}${n ? `<span class="az-n">${n}</span>` : ''}</span>`;
  }).join(' ');
}
/* ===== part ===== */
// R-2.3 (seit 4.25.1, APD-24): Seite neu aufbauen, ohne das Feld mit dem Fokus zu ersetzen. Die App ruft setHtml(el, html) statt
// el.innerHTML = html. Liegt der Fokus in einem Eingabefeld darin (z. B. Suche beim Tippen), wird der neue Inhalt in den alten
// eingearbeitet: das Feld und seine Vorfahren bleiben dieselben Elemente (Fokus, Cursor, Tastatur bleiben), alles andere wird
// angeglichen. Sonst ersetzt Safari am iPhone mit dem Feld auch die Tastatur kurz – Kopf- und Suchzeile zittern bei jedem Buchstaben.
// Seit 4.27.0 (APD-28): der Rollbereich (.rolle mit id, direkt in el) bleibt dasselbe Element – nur sein Inhalt wird ersetzt. So
// bleibt der Rollstand beim Neuaufbau erhalten (wie früher der des Fensters), und ein laufender Schwung reißt nicht ab.
function setHtml(el, html) {
  if (measurement?.an) messEreignis('neuaufbau ' + (el.id || el.className || el.tagName.toLowerCase()));
  // seit 4.29.0: das ⓧ im Feld (APD-63 C3) steht nicht im neuen Inhalt – vorher heraus, danach wieder an das Feld mit Fokus
  field[FIELD_DETACH](el);
  const f = document.activeElement;
  const tpl = document.createElement('template');
  tpl.innerHTML = html;
  if (!f?.matches?.('input, textarea') || !el.contains(f) || !f.id || !tpl.content.getElementById(f.id)) {
    const alt = el.querySelector(':scope > .rolle[id]'), neu = alt && tpl.content.getElementById(alt.id);
    if (!neu || neu.parentNode !== tpl.content || !neu.matches('.rolle')) { el.innerHTML = html; return; }
    for (const { name } of [...alt.attributes]) if (!neu.hasAttribute(name)) alt.removeAttribute(name);
    for (const { name, value } of [...neu.attributes]) if (alt.getAttribute(name) !== value) alt.setAttribute(name, value);
    // nie aus dem Dokument nehmen (sonst ist der Rollstand weg): Geschwister davor und danach ersetzen, Inhalt in einem Zug
    const vorher = [...tpl.content.childNodes], i = vorher.indexOf(neu);
    for (const n of [...el.childNodes]) if (n !== alt) n.remove();
    alt.before(...vorher.slice(0, i));
    alt.after(...vorher.slice(i + 1));
    alt.replaceChildren(...neu.childNodes);
    return;
  }
  // gleich = gleiches Tag und (falls vorhanden) gleiche id; Eingabefelder außer dem mit dem Fokus werden immer ersetzt
  const same = (a, b) => a.nodeType === b.nodeType && a.nodeName === b.nodeName && (a.id || '') === (b.id || '')
    && (a === f || !a.matches?.('input, textarea, select'));
  const attrs = (a, b) => {
    for (const { name } of [...a.attributes]) if (!b.hasAttribute(name) && !(a === f && name === 'value')) a.removeAttribute(name);
    for (const { name, value } of [...b.attributes]) if (a.getAttribute(name) !== value && !(a === f && name === 'value')) a.setAttribute(name, value);
  };
  const kids = (a, b) => {
    const neu = [...b.childNodes];
    neu.forEach((nb, i) => {
      const na = a.childNodes[i];
      if (na && same(na, nb)) {
        if (na.nodeType !== 1) { if (na.nodeValue !== nb.nodeValue) na.nodeValue = nb.nodeValue; }
        else if (na !== f) { attrs(na, nb); kids(na, nb); }
        else { attrs(na, nb); const v = nb.getAttribute('value') ?? ''; if (f.tagName === 'INPUT' && f.value !== v) f.value = v; }   // z. B. x leert
      } else if (na?.contains(f)) a.insertBefore(nb, na);   // den Weg zum Feld nie entfernen
      else if (na) a.replaceChild(nb, na);
      else a.appendChild(nb);
    });
    while (a.childNodes.length > neu.length) a.removeChild(a.lastChild);
  };
  kids(el, tpl.content);
}

