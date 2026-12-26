// Seit 4.7.0: Sehr lange Wörter (über 20 Zeichen, auch Reihen von Smileys) bekommen nach jedem Zeichen eine unsichtbare
// Umbruchstelle, damit sie auch in Tabellen genau am Spaltenrand umbrechen, statt über die Zelle hinauszuragen (R-6.3).
// Seit 4.8.0 nach ganzen Zeichen (Graphemen): zusammengesetzte Smileys wie 🤷🏻‍♂️ bleiben ganz. Normale Wörter bleiben ganz.
const graphemeSeg = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('de', { granularity: 'grapheme' }) : null;
// Seit 5.26.0 (APD-201): sichtbare Zeichen eines Textes (ein zusammengesetzter Smiley ist eines) und nur die Smileys daraus
const graphemes = text => graphemeSeg ? Array.from(graphemeSeg.segment(text || ''), s => s.segment) : Array.from(text || '');
const isEmoji = symbol => /\p{Extended_Pictographic}/u.test(symbol);
